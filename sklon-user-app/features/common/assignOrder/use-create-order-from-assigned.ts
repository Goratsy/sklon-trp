'use client';

import { useCallback, useState } from 'react';

import { api } from '@/shared/api';

import type { AssignedLesson } from './types';

import { getAdminCurrentInstructorId, getInstructorIdFromPath } from './constants';
import { buildOrderCreateBody } from './order-create';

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
  /** Очистить сообщение об ошибке (для закрытия плашки) */
  clearError: () => void;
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

  const createOrder = useCallback(
    async (instructorIdOverride?: number): Promise<number | null> => {
      if (assignedLessons.length === 0) {
        setError('Добавьте хотя бы одно занятие');
        return null;
      }
      // Источники id (тот же, что для расписания/описания): явный аргумент → getInstructorId → проп → storage → URL path
      let effectiveInstructorId: number | null =
        (instructorIdOverride != null && instructorIdOverride > 0 ? instructorIdOverride : null) ??
        getInstructorId?.() ??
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
        // Swagger: POST /api/orders — body OrderCreateRequest (instructorId, resortId, lessons); ответ 200 — OrderResponse (id)
        const body = buildOrderCreateBody(assignedLessons, effectiveInstructorId, resortId);
        const result = await api.orders.create({ body });

        // Клиент при 4xx/5xx возвращает { error, request, response } без data
        if ('error' in result && result.error) {
          const err = result.error as Record<string, unknown> | string;
          const msg =
            typeof err === 'string'
              ? err
              : err &&
                  typeof err === 'object' &&
                  typeof (err as { detail?: string }).detail === 'string'
                ? (err as { detail: string }).detail
                : err &&
                    typeof err === 'object' &&
                    typeof (err as { message?: string }).message === 'string'
                  ? (err as { message: string }).message
                  : 'Не удалось создать заказ';
          setError(msg);
          return null;
        }
        // Успех: ответ 200, body — OrderResponse с полем id
        const data = (result as { data?: { id?: number } }).data;
        const orderId = data?.id != null ? data.id : null;
        if (orderId != null) return orderId;
        setError('Не удалось создать заказ');
        return null;
      } catch (error_) {
        let errorMessage = 'Ошибка при создании заказа';
        if (error_ && typeof error_ === 'object' && 'error' in error_) {
          const apiError = (error_ as { error: unknown }).error;
          if (typeof apiError === 'object' && apiError !== null) {
            if (
              'detail' in apiError &&
              typeof (apiError as { detail?: string }).detail === 'string'
            ) {
              errorMessage = (apiError as { detail: string }).detail;
            } else if (
              'message' in apiError &&
              typeof (apiError as { message?: string }).message === 'string'
            ) {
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
    },
    [assignedLessons, instructorId, resortId, getInstructorId],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    clearError,
    createOrder,
    error,
    isCreating,
  };
}
