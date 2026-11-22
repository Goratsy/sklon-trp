import type { Resort, Sport } from './dictionaries';

/** Инструктор школы для выбора в расписании и шаблонах */
export type SchoolInstructorOption = {
  id: string;
  name: string;
};

export type AppStorageState = {
  /**
   * Инструкторы текущей школы (кэш, заполняется при заходе на страницу расписания)
   */
  schoolInstructors?: SchoolInstructorOption[];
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
