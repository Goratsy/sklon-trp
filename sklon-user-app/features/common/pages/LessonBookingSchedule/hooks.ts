'use client';

import { useEffect, useState } from 'react';

import type { InstructorMainInfoResponse } from '@/shared/api/types.gen';

import { api } from '@/shared/api/client';

export interface UseInstructorParams {
  instructorId?: number;
  enabled?: boolean;
}

export interface UseInstructorResult {
  instructor?: InstructorMainInfoResponse;
  isLoading: boolean;
}

export const useInstructor = ({
  enabled = true,
  instructorId,
}: UseInstructorParams): UseInstructorResult => {
  const [instructor, setInstructor] = useState<InstructorMainInfoResponse | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !instructorId) return;

    const controller = new AbortController();

    queueMicrotask(() => setIsLoading(true));

    api.instructors
      .getById({
        path: { id: instructorId },
        signal: controller.signal,
      })
      .then((res) => {
        setInstructor(res.data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          throw error;
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [enabled, instructorId]);

  return {
    instructor,
    isLoading,
  };
};
