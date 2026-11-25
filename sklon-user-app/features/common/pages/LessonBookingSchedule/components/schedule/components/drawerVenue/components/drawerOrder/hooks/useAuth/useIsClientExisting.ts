import { useCallback, useState } from 'react';

import { api, PostApiAuthClientsIsExistingData } from '@/shared/api';

type Status = 'idle' | 'loading' | 'isExisted' | 'notFound' | 'error';

export const useIsClientExisting = () => {
  const [data, setData] = useState<void | undefined>(undefined);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<Error | null>(null);

  const checkClient = useCallback(async (body: PostApiAuthClientsIsExistingData['body']) => {
    try {
      setStatus('loading');
      setError(null);

      const res = await api.auth.clients.isExisting({ body });

      setData(res.data);

      if (res.response.status === 204) {
        return 'isExisted';
      } else if (res.response.status >= 400 && res.response.status < 500) {
        return 'notFound';
      }

      return 'error';
    } catch (error_) {
      setStatus('error');
      setError(error_ as Error);
      throw error_;
    }
  }, []);

  return {
    checkClient,
    data,
    error,
    isLoading: status === 'loading',
    status,
  };
};
