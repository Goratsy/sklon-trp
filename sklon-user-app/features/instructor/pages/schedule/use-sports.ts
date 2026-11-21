'use client';

import * as React from 'react';

import type { SportResponse } from '@/shared/api';

import { sportsApi } from '@/shared/network/shared';

/**
 * Хук для получения списка видов спорта
 */
export function useSports() {
  const [sports, setSports] = React.useState<SportResponse[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const fetchSports = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await sportsApi.getAll();
        if ('data' in result && result.data) {
          setSports(result.data.items || []);
        } else if ('error' in result) {
          setError('Не удалось загрузить виды спорта');
        }
      } catch {
        setError('Не удалось загрузить виды спорта');
      } finally {
        setIsLoading(false);
      }
    };

    void fetchSports();
  }, []);

  return { error, isLoading, sports };
}
