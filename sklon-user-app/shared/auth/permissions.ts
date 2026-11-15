import type { Role } from '@/shared/api/types.gen';

import type { User } from './types';

/**
 * Разрешения в системе
 * Используются для проверки прав доступа вместо прямых проверок ролей
 */
export const PERMISSIONS = {
  // Ученики
  ASSIGN_STUDENTS: 'assign_students',

  // Бронирование
  BOOK_LESSONS: 'book_lessons',
  EDIT_ANY_SCHEDULE: 'edit_any_schedule',

  // Расписание инструктора
  EDIT_OWN_SCHEDULE: 'edit_own_schedule',

  MANAGE_ALL: 'manage_all',
  // Управление
  MANAGE_INSTRUCTORS: 'manage_instructors',
  MANAGE_USERS: 'manage_users',
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

/**
 * Конфигурация разрешений для ролей
 * Определяет, какие разрешения имеет каждая роль
 */
const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Admin: [
    PERMISSIONS.BOOK_LESSONS,
    PERMISSIONS.EDIT_ANY_SCHEDULE,
    PERMISSIONS.MANAGE_INSTRUCTORS,
    PERMISSIONS.MANAGE_USERS,
  ],
  Client: [PERMISSIONS.BOOK_LESSONS],
  Instructor: [
    PERMISSIONS.BOOK_LESSONS,
    PERMISSIONS.EDIT_OWN_SCHEDULE,
    PERMISSIONS.ASSIGN_STUDENTS,
  ],
  Owner: [
    PERMISSIONS.BOOK_LESSONS,
    PERMISSIONS.EDIT_ANY_SCHEDULE,
    PERMISSIONS.ASSIGN_STUDENTS,
    PERMISSIONS.MANAGE_INSTRUCTORS,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.MANAGE_ALL,
  ],
  WeakClient: [PERMISSIONS.BOOK_LESSONS],
};

/**
 * Проверяет, имеет ли пользователь указанное разрешение
 * @param user - Пользователь
 * @param permission - Разрешение для проверки
 * @param context - Контекст для проверки (например, ID инструктора для EDIT_OWN_SCHEDULE)
 */
export function hasPermission(
  user: User | null | undefined,
  permission: Permission,
  context?: { instructorId?: number },
): boolean {
  if (!user?.role) {
    return false;
  }

  const rolePermissions = ROLE_PERMISSIONS[user.role] || [];

  // Проверяем базовое разрешение
  if (!rolePermissions.includes(permission)) {
    return false;
  }

  // Специальная логика для редактирования расписания
  if (
    permission === PERMISSIONS.EDIT_OWN_SCHEDULE && // Открытые инструкторы могут редактировать свое расписание
    user.role === 'Instructor'
  ) {
    const isOpenInstructor = user.instructorType === 'Open' || user.instructorType === undefined;

    if (!isOpenInstructor) {
      return false; // Закрытые инструкторы не могут редактировать расписание
    }

    // Если указан ID инструктора, проверяем, что это сам пользователь
    if (context?.instructorId !== undefined) {
      return user.id === context.instructorId;
    }

    return true; // Может редактировать свое расписание
  }

  // Для всех остальных разрешений достаточно наличия в списке разрешений роли
  return true;
}

/**
 * Получает все разрешения пользователя
 */
export function getUserPermissions(user: User | null | undefined): Permission[] {
  if (!user?.role) {
    return [];
  }

  return ROLE_PERMISSIONS[user.role] || [];
}

/**
 * Проверяет, является ли пользователь инструктором
 */
export function isInstructor(user: User | null | undefined): boolean {
  return user?.role === 'Instructor';
}

/**
 * Проверяет, является ли пользователь открытым инструктором
 */
export function isOpenInstructor(user: User | null | undefined): boolean {
  if (!isInstructor(user) || !user) {
    return false;
  }
  return user.instructorType === 'Open' || user.instructorType === undefined;
}

/**
 * Проверяет, является ли пользователь закрытым инструктором
 */
export function isClosedInstructor(user: User | null | undefined): boolean {
  if (!isInstructor(user) || !user) {
    return false;
  }
  return user.instructorType === 'Closed';
}
