import { authStorage } from '../auth';
import { type Client, createClient } from './client/index';
import * as sdk from './sdk.gen';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.test.sklon.app';

/**
 * Создает клиент API с настройками по умолчанию
 * credentials: 'include' нужен для отправки cookies (refresh token) при cross-origin запросах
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
    credentials: 'include',
    headers,
  });
}

/**
 * Дефолтный клиент API
 */
let defaultClient: Client | undefined;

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
  const token = authStorage.getAccessToken();
  console.log(token);

  return createApiClient({
    accessToken: token ?? undefined,
  });
}

/**
 * Устанавливает токен доступа
 */
export function setAccessToken(token: string) {
  const client = getApiClient();
  const config = client.getConfig();
  const headers =
    config.headers instanceof Headers
      ? Object.fromEntries(config.headers.entries())
      : (config.headers ?? {});

  client.setConfig({
    headers: {
      ...headers,
      Authorization: `Bearer ${token}`,
    },
  });
}

/**
 * Очищает токен доступа
 */
export function clearAccessToken() {
  const client = getApiClient();
  const config = client.getConfig();
  const headers =
    config.headers instanceof Headers
      ? Object.fromEntries(config.headers.entries())
      : (config.headers ?? {});

  const { ...rest } = headers;

  client.setConfig({
    headers: rest,
  });
}

/* -------------------------------------------------------------------------- */
/*                               SDK HELPERS                                   */
/* -------------------------------------------------------------------------- */

/**
 * Helper для sdk-методов с обязательными аргументами
 */
export function withClient<TArgs extends object, TResult>(
  fn: (args: TArgs & { client: Client }) => TResult,
) {
  return (args: TArgs): TResult => {
    return fn({
      ...args,
      client: getApiClient(),
    });
  };
}

/**
 * Helper для sdk-методов с опциональными аргументами
 */
export function withOptionalClient<TArgs extends object, TResult>(
  fn: (args: (TArgs & { client: Client }) | undefined) => TResult,
) {
  return (args?: TArgs): TResult => {
    return fn(
      args
        ? {
            ...args,
            client: getApiClient(),
          }
        : ({ client: getApiClient() } as TArgs & { client: Client }),
    );
  };
}

/* -------------------------------------------------------------------------- */
/*                                   API                                      */
/* -------------------------------------------------------------------------- */

export const api = {
  auth: {
    approvals: {
      phoneApprovals: {
        approve: withClient(sdk.postApiAuthApprovalsPhoneApprovalsApprove),
        create: withClient(sdk.postApiAuthApprovalsPhoneApprovalsCreate),
      },
    },
    // Новые методы
    clients: {
      isExisting: withClient(sdk.postApiAuthClientsIsExisting),
      login: withClient(sdk.postApiAuthClientsLogin),
      register: withClient(sdk.postApiAuthClientsRegister),
    },
    // Существующие методы
    login: withClient(sdk.postApiAuthLogin),
    loginClient: withClient(sdk.postApiAuthLoginClient),
    logout: withOptionalClient(sdk.postApiAuthLogOut),
    phoneApprovals: {
      approve: withClient(sdk.postApiAuthPhoneApprovalsApprove),
      create: withClient(sdk.postApiAuthPhoneApprovalsCreate),
    },
    refresh: withOptionalClient(sdk.postApiAuthRefresh),
    register: withClient(sdk.postApiAuthRegister),
    registerClient: withClient(sdk.postApiAuthRegisterClient),
  },

  chats: {
    getUnread: withOptionalClient(sdk.getApiChatsGetUnread),
  },

  instructors: {
    filter: withClient(sdk.postApiInstructorsFilter),
    filterCount: withClient(sdk.postApiInstructorsFilterCount),

    getById: withClient(sdk.getApiInstructorsById),
    getProfileById: withClient(sdk.getApiInstructorsByIdProfile),
    getScheduleById: withClient(sdk.getApiInstructorsByIdSchedule),
    getTariffsById: withClient(sdk.getApiInstructorsByIdTariffs),
    getTop: withOptionalClient(sdk.getApiInstructorsTop),
    search: withClient(sdk.getApiInstructorsSearch),
    updateProfile: withClient(sdk.postApiInstructorsProfile),
  },

  lessons: {
    cancelPendingById: withClient(sdk.putApiLessonsByIdCancelPending),
    deleteById: withClient(sdk.deleteApiLessonsById),
    getFuture: withOptionalClient(sdk.getApiLessonsFuture),
    getHistory: withOptionalClient(sdk.getApiLessonsHistory),
    getPending: withOptionalClient(sdk.getApiLessonsPending),
  },

  orders: {
    addClient: withClient(sdk.postApiOrdersAddClient),
    create: withClient(sdk.postApiOrders),
    createPreview: withClient(sdk.postApiOrdersPreview),
    getById: withClient(sdk.getApiOrdersById),
    preview: withClient(sdk.postApiOrdersPreview),
  },

  ratings: {
    create: withClient(sdk.postApiRatings),
    deleteById: withClient(sdk.deleteApiRatingsById),
    getByUserId: withClient(sdk.getApiRatingsByUserId),
  },

  resorts: {
    getAll: withOptionalClient(sdk.getApiResorts),
  },

  schedule: {
    createSlots: withClient(sdk.postApiSchedule),
  },

  schools: {
    getAll: withOptionalClient(sdk.getApiSchools),
    getCurrent: withOptionalClient(sdk.getApiSchoolsCurrent),
    getHeatMapById: withClient(sdk.getApiSchoolsByIdHeatMap),
    getInstructors: withClient(sdk.getApiSchoolsInstructors),
  },

  sports: {
    getAll: withOptionalClient(sdk.getApiSports),
  },

  tariffs: {
    updateInstructorExcluded: withClient(sdk.putApiTariffsInstructorExcluded),
    updateSchoolExcluded: withClient(sdk.putApiTariffsSchoolExcluded),
  },

  templates: {
    apply: withClient(sdk.postApiTemplatesApply),
    check: withClient(sdk.getApiTemplatesCheck),
    create: withClient(sdk.postApiTemplates),
    deleteById: withClient(sdk.deleteApiTemplatesById),
    getInstructorById: withClient(sdk.getApiTemplatesInstructorById),
    getSchoolById: withClient(sdk.getApiTemplatesSchoolById),
    update: withClient(sdk.putApiTemplates),
  },

  test: {
    createAdmin: withClient(sdk.postApiTestAdmin),
    updateInstructor: withClient(sdk.putApiTestInstructor),
  },

  users: {
    getCurrent: withOptionalClient(sdk.getApiUsersCurrent),
    getPhotoById: withClient(sdk.getApiUsersByIdPhoto),
  },
};

export type { Client, Options, TDataShape } from './client/index';
