import { RatingResponse } from '@/shared/api';

import { RatingsDistribution } from './types';

/**
 * Пустое распределение рейтингов
 */
export const emptyRatingsDistribution: RatingsDistribution = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
};

/**
 * Собирает распределение рейтингов из массива отзывов
 */
export function buildRatingsDistribution(ratings: RatingResponse[]): RatingsDistribution {
  const distribution: RatingsDistribution = { ...emptyRatingsDistribution };

  for (const rating of ratings) {
    const score = rating.score;

    if (score === 1 || score === 2 || score === 3 || score === 4 || score === 5) {
      distribution[score] += 1;
    }
  }

  return distribution;
}

/**
 * Возвращает количество дней, прошедших с даты
 */
export function formatDaysAgo(date?: string | null): number {
  if (!date) {
    return 0;
  }

  const createdAt = new Date(date);

  if (Number.isNaN(createdAt.getTime())) {
    return 0;
  }

  const now = Date.now();
  const diffMs = now - createdAt.getTime();

  if (diffMs <= 0) {
    return 0;
  }

  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}
