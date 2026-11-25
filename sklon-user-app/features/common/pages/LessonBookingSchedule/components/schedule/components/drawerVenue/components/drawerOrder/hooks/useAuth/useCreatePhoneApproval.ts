import { useCallback, useState } from 'react';

import { api, PhoneNumberRequest } from '@/shared/api';

type Status = 'idle' | 'loading' | 'success' | 'error';

export const useCreatePhoneApproval = () => {
  const [data, setData] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<Error | null>(null);

  const createPhoneApproval = useCallback(async (body: PhoneNumberRequest) => {
    try {
      setStatus('loading');
      setError(null);

      const res = await api.auth.phoneApprovals.create({ body });

      setData(res.data);
      setStatus('success');

      return res.data;
    } catch (error_) {
      setStatus('error');
      setError(error_ as Error);
      throw error_;
    }
  }, []);

  return {
    createPhoneApproval,
    data,
    error,
    isLoading: status === 'loading',
    status,
  };
};
