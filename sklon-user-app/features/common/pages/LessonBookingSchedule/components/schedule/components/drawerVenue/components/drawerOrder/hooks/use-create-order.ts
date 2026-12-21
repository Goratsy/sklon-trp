import { useCallback, useState } from 'react';

import { OrderDraftFormValues } from '@/features/common/order';
import { trackBookingCreated, trackGoal } from '@/shared/analytics/metrica';
import { api } from '@/shared/api';

import { isClientBookingPath, orderErrorCategory } from './order-analytics';
import { ApiHookBase, BadResponseData } from './types';

export interface UseCreateOrderResult extends ApiHookBase {
  createOrder: (formData: OrderDraftFormValues) => Promise<void>;
  orderId: number;
  badResponseData: BadResponseData;
}

const validateFormData = (formData: Partial<OrderDraftFormValues>): boolean => {
  const firstLesson = formData.lessons?.[0];
  return !!(
    formData.instructorId &&
    formData.resortId &&
    formData.lessons?.length &&
    firstLesson?.sportId &&
    firstLesson?.age &&
    firstLesson?.clientsCount &&
    firstLesson?.startDate &&
    firstLesson?.endDate
  );
};

export const useCreateOrder = (): UseCreateOrderResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [badResponseData, setBadResponseData] = useState<BadResponseData>(undefined);
  const [orderId, setOrderId] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const createOrder = useCallback(async (formData: Partial<OrderDraftFormValues>) => {
    if (!validateFormData(formData)) {
      if (isClientBookingPath())
        trackGoal(
          'booking_validation_error',
          { error_category: 'required_field' },
          { repeatable: true },
        );
      throw new Error('Order form data is incomplete (check sport, resort, lesson dates)');
    }

    try {
      setIsLoading(true);
      setError(null);

      const lessons = formData.lessons!.map((lesson) => ({
        age: lesson.age!,
        clientsCount: lesson.clientsCount!,
        endDate: `${lesson.endDate!}.000Z`,
        sportId: lesson.sportId!,
        startDate: `${lesson.startDate!}.000Z`,
      }));

      const body: Record<string, unknown> = {
        instructorId: formData.instructorId,
        lessons,
        resortId: formData.resortId,
      };

      const response = await api.orders.create({ body });

      const confirmedId = response.data?.id ?? 0;
      const confirmed =
        response.response.ok && Number.isSafeInteger(confirmedId) && confirmedId > 0;
      setStatus(response.response.ok && !confirmed ? 400 : response.response.status);
      setOrderId(confirmed ? confirmedId : 0);

      if (!response.response.ok) {
        setBadResponseData(response.error);
        if (isClientBookingPath())
          trackGoal(
            'booking_error',
            { error_category: orderErrorCategory(response.response.status) },
            { repeatable: true },
          );
      } else if (confirmed && globalThis.location.pathname.startsWith('/client')) {
        const lesson = formData.lessons![0];
        trackBookingCreated(confirmedId, {
          duration_minutes:
            lesson.startDate && lesson.endDate
              ? Math.round((Date.parse(lesson.endDate) - Date.parse(lesson.startDate)) / 60_000)
              : undefined,
          instructor_id: formData.instructorId,
          participant_type: lesson.age,
          participants_count: lesson.clientsCount,
          resort_id: formData.resortId,
          sport: lesson.sportId,
        });
      } else if (response.response.ok && !confirmed && isClientBookingPath()) {
        trackGoal('booking_error', { error_category: 'unknown' }, { repeatable: true });
      }
    } catch (error_) {
      if (isClientBookingPath())
        trackGoal(
          'booking_error',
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
    createOrder,
    error,
    isLoading,
    orderId,
    status,
  };
};
