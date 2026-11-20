import type { Resort, Sport } from './dictionaries';

export type AppStorageState = {
  /**
   * Все виды спорта и зоны отдыха
   */
  resorts?: Resort[];
  sports?: Sport[];
};

export type AppStorageContextValue = {
  state: AppStorageState;
  setState: (patch: Partial<AppStorageState>) => void;
  reset: () => void;
};
