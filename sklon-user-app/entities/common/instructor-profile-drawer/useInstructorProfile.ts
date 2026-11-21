'use client';

import { useCallback, useEffect, useState } from 'react';

import type { RatingsDistribution } from '@/entities/instructor/rating';
import type { InstructorReviewData } from '@/entities/instructor/review/instructor-review';
import type {
  InstructorAllInfoResponse,
  RatingMeta,
  RatingResponse,
} from '@/shared/api';

import { api } from '@/shared/api';
import { instructorApi } from '@/shared/network/instructor';

export interface InstructorProfileData {
  /** Имя инструктора */
  name: string;
  /** Категория/тариф (первый из списка instructionTypes) */
  category: string;
  /** Опыт работы в годах */
  experienceYears: number;
  /** Вид спорта (первый из списка или через запятую) */
  sport: string;
  /** Средний рейтинг */
  rating: number;
  /** Описание */
  description: string;
  /** Список отзывов */
  reviews: InstructorReviewData[];
  /** Распределение оценок по звёздам */
  ratingsDistribution: RatingsDistribution;
}

interface UseInstructorProfileResult {
  data: InstructorProfileData | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Преобразует дату в "X дней назад"
 */
function getDaysAgo(dateString?: string): number {
  if (!dateString) return 0;
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Преобразует RatingResponse в InstructorReviewData
 */
function mapReviewFromApi(rating: RatingResponse): InstructorReviewData {
  return {
    daysAgo: getDaysAgo(rating.dateOfCreate),
    firstName: rating.fromUser?.firstName || 'Аноним',
    lastName: rating.fromUser?.lastName?.charAt(0) 
      ? `${rating.fromUser.lastName.charAt(0)}.` 
      : '',
    rating: rating.score || 0,
    text: rating.notes || '',
  };
}

/**
 * Вычисляет распределение оценок по звёздам (1-5)
 */
function calculateRatingsDistribution(ratings: RatingResponse[]): RatingsDistribution {
  const distribution: RatingsDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  
  if (ratings.length === 0) return distribution;

  for (const r of ratings) {
    const score = r.score || 0;
    if (score >= 1 && score <= 5) {
      distribution[score as 1 | 2 | 3 | 4 | 5] += 1;
    }
  }

  // Преобразуем в проценты
  const total = ratings.length;
  for (const key of (Object.keys(distribution) as unknown as (1 | 2 | 3 | 4 | 5)[])) {
    distribution[key] = Math.round((distribution[key] / total) * 100);
  }

  return distribution;
}

/**
 * Хук для получения данных профиля инструктора с бэкенда.
 * 
 * @param instructorId - ID инструктора (если не передан, используется id текущего пользователя)
 * 
 * @example
 * ```tsx
 * const { data, isLoading, error } = useInstructorProfile(user?.id);
 * 
 * if (isLoading) return <Spinner />;
 * if (error) return <Error message={error} />;
 * if (!data) return null;
 * 
 * // Используем data.name, data.rating, data.reviews и т.д.
 * ```
 */
export function useInstructorProfile(instructorId?: number): UseInstructorProfileResult {
  const [data, setData] = useState<InstructorProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!instructorId) {
      setData(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Параллельно загружаем данные инструктора и отзывы
      const [instructorResult, ratingsResult] = await Promise.all([
        instructorApi.getById({ path: { id: instructorId } }),
        api.ratings.getByUserId({ path: { userId: instructorId } }),
      ]);

      const instructor = instructorResult.data as InstructorAllInfoResponse | undefined;
      const ratingsData = ratingsResult.data as { items?: RatingResponse[]; meta?: RatingMeta } | undefined;

      const ratings = ratingsData?.items || [];
      const meta = ratingsData?.meta;

      // Формируем данные профиля (если instructor undefined — ставим fallback значения)
      const profileData: InstructorProfileData = {
        category: instructor?.instructionTypes?.[0] || '—',
        description: instructor?.description || '',
        experienceYears: Math.floor((instructor?.experienceInMonths || 0) / 12),
        name: instructor 
          ? [instructor.firstName, instructor.lastName].filter(Boolean).join(' ') || 'Инструктор'
          : 'Инструктор',
        rating: meta?.average ?? instructor?.rating?.rating ?? 0,
        ratingsDistribution: calculateRatingsDistribution(ratings),
        reviews: ratings.map((r) => mapReviewFromApi(r)),
        sport: instructor?.sports?.join(', ') || '—',
      };

      setData(profileData);
      
      // Если данные инструктора не пришли — устанавливаем ошибку (но не throw)
      if (!instructor) {
        setError('Данные инструктора временно недоступны');
      }
    } catch (error_) {
      const message = error_ instanceof Error ? error_.message : 'Ошибка загрузки профиля';
      setError(message);
      console.error('useInstructorProfile error:', error_);
    } finally {
      setIsLoading(false);
    }
  }, [instructorId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    data,
    error,
    isLoading,
    refetch: fetchProfile,
  };
}
