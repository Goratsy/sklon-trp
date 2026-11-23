'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import type { ItemsResponseOfDayScheduleResponse } from '@/shared/api/types.gen';

import { mainScheduleTimeLabels, mapDayScheduleToGridDay } from '@/features/common/schedule/helpers';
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
  refetch: () => Promise<void>;
}

export const useInstructorSchedule = ({
  enabled = true,
  instructorId,
  scheduleEnd,
  scheduleStart,
}: UseInstructorScheduleParams): UseInstructorScheduleResult => {
  const [data, setData] = useState<ItemsResponseOfDayScheduleResponse | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  const fetchSchedule = useCallback(async () => {
    if (!enabled || !instructorId) return;

    setIsLoading(true);
    try {
      const res = await api.instructors.getScheduleById({
        path: { id: instructorId },
        query: {
          scheduleEnd,
          scheduleStart,
        },
      });
      setData(res.data);
    } finally {
      setIsLoading(false);
    }
  }, [enabled, instructorId, scheduleEnd, scheduleStart]);

  useEffect(() => {
    if (!enabled) return;
    void fetchSchedule();
  }, [enabled, fetchSchedule]);

  const days = useMemo<ScheduleDay[]>(() => {
    if (!data) return [];

    const result = data.items
      .map((item) => mapDayScheduleToGridDay(item, mainScheduleTimeLabels, new Date()))
      .filter((day): day is ScheduleDay => day !== null)
      .toSorted((a, b) => {
        const dateA = new Date(a.id).getTime();
        const dateB = new Date(b.id).getTime();
        return dateA - dateB;
      });

    return result;
  }, [data]);

  return { days, isLoading, refetch: fetchSchedule };
};
