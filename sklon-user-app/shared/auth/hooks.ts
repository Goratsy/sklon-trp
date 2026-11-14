import { useContext } from 'react';

import type { RoleCheck } from './types';

import { AuthContext } from './context';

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
