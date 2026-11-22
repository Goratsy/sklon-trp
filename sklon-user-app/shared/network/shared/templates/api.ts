'use client';

import { getApiClient } from '@/shared/api';

/** Слот только по времени (без даты) */
export interface TimeOnlySlotApiModel {
  startTime: string;
  endTime: string;
}

/** Ответ: один шаблон */
export interface TemplateResponse {
  id: string;
  name: string;
  items: TimeOnlySlotApiModel[];
}

/** Список шаблонов */
export interface ItemsResponseOfTemplateResponse {
  items: TemplateResponse[];
}

/** Создать шаблон */
export interface TemplateCreateRequest {
  name: string;
  items: TimeOnlySlotApiModel[];
  schoolId?: number | null;
  instructorId?: number | null;
}

/** Редактировать шаблон */
export interface TemplateEditRequest {
  id: string;
  name?: string | null;
  items?: TimeOnlySlotApiModel[] | null;
}

/** Ответ /api/templates/check — даты, недоступные для установки шаблона (красные дни) */
export interface TemplatesCheckResponse {
  dates?: string[];
  items?: string[];
}

/** Запрос на применение шаблона */
export interface TemplateApplyRequest {
  templateId: string;
  resortId?: number;
  instructorIds?: number[];
  dates?: string[];
}

const client = () => getApiClient();

/**
 * API шаблонов расписания — общее для инструктора и админа
 */
export const templatesApi = {
  apply: (body: TemplateApplyRequest) =>
    client().post<{ 200: { items: unknown[] } }>({
      body,
      url: '/api/templates/apply',
    }),

  check: (params?: { instructorId?: number }) => {
    const search = new URLSearchParams();
    if (params?.instructorId != null) {
      search.set('instructorId', String(params.instructorId));
    }
    const qs = search.toString();
    return client().get<{ 200: TemplatesCheckResponse }>({
      url: `/api/templates/check${qs ? `?${qs}` : ''}`,
    });
  },

  create: (body: TemplateCreateRequest) =>
    client().post<{ 200: TemplateResponse }>({
      body,
      url: '/api/templates',
    }),

  /**
   * Создать шаблон от имени инструктора.
   * Отправляем только name, items, instructorId.
   * schoolId НЕ отправляем (даже если он undefined/null) — иначе 403.
   */
  createForInstructor: (params: {
    instructorId: number;
    items: TimeOnlySlotApiModel[];
    name: string;
  }) => {
    // Явно создаём объект только с нужными полями, исключая schoolId
    const body: { instructorId: number; items: TimeOnlySlotApiModel[]; name: string } = {
      instructorId: params.instructorId,
      items: params.items,
      name: params.name,
    };
    return client().post<{ 200: TemplateResponse }>({
      body,
      url: '/api/templates',
    });
  },

  /**
   * Создать шаблон школы (админ).
   * Отправляем только name, items, schoolId. instructorId НЕ отправляем.
   */
  createForSchool: (params: {
    items: TimeOnlySlotApiModel[];
    name: string;
    schoolId: number;
  }) => {
    const body: { items: TimeOnlySlotApiModel[]; name: string; schoolId: number } = {
      items: params.items,
      name: params.name,
      schoolId: params.schoolId,
    };
    return client().post<{ 200: TemplateResponse }>({
      body,
      url: '/api/templates',
    });
  },

  delete: (id: string) =>
    client().delete<{ 204: void }>({
      url: `/api/templates/${id}`,
    }),

  getByInstructor: (instructorId: number) =>
    client().get<{ 200: ItemsResponseOfTemplateResponse }>({
      url: `/api/templates/instructor/${instructorId}`,
    }),

  /**
   * Список шаблонов школы (для админа).
   */
  getBySchool: (schoolId: number) =>
    client().get<{ 200: ItemsResponseOfTemplateResponse }>({
      url: `/api/templates/school/${schoolId}`,
    }),

  update: (body: TemplateEditRequest) =>
    client().put<{ 200: TemplateResponse }>({
      body,
      url: '/api/templates',
    }),
};
