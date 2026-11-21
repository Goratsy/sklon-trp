'use client';

import { useEffect, useState } from 'react';

import { api } from '@/shared/api';
import { useIsAuthenticated } from '@/shared/store/auth/hooks';

import type { Sport } from './dictionaries.types';

export function useSports() {
  const isAuthenticated = useIsAuthenticated();

  const [data, setData] = useState<Sport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await api.sports.getAll();
        if (!cancelled) {
          setData(res.data?.items ?? []);
        }
      } catch (error_) {
        if (!cancelled) {
          setError(error_ instanceof Error ? error_ : new Error('Failed to load sports'));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return {
    data,
    error,
    isError: error !== null,
    isLoading,
  };
}
