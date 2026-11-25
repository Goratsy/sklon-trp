'use client';

import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import type { ItemsResponseOfDayScheduleResponse } from '@/shared/api/types.gen';

import { mapDayScheduleToGridDay, timeLabels15min } from '@/features/common/schedule/helpers';
import { api } from '@/shared/api/client';

import { addDays } from './utils';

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

/*
 * Догрузка в таблицу с расписанием инструктора новых данных (в конец таблицы, в частности)
 */

const CHUNK_DAYS = 14;

interface Params {
  instructorId: number;
  initialScheduleStart: string; // YYYY-MM-DD
  setLocalRewDays: Dispatch<SetStateAction<ScheduleDay[]>>;
  enabled?: boolean;
}

export const useInfiniteInstructorSchedule = ({
  enabled = true,
  initialScheduleStart,
  instructorId,
}: Params) => {
  const [rawDays, setRawDays] = useState<ScheduleDay[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const scheduleStartRef = useRef(initialScheduleStart);
  const abortRef = useRef<AbortController | null>(null);
  const initializedRef = useRef(false);

  const loadNextChunk = useCallback(async () => {
    if (!enabled || isLoading) return;

    // abort ТОЛЬКО предыдущий реальный запрос
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    const start = scheduleStartRef.current;
    const end = addDays(start, CHUNK_DAYS);

    setIsLoading(true);

    try {
      const res = await api.instructors.getScheduleById({
        path: { id: instructorId },
        query: {
          scheduleEnd: end,
          scheduleStart: start,
        },
        signal: controller.signal,
      });

      if (!res.data) return;

      const mapped = res.data.items
        .map((item) => mapDayScheduleToGridDay(item, timeLabels15min, new Date()))
        .filter((d): d is ScheduleDay => d !== null)
        .toSorted((a, b) => +new Date(a.id) - +new Date(b.id));

      setRawDays((prev: ScheduleDay[]) => {
        const existing = new Set(prev.map((d) => d.id));
        const next = mapped.filter((d) => !existing.has(d.id));
        return [...prev, ...next];
      });

      scheduleStartRef.current = end;
    } catch (error) {
      console.log(error);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [enabled, instructorId, isLoading, setRawDays]);

  // ⬇️ первый чанк (safe для StrictMode)
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    loadNextChunk();
  }, [loadNextChunk]);

  return {
    isLoading,
    loadNextChunk,
    rawDays,
  };
};
