'use client';

import { useCallback, useEffect, useState } from 'react';

import { api } from '@/shared/api';

export interface CurrentSchoolCache {
  resortId: number | null;
  schoolId: number | null;
}

const cache: CurrentSchoolCache & { loaded: boolean; promise: Promise<CurrentSchoolCache> | null } = {
  loaded: false,
  promise: null,
  resortId: null,
  schoolId: null,
};

function fetchCurrentSchool(): Promise<CurrentSchoolCache> {
  if (cache.loaded) {
    return Promise.resolve({ resortId: cache.resortId, schoolId: cache.schoolId });
  }
  if (cache.promise) return cache.promise;

  cache.promise = (async (): Promise<CurrentSchoolCache> => {
    try {
      const res = await api.schools.getCurrent();
      if ('error' in res && res.error) {
        return { resortId: null, schoolId: null };
      }
      const data = 'data' in res ? res.data : null;
      const school = data?.items?.[0];
      const schoolId = school?.id ?? null;
      const resortId = school?.resort?.id ?? null;
      cache.schoolId = schoolId;
      cache.resortId = resortId;
      cache.loaded = true;
      return { resortId, schoolId };
    } catch {
      return { resortId: null, schoolId: null };
    } finally {
      cache.promise = null;
    }
  })();

  return cache.promise;
}

/**
 * Текущая школа и курорт админа с кэшированием.
 * Загружается при заходе на страницу расписания, дальше используется из кэша
 * (в т.ч. при применении шаблона — нужен resortId).
 */
export function useCurrentSchool() {
  const [schoolId, setSchoolId] = useState<number | null>(() => cache.schoolId);
  const [resortId, setResortId] = useState<number | null>(() => cache.resortId);
  const [isLoading, setIsLoading] = useState(cache.schoolId == null && cache.resortId == null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    if (cache.loaded) {
      setSchoolId(cache.schoolId);
      setResortId(cache.resortId);
      setIsLoading(false);
      setError(cache.resortId == null && cache.schoolId != null ? 'Курорт не найден' : null);
      return;
    }
    setIsLoading(true);
    setError(null);
    fetchCurrentSchool()
      .then(({ resortId: rid, schoolId: id }) => {
        setSchoolId(id);
        setResortId(rid);
        if (id == null || rid == null) {
          setError('Школа или курорт не найдены');
        }
      })
      .catch(() => {
        setSchoolId(null);
        setResortId(null);
        setError('Не удалось загрузить данные школы');
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (cache.loaded) {
      queueMicrotask(() => {
        setSchoolId(cache.schoolId);
        setResortId(cache.resortId);
        setIsLoading(false);
      });
      return;
    }
    const tid = setTimeout(() => {
      setIsLoading(true);
      setError(null);
    }, 0);
    fetchCurrentSchool()
      .then(({ resortId: rid, schoolId: id }) => {
        setSchoolId(id);
        setResortId(rid);
        if (id == null || rid == null) {
          setError('Школа или курорт не найдены');
        }
      })
      .catch(() => {
        setSchoolId(null);
        setResortId(null);
        setError('Не удалось загрузить данные школы');
      })
      .finally(() => {
        setIsLoading(false);
      });
    return () => clearTimeout(tid);
  }, []);

  return { error, isLoading, refetch: load, resortId, schoolId };
}
