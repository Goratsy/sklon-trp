import type { HeatScheduleDay } from '../helpers/schedule.types';

interface ScheduleDayHeaderProps {
  day: HeatScheduleDay;
}

/**
 * Компонент заголовка дня в расписании
 * @param props - Свойства компонента
 * @returns JSX элемент заголовка дня
 */
export function ScheduleDayHeader({ day }: ScheduleDayHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-1 leading-[15px] text-xs text-center text-secondary-foreground font-light pb-2 bg-white">
      <span>{day.label}</span>
      {day.subLabel && <span>{day.subLabel}</span>}
    </div>
  );
}
