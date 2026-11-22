import { formatDateToFull } from '@/features/common/instructorForms/utils';

export function getLabelDrawerRating(date: string | Date): string {
  const fullDate = formatDateToFull(date);
  const time = String(date).split('T')[1].slice(0, 5);

  return `${fullDate} в ${time}`;
}
