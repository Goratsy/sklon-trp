import { useCallback, useState } from 'react';

import { api, PostApiAuthApprovalsPhoneApprovalsApproveData } from '@/shared/api';

type Status = 'idle' | 'loading' | 'success' | 'error';

export const useApprovePhone = () => {
  const [data, setData] = useState<unknown | undefined>(undefined);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<Error | null>(null);

  const approvePhone = useCallback(
    async (body: PostApiAuthApprovalsPhoneApprovalsApproveData['body']) => {
      try {
        setStatus('loading');
        setError(null);

        const res = await api.auth.approvals.phoneApprovals.approve({ body });

        setData(res.data);
        setStatus('success');

        return res.data;
      } catch (error_) {
        setStatus('error');
        setError(error_ as Error);
        throw error_;
      }
    },
    [],
  );

  return {
    approvePhone,
    data,
    error,
    isLoading: status === 'loading',
    status,
  };
};
