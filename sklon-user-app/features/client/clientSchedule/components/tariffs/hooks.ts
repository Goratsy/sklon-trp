'use client';

import { useEffect, useRef, useState } from 'react';

import { api, TariffResponse } from '@/shared/api';

type UseInstructorTariffsParams = {
  instructorId: number | null;
  enabled?: boolean;
};

type UseInstructorTariffsResult = {
  tariffs: TariffResponse[];
  isLoading: boolean;
  error: Error | null;
};

export const useInstructorTariffs = ({
  enabled = true,
  instructorId,
}: UseInstructorTariffsParams): UseInstructorTariffsResult => {
  const [tariffs, setTariffs] = useState<TariffResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // защита от double-useEffect в StrictMode
  const hasRequestedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !instructorId) return;
    if (hasRequestedRef.current) return;

    hasRequestedRef.current = true;
    queueMicrotask(() => setIsLoading(true));

    api.instructors
      .getTariffsById({
        path: {
          id: instructorId,
        },
      })
      .then(({ data }) => {
        setTariffs(data?.items ?? []);
      })
      .catch((error_) => {
        setError(error_ as Error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [enabled, instructorId]);

  return {
    error,
    isLoading,
    tariffs,
  };
};
