'use client';

import type { ResortResponse } from '@/shared/api';

import { getApiClient } from '@/shared/api';

/** Ответ со списком курортов */
export interface ItemsResponseOfResortResponse {
  items: ResortResponse[];
}

const client = () => getApiClient();

/**
 * API курортов — для роли инструктора
 */
export const resortsApi = {
  /** GET /api/resorts — получить все курорты */
  getAll: () =>
    client().get<{ 200: ItemsResponseOfResortResponse }>({
      url: '/api/resorts',
    }),
};



export {type ResortResponse} from '@/shared/api';