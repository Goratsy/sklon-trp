import { useCallback, useState } from 'react';

import { OrderAddClientRequest } from '@/shared/api/client';
import { api } from '@/shared/api/client';

import { ApiHookBase } from './types';

export interface UseAddClientToOrderResult extends ApiHookBase {
  addClient: (payload: OrderAddClientRequest) => Promise<void>;
}

export const useAddClientToOrder = (): UseAddClientToOrderResult => {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const addClient = useCallback(async (payload: OrderAddClientRequest) => {
    try {
      setIsLoading(true);
      setError(null);
      setStatus(0);

      const response = await api.orders.addClient({
        body: payload,
      });

      setStatus(response.response.status);
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    addClient,
    error,
    isLoading,
    status,
  };
};
