import { type CSSProperties } from "react";

import { cn } from "@/shared/lib/utils";

import type {
  ScheduleDay,
  ScheduleSlotClickPayload,
  ScheduleSlot as ScheduleSlotType,
} from "../types";

import {
  calculateAvailableSpan,
  createSlotAriaLabel,
  resolveSlot,
  statusClasses,
  statusLabels,
} from "../helpers";

interface ScheduleSlotProps {
  day: ScheduleDay;
  dayIndex: number;
  slot: ScheduleSlotType | undefined;
  slotIndex: number;
  timeLabel: string;
  timeLabels: string[];
  onClick?: (_payload: ScheduleSlotClickPayload) => void;
}

/**
 * Компонент слота расписания
 * @param props - Свойства компонента
 * @returns JSX элемент слота
 */
export function ScheduleSlot({
  day,
  dayIndex,
  onClick,
  slot: originalSlot,
  slotIndex,
  timeLabel,
  timeLabels,
}: ScheduleSlotProps) {
  const slot = resolveSlot(originalSlot, day.id, slotIndex, timeLabel);
  const span = Math.max(slot.span ?? 1, 1);
  const availableSpan = calculateAvailableSpan(
    span,
    slotIndex,
    timeLabels.length
  );
  const resolvedStatus = slot.status;
  const ariaLabel = createSlotAriaLabel(
    day,
    timeLabel,
    slot,
    statusLabels[resolvedStatus]
  );

  return (
    <button
      aria-label={ariaLabel}
      className={cn(
        "flex min-h-[3rem] w-full min-w-[96px] items-center justify-center rounded-2xl border border-transparent px-2 text-xs font-semibold uppercase tracking-wide text-white shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:min-h-[3.5rem] sm:min-w-[120px] sm:text-sm",
        onClick ? "cursor-pointer" : "cursor-default",
        statusClasses[resolvedStatus]
      )}
      data-status={resolvedStatus}
      onClick={() =>
        onClick?.({
          day,
          dayIndex,
          slot,
          slotIndex,
          timeLabel,
        })
      }
      style={
        availableSpan > 1
          ? ({
              gridRow: `span ${availableSpan}`,
            } as CSSProperties)
          : undefined
      }
      type="button"
    >
      {slot.label ?? ""}
    </button>
  );
}
