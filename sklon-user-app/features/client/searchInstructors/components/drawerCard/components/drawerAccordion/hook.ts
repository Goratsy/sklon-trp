import { useEffect, useState } from 'react';

import { api, RatingResponse } from '@/shared/api';

import { buildRatingsDistribution, emptyRatingsDistribution } from './helpers';
import { RatingsDistribution } from './types';

type UseInstructorRatingsResult = {
  reviews: RatingResponse[];
  ratingsDistribution: RatingsDistribution;
  isLoading: boolean;
  error: boolean;
};

export function useInstructorRatings(
  userId: number,
  shouldGetRatings: boolean,
): UseInstructorRatingsResult {
  const [reviews, setReviews] = useState<RatingResponse[]>([]);
  const [ratingsDistribution, setRatingsDistribution] =
    useState<RatingsDistribution>(emptyRatingsDistribution);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!shouldGetRatings) return;
    let cancelled = false;

    const load = async () => {
      try {
        setIsLoading(true);

        const { data } = await api.ratings.getByUserId({
          path: { userId },
        });

        const items = (data?.items ?? []) as RatingResponse[];

        if (cancelled) return;

        setReviews(items);
        setRatingsDistribution(buildRatingsDistribution(items));
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [userId, shouldGetRatings]);

  return {
    error,
    isLoading,
    ratingsDistribution,
    reviews,
  };
}
