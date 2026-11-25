/**
 * Ключи для хранения в localStorage
 */
const STORAGE_KEYS = {
  ACCESS_TOKEN: 'sklon_access_token',
  REFRESH_TOKEN: 'sklon_refresh_token',
  TOKEN_EXPIRES_AT: 'sklon_token_expires_at',
  USER: 'sklon_user',
} as const;

/**
 * Дефолтное время жизни access-токена (минуты), если бэкенд вернул 0 или неверное значение.
 * В Swagger пример с expiresInMinutes: 0 — тогда токен не должен «истечь сразу».
 */
const DEFAULT_EXPIRES_IN_MINUTES = 15;

/**
 * Утилиты для работы с хранилищем токенов
 * Использует localStorage для поддержки PWA
 */
export const authStorage = {
  /**
   * Очищает все данные авторизации
   */
  clear(): void {
    if (globalThis.window !== undefined) {
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.TOKEN_EXPIRES_AT);
    }
  },

  /**
   * Получает токен доступа
   */
  getAccessToken(): string | null {
    if (globalThis.window !== undefined) {
      return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    }
    return null;
  },

  /**
   * Получает refresh токен
   */
  getRefreshToken(): string | null {
    if (globalThis.window !== undefined) {
      return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    }
    return null;
  },

  /**
   * Получает данные пользователя
   */
  getUser<T = unknown>(): T | null {
    if (globalThis.window !== undefined) {
      const userStr = localStorage.getItem(STORAGE_KEYS.USER);
      if (userStr) {
        try {
          return JSON.parse(userStr) as T;
        } catch {
          return null;
        }
      }
    }
    return null;
  },

  /**
   * Проверяет, истек ли токен
   */
  isTokenExpired(): boolean {
    if (globalThis.window !== undefined) {
      const expiresAtStr = localStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRES_AT);
      if (expiresAtStr) {
        const expiresAt = Number.parseInt(expiresAtStr, 10);
        return Date.now() >= expiresAt;
      }
    }
    return true;
  },

  /**
   * Сохраняет токен доступа
   */
  setAccessToken(token: string): void {
    if (globalThis.window !== undefined) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
    }
  },

  /**
   * Сохраняет refresh токен
   */
  setRefreshToken(token: string): void {
    if (globalThis.window !== undefined) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
    }
  },

  /**
   * Сохраняет время истечения токена
   * Если бэкенд вернул 0 или невалидное значение — используем дефолт, чтобы токен не истекал мгновенно.
   */
  setTokenExpiresAt(expiresInMinutes: number): void {
    if (globalThis.window !== undefined) {
      const minutes =
        typeof expiresInMinutes === 'number' && expiresInMinutes > 0
          ? expiresInMinutes
          : DEFAULT_EXPIRES_IN_MINUTES;
      const expiresAt = Date.now() + minutes * 60 * 1000;
      localStorage.setItem(STORAGE_KEYS.TOKEN_EXPIRES_AT, expiresAt.toString());
    }
  },

  /**
   * Сохраняет данные пользователя
   */
  setUser(user: unknown): void {
    if (globalThis.window !== undefined) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    }
  },
};
