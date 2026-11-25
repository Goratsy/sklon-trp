'use client';

import { useCallback, useEffect, useState } from 'react';
import { UseFormSetValue } from 'react-hook-form';

import type { InstructorMainInfoResponse } from '@/shared/api/types.gen';

import { ScheduleDay, ScheduleSlot } from '@/entities/common/schedule/helpers/schedule.types';
import { api } from '@/shared/api/client';

import { OrderDraftFormValues, OrderLessonDraft } from '../../order';
import { addPausesAroundBookings } from '../../schedule/helpers';
import { LocalState, UseInstructorParams, UseInstructorResult } from './types';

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
  lessonIndex: number = 0, // Добавляем индекс занятия с значением по умолчанию
) => {
  // Обновляем данные о клиентах для конкретного занятия
  setValue(`lessons.${lessonIndex}.clientsCount`, state.studentCount);
  setValue(`lessons.${lessonIndex}.age`, state.studentType || undefined);

  // Обновляем время занятия для конкретного занятия
  if (selectedSlot) {
    setValue(`lessons.${lessonIndex}.startDate`, selectedSlot.start);

    const duration = state.durationHours ?? 1;

    setValue(`lessons.${lessonIndex}.endDate`, addHoursToLocalIso(selectedSlot.start, duration));
  }

  // Обновляем вид спорта для конкретного занятия
  if (state.sportId) {
    setValue(`lessons.${lessonIndex}.sportId`, state.sportId);
  }

  // Курорт остается общим для всего заказа
  if (state.resortId) {
    setValue('resortId', state.resortId);
  }
};

// Обновление таблицы
export const useApplyDraftBookingToSchedule = () => {
  return useCallback(
    ({ lessons, scheduleDays }: { lessons: OrderLessonDraft[]; scheduleDays: ScheduleDay[] }) => {
      // Копируем дни, чтобы не мутировать исходные
      let nextDays = scheduleDays.map((day) => ({
        ...day,
        slots: day.slots.map((slot) => (slot ? { ...slot } : null)),
      }));

      for (const lesson of lessons) {
        if (!lesson?.startDate || !lesson?.endDate) continue;

        const bookingStart = new Date(lesson.startDate).getTime();
        const bookingEnd = new Date(lesson.endDate).getTime();

        nextDays = nextDays.map((day) => ({
          ...day,
          slots: day.slots.map((slot) => {
            if (!slot) return null;

            const slotStart = new Date(slot.start).getTime();

            if (slotStart >= bookingStart && slotStart < bookingEnd) {
              // Меняем статус только если слот был доступен
              if (slot.status === 'available') {
                return {
                  ...slot,
                  originalStatus: slot.status,
                  status: 'booked' as const,
                };
              }
              // Иначе оставляем как есть (reserved/unavailable)
              return slot;
            }

            return slot;
          }),
        }));
      }

      // Добавляем паузы вокруг забронированных и зарезервированных слотов
      return nextDays.map((day) => ({
        ...day,
        slots: addPausesAroundBookings(day.slots),
      }));
    },
    [],
  );
};
