import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { APP_STORAGE_KEY } from '@/shared/store/app/app.constants';

import { SearchFormData } from '../../instructorForms/types';
import { OrderLessonDraft } from '../../order';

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

export function findFirstFreeHour(
  day: ScheduleDay,
  duration: number, // длительность в часах
): { start: string; end: string } | null {
  const slots = day.slots;
  const slotsNeeded = duration * 4; // 1 час = 4 слота (по 15 минут)

  for (let i = 0; i <= slots.length - slotsNeeded; i++) {
    let allAvailable = true;

    // Проверяем все необходимые слоты подряд
    for (let j = 0; j < slotsNeeded; j++) {
      const slot = slots[i + j];
      if (!slot || slot.status !== 'available') {
        allAvailable = false;
        break;
      }
    }

    if (allAvailable) {
      const firstSlot = slots[i];
      const lastSlot = slots[i + slotsNeeded - 1];

      return {
        end: `${lastSlot?.end ?? lastSlot?.start}`,
        start: firstSlot?.start ?? '',
      };
    }
  }

  return null;
}

export function createLessonsFromSearch(
  search: SearchFormData,
  scheduleDays: ScheduleDay[],
): OrderLessonDraft[] {
  if (!search.dateData?.date) return [];

  const targetDate = new Date(search.dateData.date);
  const duration = search.dateData.duration || 1; // по умолчанию 1 час, если не указано

  const day = scheduleDays.find((d) => {
    const slot = d.slots.find(Boolean);
    if (!slot) return false;
    return new Date(slot.start).toDateString() === targetDate.toDateString();
  });

  if (!day) return [];

  let start: string | undefined;
  let end: string | undefined;

  // Пытаемся найти слот по указанному времени
  if (search.dateData.startTime) {
    const slot = day.slots.find((s) => s?.start.includes(search.dateData.startTime ?? ''));

    if (slot) {
      // Проверяем, доступны ли все следующие слоты для нужной длительности
      const slotIndex = day.slots.findIndex((s) => s?.start === slot.start);
      if (slotIndex !== -1) {
        const slotsNeeded = duration * 4;
        let allAvailable = true;

        for (let i = 0; i < slotsNeeded; i++) {
          const nextSlot = day.slots[slotIndex + i];
          if (!nextSlot || nextSlot.status !== 'available') {
            allAvailable = false;
            break;
          }
        }

        if (allAvailable) {
          start = slot.start;
          const lastSlot = day.slots[slotIndex + slotsNeeded - 1];
          end = `${lastSlot?.end ?? lastSlot?.start}`;
        }
      }
    }
  }

  // Если не нашли по времени, ищем первый свободный промежуток нужной длительности
  if (!start || !end) {
    const free = findFirstFreeHour(day, duration);
    if (!free) return [];

    start = free.start;
    end = free.end;
  }

  const age = search.students?.type === 'adults' ? 'GrownUp' : 'Child';
  const APP_STORAGE = localStorage.getItem(APP_STORAGE_KEY)
    ? JSON.parse(localStorage.getItem(APP_STORAGE_KEY) ?? '{}')
    : '';
  const sportId = APP_STORAGE.sports?.find((s: { name: string }) => s.name === search.sport)?.id;

  return [
    {
      age: age || null,
      clientsCount: Number(search.students?.adults) || Number(search.students?.children) || 0,
      endDate: end,
      sportId,
      startDate: start,
    },
  ];
}
