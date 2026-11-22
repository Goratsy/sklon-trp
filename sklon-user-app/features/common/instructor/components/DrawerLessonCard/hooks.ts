'use client';

import { useEffect, useState } from 'react';

import type { OrderResponse } from '@/shared/api';

import { api } from '@/shared/api';

type UseClientHistoryInstructorsResult = {
  order: OrderResponse | undefined;
  isLoading: boolean;
};

export function useGetOrderById(
  orderId: number,
  enable: boolean,
): UseClientHistoryInstructorsResult {
  const [order, setOrder] = useState<OrderResponse>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!enable) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);

      const response = await api.orders.getById({
        path: {
          id: orderId,
        },
      });
      const data = response.data;

      if (cancelled) return;

      setOrder(data);
      setIsLoading(false);
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [orderId, enable]);

  return {
    isLoading,
    order,
  };
}
