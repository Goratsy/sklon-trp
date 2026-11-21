import { useEffect, useState } from 'react';

import { api, LessonResponse } from '@/shared/api';

import type { InstructorCardVM } from './home.types';

import { buildUserPhotoUrl, toDateLabel, toTimeRange } from './home.helpers';

type UseUpcomingLessonsResult = {
  upcomingCards: InstructorCardVM[];
  isLoading: boolean;
  error: Error | null;
};

function mapLessonToCardVM(lesson: LessonResponse): InstructorCardVM {
  const instructorId = lesson.instructor?.id;
  const instructorName = [lesson.instructor?.firstName, lesson.instructor?.lastName]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(' ')
    .trim();

  return {
    action: () => {},
    // В API future-lessons нет явной "категории". Как вариант — показать тип тарифа (Single/Group).
    category: lesson.tariff?.clients ?? '',
    date: toDateLabel(lesson.startDate),
    id: lesson.id ?? `${instructorId ?? ''}-${lesson.startDate ?? ''}`,
    imageUrl: buildUserPhotoUrl(instructorId) ?? '',
    location: lesson.resort?.meetingPlace ?? '',
    name: instructorName || 'Инструктор',
    numberReviews: lesson.instructor?.rating?.count ?? 0,
    rating: lesson.instructor?.rating?.average ?? 0,
    resort: lesson.resort?.name ?? '',
    sport: lesson.sport?.name ?? '',
    time: toTimeRange(lesson.startDate, lesson.endDate) ?? '',
  };
}

export function useUpcomingLessons(): UseUpcomingLessonsResult {
  const [upcomingCards, setUpcomingCards] = useState<InstructorCardVM[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await api.lessons.getFuture();
        const items = res.data?.items ?? [];

        if (cancelled) return;

        const mapped = items.map((lesson) => mapLessonToCardVM(lesson));
        setUpcomingCards(mapped);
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
  }, []);

  return { error, isLoading, upcomingCards };
}
