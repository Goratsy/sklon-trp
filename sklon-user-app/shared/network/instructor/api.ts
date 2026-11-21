import type {
  DayScheduleResponse,
  InstructorFilterRequest,
  InstructorMainInfoResponse,
} from '@/shared/api';

import {
  getApiClient,
  getApiInstructorsSearch,
  getApiInstructorsTop,
  postApiInstructorsFilter,
} from '@/shared/api';

/** Ответ с расписанием инструктора по дням */
export type InstructorScheduleResponse = {
  items: Array<DayScheduleResponse>;
};

/** Параметры для получения топа инструкторов */
export type GetTopParams = {
  query?: {
    PageNumber?: number;
    PageSize?: number;
  };
};

/** Параметры поиска по имени/фамилии */
export type SearchParams = {
  query: { query: string };
};

/** Параметры получения инструктора по id */
export type GetByIdParams = {
  path: { id: number };
};

/** Параметры получения расписания инструктора */
export type GetScheduleParams = {
  path: { id: number };
  query: {
    scheduleStart: string;
    scheduleEnd: string;
  };
};

/** Параметры фильтра по инструкторам */
export type FilterParams = {
  body: InstructorFilterRequest;
};

const client = () => getApiClient();

/**
 * API инструкторов — все пути из бэкенда (Swagger).
 * Фото не обрабатываются здесь, остаются как есть.
 */
export const instructorApi = {
  /** POST /api/instructors/filter — фильтр по инструкторам */
  filter: (params: FilterParams) =>
    postApiInstructorsFilter({
      ...params,
      client: client(),
    }),

  /** GET /api/instructors/{id} — инструктор по id (без query, в отличие от schedule) */
  getById: (params: GetByIdParams) =>
    client().get<{ 200: InstructorMainInfoResponse }>({
      path: params.path,
      url: '/api/instructors/{id}',
    }),

  /** GET /api/instructors/{id}/schedule — расписание инструктора */
  getSchedule: (params: GetScheduleParams) =>
    client().get<{ 200: InstructorScheduleResponse }>({
      path: params.path,
      query: params.query,
      url: '/api/instructors/{id}/schedule',
    }),

  /** GET /api/instructors/top — топ инструкторов по рейтингу */
  getTop: (params?: GetTopParams) =>
    getApiInstructorsTop({
      ...params,
      client: client(),
    }),

  /** GET /api/instructors/search — поиск по имени/фамилии */
  search: (params: SearchParams) =>
    getApiInstructorsSearch({
      ...params,
      client: client(),
    }),
};



export {type InstructorMainInfoResponse, type ItemsResponseOfInstructorMainInfoResponse, type ItemsResponseOfResponseWithMetaOfInstructorMainInfoResponseAndSlotApiModel, type InstructorFilterRequest} from '@/shared/api';
export type { InstructorMainInfoResponse as InstructorAllInfoResponse } from '@/shared/api';