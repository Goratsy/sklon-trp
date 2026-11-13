import type { ScheduleDay } from '../types'

interface ScheduleDayHeaderProps {
  day: ScheduleDay
}

/**
 * Компонент заголовка дня в расписании
 * @param props - Свойства компонента
 * @returns JSX элемент заголовка дня
 */
export function ScheduleDayHeader({ day }: ScheduleDayHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl bg-slate-50 py-3 text-center">
      <span className="text-base font-semibold text-slate-900 sm:text-lg">
        {day.label}
      </span>
      {day.subLabel
        ? (
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500 sm:text-sm">
              {day.subLabel}
            </span>
          )
        : null}
    </div>
  )
}
