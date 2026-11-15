import type { ScheduleLegendItem } from './types';

export const defaultLegend: ScheduleLegendItem[] = [
  { label: 'Свободный слот', status: 'available' },
  { label: 'Забронированный вами слот', status: 'booked' },
  { label: 'Слот ученика', status: 'reserved' },
  { label: 'Недоступный слот', status: 'unavailable' },
];
