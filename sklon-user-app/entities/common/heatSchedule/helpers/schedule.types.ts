export type HeatScheduleSlotStatus =
  | 'unavailable'
  | 'heat-less-20'
  | 'heat-20-40'
  | 'heat-40-60'
  | 'heat-60-80'
  | 'heat-more-80';

export interface HeatScheduleSlot {
  id: string;
  start: string;
  end?: string;
  status: HeatScheduleSlotStatus;
  span?: number;
  meta?: Record<string, unknown>;
}

export interface HeatScheduleDay {
  id: string;
  label: string;
  subLabel?: string;
  slots: Array<HeatScheduleSlot | null | undefined>;
}

export interface HeatScheduleLegendItem {
  status: HeatScheduleSlotStatus;
  label: string;
  indicatorClassName?: string;
}

export interface HeatScheduleSlotClickPayload {
  day: HeatScheduleDay;
  slot: HeatScheduleSlot;
  dayIndex: number;
  slotIndex: number;
  timeLabel: string;
}
