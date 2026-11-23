import { OrderDraftFormValues } from '@/features/common/order';

import type { Resort, Sport } from './dictionaries';

export type OrderDraftStorage = {
  form: OrderDraftFormValues;
  shouldShowPreview?: boolean;
  pendingRedirect?: string;
};

export type AppStorageState = {
  /**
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
