'use client';

import type { DayScheduleResponse } from '@/shared/api';

import { getApiClient } from '@/shared/api';

/** Запрос на создание слота расписания */
export interface ScheduleCreateRequest {
  resortId?: number;
  instructorId?: number;
  startDate: string;
  endDate: string;
}

/** Запрос на создание нескольких слотов */
export interface ItemsRequestOfScheduleCreateRequest {
  items: ScheduleCreateRequest[];
}

/** Ответ со списком дней расписания */
export interface ItemsResponseOfDayScheduleResponse {
  items: DayScheduleResponse[];
}

const client = () => getApiClient();

/**
 * API расписания (открытие/закрытие слотов) — для роли инструктора
 */
export const scheduleApi = {
  createSlots: (body: ItemsRequestOfScheduleCreateRequest) =>
    client().post<{ 200: ItemsResponseOfDayScheduleResponse; 204: void }>({
      body,
      url: '/api/schedule',
    }),

  deleteSlot: (slotId: string) =>
    client().delete<{ 204: void }>({
      url: `/api/schedule/${slotId}`,
    }),
};



export {type DayScheduleResponse} from '@/shared/api';