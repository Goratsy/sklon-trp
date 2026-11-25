import { extractTimeValue, formatDateToFull } from '@/features/common/instructorForms/utils';

export function getLabelDrawerRating(date: string | Date): string {
  const fullDate = formatDateToFull(date);
  const time = extractTimeValue(date) ?? '';

  return `${fullDate} в ${time}`;
}
