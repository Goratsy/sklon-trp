'use client';

import { useCallback, useState } from 'react';

import { api } from '@/shared/api';

import type { AssignedLesson } from './types';

import { getAdminCurrentInstructorId, getInstructorIdFromPath } from './constants';
import { buildOrderCreateBody } from './orderCreate';

export interface UseCreateOrderFromAssignedOptions {
  assignedLessons: AssignedLesson[];
  instructorId: number | null | undefined;
  resortId: number | null | undefined;
  /** Вызывается в момент createOrder(), если передан — используется для получения актуального instructorId (например из sessionStorage) */
  getInstructorId?: () => number | null | undefined;
}

export interface UseCreateOrderFromAssignedResult {
  /** Создать заказ. Можно передать instructorId явно (как у инструктора передаётся user.id). */
  createOrder: (instructorIdOverride?: number) => Promise<number | null>;
  error: string | null;
  isCreating: boolean;
}

/**
 * Общая логика создания заказа из назначенных занятий (инструктор и админ).
 * Возвращает id созданного заказа или null при ошибке.
 */
export function useCreateOrderFromAssigned({
  assignedLessons,
  getInstructorId,
  instructorId,
  resortId,
}: UseCreateOrderFromAssignedOptions): UseCreateOrderFromAssignedResult {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createOrder = useCallback(async (instructorIdOverride?: number): Promise<number | null> => {
    if (assignedLessons.length === 0) {
      setError('Добавьте хотя бы одно занятие');
      return null;
    }
    // Источники id (тот же, что для расписания/описания): явный аргумент → getInstructorId → проп → storage → URL path
    let effectiveInstructorId: number | null =
      (instructorIdOverride != null && instructorIdOverride > 0 ? instructorIdOverride : null) ??
      (getInstructorId?.() ?? null) ??
      (instructorId != null && instructorId > 0 ? instructorId : null);
    if (effectiveInstructorId == null || effectiveInstructorId === 0) {
      const fromStorage = getAdminCurrentInstructorId();
      if (fromStorage != null) effectiveInstructorId = fromStorage;
    }
    if (effectiveInstructorId == null || effectiveInstructorId === 0) {
      const fromPath = getInstructorIdFromPath();
      if (fromPath != null) effectiveInstructorId = fromPath;
    }
    if (effectiveInstructorId == null || effectiveInstructorId === 0) {
      setError('Не указан инструктор');
      return null;
    }
    if (resortId == null || resortId === 0) {
      setError('Не указан курорт');
      return null;
    }

    setIsCreating(true);
    setError(null);

    try {
      const body = buildOrderCreateBody(assignedLessons, effectiveInstructorId, resortId);
      const result = await api.orders.create({ body });

      if ('data' in result && result.data?.id != null) {
        return result.data.id;
      }
      setError('Не удалось создать заказ');
      return null;
    } catch (error_) {
      let errorMessage = 'Ошибка при создании заказа';
      if (error_ && typeof error_ === 'object' && 'error' in error_) {
        const apiError = (error_ as { error: unknown }).error;
        if (typeof apiError === 'object' && apiError !== null) {
          if ('detail' in apiError && typeof (apiError as { detail?: string }).detail === 'string') {
            errorMessage = (apiError as { detail: string }).detail;
          } else if ('message' in apiError && typeof (apiError as { message?: string }).message === 'string') {
            errorMessage = (apiError as { message: string }).message;
          }
        } else if (typeof apiError === 'string') {
          errorMessage = apiError;
        }
      } else if (error_ instanceof Error) {
        errorMessage = error_.message;
      }
      setError(errorMessage);
      return null;
    } finally {
      setIsCreating(false);
    }
  }, [assignedLessons, instructorId, resortId, getInstructorId]);

  return {
    createOrder,
    error,
    isCreating,
  };
}
