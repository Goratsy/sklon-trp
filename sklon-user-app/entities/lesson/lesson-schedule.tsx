import { Slot } from '@radix-ui/react-slot'
import * as React from 'react'

import { cn } from '@/shared/lib/utils'

import type { LessonScheduleProps } from './lesson-schedule/types'

import { ScheduleGrid } from './lesson-schedule/components/schedule-grid'
import { ScheduleHeader } from './lesson-schedule/components/schedule-header'
import { ScheduleLegend } from './lesson-schedule/components/schedule-legend'
import { defaultLegend } from './lesson-schedule/constants'

export type {
  ScheduleDay,
  ScheduleLegendItem,
  ScheduleSlot,
  ScheduleSlotClickPayload,
  ScheduleSlotStatus,
} from './lesson-schedule/types'

/**
 * Компонент расписания занятий с поддержкой слотов и легенды
 * @param props - Свойства компонента расписания
 * @param props.className - Дополнительные CSS классы
 * @param props.days - Массив дней с расписанием
 * @param props.footerActions - Дополнительные действия в футере
 * @param props.legendItems - Элементы легенды
 * @param props.onNext - Обработчик перехода к следующей неделе
 * @param props.onPrev - Обработчик перехода к предыдущей неделе
 * @param props.onSlotClick - Обработчик клика по слоту
 * @param props.timeLabels - Метки времени для расписания
 * @param props.title - Заголовок расписания
 * @param ref - Ref для корневого элемента
 * @returns JSX элемент расписания
 */

export const LessonSchedule = React.forwardRef<
  HTMLDivElement,
  LessonScheduleProps
>(
  (
    {
      className,
      days,
      footerActions,
      legendItems,
      onNext,
      onPrev,
      onSlotClick,
      timeLabels,
      title = 'Расписание',
      ...props
    },
    ref,
  ) => {
    const columnCount = Math.max(days.length, 1)
    const resolvedLegend = legendItems?.length ? legendItems : defaultLegend

    return (
      <div
        className={cn(
          'flex flex-col gap-6 rounded-3xl bg-white p-4 shadow-lg ring-1 ring-slate-100 sm:p-6 lg:p-8',
          className,
        )}
        ref={ref}
        {...props}
      >
        <ScheduleHeader onNext={onNext} onPrev={onPrev} title={title} />

        <ScheduleGrid
          columnCount={columnCount}
          days={days}
          onSlotClick={onSlotClick}
          timeLabels={timeLabels}
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <ScheduleLegend items={resolvedLegend} />

          {footerActions
            ? (
                <Slot className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                  {footerActions}
                </Slot>
              )
            : null}
        </div>
      </div>
    )
  },
)

LessonSchedule.displayName = 'LessonSchedule'
