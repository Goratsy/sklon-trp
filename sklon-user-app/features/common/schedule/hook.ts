'use client';

import { useEffect, useMemo, useState } from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import type { ItemsResponseOfDayScheduleResponse } from '@/shared/api/types.gen';

import { mapDayScheduleToGridDay, timeLabels15min } from '@/features/common/schedule/helpers';
import { api } from '@/shared/api/client';

interface UseInstructorScheduleParams {
  instructorId: number;
  enabled?: boolean;
  scheduleStart: string; // Date Only, YYYY-MM-DD
  scheduleEnd: string; // Date Only, YYYY-MM-DD
}

interface UseInstructorScheduleResult {
  days: ScheduleDay[];
  isLoading: boolean;
}

export const useInstructorSchedule = ({
  enabled = true,
  instructorId,
  scheduleEnd,
  scheduleStart,
}: UseInstructorScheduleParams): UseInstructorScheduleResult => {
  const [data, setData] = useState<ItemsResponseOfDayScheduleResponse | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();

    queueMicrotask(() => setIsLoading(true));

    api.instructors
      .getScheduleById({
        path: { id: instructorId },
        query: {
          scheduleEnd,
          scheduleStart,
        },
        signal: controller.signal,
      })
      .then((res) => {
        setData(res.data);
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
  }, [enabled, instructorId, scheduleStart, scheduleEnd]);

  const days = useMemo<ScheduleDay[]>(() => {
    if (!data) return [];

    const result = data.items
      .map((item) => mapDayScheduleToGridDay(item, timeLabels15min, new Date()))
      .filter((day): day is ScheduleDay => day !== null)
      .toSorted((a, b) => {
        const dateA = new Date(a.id).getTime();
        const dateB = new Date(b.id).getTime();
        return dateA - dateB;
      });

    return result;
  }, [data]);

  return { days, isLoading };
};
