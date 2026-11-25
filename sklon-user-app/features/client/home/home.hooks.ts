import { useEffect, useState } from 'react';

import { api, LessonResponse, LessonSmallInfoResponse } from '@/shared/api';

type UseUpcomingLessonsResult = {
  upcomingCards: LessonResponse[];
  isLoading: boolean;
  error: Error | null;
};

type UsePendingLessonsRatingResult = {
  pendingLessons: LessonSmallInfoResponse[];
  isLoading: boolean;
  error: Error | null;
};

export function useUpcomingLessons(enable: boolean = true): UseUpcomingLessonsResult {
  const [upcomingCards, setUpcomingCards] = useState<LessonResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enable) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await api.lessons.getFuture();
        const items = res.data?.items ?? [];

        if (cancelled) return;

        setUpcomingCards(items);
      } catch (error_) {
        if (cancelled) return;
        setUpcomingCards([]);
        setError(error_ instanceof Error ? error_ : new Error('Failed to load upcoming lessons'));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [enable]);

  return { error, isLoading, upcomingCards };
}

export function usePendingLessonsRating(enable: boolean = true): UsePendingLessonsRatingResult {
  const [pendingLessons, setPendingLessons] = useState<LessonSmallInfoResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!enable) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await api.lessons.getPending();
        const items = res.data?.items ?? [];

        if (cancelled) return;

        setPendingLessons(items);
      } catch (error_) {
        if (cancelled) return;
        setPendingLessons([]);
        setError(error_ instanceof Error ? error_ : new Error('Failed to load pending lessons'));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [enable]);

  return { error, isLoading, pendingLessons };
}
