import { useCallback, useState } from 'react';

import { AccessTokenResponse, api, PostApiAuthClientsRegisterData } from '@/shared/api';

type Status = 'idle' | 'loading' | 'success' | 'error';

export const useRegisterClient = () => {
  const [data, setData] = useState<AccessTokenResponse | undefined>(undefined);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<Error | null>(null);

  const registerClient = useCallback(async (body: PostApiAuthClientsRegisterData['body']) => {
    try {
      setStatus('loading');
      setError(null);

      const res = await api.auth.clients.register({ body });

      setData(res.data);

      if (res.response.status >= 200 && res.response.status < 300) {
        setStatus('success');
      } else {
        setStatus('error');
      }

      return {
        data: res.data,
        status: res.response.status,
      };
    } catch (error_) {
      setStatus('error');
      setError(error_ as Error);
      throw error_;
    }
  }, []);

  return {
    data,
    error,
    isLoading: status === 'loading',
    registerClient,
    status,
  };
};
