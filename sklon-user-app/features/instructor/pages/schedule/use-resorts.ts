'use client';

import { useCallback, useEffect, useState } from 'react';

import type { ResortResponse } from '@/shared/network/instructor';

import { resortsApi } from '@/shared/network/instructor';

export function useResorts() {
  const [resorts, setResorts] = useState<ResortResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResorts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await resortsApi.getAll();
      if ('error' in res && res.error) {
        setError('Не удалось загрузить курорты');
        setResorts([]);
        return;
      }
      const data = res.data as { items?: ResortResponse[] };
      setResorts(data?.items ?? []);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : 'Ошибка загрузки');
      setResorts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchResorts();
  }, [fetchResorts]);

  // Первый курорт (для открытия слотов)
  const firstResortId = resorts[0]?.id;

  return {
    error,
    fetchResorts,
    firstResortId,
    isLoading,
    resorts,
  };
}
