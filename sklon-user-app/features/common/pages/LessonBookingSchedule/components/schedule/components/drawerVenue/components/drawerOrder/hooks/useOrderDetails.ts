import { useMemo } from 'react';

import { calculateDuration, formatDateToFull } from '@/features/common/instructorForms/utils';
import { OrderPreviewResponse } from '@/shared/api/client';

import { getLabelLessonFormatter } from '../helpers';

export interface OrderDetails {
  instructorName: string;
  labelAmountOfLessons: string;
  meetingPlaceName: string;
  orderDate: string;
  orderDuration: number;
  orderEndDate: string;
  orderStartDate: string;
  resortName: string;
  sportName: string;
  totalInstructions: number;
  totalPrice?: number;
}

export interface UseOrderDetailsParams {
  responseData?: OrderPreviewResponse;
}

export const useOrderDetails = ({ responseData }: UseOrderDetailsParams): OrderDetails => {
  return useMemo(() => {
    const firstInstruction = responseData?.instructions?.[0];
    const firstLesson = firstInstruction?.lessons?.[0];

    const meetingPlaceName = firstInstruction?.resort?.meetingPlace || 'Не указано';
    const resortName = firstInstruction?.resort?.name || '';
    const sportName = firstInstruction?.sport?.name || '';
    const instructorName = firstInstruction?.instructor
      ? `${firstInstruction.instructor.firstName} ${firstInstruction.instructor.lastName}`
      : '';

    const orderDate = firstLesson?.startDate ? formatDateToFull(firstLesson.startDate) : '';
    const orderStartDate = firstLesson?.startDate?.split('T')[1]?.slice(0, 5) || '';
    const orderEndDate = firstLesson?.endDate?.split('T')[1]?.slice(0, 5) || '';

    const orderDuration =
      firstLesson?.startDate && firstLesson?.endDate
        ? calculateDuration(firstLesson.startDate, firstLesson.endDate)
        : 0;

    const totalLessons =
      responseData?.instructions?.reduce((total, instruction) => {
        return total + (instruction?.lessons?.length || 0);
      }, 0) || 0;

    const labelAmountOfLessons = getLabelLessonFormatter(totalLessons);

    return {
      instructorName,
      labelAmountOfLessons,
      meetingPlaceName,
      orderDate,
      orderDuration,
      orderEndDate,
      orderStartDate,
      resortName,
      sportName,
      totalInstructions: responseData?.instructions?.length || 0,
      totalPrice: responseData?.price,
    };
  }, [responseData]);
};
