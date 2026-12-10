import { SearchFormData } from '@/features/common/instructorForms/types';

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
