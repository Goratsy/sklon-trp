'use client';

import type { ItemsResponseOfSportResponse } from '@/shared/api';

import { getApiClient } from '@/shared/api';

const client = () => getApiClient();

/**
 * API для работы с видами спорта
 */
export const sportsApi = {
  /**
   * Получить все виды спорта
   */
  getAll: () =>
    client().get<{ 200: ItemsResponseOfSportResponse }>({
      url: '/api/sports',
    }),
};
