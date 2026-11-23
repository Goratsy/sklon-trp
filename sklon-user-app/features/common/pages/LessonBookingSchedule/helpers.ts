import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

export const mergeDays = (prev: ScheduleDay[], next: ScheduleDay[]) => {
  const map = new Map(prev.map((d) => [d.id, d]));

  return next.map((day) => {
    const prevDay = map.get(day.id);

    if (!prevDay) return day;

    // если слоты те же — возвращаем старый объект
    if (prevDay.slots === day.slots) {
      return prevDay;
    }

    return day;
  });
};
