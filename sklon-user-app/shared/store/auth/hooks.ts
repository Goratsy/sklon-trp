import { useContext, useMemo } from 'react';

import type { RoleCheck } from './types';

import { AuthContext } from './context';
import { hasPermission, type Permission } from './permissions';
import { isClosedInstructor, isInstructor, isOpenInstructor } from './permissions';

/**
 * Хук для работы с авторизацией
 * @throws {Error} Если используется вне AuthProvider
 */
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}

/**
 * Хук для проверки роли пользователя
 * @param role - Роль или массив ролей для проверки
 * @returns true если пользователь имеет указанную роль
 */
export function useRole(role: RoleCheck): boolean {
  const { hasRole, user } = useAuth();

  if (typeof role === 'function') {
    return role(user?.role);
  }

  if (Array.isArray(role)) {
    return hasRole(role);
  }

  return hasRole(role);
}

/**
 * Хук для проверки авторизации
 * @returns true если пользователь авторизован
 */
export function useIsAuthenticated(): boolean {
  const { isAuthenticated } = useAuth();
  return isAuthenticated;
}

/**
 * Хук для получения текущего пользователя
 * @returns Данные пользователя или null
 */
export function useUser() {
  const { user } = useAuth();
  return user;
}

/**
 * Хук для проверки разрешения пользователя
 * Основной способ проверки прав доступа в приложении
 *
 * @param permission - Разрешение для проверки
 * @param context - Контекст для проверки (например, { instructorId: 123 } для проверки своего расписания)
 *
 * @example
 * ```tsx
 * import { usePermission, PERMISSIONS } from '@/shared/auth';
 *
 * const canEdit = usePermission(PERMISSIONS.EDIT_OWN_SCHEDULE, { instructorId: 123 });
 * const canBook = usePermission(PERMISSIONS.BOOK_LESSONS);
 * ```
 */
export function usePermission(
  permission: Permission,
  context?: { instructorId?: number },
): boolean {
  const { user } = useAuth();
  return useMemo(() => hasPermission(user, permission, context), [user, permission, context]);
}

/**
 * Хук для проверки, является ли пользователь инструктором
 */
export function useIsInstructor(): boolean {
  const { user } = useAuth();
  return isInstructor(user);
}

/**
 * Хук для проверки, является ли пользователь открытым инструктором
 */
export function useIsOpenInstructor(): boolean {
  const { user } = useAuth();
  return isOpenInstructor(user);
}

/**
 * Хук для проверки, является ли пользователь закрытым инструктором
 */
export function useIsClosedInstructor(): boolean {
  const { user } = useAuth();
  return isClosedInstructor(user);
}

/**
 * Хук для обновления данных пользователя
 * @returns Функция для обновления пользователя
 */
export function useSetUser() {
  const { setUser } = useAuth();
  return setUser;
}

/**
 * Хук для частичного обновления данных пользователя
 * @returns Функция для частичного обновления пользователя
 */
export function useUpdateUser() {
  const { updateUser } = useAuth();
  return updateUser;
}

/**
 * Хук для установки состояния загрузки
 * @returns Функция для установки состояния загрузки
 */
export function useSetLoading() {
  const { setLoading } = useAuth();
  return setLoading;
}

/**
 * Хук для установки статуса авторизации
 * @returns Функция для установки статуса авторизации
 */
export function useSetAuthenticated() {
  const { setAuthenticated } = useAuth();
  return setAuthenticated;
}

/**
 * Хук для установки токенов
 * @returns Функция для установки токенов
 */
export function useSetTokens() {
  const { setTokens } = useAuth();
  return setTokens;
}

/**
 * Хук для сброса состояния авторизации
 * @returns Функция для сброса состояния
 */
export function useResetAuth() {
  const { resetAuth } = useAuth();
  return resetAuth;
}
