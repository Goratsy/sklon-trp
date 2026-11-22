'use client';

import { useCallback, useEffect, useState } from 'react';

import { api } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';

export type SchoolInstructorOption = {
  id: string;
  name: string;
};

let fetchPromise: Promise<SchoolInstructorOption[]> | null = null;

function fetchInstructorsFromApi(): Promise<SchoolInstructorOption[]> {
  if (fetchPromise) return fetchPromise;

  fetchPromise = (async () => {
    try {
      const res = await api.schools.getInstructors({
        query: { LessonsPageNumber: 1, LessonsPageSize: 100 },
      });
      if ('error' in res && res.error) return [];
      const data = 'data' in res ? res.data : null;
      const list = data?.instructors ?? [];
      return list.map((i) => ({
        id: String(i.id ?? ''),
        name: [i.firstName, i.lastName].filter(Boolean).join(' ').trim() || 'Инструктор',
      }));
    } catch {
      return [];
    } finally {
      fetchPromise = null;
    }
  })();

  return fetchPromise;
}

/**
 * Список инструкторов школы.
 * Берёт данные из AppStorage (заполняется при заходе на страницу расписания),
 * запрос к бэку делается один раз, результат хранится в store и в localStorage.
 */
export function useSchoolInstructors() {
  const { state, setState } = useAppStorage();
  const stored = state.schoolInstructors ?? [];

  const [instructors, setInstructors] = useState<SchoolInstructorOption[]>(stored);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Синхронизируем локальный state с store при изменении store
  useEffect(() => {
    setInstructors(stored);
  }, [stored]);

  const load = useCallback(() => {
    // Уже есть в store — не запрашиваем
    if (stored.length > 0) {
      setInstructors(stored);
      setIsLoading(false);
      setError(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    fetchInstructorsFromApi()
      .then((list) => {
        setInstructors(list);
        setState({ schoolInstructors: list });
        setError(null);
      })
      .catch(() => {
        setInstructors([]);
        setError('Не удалось загрузить список инструкторов');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [setState, stored.length]);

  useEffect(() => {
    if (stored.length > 0) {
      setInstructors(stored);
      return;
    }
    const tid = setTimeout(() => {
      setIsLoading(true);
      setError(null);
    }, 0);
    fetchInstructorsFromApi()
      .then((list) => {
        setInstructors(list);
        setState({ schoolInstructors: list });
      })
      .catch(() => {
        setInstructors([]);
        setError('Не удалось загрузить список инструкторов');
      })
      .finally(() => {
        setIsLoading(false);
      });
    return () => clearTimeout(tid);
  }, [setState, stored.length]);

  const refetch = useCallback(() => {
    fetchPromise = null;
    setState({ schoolInstructors: undefined });
    setIsLoading(true);
    setError(null);
    fetchInstructorsFromApi()
      .then((list) => {
        setInstructors(list);
        setState({ schoolInstructors: list });
      })
      .catch(() => {
        setInstructors([]);
        setError('Не удалось загрузить список инструкторов');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [setState]);

  return { error, instructors, isLoading, refetch };
}
