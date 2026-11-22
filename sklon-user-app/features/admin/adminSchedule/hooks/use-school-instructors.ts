'use client';

import { useCallback, useEffect, useState } from 'react';

import { api } from '@/shared/api';

export interface SchoolInstructorOption {
  id: string;
  name: string;
}

const cache: {
  list: SchoolInstructorOption[] | null;
  promise: Promise<SchoolInstructorOption[]> | null;
} = {
  list: null,
  promise: null,
};

function fetchInstructors(): Promise<SchoolInstructorOption[]> {
  if (cache.list) return Promise.resolve(cache.list);
  if (cache.promise) return cache.promise;

  cache.promise = (async () => {
    try {
      const res = await api.schools.getInstructors({
        query: { LessonsPageNumber: 1, LessonsPageSize: 100 },
      });
      if ('error' in res && res.error) return [];
      const data = 'data' in res ? res.data : null;
      const list = data?.instructors ?? [];
      const mapped = list.map((i) => ({
        id: String(i.id ?? ''),
        name: [i.firstName, i.lastName].filter(Boolean).join(' ').trim() || 'Инструктор',
      }));
      cache.list = mapped;
      return mapped;
    } catch {
      return [];
    } finally {
      cache.promise = null;
    }
  })();

  return cache.promise;
}

/**
 * Список инструкторов школы с кэшированием.
 * Кэш заполняется при первом вызове (например, на странице расписания),
 * дальше все компоненты получают данные из кэша без повторного запроса.
 */
export function useSchoolInstructors() {
  const [instructors, setInstructors] = useState<SchoolInstructorOption[]>(() => cache.list ?? []);
  const [isLoading, setIsLoading] = useState(!cache.list);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (cache.list) {
      setInstructors(cache.list);
      setIsLoading(false);
      setError(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    fetchInstructors()
      .then((list) => {
        setInstructors(list);
        setError(list.length === 0 ? null : null);
      })
      .catch(() => {
        setInstructors([]);
        setError('Не удалось загрузить список инструкторов');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (cache.list) {
      queueMicrotask(() => {
        setInstructors(cache.list!);
        setIsLoading(false);
      });
      return;
    }
    const tid = setTimeout(() => {
      setIsLoading(true);
      setError(null);
    }, 0);
    fetchInstructors()
      .then((list) => {
        setInstructors(list);
        setError(list.length === 0 ? null : null);
      })
      .catch(() => {
        setInstructors([]);
        setError('Не удалось загрузить список инструкторов');
      })
      .finally(() => {
        setIsLoading(false);
      });
    return () => clearTimeout(tid);
  }, []);

  return { error, instructors, isLoading, refetch: load };
}
