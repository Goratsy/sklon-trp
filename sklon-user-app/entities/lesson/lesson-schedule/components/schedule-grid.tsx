import * as React from "react";

import type { ScheduleDay, ScheduleSlotClickPayload } from "../types";

import { ScheduleDayHeader } from "./schedule-day-header";
import { ScheduleSlot } from "./schedule-slot";

interface ScheduleGridProps {
  days: ScheduleDay[];
  timeLabels: string[];
  columnCount: number;
  onSlotClick?: (_payload: ScheduleSlotClickPayload) => void;
}

/**
 * Вычисляет skipCounters для всех слотов заранее
 */
function calculateSkipCounters(
  days: ScheduleDay[],
  timeLabels: string[]
): number[][] {
  const skipCounters: number[][] = Array.from({ length: days.length }, () =>
    Array.from({ length: timeLabels.length }, () => 0)
  );

  for (const [slotIndex] of timeLabels.entries()) {
    for (const [dayIndex, day] of days.entries()) {
      if (skipCounters[dayIndex][slotIndex] > 0) {
        skipCounters[dayIndex][slotIndex + 1] =
          skipCounters[dayIndex][slotIndex] - 1;
        continue;
      }

      const slot = day.slots[slotIndex] ?? undefined;
      const span = Math.max(slot?.span ?? 1, 1);
      const availableSpan = Math.min(
        span,
        Math.max(timeLabels.length - slotIndex, 1)
      );

      if (availableSpan > 1) {
        for (let i = 1; i < availableSpan; i++) {
          if (slotIndex + i < timeLabels.length) {
            skipCounters[dayIndex][slotIndex + i] = availableSpan - i;
          }
        }
      }
    }
  }

  return skipCounters;
}

/**
 * Компонент сетки расписания
 * @param props - Свойства компонента
 * @returns JSX элемент сетки расписания
 */
export function ScheduleGrid({
  columnCount,
  days,
  onSlotClick,
  timeLabels,
}: ScheduleGridProps) {
  const skipCounters = React.useMemo(
    () => calculateSkipCounters(days, timeLabels),
    [days, timeLabels]
  );

  return (
    <div className="-mx-2 overflow-x-auto px-2 sm:-mx-4 sm:px-4">
      <div
        className="inline-grid min-w-full gap-3"
        style={{
          gridAutoRows: "minmax(3rem, auto)",
          gridTemplateColumns: `auto repeat(${columnCount}, minmax(140px, 1fr))`,
        }}
      >
        <div className="h-full" />
        {days.map((day) => (
          <ScheduleDayHeader day={day} key={day.id} />
        ))}

        {timeLabels.map((timeLabel, slotIndex) => (
          <React.Fragment key={`${timeLabel}-${slotIndex}`}>
            <div className="flex min-h-[3rem] items-center justify-end pr-3 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:min-h-[3.5rem] sm:text-sm">
              {timeLabel}
            </div>

            {days.map((day, dayIndex) => {
              const skip = skipCounters[dayIndex][slotIndex];

              if (skip > 0) {
                return (
                  <React.Fragment key={`${day.id}-${slotIndex}-placeholder`} />
                );
              }

              const slot = day.slots[slotIndex] ?? undefined;

              return (
                <ScheduleSlot
                  day={day}
                  dayIndex={dayIndex}
                  key={`${day.id}-${slotIndex}`}
                  onClick={onSlotClick}
                  slot={slot}
                  slotIndex={slotIndex}
                  timeLabel={timeLabel}
                  timeLabels={timeLabels}
                />
              );
            })}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
