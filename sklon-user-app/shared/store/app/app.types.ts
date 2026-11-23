import { OrderDraftFormValues } from '@/features/common/order';

import type { Resort, Sport } from './dictionaries';

export type OrderDraftStorage = {
  form: OrderDraftFormValues;
  shouldShowPreview?: boolean;
  pendingRedirect?: string;
};

/** Инструктор школы для выбора в расписании и шаблонах */
export type SchoolInstructorOption = {
  id: string;
  name: string;
};

export type OrderDraftStorage = {
  form: OrderDraftFormValues;
  shouldShowPreview?: boolean;
  pendingRedirect?: string;
};

export type AppStorageState = {
  /**
   * Инструкторы текущей школы (кэш, заполняется при заходе на страницу расписания)
   */
  schoolInstructors?: SchoolInstructorOption[];

  /**
   * Справочники
   * Все виды спорта и зоны отдыха
   * Справочники
   */
  resorts?: Resort[];
  sports?: Sport[];

  /**
   * Черновик заказа (только для неавторизованных)
   */
  orderDraft?: OrderDraftStorage;
};

export type AppStorageContextValue = {
  state: AppStorageState;
  setState: (patch: Partial<AppStorageState>) => void;
  reset: () => void;

  // order draft api
  getOrderDraft: () => OrderDraftStorage | undefined;
  setOrderDraft: (draft: OrderDraftStorage) => void;
  clearOrderDraft: () => void;
};
