'use client';

import { useEffect, useState } from 'react';

import { api } from '@/shared/api';

import type { Resort } from './dictionaries.types';

export function useResorts() {
  const [data, setData] = useState<Resort[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await api.resorts.getAll();
        if (!cancelled) {
          setData(res.data?.items ?? []);
        }
      } catch (error_) {
        if (!cancelled) {
          setError(error_ instanceof Error ? error_ : new Error('Failed to load resorts'));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    data,
    error,
    isError: error !== null,
    isLoading,
  };
}
