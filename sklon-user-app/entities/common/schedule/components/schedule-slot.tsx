import { type CSSProperties, memo } from 'react';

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
  readonly?: boolean;
}

function ScheduleSlotComponent({
  day,
  dayIndex,
  onClick,
  readonly = false,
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
    readonly || resolvedStatus === 'unavailable' || resolvedStatus === 'reserved' || !onClick;

  const getStatusClasses = () => {
    const baseClasses = cn(
      'flex h-5 w-full items-center justify-center rounded-[3px] border border-transparent bg-schedule-unavailable text-white transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
      statusClasses[resolvedStatus],
    );

    if (readonly) {
      return cn(baseClasses, 'cursor-default opacity-100');
    }

    return cn(
      baseClasses,
      !shouldDisable
        ? 'cursor-pointer duration-200 ease-in-out hover:opacity-70 active:opacity-50'
        : 'cursor-default opacity-100',
    );
  };

  return (
    <button
      aria-label={readonly ? `${ariaLabel} (только для просмотра)` : ariaLabel}
      className={getStatusClasses()}
      data-readonly={readonly}
      data-status={resolvedStatus}
      disabled={shouldDisable}
      onClick={(event) => {
        if (readonly) {
          event.preventDefault();
          return;
        }

        if (!shouldDisable && onClick) {
          onClick({
            day,
            dayIndex,
            slot,
            slotIndex,
            timeLabel,
          });
        }
      }}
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

/**
 * Comparator для мемоизации
 */
function areEqual(prev: ScheduleSlotProps, next: ScheduleSlotProps) {
  // readonly
  if (prev.readonly !== next.readonly) return false;

  // slot index
  if (prev.slotIndex !== next.slotIndex) return false;

  // day index
  if (prev.dayIndex !== next.dayIndex) return false;

  // time label
  if (prev.timeLabel !== next.timeLabel) return false;

  // handler
  if (prev.onClick !== next.onClick) return false;

  // slot reference
  if (prev.slot === next.slot) return true;

  // если один из них undefined
  if (!prev.slot || !next.slot) return false;

  // сравниваем только важные поля
  if (prev.slot.id !== next.slot.id) return false;
  if (prev.slot.status !== next.slot.status) return false;
  if (prev.slot.span !== next.slot.span) return false;
  if (prev.slot.start !== next.slot.start) return false;
  if (prev.slot.end !== next.slot.end) return false;

  return true;
}

export const ScheduleSlot = memo(ScheduleSlotComponent, areEqual);
