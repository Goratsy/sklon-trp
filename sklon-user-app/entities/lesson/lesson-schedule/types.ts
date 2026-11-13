import { HTMLAttributes, ReactNode } from "react";

export type ScheduleSlotStatus =
  | "available"
  | "booked"
  | "reserved"
  | "unavailable";

export interface ScheduleSlot {
  id: string;
  start: string;
  end?: string;
  status: ScheduleSlotStatus;
  label?: string;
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

export interface LessonScheduleProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  days: ScheduleDay[];
  timeLabels: string[];
  legendItems?: ScheduleLegendItem[];
  // eslint-disable-next-line no-unused-vars
  onSlotClick?: (payload: ScheduleSlotClickPayload) => void;
  onPrev?: () => void;
  onNext?: () => void;
  footerActions?: ReactNode;
}
