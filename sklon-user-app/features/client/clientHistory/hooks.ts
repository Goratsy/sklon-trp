'use client';

import { useEffect, useState } from 'react';

import type { LessonResponse } from '@/shared/api';

import { api } from '@/shared/api';

type UseClientHistoryInstructorsResult = {
  futureLessons: LessonResponse[];
  historyLessons: LessonResponse[];
  isLoading: boolean;
};

export function useClientHistoryInstructors(
  enable: boolean = true,
): UseClientHistoryInstructorsResult {
  const [history, setHistory] = useState<LessonResponse[]>([]);
  const [future, setFuture] = useState<LessonResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!enable) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);

      const [historyRes, futureRes] = await Promise.all([
        api.lessons.getHistory(),
        api.lessons.getFuture(),
      ]);

      if (cancelled) return;

      setHistory(historyRes.data?.items ?? []);
      setFuture(futureRes.data?.items ?? []);
      setIsLoading(false);
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [enable]);

  return {
    futureLessons: future,
    historyLessons: history,
    isLoading,
  };
}
