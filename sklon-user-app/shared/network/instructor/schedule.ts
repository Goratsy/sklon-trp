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

/** Слот для открытия/закрытия (новый формат API) */
export interface ScheduleSlot {
  startDate: string;
  endDate: string;
  resortId: number;
}

/** Запрос на редактирование расписания (новый формат API) */
export interface ScheduleUpdateRequest {
  instructorsIds: number[];
  toOpen: ScheduleSlot[];
  toClose: ScheduleSlot[];
}

const client = () => getApiClient();

/**
 * API расписания (открытие/закрытие слотов) — для роли инструктора
 */
export const scheduleApi = {
  /**
   * Старый метод создания слотов (для обратной совместимости)
   * @deprecated Используйте updateSchedule вместо этого
   */
  createSlots: (body: ItemsRequestOfScheduleCreateRequest) =>
    client().post<{ 200: ItemsResponseOfDayScheduleResponse; 204: void }>({
      body,
      url: '/api/schedule',
    }),

  /**
   * Старый метод удаления слота (для обратной совместимости)
   * @deprecated Используйте updateSchedule вместо этого
   */
  deleteSlot: (slotId: string) =>
    client().delete<{ 204: void }>({
      url: `/api/schedule/${slotId}`,
    }),

  /**
   * Новый единый метод для открытия/закрытия слотов
   * Отправляет время и инструкторов в одном запросе
   */
  updateSchedule: (body: ScheduleUpdateRequest) =>
    client().post<{ 200: void }>({
      body,
      url: '/api/schedule',
    }),
};



export {type DayScheduleResponse} from '@/shared/api';