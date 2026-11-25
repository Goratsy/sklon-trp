import type { Role } from '@/shared/api/types.gen';

// Типы авторизации

export type AuthMethod = 'phone-password' | 'phone-sms' | 'email-password';

/**
 * Тип инструктора
 * - Open: открытый инструктор - может редактировать свое расписание самостоятельно
 * - Closed: закрытый инструктор - не может редактировать расписание самостоятельно, это делает администратор
 */
export type InstructorType = 'Open' | 'Closed';

// Данные пользователя

export interface User {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  role?: Role;
  /**
   * Тип инструктора (только для роли Instructor)
   * Если не указано, считается открытым инструктором по умолчанию
   */
  instructorType?: InstructorType;
  /**
   * Аккредитован ли инструктор (только для роли Instructor)
   * Если не указано, считается неаккредитованным по умолчанию
   */
  isAccredited?: boolean;
}

// Токены авторизации

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresInMinutes?: number;
  tokenType?: string;
}

// Состояние авторизации

export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Данные для входа

export interface LoginCredentials {
  phoneNumber?: string;
  email?: string;
  password?: string;
  smsCode?: string;
  method: AuthMethod;
  approvalId?: string;
}

// Данные для регистрации клиента

export interface RegisterClientData {
  firstName: string;
  lastName?: string;
  middleName?: string;
  email?: string;
  phoneNumber: string;
  password?: string;
  confirmPassword?: string;
  gender?: string;
  age?: string;
  approvalId?: string;
}

// Данные для временной регистрации

export interface RegisterTemporaryData {
  phoneNumber: string;
}

// Проверка роли пользователя
export type RoleCheck = Role | Role[] | ((role: Role | undefined) => boolean);
