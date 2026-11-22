import { useCallback, useRef, useState } from 'react';

import { api } from '@/shared/api';

export type useAddUserReviewStatusResponse = 204 | 400 | 404 | 0;

type UseAddUserReviewParams = {
  lessonId: string;
  notes: string;
  score: number;
};

type UseAddUserReviewResult = {
  addUserReview: ({
    lessonId,
    notes,
    score,
  }: UseAddUserReviewParams) => Promise<useAddUserReviewStatusResponse>;
  statusResponse: useAddUserReviewStatusResponse;
  isLoading: boolean;
  error: Error | null;
};

export function useAddUserReview(): UseAddUserReviewResult {
  const [statusResponse, setStatusResponse] = useState<useAddUserReviewStatusResponse>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const addUserReview = useCallback(
    async ({
      lessonId,
      notes,
      score,
    }: UseAddUserReviewParams): Promise<useAddUserReviewStatusResponse> => {
      setIsLoading(true);
      setError(null);
      setStatusResponse(0);

      try {
        const res = await api.ratings.create({
          body: {
            lessonId,
            notes,
            score,
          },
        });
        const status = res.response.status as useAddUserReviewStatusResponse;

        setStatusResponse(status);
        return status;
      } catch (error_) {
        const errorObj = error_ instanceof Error ? error_ : new Error('Failed to add user review');

        setStatusResponse(0);

        setError(errorObj);
        throw errorObj;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    addUserReview,
    error,
    isLoading,
    statusResponse,
  };
}

type UseCancelPendingLessonOnCloseParams = {
  lessonId: string;
};

export const useCancelPendingLessonOnClose = ({
  lessonId,
}: UseCancelPendingLessonOnCloseParams) => {
  const isCanceledRef = useRef(false);

  const cancelPending = useCallback(async () => {
    if (isCanceledRef.current) return;

    isCanceledRef.current = true;

    try {
      await api.lessons.cancelPendingById({
        path: {
          id: lessonId,
        },
      });
    } catch {
      // meow
    }
  }, [lessonId]);

  const resetCancelState = useCallback(() => {
    isCanceledRef.current = false;
  }, []);

  return {
    cancelPending,
    resetCancelState,
  };
};
