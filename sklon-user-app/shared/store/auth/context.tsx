'use client';

import { useRouter } from 'next/navigation';
import { createContext, type ReactNode, useCallback, useEffect, useState } from 'react';

import type { Role } from '@/shared/api/types.gen';

import { api, clearAccessToken, getApiClient, setAccessToken } from '@/shared/api';

import type { AuthState, AuthTokens, LoginCredentials, RegisterClientData, User } from './types';

import { normalizeAuthError } from './common/error-messages';
import { authStorage } from './storage';
import { normalizePhoneNumber } from './utils';
import {
  getTimeUntilRefresh,
  isRefreshRequestUrl,
  refreshAccessToken,
  shouldRefreshToken,
} from './utils/token-refresh';

/**
 * Определяет URL по умолчанию для роли пользователя после авторизации
 */
function getDefaultUrlForRole(role?: Role): string {
  switch (role) {
    case 'Admin':
    case 'Owner': {
      return '/admin';
    }
    case 'Instructor': {
      return '/instructor';
    }
    case 'Client': {
      return '/client';
    }
    default: {
      return '/';
    }
  }
}

interface AuthContextValue extends AuthState {
  login: (credentials: LoginCredentials, redirectURL?: string) => Promise<void>;
  register: (data: RegisterClientData) => Promise<void>;
  registerTemporary: (phoneNumber: string) => Promise<void>;
  sendSmsCode: (
    phoneNumber: string,
    options?: { email?: string; firstName?: string },
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  hasRole: (role: Role | Role[]) => boolean;
  setUser: (user: User | null) => void;
  updateUser: (userData: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
  setTokens: (tokens: AuthTokens | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  resetAuth: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    tokens: null,
    user: null,
  });

  const loadUser = useCallback(async (): Promise<void> => {
    try {
      const result = await api.users.getCurrent();
      const user = 'data' in result ? result.data : null;
      const error = 'error' in result ? result.error : null;

      if (error || !user) {
        const errorMessage = error ? String(error) : 'Не удалось загрузить данные пользователя';
        const isCorsError =
          errorMessage.includes('Failed to fetch') ||
          errorMessage.includes('CORS') ||
          errorMessage.includes('network');

        if (isCorsError && process.env.NODE_ENV === 'development') {
          console.warn('[Auth] CORS: Не удалось загрузить данные пользователя');
        } else if (!isCorsError) {
          console.error('[Auth] Ошибка загрузки пользователя:', errorMessage);
        }
        setState((prev) => ({
          ...prev,
          isLoading: false,
        }));
        return;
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

      if (isCorsError && process.env.NODE_ENV === 'development') {
        console.warn('[Auth] CORS: Не удалось загрузить данные пользователя');
      } else if (!isCorsError) {
        console.error('[Auth] Ошибка загрузки пользователя:', error);
      }
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  // Перехват 401: обновляем токен и повторяем запрос (нужно установить до любых запросов)
  useEffect(() => {
    const client = getApiClient();
    const baseFetch = globalThis.fetch;
    client.setConfig({
      fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
        let res = await baseFetch(input, init);
        const url =
          typeof input === 'string' ? input : input instanceof Request ? input.url : String(input);
        if (res.status === 401 && !isRefreshRequestUrl(url)) {
          try {
            const newToken = await refreshAccessToken();
            const newHeaders = new Headers(init?.headers);
            newHeaders.set('Authorization', `Bearer ${newToken}`);
            res = await baseFetch(input, { ...init, headers: newHeaders });
          } catch {
            // refresh не удался — возвращаем исходный 401
          }
        }
        return res;
      },
    });
  }, []);

  useEffect(() => {
    const initAuth = async (): Promise<void> => {
      const accessToken = authStorage.getAccessToken();
      const user = authStorage.getUser<User>();
      const refreshToken = authStorage.getRefreshToken();

      // Есть валидный токен и пользователь — восстанавливаем сессию
      if (accessToken && !authStorage.isTokenExpired() && user) {
        setAccessToken(accessToken);
        setState({
          isAuthenticated: true,
          isLoading: false,
          tokens: {
            accessToken,
            refreshToken: refreshToken || undefined,
          },
          user,
        });
        try {
          await loadUser();
        } catch (loadError) {
          const isCorsError =
            loadError instanceof TypeError &&
            (loadError.message.includes('Failed to fetch') ||
              loadError.message.includes('CORS') ||
              loadError.message.includes('network'));

          if (isCorsError && process.env.NODE_ENV === 'development') {
            console.warn('[Auth] CORS: Не удалось загрузить данные пользователя при инициализации');
          } else if (!isCorsError) {
            console.error('[Auth] Ошибка загрузки пользователя при инициализации:', loadError);
          }
        }
        return;
      }

      // Токен истёк — пробуем обновить сессию (refresh token может жить в httpOnly cookie)
      if (!accessToken || authStorage.isTokenExpired()) {
        if (accessToken) {
          setAccessToken(accessToken);
        }
        try {
          const newToken = await refreshAccessToken();
          authStorage.setAccessToken(newToken);
          const restoredUser = authStorage.getUser<User>();
          setState({
            isAuthenticated: true,
            isLoading: false,
            tokens: {
              accessToken: newToken,
              refreshToken: refreshToken || undefined,
            },
            user: restoredUser,
          });
          await loadUser();
        } catch {
          authStorage.clear();
          clearAccessToken();
          setState({
            isAuthenticated: false,
            isLoading: false,
            tokens: null,
            user: null,
          });
        }
        return;
      }

      // Нет валидной сессии — очищаем
      authStorage.clear();
      clearAccessToken();
      setState({
        isAuthenticated: false,
        isLoading: false,
        tokens: null,
        user: null,
      });
    };

    void initAuth();
  }, [loadUser]);

  const login = useCallback(
    async (credentials: LoginCredentials, redirectURL?: string): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));

        if (credentials.method !== 'phone-password' && credentials.method !== 'phone-sms') {
          throw new Error('Поддерживается только вход по телефону');
        }

        // Для phone-sms проверяем наличие телефона
        if (credentials.method === 'phone-sms' && !credentials.phoneNumber) {
          throw new Error('Номер телефона обязателен');
        }

        // Для phone-sms с approvalId используем loginClient, иначе используем обычный login
        if (credentials.method === 'phone-sms' && credentials.approvalId) {
          if (!credentials.phoneNumber) {
            throw new Error('Номер телефона обязателен');
          }

          const phoneNumber = normalizePhoneNumber(credentials.phoneNumber);

          // Используем loginClient для клиентов с подтверждением телефона
          const result = await api.auth.loginClient({
            body: {
              approvalId: credentials.approvalId,
              phoneNumber: phoneNumber,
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

              // Проверяем на ошибку 403 с errorCode device_not_confirmed
              if (
                'errorCode' in errorObj &&
                errorObj.errorCode === 'device_not_confirmed' &&
                credentials.phoneNumber
              ) {
                // Перенаправляем на страницу подтверждения
                router.push(
                  `/verify-phone?phone=${encodeURIComponent(credentials.phoneNumber)}&mode=login`,
                );
                throw new Error('Требуется подтверждение телефона');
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
          const rt = (data as { refreshToken?: string }).refreshToken;
          if (rt) authStorage.setRefreshToken(rt);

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

            if (isCorsError && process.env.NODE_ENV === 'development') {
              console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
            } else if (!isCorsError) {
              console.error(
                '[Auth] Не удалось загрузить данные пользователя после входа:',
                loadError,
              );
            }
          }

          let currentUser: User | null = null;
          try {
            await loadUser();
            currentUser = authStorage.getUser<User>();
          } catch (loadError) {
            const isCorsError =
              loadError instanceof TypeError &&
              (loadError.message.includes('Failed to fetch') ||
                loadError.message.includes('CORS') ||
                loadError.message.includes('network'));

            if (isCorsError && process.env.NODE_ENV === 'development') {
              console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
            } else if (!isCorsError) {
              console.error(
                '[Auth] Не удалось загрузить данные пользователя после входа:',
                loadError,
              );
            }
          }

          // Всегда редиректим на главную страницу для роли пользователя
          const defaultUrl = getDefaultUrlForRole(currentUser?.role);
          const returnUrl = sessionStorage.getItem('returnUrl');

          router.push(redirectURL || returnUrl || defaultUrl);

          // Очищаем returnUrl если он был установлен, но не используем его
          if (returnUrl) {
            sessionStorage.removeItem('returnUrl');
          }
          return;
        }

        // Для phone-password используем login с body вместо query
        // После обновления API login принимает body с LoginRequest (password и email)
        // Для phone-sms без approvalId нужно создать approvalId и использовать loginClient
        if (credentials.method === 'phone-password') {
          const password = credentials.password;

          if (!password) {
            throw new Error('Пароль обязателен');
          }

          // Для инструкторов используем email, а не телефон
          const email = credentials.email;
          if (!email) {
            throw new Error('Email обязателен для входа инструктора');
          }

          const result = await api.auth.login({
            body: {
              email: email,
              password: password,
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

              // Проверяем на ошибку 403 с errorCode device_not_confirmed
              if (
                'errorCode' in errorObj &&
                errorObj.errorCode === 'device_not_confirmed' &&
                credentials.phoneNumber
              ) {
                // Перенаправляем на страницу подтверждения
                router.push(
                  `/verify-phone?phone=${encodeURIComponent(credentials.phoneNumber)}&mode=login`,
                );
                throw new Error('Требуется подтверждение телефона');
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
          const rtPw = (data as { refreshToken?: string }).refreshToken;
          if (rtPw) authStorage.setRefreshToken(rtPw);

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

            if (isCorsError && process.env.NODE_ENV === 'development') {
              console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
            } else if (!isCorsError) {
              console.error(
                '[Auth] Не удалось загрузить данные пользователя после входа:',
                loadError,
              );
            }
          }

          let currentUser: User | null = null;
          try {
            await loadUser();
            currentUser = authStorage.getUser<User>();
          } catch (loadError) {
            const isCorsError =
              loadError instanceof TypeError &&
              (loadError.message.includes('Failed to fetch') ||
                loadError.message.includes('CORS') ||
                loadError.message.includes('network'));

            if (isCorsError && process.env.NODE_ENV === 'development') {
              console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
            } else if (!isCorsError) {
              console.error(
                '[Auth] Не удалось загрузить данные пользователя после входа:',
                loadError,
              );
            }
          }

          // Всегда редиректим на главную страницу для роли пользователя
          const defaultUrl = getDefaultUrlForRole(currentUser?.role);
          const returnUrl = sessionStorage.getItem('returnUrl');

          router.push(redirectURL || returnUrl || defaultUrl);

          // Очищаем returnUrl если он был установлен, но не используем его
          if (returnUrl) {
            sessionStorage.removeItem('returnUrl');
          }
          return;
        }

        // Для phone-sms без approvalId нужно создать approvalId и использовать loginClient
        if (!credentials.phoneNumber) {
          throw new Error('Номер телефона обязателен');
        }

        const phoneNumber = normalizePhoneNumber(credentials.phoneNumber);
        const smsCode = credentials.smsCode;

        if (!smsCode) {
          throw new Error('SMS код обязателен');
        }

        // Создаем approvalId для SMS входа
        const createResult = await api.auth.phoneApprovals.create({
          body: {
            phoneNumber: phoneNumber,
          },
        });

        if ('error' in createResult && createResult.error) {
          const errorData = createResult.error;
          let errorMessage = 'Не удалось создать подтверждение телефона';

          if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData && typeof errorData === 'object') {
            const errorObj = errorData as Record<string, unknown>;
            if ('detail' in errorObj && errorObj.detail) {
              errorMessage = String(errorObj.detail);
            } else if ('message' in errorObj && errorObj.message) {
              errorMessage = String(errorObj.message);
            }
          }

          throw new Error(errorMessage);
        }

        const approvalId = 'data' in createResult ? createResult.data : undefined;

        if (!approvalId) {
          throw new Error('Не удалось получить ID подтверждения телефона');
        }

        // Подтверждаем SMS код
        const approveResult = await api.auth.phoneApprovals.approve({
          body: {
            approvalCode: Number.parseInt(smsCode, 10),
            approvalId: approvalId,
            phoneNumber: phoneNumber,
          },
        });

        if ('error' in approveResult && approveResult.error) {
          const errorData = approveResult.error;
          let errorMessage = 'Неверный код';

          if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData && typeof errorData === 'object') {
            const errorObj = errorData as Record<string, unknown>;
            if ('detail' in errorObj && errorObj.detail) {
              errorMessage = String(errorObj.detail);
            } else if ('message' in errorObj && errorObj.message) {
              errorMessage = String(errorObj.message);
            }
          }

          throw new Error(errorMessage);
        }

        // Используем loginClient после подтверждения кода
        // phoneNumber уже определен выше в этом блоке
        const result = await api.auth.loginClient({
          body: {
            approvalId: approvalId,
            phoneNumber: phoneNumber, // phoneNumber уже проверен и нормализован выше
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
        const rtSms = (data as { refreshToken?: string }).refreshToken;
        if (rtSms) authStorage.setRefreshToken(rtSms);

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

          if (isCorsError && process.env.NODE_ENV === 'development') {
            console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
          } else if (!isCorsError) {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после входа:',
              loadError,
            );
          }
        }

        let currentUser: User | null = null;
        try {
          await loadUser();
          currentUser = authStorage.getUser<User>();
        } catch (loadError) {
          const isCorsError =
            loadError instanceof TypeError &&
            (loadError.message.includes('Failed to fetch') ||
              loadError.message.includes('CORS') ||
              loadError.message.includes('network'));

          if (isCorsError && process.env.NODE_ENV === 'development') {
            console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
          } else if (!isCorsError) {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после входа:',
              loadError,
            );
          }
        }

        // Всегда редиректим на главную страницу для роли пользователя
        const defaultUrl = getDefaultUrlForRole(currentUser?.role);
        const returnUrl = sessionStorage.getItem('returnUrl');

        router.push(redirectURL || returnUrl || defaultUrl);

        // Очищаем returnUrl если он был установлен, но не используем его
        if (returnUrl) {
          sessionStorage.removeItem('returnUrl');
        }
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

  const register = useCallback(
    async (data: RegisterClientData): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));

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

        const bodyParams: {
          firstName: string;
          lastName?: string | null;
          email?: string;
          age?: number | null;
          gender?: 'Male' | 'Female' | 'NotStated';
          phoneNumber: string;
          approvalId?: string;
        } = {
          firstName: data.firstName.trim(),
          phoneNumber: phoneNumber,
        };

        // Добавляем approvalId если он передан
        if (data.approvalId) {
          bodyParams.approvalId = data.approvalId;
        }

        if (data.email && data.email.trim()) {
          bodyParams.email = data.email.trim();
        }

        if (data.gender) {
          bodyParams.gender = genderMap[data.gender] || 'NotStated';
        }

        if (ageNumber && ageNumber > 0) {
          bodyParams.age = ageNumber;
        }

        // Если есть отчество, добавляем его к фамилии через пробел
        if (data.lastName && data.lastName.trim()) {
          const lastNameWithMiddle =
            data.middleName && data.middleName.trim()
              ? `${data.lastName.trim()} ${data.middleName.trim()}`
              : data.lastName.trim();
          bodyParams.lastName = lastNameWithMiddle;
        } else if (data.middleName && data.middleName.trim()) {
          // Если есть только отчество без фамилии, отправляем его как фамилию
          bodyParams.lastName = data.middleName.trim();
        }

        let result;
        try {
          result = await api.auth.registerClient({
            body: bodyParams,
          });
        } catch (fetchError) {
          // Обработка CORS и сетевых ошибок при регистрации
          const errorMessage =
            fetchError instanceof Error ? fetchError.message : 'Ошибка регистрации';
          const lowerErrorMessage = errorMessage.toLowerCase();

          if (
            lowerErrorMessage.includes('cors') ||
            lowerErrorMessage.includes('blocked by cors') ||
            lowerErrorMessage.includes('failed to fetch') ||
            lowerErrorMessage.includes('network') ||
            fetchError instanceof TypeError
          ) {
            // Это CORS ошибка - показываем понятное сообщение
            throw new Error(
              'Ошибка регистрации. Проверьте подключение к интернету или попробуйте позже.',
            );
          }
          // Для других ошибок пробрасываем дальше
          throw fetchError;
        }

        if ('error' in result && result.error) {
          const errorData = result.error;
          let errorMessage = 'Ошибка регистрации';

          if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData && typeof errorData === 'object') {
            const errorObj = errorData as Record<string, unknown>;
            if ('detail' in errorObj && errorObj.detail) {
              errorMessage = String(errorObj.detail);
            } else if ('title' in errorObj && errorObj.title) {
              errorMessage = String(errorObj.title);
            } else if ('message' in errorObj && errorObj.message) {
              errorMessage = String(errorObj.message);
            }
          }

          // Проверяем на ошибки сервера (500)
          const lowerErrorMessage = errorMessage.toLowerCase();
          if (
            lowerErrorMessage.includes('500') ||
            lowerErrorMessage.includes('internal server error') ||
            lowerErrorMessage.includes('server error')
          ) {
            errorMessage = 'Ошибка сервера. Попробуйте позже.';
          }

          throw new Error(errorMessage);
        }

        if ('response' in result && !result.response.ok) {
          const response = result.response;
          let errorMessage = `Ошибка регистрации (${response.status})`;

          // Для ошибок сервера показываем понятное сообщение
          if (response.status >= 500) {
            // Проверяем, это CORS ошибка или реальная 500
            try {
              const text = await response.clone().text();
              if (text) {
                const json = JSON.parse(text);
                if (json.detail) errorMessage = String(json.detail);
                else if (json.title) errorMessage = String(json.title);
                else if (json.message) errorMessage = String(json.message);
              }
            } catch {
              // Если не удалось прочитать текст - это может быть CORS
              errorMessage =
                'Ошибка регистрации. Проверьте подключение к интернету или попробуйте позже.';
            }
          } else {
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
        const rtReg = (response as { refreshToken?: string }).refreshToken;
        if (rtReg) authStorage.setRefreshToken(rtReg);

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

          if (isCorsError && process.env.NODE_ENV === 'development') {
            console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после регистрации');
          } else if (!isCorsError) {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после регистрации:',
              loadError,
            );
          }
        }

        let currentUser: User | null = null;
        try {
          await loadUser();
          currentUser = authStorage.getUser<User>();
        } catch (loadError) {
          const isCorsError =
            loadError instanceof TypeError &&
            (loadError.message.includes('Failed to fetch') ||
              loadError.message.includes('CORS') ||
              loadError.message.includes('network'));

          if (isCorsError && process.env.NODE_ENV === 'development') {
            console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
          } else if (!isCorsError) {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после входа:',
              loadError,
            );
          }
        }

        // Всегда редиректим на главную страницу для роли пользователя
        const defaultUrl = getDefaultUrlForRole(currentUser?.role);
        router.push(defaultUrl);
        // Очищаем returnUrl если он был установлен, но не используем его
        const returnUrl = sessionStorage.getItem('returnUrl');
        if (returnUrl) {
          sessionStorage.removeItem('returnUrl');
        }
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

  const sendSmsCode = useCallback(
    async (
      phoneNumber: string,
      // options?: { email?: string; firstName?: string },
    ): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));
        const normalizedPhone = normalizePhoneNumber(phoneNumber);

        const result = await api.auth.phoneApprovals.create({
          body: {
            phoneNumber: normalizedPhone,
          },
        });

        if ('error' in result && result.error) {
          const normalizedError = normalizeAuthError(result.error, 'register');
          throw new Error(normalizedError.message);
        }

        // Сохраняем approvalId для использования при подтверждении кода
        // Также сохраняем время создания для проверки минимальной задержки
        const approvalIdValue = 'data' in result ? result.data : null;
        if (approvalIdValue && typeof approvalIdValue === 'string') {
          sessionStorage.setItem('phoneApprovalId', approvalIdValue);
          sessionStorage.setItem('phoneApprovalIdCreatedAt', Date.now().toString());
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

  const registerTemporary = useCallback(
    async (phoneNumber: string): Promise<void> => {
      try {
        setState((prev) => ({ ...prev, isLoading: true }));

        const normalizedPhone = normalizePhoneNumber(phoneNumber);

        const createResult = await api.auth.phoneApprovals.create({
          body: {
            phoneNumber: normalizedPhone,
          },
        });

        if ('error' in createResult && createResult.error) {
          throw new Error('Ошибка создания подтверждения телефона');
        }

        const approvalId = 'data' in createResult ? createResult.data : undefined;

        const loginResult = await api.auth.loginClient({
          body: {
            approvalId: approvalId,
            phoneNumber: normalizedPhone,
          },
        });

        if ('error' in loginResult && loginResult.error) {
          const errorData = loginResult.error;
          let errorMessage = 'Ошибка входа';

          if (typeof errorData === 'string') {
            errorMessage = errorData;
          } else if (errorData && typeof errorData === 'object') {
            const errorObj = errorData as Record<string, unknown>;
            if ('detail' in errorObj && errorObj.detail) {
              errorMessage = String(errorObj.detail);
            } else if ('title' in errorObj && errorObj.title) {
              errorMessage = String(errorObj.title);
            } else if ('message' in errorObj && errorObj.message) {
              errorMessage = String(errorObj.message);
            }
          }

          throw new Error(errorMessage);
        }

        const data = 'data' in loginResult ? loginResult.data : null;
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
        const rtTemp = (data as { refreshToken?: string }).refreshToken;
        if (rtTemp) authStorage.setRefreshToken(rtTemp);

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

          if (isCorsError && process.env.NODE_ENV === 'development') {
            console.warn(
              '[Auth] CORS: Не удалось загрузить данные пользователя после временной регистрации',
            );
          } else if (!isCorsError) {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после временной регистрации:',
              loadError,
            );
          }
        }

        let currentUser: User | null = null;
        try {
          await loadUser();
          currentUser = authStorage.getUser<User>();
        } catch (loadError) {
          const isCorsError =
            loadError instanceof TypeError &&
            (loadError.message.includes('Failed to fetch') ||
              loadError.message.includes('CORS') ||
              loadError.message.includes('network'));

          if (isCorsError && process.env.NODE_ENV === 'development') {
            console.warn('[Auth] CORS: Не удалось загрузить данные пользователя после входа');
          } else if (!isCorsError) {
            console.error(
              '[Auth] Не удалось загрузить данные пользователя после входа:',
              loadError,
            );
          }
        }

        // Всегда редиректим на главную страницу для роли пользователя
        const defaultUrl = getDefaultUrlForRole(currentUser?.role);
        router.push(defaultUrl);
        // Очищаем returnUrl если он был установлен, но не используем его
        const returnUrl = sessionStorage.getItem('returnUrl');
        if (returnUrl) {
          sessionStorage.removeItem('returnUrl');
        }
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
        const errorMessage =
          error && typeof error === 'object' && 'detail' in error
            ? String(error.detail)
            : 'Не удалось обновить сессию';
        throw new Error(errorMessage);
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
      const rtRefresh = (data as { refreshToken?: string }).refreshToken;
      if (rtRefresh) authStorage.setRefreshToken(rtRefresh);

      setState((prev) => ({
        ...prev,
        tokens,
      }));
    } catch (error) {
      // Если не удалось обновить токен, выходим из системы
      console.error('[Auth] Ошибка обновления токена:', error);
      await logout();
    }
  }, [logout]);

  // Автоматическое обновление токена перед истечением
  useEffect(() => {
    // Для cookie-based refresh достаточно факта аутентификации.
    if (!state.isAuthenticated) {
      return;
    }

    let timeoutId: NodeJS.Timeout | null = null;

    const scheduleTokenRefresh = (): void => {
      // Очищаем предыдущий таймер если он есть
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      const timeUntilRefresh = getTimeUntilRefresh();

      if (timeUntilRefresh === null) {
        // Токен уже истек, обновляем немедленно
        if (shouldRefreshToken()) {
          refreshAccessToken().catch((error) => {
            console.error('[Auth] Ошибка автоматического обновления токена:', error);
          });
        }
        return;
      }

      // Планируем обновление токена
      timeoutId = setTimeout(() => {
        if (shouldRefreshToken()) {
          refreshAccessToken()
            .then(() => {
              // Планируем следующее обновление после успешного обновления
              scheduleTokenRefresh();
            })
            .catch((error) => {
              console.error('[Auth] Ошибка автоматического обновления токена:', error);
            });
        } else {
          // Если токен не нужно обновлять, планируем следующую проверку
          scheduleTokenRefresh();
        }
      }, timeUntilRefresh);
    };

    scheduleTokenRefresh();

    // При возврате на вкладку проверяем токен (таймеры в фоне могут троттлиться)
    const onVisibilityChange = (): void => {
      if (document.visibilityState === 'visible' && shouldRefreshToken()) {
        refreshAccessToken()
          .then(() => scheduleTokenRefresh())
          .catch((error) => {
            console.error('[Auth] Ошибка обновления токена при возврате на вкладку:', error);
          });
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [state.isAuthenticated, state.tokens?.expiresInMinutes]);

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

  const setLoading = useCallback((loading: boolean) => {
    setState((prev) => ({ ...prev, isLoading: loading }));
  }, []);

  const setUser = useCallback((user: User | null) => {
    setState((prev) => ({ ...prev, user }));
    if (user) authStorage.setUser(user);
  }, []);

  const setTokens = useCallback((tokens: AuthTokens | null) => {
    setState((prev) => ({ ...prev, tokens }));
  }, []);

  const setAuthenticated = useCallback((isAuthenticated: boolean) => {
    setState((prev) => ({ ...prev, isAuthenticated }));
  }, []);

  const updateUser = useCallback((userData: Partial<User>) => {
    setState((prev) => ({
      ...prev,
      user: prev.user
        ? { ...prev.user, ...userData }
        : {
            email: userData.email ?? '',
            firstName: userData.firstName ?? '',
            id: userData.id ?? -1,
            instructorType: userData.instructorType ?? undefined,
            isAccredited: userData.isAccredited ?? undefined,
            lastName: userData.lastName ?? '',
            phoneNumber: userData.phoneNumber ?? '',
            role: userData.role ?? undefined,
          },
    }));
  }, []);

  const resetAuth = useCallback(() => {
    setState({
      isAuthenticated: false,
      isLoading: false,
      tokens: null,
      user: null,
    });
  }, []);

  const value: AuthContextValue = {
    ...state,
    hasRole,
    login,
    logout,
    refreshSession,
    register,
    registerTemporary,
    resetAuth,
    sendSmsCode,
    setAuthenticated,
    setLoading,
    setTokens,
    setUser,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
