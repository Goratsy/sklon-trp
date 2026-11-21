'use client';

import { useEffect, useMemo, useState } from 'react';

import type { InstructorMainInfoResponse, LessonResponse } from '@/shared/api';

import { api } from '@/shared/api';

type UseClientHistoryInstructorsResult = {
  instructors: InstructorMainInfoResponse[];
  isLoading: boolean;
};

function extractInstructors(lessons: LessonResponse[]): InstructorMainInfoResponse[] {
  const map = new Map<number, InstructorMainInfoResponse>();

  for (const lesson of lessons) {
    const instructor = lesson.instructor;
    if (!instructor) continue;

    if (instructor.id && !map.has(instructor.id)) {
      map.set(instructor.id, {
        description: '',
        experienceInMonths: 0,
        firstName: instructor.firstName,
        id: instructor.id,
        lastName: instructor.lastName,
        rating: instructor.rating,
        sports: [],
        tariffs: [],
      });
    }
  }

  return [...map.values()];
}

export function useClientHistoryInstructors(): UseClientHistoryInstructorsResult {
  const [history, setHistory] = useState<LessonResponse[]>([]);
  const [future, setFuture] = useState<LessonResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  const instructors = useMemo(() => {
    return extractInstructors([...history, ...future]);
  }, [history, future]);

  return {
    instructors,
    isLoading,
  };
}
