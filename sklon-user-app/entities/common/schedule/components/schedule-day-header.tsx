import { memo } from 'react';

import type { ScheduleDay } from '../helpers/schedule.types';

interface ScheduleDayHeaderProps {
  day: ScheduleDay;
}

/**
 * Компонент заголовка дня в расписании
 * @param props - Свойства компонента
 * @returns JSX элемент заголовка дня
 */
function Component({ day }: ScheduleDayHeaderProps) {
  return (
    <div className="flex flex-col items-center gap-1 leading-[15px] text-xs text-center text-secondary-foreground font-light pb-2 bg-white">
      <span>{day.label}</span>
      {day.subLabel && <span>{day.subLabel}</span>}
    </div>
  );
}

export const ScheduleDayHeader = memo(Component, (prev, next) => {
  return prev.day.id === next.day.id;
});
