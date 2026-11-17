import * as React from 'react';

import type { ScheduleDay, ScheduleSlotClickPayload } from '../helpers/schedule.types';

import { ScheduleDayHeader } from './schedule-day-header';
import { ScheduleSlot } from './schedule-slot';

interface ScheduleGridProps {
  days: ScheduleDay[];
  timeLabels: string[];
  columnCount: number;
  onSlotClick?: (_payload: ScheduleSlotClickPayload) => void;
  readonly?: boolean;
}

/**
 * Вычисляет skipCounters для всех слотов заранее
 */
function calculateSkipCounters(days: ScheduleDay[], timeLabels: string[]): number[][] {
  const skipCounters: number[][] = Array.from({ length: days.length }, () =>
    Array.from({ length: timeLabels.length }, () => 0),
  );

  for (const [slotIndex] of timeLabels.entries()) {
    for (const [dayIndex, day] of days.entries()) {
      if (skipCounters[dayIndex][slotIndex] > 0) {
        skipCounters[dayIndex][slotIndex + 1] = skipCounters[dayIndex][slotIndex] - 1;
        continue;
      }

      const slot = day.slots[slotIndex] ?? undefined;
      const span = Math.max(slot?.span ?? 1, 1);
      const availableSpan = Math.min(span, Math.max(timeLabels.length - slotIndex, 1));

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
  readonly = false,
  timeLabels,
}: ScheduleGridProps) {
  const skipCounters = React.useMemo(
    () => calculateSkipCounters(days, timeLabels),
    [days, timeLabels],
  );

  return (
    <div className="no-scrollbar -mx-2 overflow-x-auto">
      <div
        className="inline-grid justify-center min-w-full gap-1.5"
        style={{
          gridTemplateColumns: `auto repeat(${columnCount}, minmax(96px, 1fr))`,
        }}
      >
        <div className="h-full" />
        {days.map((day) => (
          <ScheduleDayHeader day={day} key={day.id} />
        ))}

        {timeLabels.map((timeLabel, slotIndex) => (
          <React.Fragment key={`${timeLabel}-${slotIndex}`}>
            <div className="flex items-start justify-end pr-[3px] text-[11px] font-medium leading-none text-secondary-gray-light -translate-y-2">
              {timeLabel}
            </div>

            {days.map((day, dayIndex) => {
              const skip = skipCounters[dayIndex][slotIndex];

              if (skip > 0) {
                return <React.Fragment key={`${day.id}-${slotIndex}-placeholder`} />;
              }

              const slot = day.slots[slotIndex] ?? undefined;

              return (
                <ScheduleSlot
                  day={day}
                  dayIndex={dayIndex}
                  key={`${day.id}-${slotIndex}`}
                  onClick={readonly ? undefined : onSlotClick} // Не передаем обработчик в readonly режиме
                  readonly={readonly} // Передаем параметр readonly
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
