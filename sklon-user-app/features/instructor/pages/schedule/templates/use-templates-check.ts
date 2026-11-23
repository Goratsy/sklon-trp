'use client';

import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/shared/auth';
import { templatesApi } from '@/shared/network/shared';

/** Даты в формате DD.MM.YYYY для data-day / CSS */
function toDayKey(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return '';
  return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`;
}

export function useTemplatesCheck(instructorId?: number) {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const [unavailableDates, setUnavailableDates] = useState<Date[]>([]);
  const [dayKeys, setDayKeys] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Для админа используем переданный instructorId, для инструктора — свой user.id
  const effectiveInstructorId = instructorId ?? user?.id;

  const fetchCheck = useCallback(async () => {
    if (isAuthLoading) return;
    if (!isAuthenticated || !effectiveInstructorId) {
      setUnavailableDates([]);
      setDayKeys([]);
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const res = await templatesApi.check({ instructorId: effectiveInstructorId });
      if ('error' in res && res.error) {
        setUnavailableDates([]);
        setDayKeys([]);
        return;
      }
      const data = res.data as { dates?: string[]; items?: string[] };
      const raw = data?.dates ?? data?.items ?? [];
      const dates = raw
        .map((s) => {
          const d = new Date(s);
          return Number.isNaN(d.getTime()) ? null : d;
        })
        .filter((d): d is Date => d != null);
      setUnavailableDates(dates);
      setDayKeys(raw.map((s) => toDayKey(s)).filter(Boolean));
    } catch {
      setUnavailableDates([]);
      setDayKeys([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthLoading, isAuthenticated, effectiveInstructorId]);

  useEffect(() => {
    void fetchCheck();
  }, [fetchCheck]);

  const isUnavailable = useCallback(
    (date: Date) => {
      const key = `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}.${date.getFullYear()}`;
      return dayKeys.includes(key);
    },
    [dayKeys],
  );

  return { dayKeys, fetchCheck, isLoading, isUnavailable, unavailableDates };
}
