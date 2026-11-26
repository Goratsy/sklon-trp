import { SearchFormData } from '@/features/common/instructorForms/types';

import { DEFAULT_SEARCH_FORM_DATA } from './search-instructor-form.constants';

const REDIRECT_PATHS = {
  Admin: '/admin/search/instructors',
  Client: '/client/search/instructors',
  default: '/client/search/instructors',
} as const;

export const getRedirectPathByUserRole = (role?: string) => {
  return REDIRECT_PATHS[role as keyof typeof REDIRECT_PATHS] || REDIRECT_PATHS.default;
};

export function getNormalizedSearchFormValues(
  storedValues: SearchFormData | undefined,
): SearchFormData {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const storedDate = storedValues?.dateData?.date ? new Date(storedValues.dateData.date) : null;

  const isFutureDate = storedDate && storedDate >= today;

  return {
    ...DEFAULT_SEARCH_FORM_DATA,
    ...storedValues,
    dateData: {
      ...DEFAULT_SEARCH_FORM_DATA.dateData,
      ...storedValues?.dateData,
      date: isFutureDate ? storedDate : DEFAULT_SEARCH_FORM_DATA.dateData.date,
    },
  };
}
