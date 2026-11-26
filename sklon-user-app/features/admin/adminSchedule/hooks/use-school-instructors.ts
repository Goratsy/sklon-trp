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
  const { setState, state } = useAppStorage();
  const stored = state.schoolInstructors;

  const [localList, setLocalList] = useState<SchoolInstructorOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Показываем из store, если есть; иначе — результат запроса в localList
  const instructors = stored != null && stored.length > 0 ? stored : localList;

  useEffect(() => {
    if ((stored?.length ?? 0) > 0) return;
    const tid = setTimeout(() => {
      setIsLoading(true);
      setError(null);
    }, 0);
    fetchInstructorsFromApi()
      .then((list) => {
        setLocalList(list);
        setState({ schoolInstructors: list });
      })
      .catch(() => {
        setLocalList([]);
        setError('Не удалось загрузить список инструкторов');
      })
      .finally(() => {
        setIsLoading(false);
      });
    return () => clearTimeout(tid);
  }, [setState, stored]);

  const refetch = useCallback(() => {
    fetchPromise = null;
    setState({ schoolInstructors: undefined });
    setLocalList([]);
    setIsLoading(true);
    setError(null);
    fetchInstructorsFromApi()
      .then((list) => {
        setLocalList(list);
        setState({ schoolInstructors: list });
      })
      .catch(() => {
        setLocalList([]);
        setError('Не удалось загрузить список инструкторов');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [setState]);

  return { error, instructors, isLoading, refetch };
}
