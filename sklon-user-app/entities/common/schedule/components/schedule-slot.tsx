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
  readonly?: boolean;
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

  // Определяем, должен ли слот быть отключен
  const shouldDisable =
    readonly || resolvedStatus === 'unavailable' || resolvedStatus === 'reserved' || !onClick;

  // Определяем классы в зависимости от режима readonly
  const getStatusClasses = () => {
    const baseClasses = cn(
      'flex h-5 w-full items-center justify-center rounded-[3px] border border-transparent bg-schedule-unavailable text-white transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white',
      statusClasses[resolvedStatus],
    );

    if (readonly) {
      // В режиме только для чтения убираем все интерактивные классы
      return cn(
        baseClasses,
        'cursor-default opacity-100', // Явно задаем opacity
      );
    }

    // В интерактивном режиме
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
        // Если режим readonly, полностью блокируем клик
        if (readonly) {
          event.preventDefault();
          return;
        }

        // В обычном режиме вызываем обработчик
        if (!shouldDisable && onClick) {
          onClick?.({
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
