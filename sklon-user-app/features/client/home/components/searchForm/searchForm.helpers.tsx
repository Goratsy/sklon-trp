import { SearchFormData } from './searchForm.types';

type BuildSearchQueryOptions = {
  omitEmpty?: boolean; // по умолчанию true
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

  // instructor
  set('instructor', data.instructor);

  set('resort', data.resort);
  set('sport', data.sport);

  // students
  set('adults', data.students?.adults);
  set('children', data.students?.children);
  set('studentsType', data.students?.type);

  // dateData
  // Важно: Date в query лучше отправлять в ISO
  const date = data.dateData?.date ? new Date(data.dateData.date).toISOString() : null;
  const startTime = data.dateData?.startTime
    ? new Date(data.dateData.startTime).toISOString()
    : null;
  const endTime = data.dateData?.endTime ? new Date(data.dateData.endTime).toISOString() : null;

  set('date', date);
  set('startTime', startTime);
  set('endTime', endTime);
  set('duration', data.dateData?.duration);

  return params.toString();
};
