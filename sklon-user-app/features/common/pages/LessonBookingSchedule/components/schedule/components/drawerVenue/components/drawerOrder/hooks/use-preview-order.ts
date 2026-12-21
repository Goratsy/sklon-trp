import { useCallback, useState } from 'react';

import { OrderDraftFormValues } from '@/features/common/order';
import { trackGoal } from '@/shared/analytics/metrica';
import { api } from '@/shared/api';

import { isClientBookingPath, orderErrorCategory } from './order-analytics';
import { ApiHookBase, BadResponseData, SuccessResponseData } from './types';

export interface UseCreateOrderPreviewResult extends ApiHookBase {
  createOrderPreview: (formData: OrderDraftFormValues) => Promise<void>;
  responseData: SuccessResponseData;
  badResponseData: BadResponseData;
  setStatus: (status: number) => void;
}

const validateFormData = (formData: Partial<OrderDraftFormValues>): boolean => {
  return !!(
    formData.instructorId &&
    formData.lessons?.length &&
    formData.lessons[0].sportId &&
    formData.lessons[0].age &&
    formData.lessons[0].clientsCount &&
    formData.lessons[0].startDate &&
    formData.lessons[0].endDate
  );
};

export const usePreviewOrder = (): UseCreateOrderPreviewResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [responseData, setResponseData] = useState<SuccessResponseData>(undefined);
  const [badResponseData, setBadResponseData] = useState<BadResponseData>(undefined);
  const [error, setError] = useState<Error | null>(null);

  const createOrderPreview = useCallback(async (formData: Partial<OrderDraftFormValues>) => {
    if (!validateFormData(formData)) {
      if (isClientBookingPath())
        trackGoal(
          'booking_validation_error',
          { error_category: 'required_field' },
          { repeatable: true },
        );
      throw new Error('Order form data is incomplete');
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await api.orders.createPreview({
        body: {
          instructorId: formData.instructorId!,
          lessons: formData.lessons!.map((lesson) => ({
            age: lesson.age!,
            clientsCount: lesson.clientsCount!,
            clientsNames: lesson.clientsNames ?? [],
            endDate: `${lesson.endDate!}.000Z`,
            sportId: lesson.sportId!,
            startDate: `${lesson.startDate!}.000Z`,
          })),
          meetingPlaceId: formData.meetingPlaceId !== 'none' ? formData.meetingPlaceId : null,
          resortId: formData.resortId,
        },
      });

      setStatus(response.response.status);

      if (response.response.ok) {
        setResponseData(response.data);
      } else {
        setBadResponseData(response.error);
        if (isClientBookingPath())
          trackGoal(
            'booking_preview_error',
            { error_category: orderErrorCategory(response.response.status) },
            { repeatable: true },
          );
      }
    } catch (error_) {
      if (isClientBookingPath())
        trackGoal(
          'booking_preview_error',
          { error_category: orderErrorCategory(undefined, error_) },
          { repeatable: true },
        );
      setError(error_ as Error);
      setStatus(400);
      throw error_;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    badResponseData,
    createOrderPreview,
    error,
    isLoading,
    responseData,
    setStatus,
    status,
  };
};
