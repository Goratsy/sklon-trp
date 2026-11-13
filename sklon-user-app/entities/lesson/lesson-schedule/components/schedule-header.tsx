import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ScheduleHeaderProps {
  title: string
  onPrev?: () => void
  onNext?: () => void
}

/**
 * Компонент заголовка расписания с навигацией
 * @param props - Свойства компонента
 * @returns JSX элемент заголовка
 */
export function ScheduleHeader({ onNext, onPrev, title }: ScheduleHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center justify-between gap-4 sm:flex-1">
        <span aria-hidden className="h-6 w-6" />

        <h2 className="flex-1 text-center text-xl font-semibold text-slate-900 sm:text-2xl">
          {title}
        </h2>

        <div className="flex items-center justify-end gap-2">
          {onPrev
            ? (
                <button
                  aria-label="Предыдущая неделя"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/10 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  onClick={onPrev}
                  type="button"
                >
                  <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                </button>
              )
            : null}
          {onNext
            ? (
                <button
                  aria-label="Следующая неделя"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/10 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                  onClick={onNext}
                  type="button"
                >
                  <ChevronRight aria-hidden="true" className="h-5 w-5" />
                </button>
              )
            : null}
        </div>
      </div>
    </div>
  )
}
