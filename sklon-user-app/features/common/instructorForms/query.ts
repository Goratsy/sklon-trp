import { TIME } from './constants';
import { SearchFormData } from './types';
import { extractTimeValue, parseDateFromISO, parseNumber, parseStudentsType } from './utils';

type BuildSearchQueryOptions = {
  omitEmpty?: boolean;
};

export const buildSearchQuery = (
  data: SearchFormData,
  { omitEmpty = true }: BuildSearchQueryOptions = {},
): string => {
  const params = new URLSearchParams();

  const set = (key: string, value: unknown) => {
    if (omitEmpty) {
      if (value === null || value === undefined || value === 0 || value === 'none') return;
      if (typeof value === 'string' && value.trim() === '') return;
      if (typeof value === 'number' && Number.isNaN(value)) return;
    }
    params.set(key, String(value));
  };

  // instructor, resort, sport
  set('instructor', data.instructor);
  set('resort', data.resort);
  set('sport', data.sport);

  // students
  set('adults', data.students?.adults);
  set('children', data.students?.children);
  set('studentsType', data.students?.type);

  // dateData, startDate и endDate
  if (data.dateData?.date) {
    const baseDate = new Date(data.dateData.date);

    // startDate
    const startDate = new Date(baseDate);
    if (data.dateData.startTime) {
      const [hours, minutes] = data.dateData.startTime.split(':').map(Number);
      startDate.setHours(hours, minutes, 0, 0);
    } else {
      const [hours, minutes] = TIME.at(0)!.split(':').map(Number);
      startDate.setHours(hours, minutes, 0, 0);
    }

    // endDate
    const endDate = new Date(baseDate);
    if (data.dateData.endTime) {
      const [hours, minutes] = data.dateData.endTime.split(':').map(Number);
      endDate.setHours(hours, minutes, 0, 0);
    } else {
      const [hours, minutes] = TIME.at(-1)!.split(':').map(Number);
      endDate.setHours(hours, minutes, 0, 0);
    }

    set('startDate', startDate.toISOString());
    set('endDate', endDate.toISOString());
    set('duration', data.dateData.duration);
  }

  return params.toString();
};

/**
 * Для обработки query запроса. Парсинг query запроса
 */

export const parseSearchParamsToForm = (params: URLSearchParams): Partial<SearchFormData> => {
  const instructor = params.get('instructor');

  const resort = params.get('resort') ?? '';
  const sport = params.get('sport');

  const adults = parseNumber(params.get('adults')) ?? 0;
  const children = parseNumber(params.get('children')) ?? 0;
  const studentsType = parseStudentsType(params.get('studentsType'));

  const startDateISO = params.get('startDate');
  const endDateISO = params.get('endDate');

  const startDate = parseDateFromISO(startDateISO);
  const endDate = parseDateFromISO(endDateISO);
  const duration = parseNumber(params.get('duration'));

  const date = startDate
    ? new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate())
    : null;

  const startTime = extractTimeValue(startDate);
  const endTime = extractTimeValue(endDate);

  return {
    dateData: {
      date,
      duration,
      endTime,
      startTime,
    },
    instructor,
    resort,
    sport,
    students: {
      adults,
      children,
      type: studentsType,
    },
  };
};

export const normalizeSearchQuery = (v: string | null | undefined): string => {
  return v?.trim() ?? '';
};
