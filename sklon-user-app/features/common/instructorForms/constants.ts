import { ExtensiveSearchFormData, SearchFormData } from './types';

// Время начала открытия курортов и окончания (примерное время)
export const TIME = [
  '7:00',
  '8:00',
  '9:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
] as const;

export const DEFAULT_SEARCH_FORM_DATA: SearchFormData = {
  dateData: {
    date: new Date(),
    duration: null,
    endTime: null,
    startTime: null,
  },
  instructor: null,
  resort: 'Солнечная долина',
  sport: null,
  students: {
    adults: 0,
    children: 0,
    type: 'none',
  },
};

export const DEFAULT_EXTENSIVE_SEARCH_FORM_DATA: ExtensiveSearchFormData = {
  bookingNumber: null,
  dateData: {
    date: new Date(),
    endTime: null,
    startTime: null,
  },
  fullNameInstructor: null,
  fullNameStudent: null,
  resort: 'Солнечная долина',
  sport: null,
  students: {
    adults: 0,
    children: 0,
    type: 'none',
  },
};

export const DURATIONS = [1, 1.5, 2, 3, 4, 5];
export const MAX_STUDENTS = 2;
export const MIN_STUDENTS = 0;
