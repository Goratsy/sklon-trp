'use client';

import { useRouter } from 'next/navigation';
import { createContext, type ReactNode, useCallback, useEffect, useState } from 'react';

import type { Role } from '@/shared/api/types.gen';

import { api, clearAccessToken, setAccessToken } from '@/shared/api/client';

import type { AuthState, AuthTokens, LoginCredentials, RegisterClientData, User } from './types';

import { normalizeAuthError } from './common/error-messages';
import { authStorage } from './storage';
import { normalizePhoneNumber } from './utils';

interface AuthContextValue extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterClientData) => Promise<void>;
  registerTemporary: (phoneNumber: string) => Promise<void>;
  sendSmsCode: (
    phoneNumber: string,
    options?: { email?: string; firstName?: string },
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasRole: (role: Role | Role[]) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

/*
  Провайдер авторизации
  Управляет состоянием авторизации, токенами и пользователем
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    tokens: null,
    user: null,
  });

  // Загружает данные пользователя из API

  const loadUser = useCallback(async (): Promise<void> => {
    try {
      const result = await api.users.getCurrent();
      const user = 'data' in result ? result.data : null;
      const error = 'error' in result ? result.error : null;

      if (error || !user) {
        throw new Error(error ? String(error) : 'Не удалось загрузить данные пользователя');
      }

      setState((prev) => ({
        ...prev,
        isAuthenticated: true,
        isLoading: false,
        user: user as User,
      }));

      authStorage.setUser(user);
    } catch (error) {
      const isCorsError =
        error instanceof TypeError &&
        (error.message.includes('Failed to fetch') ||
          error.message.includes('CORS') ||
          error.message.includes('network'));

      if (isCorsError) {
        console.error('[Auth] ОШИБКА CORS: Не удалось загрузить данные пользователя');
        console.error('[Auth] Детали ошибки CORS:', {
          endpoint: '/api/users/current',
          issue: 'Preflight OPTIONS запрос не прошел или отсутствуют CORS заголовки',
          message: error instanceof Error ? error.message : String(error),
          solution: 'Бэкенд должен настроить CORS для эндпоинта /api/users/current',
          type: 'Нарушение политики CORS',
        });
      } else {
        console.error('[Auth] Ошибка загрузки пользователя:', error);
        if (error instanceof Error) {
          console.error('[Auth] Детали ошибки:', {
            message: error.message,
            name: error.name,
            stack: error.stack,
          });
        }
      }
      setState((prev) => ({
        ...prev,
        isLoading: false,
      }));
      throw error;
    }
  }, []);

  // Инициализация: проверка сохраненных токенов

  useEffect(() => {
    const initAuth = async (): Promise<void> => {
      const accessToken = authStorage.getAccessToken();
      const user = authStorage.getUser<User>();

      if (accessToken && !authStorage.isTokenExpired() && user) {
        setAccessToken(accessToken);
        setState({
          isAuthenticated: true,
          isLoading: false,
          tokens: {
            accessToken,
            refreshToken: authStorage.getRefreshToken() || undefined,
          },
          user,
        });
        // Загружаем актуальные данные пользователя
        await loadUser();
      } else {
        authStorage.clear();
        clearAccessToken();
        setState({
          isAuthenticated: false,
          isLoading: false,
          tokens: null,
          user: null,
        });
      }
    };

    void initAuth();
  }, [loadUser]);

  // Вход в систему

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));

        if (credentials.method !== 'phone-password' && credentials.method !== 'phone-sms') {
          throw new Error('Поддерживается только вход по телефону');
        }

        if (!credentials.phoneNumber) {
          throw new Error('Номер телефона обязателен');
        }

        const phoneNumber = normalizePhoneNumber(credentials.phoneNumber);

        // Для phone-sms используем SMS код, для phone-password - пароль
        const passwordOrCode =
          credentials.method === 'phone-sms' ? credentials.smsCode : credentials.password;

        if (!passwordOrCode) {
          throw new Error(
            credentials.method === 'phone-sms' ? 'SMS код обязателен' : 'Пароль обязателен',
          );
        }

        const result = await api.auth.login({
          query: {
            Password: passwordOrCode,
            PhoneNumber: phoneNumber,
          },
        });

        if ('error' in result && result.error) {
          const errorData = result.error;
          let errorMessage = 'Ошибка входа';

          if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData && typeof errorData === 'object') {
            const errorObj = errorData as Record<string, unknown>;

            // Обработка Problem Details for HTTP APIs (RFC 7807)
            if ('detail' in errorObj && errorObj.detail) {
              errorMessage = String(errorObj.detail);
            } else if ('title' in errorObj && errorObj.title) {
              errorMessage = String(errorObj.title);
            } else if ('message' in errorObj && errorObj.message) {
              errorMessage = String(errorObj.message);
            } else if ('error' in errorObj && errorObj.error) {
              errorMessage = String(errorObj.error);
            }
          }

          // Для SMS кода фильтруем сообщения о пароле и заглавных буквах
          if (credentials.method === 'phone-sms') {
            const lowerErrorMessage = errorMessage.toLowerCase();
            if (
              lowerErrorMessage.includes('парол') ||
              lowerErrorMessage.includes('password') ||
              lowerErrorMessage.includes('заглавн') ||
              lowerErrorMessage.includes('uppercase') ||
              lowerErrorMessage.includes('букв')
            ) {
              errorMessage = 'Код введен неверно';
            }
          }

          throw new Error(errorMessage);
        }

        const data = 'data' in result ? result.data : null;
        if (!data) {
          throw new Error('Ошибка входа. Сервер не вернул данные.');
        }

        const tokens: AuthTokens = {
          accessToken: data.accessToken,
          expiresInMinutes: data.expiresInMinutes,
          tokenType: data.tokenType,
        };

        setAccessToken(data.accessToken);
        authStorage.setAccessToken(data.accessToken);
        if (data.expiresInMinutes) {
          authStorage.setTokenExpiresAt(data.expiresInMinutes);
        }

        setState((prev) => ({
          ...prev,
          isAuthenticated: true,
          isLoading: false,
          tokens,
        }));

        try {
          await loadUser();
        } catch (loadError) {
          const isCorsError =
            loadError instanceof TypeError &&
            (loadError.message.includes('Failed to fetch') ||
              loadError.message.includes('CORS') ||
              loadError.message.includes('network'));

          if (isCorsError) {
            console.error(
              '[Auth] ОШИБКА CORS: Не удалось загрузить данные пользователя после входа',
            );
            console.error(
              '[Auth] Вход выполнен успешно, но данные пользователя не могут быть загружены из-за CORS',
            );
            console.error('[Auth] Бэкенд должен исправить CORS для: GET /api/users/current');
            console.error('[Auth] Пользователь аутентифицирован, но данные профиля недоступны');
          } else {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после входа:',
              loadError,
            );
            if (loadError instanceof Error) {
              console.error('[Auth] Детали ошибки загрузки:', {
                message: loadError.message,
                name: loadError.name,
                stack: loadError.stack,
              });
            }
          }
        }

        router.push('/');
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
        }));
        throw error;
      }
    },
    [loadUser, router],
  );

  // Регистрация клиента

  const register = useCallback(
    async (data: RegisterClientData): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));

        if (data.password !== data.confirmPassword) {
          throw new Error('Пароли не совпадают');
        }

        const phoneNumber = normalizePhoneNumber(data.phoneNumber);

        const genderMap: Record<string, 'Male' | 'Female' | 'NotStated'> = {
          female: 'Female',
          male: 'Male',
          'not-stated': 'NotStated',
        };

        const ageNumber = data.age ? Number.parseInt(data.age, 10) : undefined;
        if (data.age && (Number.isNaN(ageNumber!) || ageNumber! <= 0)) {
          throw new Error('Возраст должен быть положительным числом');
        }

        const queryParams: {
          Email: string;
          FirstName: string;
          LastName?: string;
          Password: string;
          PhoneNumber: string;
          Gender: 'Male' | 'Female' | 'NotStated';
          Age?: number;
        } = {
          Email: data.email.trim(),
          FirstName: data.firstName.trim(),
          Gender: genderMap[data.gender || 'not-stated'] || 'NotStated',
          Password: data.password,
          PhoneNumber: phoneNumber,
        };

        // Если есть отчество, добавляем его к фамилии через пробел
        if (data.lastName && data.lastName.trim()) {
          const lastNameWithMiddle =
            data.middleName && data.middleName.trim()
              ? `${data.lastName.trim()} ${data.middleName.trim()}`
              : data.lastName.trim();
          queryParams.LastName = lastNameWithMiddle;
        } else if (data.middleName && data.middleName.trim()) {
          // Если есть только отчество без фамилии, отправляем его как фамилию
          queryParams.LastName = data.middleName.trim();
        }

        if (ageNumber && ageNumber > 0) {
          queryParams.Age = ageNumber;
        }

        const result = await api.auth.registerClient({
          query: queryParams,
        });

        if ('error' in result && result.error) {
          // Используем normalizeAuthError для нормализации ошибок
          const normalizedError = normalizeAuthError(result.error, 'register');
          throw new Error(normalizedError.message);
        }

        if ('response' in result && !result.response.ok) {
          const response = result.response;
          let errorMessage = `Ошибка регистрации (${response.status})`;

          try {
            const text = await response.clone().text();
            if (text) {
              const json = JSON.parse(text);
              if (json.detail) errorMessage = json.detail;
              else if (json.title) errorMessage = json.title;
              else if (json.message) errorMessage = json.message;
            }
          } catch {
            // Игнорируем ошибки парсинга
          }

          throw new Error(errorMessage);
        }

        const response = 'data' in result ? result.data : null;
        if (!response) {
          throw new Error('Ошибка регистрации. Сервер не вернул данные.');
        }

        const tokens: AuthTokens = {
          accessToken: response.accessToken,
          expiresInMinutes: response.expiresInMinutes,
          tokenType: response.tokenType,
        };

        setAccessToken(response.accessToken);
        authStorage.setAccessToken(response.accessToken);
        if (response.expiresInMinutes) {
          authStorage.setTokenExpiresAt(response.expiresInMinutes);
        }

        setState((prev) => ({
          ...prev,
          isAuthenticated: true,
          isLoading: false,
          tokens,
        }));

        try {
          await loadUser();
        } catch (loadError) {
          const isCorsError =
            loadError instanceof TypeError &&
            (loadError.message.includes('Failed to fetch') ||
              loadError.message.includes('CORS') ||
              loadError.message.includes('network'));

          if (isCorsError) {
            console.error(
              '[Auth] ОШИБКА CORS: Не удалось загрузить данные пользователя после регистрации',
            );
            console.error(
              '[Auth] Регистрация выполнена успешно, но данные пользователя не могут быть загружены из-за CORS',
            );
            console.error('[Auth] Бэкенд должен исправить CORS для: GET /api/users/current');
            console.error('[Auth] Пользователь аутентифицирован, но данные профиля недоступны');
          } else {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после регистрации:',
              loadError,
            );
            if (loadError instanceof Error) {
              console.error('[Auth] Детали ошибки загрузки:', {
                message: loadError.message,
                name: loadError.name,
                stack: loadError.stack,
              });
            }
          }
        }

        router.push('/');
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
        }));
        throw error;
      }
    },
    [loadUser, router],
  );

  // Отправка SMS кода (для входа или регистрации)
  const sendSmsCode = useCallback(
    async (
      phoneNumber: string,
      options?: { email?: string; firstName?: string },
    ): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));
        const normalizedPhone = normalizePhoneNumber(phoneNumber);

        // Временно используем registerTemporary для отправки SMS
        // TODO: Добавить отдельный эндпоинт для отправки SMS кода
        const result = await api.auth.registerTemporary({
          query: {
            Email: options?.email || '',
            FirstName: options?.firstName || '',
            PhoneNumber: normalizedPhone,
          },
        });

        if ('error' in result && result.error) {
          // Используем normalizeAuthError для нормализации ошибок
          const normalizedError = normalizeAuthError(result.error, 'register');
          throw new Error(normalizedError.message);
        }
      } catch (error) {
        setState((prev) => ({ ...prev, isLoading: false }));
        throw error;
      } finally {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    },
    [],
  );

  // Временная регистрация (телефон + SMS)

  const registerTemporary = useCallback(
    async (phoneNumber: string): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));

        const result = await api.auth.registerTemporary({
          query: {
            Email: '',
            FirstName: '',
            PhoneNumber: phoneNumber,
          },
        });
        const response = 'data' in result ? result.data : null;
        const error = 'error' in result ? result.error : null;

        if (error || !response) {
          throw new Error('Ошибка регистрации');
        }

        const tokens: AuthTokens = {
          accessToken: response.accessToken,
          expiresInMinutes: response.expiresInMinutes,
          tokenType: response.tokenType,
        };

        setAccessToken(response.accessToken);
        authStorage.setAccessToken(response.accessToken);
        if (response.expiresInMinutes) {
          authStorage.setTokenExpiresAt(response.expiresInMinutes);
        }

        setState((prev) => ({
          ...prev,
          isAuthenticated: true,
          isLoading: false,
          tokens,
        }));

        try {
          await loadUser();
        } catch (loadError) {
          const isCorsError =
            loadError instanceof TypeError &&
            (loadError.message.includes('Failed to fetch') ||
              loadError.message.includes('CORS') ||
              loadError.message.includes('network'));

          if (isCorsError) {
            console.error(
              '[Auth] ОШИБКА CORS: Не удалось загрузить данные пользователя после временной регистрации',
            );
            console.error(
              '[Auth] Временная регистрация выполнена успешно, но данные пользователя не могут быть загружены из-за CORS',
            );
            console.error('[Auth] Бэкенд должен исправить CORS для: GET /api/users/current');
          } else {
            console.warn(
              '[Auth] Не удалось загрузить данные пользователя после временной регистрации:',
              loadError,
            );
          }
        }

        router.push('/');
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
        }));
        throw error;
      }
    },
    [loadUser, router],
  );

  // Выход из системы

  const logout = useCallback(async (): Promise<void> => {
    try {
      await api.auth.logout();
    } catch {
      // Игнорируем ошибки при выходе
    } finally {
      authStorage.clear();
      clearAccessToken();
      setState({
        isAuthenticated: false,
        isLoading: false,
        tokens: null,
        user: null,
      });
      router.push('/login');
    }
  }, [router]);

  // Обновление сессии через refresh токен

  const refreshSession = useCallback(async (): Promise<void> => {
    try {
      const refreshToken = authStorage.getRefreshToken();
      if (!refreshToken) {
        throw new Error('Нет refresh токена');
      }

      const result = await api.auth.refresh();
      const data = 'data' in result ? result.data : null;
      const error = 'error' in result ? result.error : null;

      if (error || !data) {
        throw new Error('Не удалось обновить сессию');
      }

      const tokens: AuthTokens = {
        accessToken: data.accessToken,
        expiresInMinutes: data.expiresInMinutes,
        tokenType: data.tokenType,
      };

      setAccessToken(data.accessToken);
      authStorage.setAccessToken(data.accessToken);
      if (data.expiresInMinutes) {
        authStorage.setTokenExpiresAt(data.expiresInMinutes);
      }

      setState((prev) => ({
        ...prev,
        tokens,
      }));
    } catch {
      await logout();
    }
  }, [logout]);

  // Проверка наличия роли у пользователя

  const hasRole = useCallback(
    (role: Role | Role[]): boolean => {
      const userRole = state.user?.role;
      if (!userRole) {
        return false;
      }

      if (Array.isArray(role)) {
        return role.includes(userRole);
      }

      return userRole === role;
    },
    [state.user],
  );

  const value: AuthContextValue = {
    ...state,
    hasRole,
    login,
    logout,
    refreshSession,
    register,
    registerTemporary,
    sendSmsCode,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
