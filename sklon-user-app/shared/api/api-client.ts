import { type Client, createClient } from './client/index';
import * as sdk from './sdk.gen';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.test.sklon.app';

/**
 * Создает клиент API с настройками по умолчанию
 */
export function createApiClient(options?: {
  baseUrl?: string;
  accessToken?: string;
  refreshToken?: string;
}): Client {
  const headers: Record<string, string> = {};

  if (options?.accessToken) {
    headers['Authorization'] = `Bearer ${options.accessToken}`;
  }

  return createClient({
    baseUrl: options?.baseUrl || BASE_URL,
    headers,
  });
}

/**
 * Дефолтный клиент API
 */
let defaultClient: Client | undefined = undefined;

/**
 * Инициализирует дефолтный клиент API
 */
export function initApiClient(options?: {
  baseUrl?: string;
  accessToken?: string;
  refreshToken?: string;
}) {
  defaultClient = createApiClient(options);
  return defaultClient;
}

/**
 * Получает дефолтный клиент API
 */
export function getApiClient(): Client {
  if (!defaultClient) {
    defaultClient = createApiClient();
  }
  return defaultClient;
}

/**
 * Устанавливает токен доступа для дефолтного клиента
 */
export function setAccessToken(token: string) {
  const client = getApiClient();
  const config = client.getConfig();
  const currentHeaders = config.headers || {};
  const headersObj =
    currentHeaders instanceof Headers
      ? Object.fromEntries(currentHeaders.entries())
      : currentHeaders;

  client.setConfig({
    headers: {
      ...headersObj,
      Authorization: `Bearer ${token}`,
    },
  });
}

/**
 * Удаляет токен доступа из дефолтного клиента
 */
export function clearAccessToken() {
  const client = getApiClient();
  const config = client.getConfig();
  const currentHeaders = config.headers || {};
  const headersObj =
    currentHeaders instanceof Headers
      ? Object.fromEntries(currentHeaders.entries())
      : (currentHeaders as Record<string, string>);

  const restHeaders = { ...headersObj };
  delete restHeaders.Authorization;

  client.setConfig({
    headers: restHeaders,
  });
}

/**
 * API клиент с типизированными методами
 *
 * @example
 * ```ts
 * import { api } from '@/shared/api/client';
 *
 * // Вход в систему
 * const { data, error, response } = await api.auth.login({
 *   params: {
 *     query: {
 *       PhoneNumber: '+79991234567',
 *       Password: 'password123'
 *     }
 *   }
 * });
 *
 * // Получение текущего пользователя
 * const { data: user } = await api.users.getCurrent();
 * ```
 */
export const api = {
  // Auth
  auth: {
    login: (params: Parameters<typeof sdk.postApiAuthLogin>[0]) =>
      sdk.postApiAuthLogin({ ...params, client: getApiClient() }),

    loginClient: (params: Parameters<typeof sdk.postApiAuthLoginClient>[0]) =>
      sdk.postApiAuthLoginClient({ ...params, client: getApiClient() }),

    logout: (params?: Parameters<typeof sdk.postApiAuthLogOut>[0]) =>
      sdk.postApiAuthLogOut({ ...params, client: getApiClient() }),

    refresh: (params?: Parameters<typeof sdk.postApiAuthRefresh>[0]) =>
      sdk.postApiAuthRefresh({ ...params, client: getApiClient() }),

    registerClient: (params: Parameters<typeof sdk.postApiAuthRegisterClient>[0]) =>
      sdk.postApiAuthRegisterClient({ ...params, client: getApiClient() }),


    phoneApprovals: {
      create: (params: Parameters<typeof sdk.postApiAuthPhoneApprovalsCreate>[0]) =>
        sdk.postApiAuthPhoneApprovalsCreate({ ...params, client: getApiClient() }),

      approve: (params: Parameters<typeof sdk.postApiAuthPhoneApprovalsApprove>[0]) =>
        sdk.postApiAuthPhoneApprovalsApprove({ ...params, client: getApiClient() }),
    },
  },

  // Chats
  chats: {
    getUnread: (params?: Parameters<typeof sdk.getApiChatsGetUnread>[0]) =>
      sdk.getApiChatsGetUnread({ ...params, client: getApiClient() }),
  },

  // Orders
  orders: {
    getFuture: (params?: Parameters<typeof sdk.getApiOrdersFuture>[0]) =>
      sdk.getApiOrdersFuture({ ...params, client: getApiClient() }),

    create: (params: Parameters<typeof sdk.postApiOrders>[0]) =>
      sdk.postApiOrders({ ...params, client: getApiClient() }),
  },


  // Instructors
  instructors: {
    filter: (params: Parameters<typeof sdk.postApiInstructorsFilter>[0]) =>
      sdk.postApiInstructorsFilter({
        ...params,
        client: getApiClient(),
      }),

    getById: (params: Parameters<typeof sdk.getApiInstructorsById>[0]) =>
      sdk.getApiInstructorsById({ ...params, client: getApiClient() }),

    getTop: (params?: Parameters<typeof sdk.getApiInstructorsTop>[0]) =>
      sdk.getApiInstructorsTop({ ...params, client: getApiClient() }),

    search: (params: Parameters<typeof sdk.getApiInstructorsSearch>[0]) =>
      sdk.getApiInstructorsSearch({ ...params, client: getApiClient() }),
  },

  // Ratings
  ratings: {
    getByUserId: (params: Parameters<typeof sdk.getApiRatingsByUserId>[0]) =>
      sdk.getApiRatingsByUserId({ ...params, client: getApiClient() }),
  },

  // Resorts
  resorts: {
    getAll: (params?: Parameters<typeof sdk.getApiResorts>[0]) =>
      sdk.getApiResorts({ ...params, client: getApiClient() }),
  },

  // Sports
  sports: {
    getAll: (params?: Parameters<typeof sdk.getApiSports>[0]) =>
      sdk.getApiSports({ ...params, client: getApiClient() }),
  },

  // Users
  users: {
    getCurrent: (params?: Parameters<typeof sdk.getApiUsersCurrent>[0]) =>
      sdk.getApiUsersCurrent({ ...params, client: getApiClient() }),

    getPhoto: (params: Parameters<typeof sdk.getApiUsersByIdPhoto>[0]) =>
      sdk.getApiUsersByIdPhoto({ ...params, client: getApiClient() }),
  },
};

export type { Client } from './client/index';
export type { Options, TDataShape } from './client/types.gen';
// Экспортируем все типы
export type * from './types.gen';

