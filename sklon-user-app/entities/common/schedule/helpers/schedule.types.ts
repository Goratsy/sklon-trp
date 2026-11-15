export type ScheduleSlotStatus = 'available' | 'booked' | 'reserved' | 'unavailable';

export interface ScheduleSlot {
  id: string;
  start: string;
  end?: string;
  status: ScheduleSlotStatus;
  span?: number;
  meta?: Record<string, unknown>;
}

export interface ScheduleDay {
  id: string;
  label: string;
  subLabel?: string;
  slots: Array<ScheduleSlot | null | undefined>;
}

export interface ScheduleLegendItem {
  status: ScheduleSlotStatus;
  label: string;
  indicatorClassName?: string;
}

export interface ScheduleSlotClickPayload {
  day: ScheduleDay;
  slot: ScheduleSlot;
  dayIndex: number;
  slotIndex: number;
  timeLabel: string;
}
