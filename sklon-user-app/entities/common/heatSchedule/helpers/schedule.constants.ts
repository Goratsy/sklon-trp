import type { HeatScheduleLegendItem } from './schedule.types';

export const heatmapLegend: HeatScheduleLegendItem[] = [
  { label: 'забронировано 20% - 40%', status: 'heat-20-40' },
  { label: 'забронировано > 80%', status: 'heat-more-80' },
  { label: 'забронировано < 20%', status: 'heat-less-20' },
  { label: 'забронировано 60% - 80%', status: 'heat-60-80' },
  { label: 'недоступный слот', status: 'unavailable' },
  { label: 'забронировано 40% - 60%', status: 'heat-40-60' },
];
