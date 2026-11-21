'use client';

import type { OrderCreateRequest, OrderResponse } from '@/shared/api';

import { getApiClient } from '@/shared/api';

const client = () => getApiClient();

/**
 * API для работы с заказами
 */
export const ordersApi = {
  /**
   * Создать заказ
   */
  create: (body: OrderCreateRequest) =>
    client().post<{ 200: OrderResponse }>({
      body,
      url: '/api/orders',
    }),
};
