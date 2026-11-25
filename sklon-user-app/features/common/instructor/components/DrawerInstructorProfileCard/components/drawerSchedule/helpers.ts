import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { SearchFormData } from '@/features/common/instructorForms/types';

/**
 * Подсвечивает выбранный слот (и следующие за ним согласно длительности) статусом 'booked'.
 * @param days - исходные дни расписания
 * @param searchData - данные поиска (содержат dateData)
 * @returns новый массив дней с обновлёнными статусами слотов
 */
export const highlightSelectedSlot = (
  days: ScheduleDay[],
  searchData: SearchFormData | null | undefined,
): ScheduleDay[] => {
  if (days.length === 0 || !searchData?.dateData?.date || !searchData?.dateData?.startTime) {
    return days;
  }

  const { date, duration, startTime } = searchData.dateData;
  if (!date || !startTime) return days;

  // Целевое время начала (минимальное время, с которого ищем)
  const targetDate = new Date(date);
  const [hours, minutes] = startTime.split(':').map(Number);
  targetDate.setHours(hours, minutes, 0, 0);
  const targetTime = targetDate.getTime();

  // Количество слотов для подсветки
  const slotsToHighlight = duration ? Math.round(duration * 4) : 4;

  // Формируем ключ дня для поиска
  const targetYear = targetDate.getFullYear();
  const targetMonth = String(targetDate.getMonth() + 1).padStart(2, '0');
  const targetDay = String(targetDate.getDate()).padStart(2, '0');
  const dayKey = `${targetYear}-${targetMonth}-${targetDay}`;

  // Находим день по дате
  const dayIndex = days.findIndex((d) => d.id.startsWith(dayKey));
  if (dayIndex === -1) return days;

  const day = days[dayIndex];

  // Ищем первый слот, который:
  // 1. Начинается не раньше targetTime
  // 2. Имеет достаточно свободных слотов подряд
  let foundSlotIndex = -1;

  for (let i = 0; i <= day.slots.length - slotsToHighlight; i++) {
    const currentSlot = day.slots[i];
    if (!currentSlot) continue;

    const slotTime = new Date(currentSlot.start).getTime();

    // Пропускаем слоты, которые начинаются раньше желаемого времени
    if (slotTime < targetTime) continue;

    // Проверяем, доступны ли все слоты подряд
    let allAvailable = true;
    for (let j = 0; j < slotsToHighlight; j++) {
      const nextSlot = day.slots[i + j];
      if (!nextSlot || nextSlot.status !== 'available') {
        allAvailable = false;
        break;
      }
    }

    if (allAvailable) {
      foundSlotIndex = i;
      break;
    }
  }

  if (foundSlotIndex === -1) return days;

  // Иммутабельное обновление
  const newDays = [...days];
  const newDay = { ...day, slots: [...day.slots] };

  for (let i = 0; i < slotsToHighlight; i++) {
    const currentSlot = newDay.slots[foundSlotIndex + i];
    if (currentSlot) {
      newDay.slots[foundSlotIndex + i] = { ...currentSlot, status: 'booked' };
    }
  }

  newDays[dayIndex] = newDay;
  return newDays;
};
