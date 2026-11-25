import { ExtensiveSearchFormData } from '@/features/common/instructorForms/types';
import { GetApiSchoolsInstructorsData } from '@/shared/api';

import { formatLocalIso } from '../common.time';
import { TIME } from './constants';
import { SearchFormData } from './types';
import {
  extractTimeValue,
  formatDateTimeToISO,
  parseDateFromLocalISO,
  parseNumber,
  parseStudentsType,
} from './utils';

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

    set('startDate', formatLocalIso(startDate, true));
    set('endDate', formatLocalIso(endDate, true));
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

  const startDateLocalISO = params.get('startDate');
  const endDateLocalISO = params.get('endDate');

  const startDate = parseDateFromLocalISO(startDateLocalISO);
  const endDate = parseDateFromLocalISO(endDateLocalISO);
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

/**
 * Билдинг квери для обширного поиска
 */

type SchoolsInstructorsData = Omit<
  GetApiSchoolsInstructorsData['query'],
  'LessonsPageNumber' | 'LessonsPageSize'
>;

export const mapExtensiveFormToQuery = (
  data: ExtensiveSearchFormData,
  sportNameParser: (sport: string) => number,
): SchoolsInstructorsData => {
  const { bookingNumber, dateData, fullNameInstructor, fullNameStudent, sport, students } = data;

  const query: SchoolsInstructorsData = {};

  if (fullNameInstructor) {
    query.InstructorQuery = fullNameInstructor;
  }

  if (fullNameStudent) {
    query.ClientQuery = fullNameStudent;
  }

  if (bookingNumber) {
    query.OrderId = bookingNumber;
  }

  if (dateData.date && dateData.startTime) {
    query.StartDate = formatDateTimeToISO(dateData.date, dateData.startTime);
  }

  if (dateData.date && dateData.endTime) {
    query.EndDate = formatDateTimeToISO(dateData.date, dateData.endTime);
  }

  const clientsCount = students.adults + students.children;
  if (clientsCount > 0) {
    query.ClientsCount = clientsCount;
  }

  if (sport) {
    query.SportId = sportNameParser(sport);
  }

  return query;
};

/**
 * Парс квери для обширного поиска
 */

export const parseInstructorsQueryFromSearchParams = (
  searchParams: URLSearchParams,
): SchoolsInstructorsData => {
  const query: SchoolsInstructorsData = {};

  const instructorQuery = searchParams.get('InstructorQuery');
  if (instructorQuery) {
    query.InstructorQuery = instructorQuery;
  }

  const clientQuery = searchParams.get('ClientQuery');
  if (clientQuery) {
    query.ClientQuery = clientQuery;
  }

  const orderId = searchParams.get('OrderId');
  if (orderId) {
    const parsed = Number(orderId);
    if (!Number.isNaN(parsed)) {
      query.OrderId = parsed;
    }
  }

  const startDate = searchParams.get('StartDate');
  if (startDate) {
    query.StartDate = startDate;
  }

  const endDate = searchParams.get('EndDate');
  if (endDate) {
    query.EndDate = endDate;
  }

  const clientsCount = searchParams.get('ClientsCount');
  if (clientsCount) {
    const parsed = Number(clientsCount);
    if (!Number.isNaN(parsed)) {
      query.ClientsCount = parsed;
    }
  }

  const sportId = searchParams.get('SportId');
  if (sportId) {
    const parsed = Number(sportId);
    if (!Number.isNaN(parsed)) {
      query.SportId = parsed;
    }
  }

  return query;
};
