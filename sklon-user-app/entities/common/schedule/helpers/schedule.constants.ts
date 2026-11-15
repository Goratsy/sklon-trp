import type { ScheduleLegendItem } from './schedule.types';

export const defaultLegend: ScheduleLegendItem[] = [
  { label: 'свободный слот', status: 'available' },
  { label: 'выбранный вами слот', status: 'booked' },
  { label: 'недоступный слот', status: 'unavailable' },
  { label: 'забронированный слот', status: 'reserved' },
];
