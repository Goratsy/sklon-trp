import { type CSSProperties } from 'react';

import { cn } from '@/shared/lib/utils';

import type {
  ScheduleDay,
  ScheduleSlotClickPayload,
  ScheduleSlot as ScheduleSlotType,
} from '../helpers/schedule.types';

import {
  calculateAvailableSpan,
  createSlotAriaLabel,
  resolveSlot,
  statusClasses,
  statusLabels,
} from '../helpers/schedule.helpers';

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
  const availableSpan = calculateAvailableSpan(span, slotIndex, timeLabels.length);
  const resolvedStatus = slot.status;
  const ariaLabel = createSlotAriaLabel(day, timeLabel, slot, statusLabels[resolvedStatus]);
  const shouldDisable =
    resolvedStatus === 'unavailable' || resolvedStatus === 'reserved' || !onClick;

  return (
    <button
      aria-label={ariaLabel}
      className={cn(
        'flex h-5 w-full items-center justify-center rounded-[3px] duration-200 ease-in-out hover:opacity-70 active:opacity-50 bg-schedule-unavailable border border-transparent hover: text-white transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        !shouldDisable ? 'cursor-pointer' : 'cursor-default hover:opacity-100 active:opacity-100',
        statusClasses[resolvedStatus],
      )}
      data-status={resolvedStatus}
      disabled={shouldDisable}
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
    />
  );
}
