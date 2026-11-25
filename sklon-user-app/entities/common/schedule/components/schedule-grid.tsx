import * as React from 'react';

import { cn } from '@/shared/lib/utils';

import type { ScheduleDay, ScheduleSlotClickPayload } from '../helpers/schedule.types';

import { ScheduleDayHeader } from './schedule-day-header';
import { ScheduleSlot } from './schedule-slot';

interface ScheduleGridProps {
  days: ScheduleDay[];
  timeLabels: string[];
  columnCount: number;
  onSlotClick?: (_payload: ScheduleSlotClickPayload) => void;
  readonly?: boolean;
  className?: string;
  showLastTimeLabel?: boolean;
  onScroll?: React.UIEventHandler<HTMLDivElement>;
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

const TIME_COL_CLASS = 'w-11';
const HEADER_CLASS = 'h-[42px]';

/**
 * Компонент сетки расписания
 * @param props - Свойства компонента
 * @returns JSX элемент сетки расписания
 */
function ScheduleGridComponent({
  className,
  columnCount,
  days,
  onScroll,
  onSlotClick,
  readonly = false,
  showLastTimeLabel = true,
  timeLabels,
}: ScheduleGridProps) {
  const skipCounters = React.useMemo(
    () => calculateSkipCounters(days, timeLabels),
    [days, timeLabels],
  );

  // Определяем, какие timeLabels показывать в слотах
  const slotTimeLabels = showLastTimeLabel ? timeLabels.slice(0, -1) : timeLabels;

  return (
    <div className={cn('h-full min-h-0 max-h-screen', className)}>
      {/* единый скролл по X и Y */}
      <div className="h-full min-h-0 overflow-auto no-scrollbar relative" onScroll={onScroll}>
        {/* внутренний контент может быть шире — для горизонтального скролла */}
        <div className="min-w-max">
          {/* ===== Sticky header bar (фикс по Y, но НЕ по X) ===== */}
          <div className="sticky top-0 z-30 bg-white">
            <div className="flex">
              {/* левый верхний угол: фикс по X + по Y */}
              <div className={cn(TIME_COL_CLASS, HEADER_CLASS, 'sticky left-0 z-40 bg-white')} />

              {/* хедеры дней: едут по X, но фиксируются по Y (за счёт sticky bar) */}
              <div
                className={cn('grid gap-1.5', HEADER_CLASS)}
                style={{
                  gridTemplateColumns: `repeat(${columnCount}, minmax(96px, 1fr))`,
                }}
              >
                {days.map((day) => (
                  <ScheduleDayHeader day={day} key={day.id} />
                ))}
              </div>
            </div>
          </div>

          {/* ===== Body ===== */}
          <div className="flex h-full">
            {/* Левая колонка времени: фикс по X, но скроллится по Y */}
            <div className={cn(TIME_COL_CLASS, 'sticky left-0 z-20 bg-white self-stretch h-full')}>
              {/* чтобы метки стартовали ровно под контентом (после header bar),
                  мы НЕ делаем второй header spacer — он уже в sticky bar выше */}
              <div className="pt-2.5 h-full flex flex-col gap-1.5">
                {timeLabels.map((timeLabel, slotIndex) => (
                  <div
                    className="h-5 last:h-1 flex items-start text-right justify-end pr-2 text-[11px] font-medium leading-none text-secondary-gray-light -translate-y-2"
                    key={`${timeLabel}-${slotIndex}-timelabel`}
                  >
                    {timeLabel}
                  </div>
                ))}
              </div>
            </div>

            {/* Слоты: скроллятся и по X и по Y (общий контейнер) */}
            <div
              className="grid gap-1.5 pt-2.5"
              style={{
                gridAutoRows: 'min-content',
                gridTemplateColumns: `repeat(${columnCount}, minmax(96px, 1fr))`,
              }}
            >
              {slotTimeLabels.map((timeLabel, slotIndex) => (
                <React.Fragment key={`${timeLabel}-${slotIndex}`}>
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
                        onClick={readonly ? undefined : onSlotClick}
                        readonly={readonly}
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
        </div>
      </div>
    </div>
  );
}

/**
 * Кастомный comparator
 * Перерендер только если реально изменились данные
 */
function areEqual(prev: ScheduleGridProps, next: ScheduleGridProps) {
  if (prev.columnCount !== next.columnCount) return false;
  if (prev.readonly !== next.readonly) return false;
  if (prev.showLastTimeLabel !== next.showLastTimeLabel) return false;
  if (prev.className !== next.className) return false;

  // если ссылка на массив дней изменилась — обновляем
  if (prev.days !== next.days) return false;

  // если timeLabels изменились
  if (prev.timeLabels !== next.timeLabels) return false;

  // обработчик
  if (prev.onSlotClick !== next.onSlotClick) return false;

  return true;
}

export const ScheduleGrid = React.memo(ScheduleGridComponent, areEqual);
