'use client';

import { useCallback, useEffect, useState } from 'react';
import { UseFormSetValue } from 'react-hook-form';

import type { InstructorMainInfoResponse } from '@/shared/api/types.gen';

import { ScheduleDay, ScheduleSlot } from '@/entities/common/schedule/helpers/schedule.types';
import { api } from '@/shared/api/client';

import { OrderDraftFormValues } from '../../order';
import {
  LocalState,
  UseApplyInitialBookingToScheduleParams,
  UseInstructorParams,
  UseInstructorResult,
} from './types';

export const useInstructor = ({
  enabled = true,
  instructorId,
}: UseInstructorParams): UseInstructorResult => {
  const [instructor, setInstructor] = useState<InstructorMainInfoResponse | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !instructorId) return;

    const controller = new AbortController();

    queueMicrotask(() => setIsLoading(true));

    api.instructors
      .getById({
        path: { id: instructorId },
        signal: controller.signal,
      })
      .then((res) => {
        setInstructor(res.data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          throw error;
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [enabled, instructorId]);

  return {
    instructor,
    isLoading,
  };
};

// обновление состояние формы
const addHoursToLocalIso = (iso: string, hours: number): string => {
  // iso: YYYY-MM-DDTHH:mm:ss
  const [datePart, timePart] = iso.split('T');
  const [h, m, s = '00'] = timePart.split(':').map(Number);

  const totalMinutes = h * 60 + m + hours * 60;

  const newH = Math.floor(totalMinutes / 60) % 24;
  const newM = totalMinutes % 60;

  return `${datePart}T${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const updateFormState = (
  state: LocalState,
  setValue: UseFormSetValue<OrderDraftFormValues>,
  selectedSlot: ScheduleSlot | null,
) => {
  // Обновляем данные о клиентах
  setValue('lessons.0.clientsCount', state.studentCount);
  setValue('lessons.0.age', state.studentType || undefined);

  // Обновляем время занятия
  if (selectedSlot) {
    setValue('lessons.0.startDate', selectedSlot.start);

    const duration = state.durationHours ?? 1;

    setValue('lessons.0.endDate', addHoursToLocalIso(selectedSlot.start, duration));
  }

  // Обновляем курорт и вид спорта
  if (state.resortId) {
    setValue('resortId', state.resortId);
  }

  if (state.sportId) {
    setValue('lessons.0.sportId', state.sportId);
  }
};

// Обновление таблицы
export const useApplyDraftBookingToSchedule = () => {
  const applyDraftBooking = useCallback(
    ({ lesson, scheduleDays }: UseApplyInitialBookingToScheduleParams): ScheduleDay[] => {
      if (!lesson?.startDate || !lesson?.endDate) {
        return scheduleDays;
      }

      const bookingStart = new Date(lesson.startDate).getTime();
      const bookingEnd = new Date(lesson.endDate).getTime();

      return scheduleDays.map((day) => ({
        ...day,
        slots: day.slots.map((slot) => {
          if (!slot) return slot;

          const slotStart = new Date(slot.start).getTime();

          const isInside = slotStart >= bookingStart && slotStart < bookingEnd;

          if (isInside) {
            return {
              ...slot,
              status: 'booked',
            } as ScheduleSlot;
          }

          return slot;
        }),
      }));
    },
    [],
  );

  return applyDraftBooking;
};
