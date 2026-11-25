import { api, setAccessToken } from '@/shared/api';

import { authStorage } from '../storage';

/**
 * Время до истечения токена, когда нужно начать обновление (в миллисекундах)
 * Обновляем токен за 2 минуты до истечения
 */
const REFRESH_BEFORE_EXPIRY_MS = 2 * 60 * 1000; // 2 минуты

/**
 * Флаг для предотвращения одновременных запросов на обновление токена
 */
let isRefreshing = false;

/**
 * Очередь промисов для запросов, ожидающих обновления токена
 */
const refreshQueue: Array<{
  resolve: (value: string) => void;
  reject: (error: Error) => void;
}> = [];

/**
 * Проверяет, является ли URL запросом на обновление токена (чтобы не повторять его при 401)
 */
export function isRefreshRequestUrl(url: string): boolean {
  try {
    const path = new URL(url, 'http://_').pathname;
    return path.includes('/api/auth/refresh');
  } catch {
    return false;
  }
}

/**
 * Проверяет, нужно ли обновить токен
 * @returns true если токен истек или скоро истечет
 */
export function shouldRefreshToken(): boolean {
  if (authStorage.isTokenExpired()) {
    return true;
  }

  const expiresAtStr = localStorage.getItem('sklon_token_expires_at');
  if (!expiresAtStr) {
    return true;
  }

  const expiresAt = Number.parseInt(expiresAtStr, 10);
  const now = Date.now();
  const timeUntilExpiry = expiresAt - now;

  // Обновляем если до истечения осталось меньше REFRESH_BEFORE_EXPIRY_MS
  return timeUntilExpiry < REFRESH_BEFORE_EXPIRY_MS;
}

/**
 * Вычисляет время до следующего обновления токена
 * @returns время в миллисекундах до следующего обновления, или null если токен истек
 */
export function getTimeUntilRefresh(): number | null {
  const expiresAtStr = localStorage.getItem('sklon_token_expires_at');
  if (!expiresAtStr) {
    return null;
  }

  const expiresAt = Number.parseInt(expiresAtStr, 10);
  const now = Date.now();
  const timeUntilExpiry = expiresAt - now;

  if (timeUntilExpiry <= 0) {
    return null; // Токен уже истек
  }

  // Возвращаем время до момента, когда нужно обновить (за 2 минуты до истечения)
  return Math.max(0, timeUntilExpiry - REFRESH_BEFORE_EXPIRY_MS);
}

/**
 * Обновляет токен доступа используя refresh token
 * @returns новый access token
 * @throws Error если не удалось обновить токен
 */
export async function refreshAccessToken(): Promise<string> {
  // Если уже идет обновление, добавляем запрос в очередь
  if (isRefreshing) {
    return new Promise<string>((resolve, reject) => {
      refreshQueue.push({ reject, resolve });
    });
  }

  isRefreshing = true;

  try {
    const refreshToken = authStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('Нет refresh токена');
    }

    // Используем API для обновления токена
    // Refresh endpoint использует bearer токен из security (Authorization header)
    // Токен берется из конфигурации клиента, установленной через setAccessToken
    const result = await api.auth.refresh();

    if ('error' in result && result.error) {
      const errorData = result.error;
      let errorMessage = 'Не удалось обновить токен';

      if (typeof errorData === 'string') {
        errorMessage = errorData;
      } else if (errorData && typeof errorData === 'object') {
        const errorObj = errorData as Record<string, unknown>;
        if ('detail' in errorObj && errorObj.detail) {
          errorMessage = String(errorObj.detail);
        } else if ('message' in errorObj && errorObj.message) {
          errorMessage = String(errorObj.message);
        } else if ('title' in errorObj && errorObj.title) {
          errorMessage = String(errorObj.title);
        }
      }

      throw new Error(errorMessage);
    }

    const data = 'data' in result ? result.data : null;
    if (!data || !data.accessToken) {
      throw new Error('Не удалось получить новый токен');
    }

    // Сохраняем новый токен (и refresh, если бэкенд его возвращает)
    setAccessToken(data.accessToken);
    authStorage.setAccessToken(data.accessToken);
    if (data.expiresInMinutes) {
      authStorage.setTokenExpiresAt(data.expiresInMinutes);
    }
    const newRefreshToken = (data as { refreshToken?: string }).refreshToken;
    if (newRefreshToken) {
      authStorage.setRefreshToken(newRefreshToken);
    }

    // Разрешаем все ожидающие запросы
    for (const { resolve } of refreshQueue) {
      resolve(data.accessToken);
    }
    refreshQueue.length = 0;

    return data.accessToken;
  } catch (error) {
    // Отклоняем все ожидающие запросы
    const errorMessage = error instanceof Error ? error.message : 'Ошибка обновления токена';
    for (const { reject } of refreshQueue) {
      reject(new Error(errorMessage));
    }
    refreshQueue.length = 0;

    throw error;
  } finally {
    isRefreshing = false;
  }
}
