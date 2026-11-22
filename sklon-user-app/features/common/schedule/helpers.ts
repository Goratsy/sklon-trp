import {
  ScheduleDay,
  ScheduleSlot,
  ScheduleSlotStatus,
} from '@/entities/common/schedule/helpers/schedule.types';
import { DayScheduleResponse } from '@/shared/api';

import { TIME } from '../instructorForms/constants';
import { isInInterval } from './utils';

const pad = (n: number) => n.toString().padStart(2, '0');

const formatLocalIso = (date: Date) => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
};

export const mapDayScheduleToGridDay = (
  day: DayScheduleResponse,
  timeLabels: readonly string[],
  currentDate?: Date,
): ScheduleDay | null => {
  const date = day.date;
  if (!date) {
    return null;
  }

  const today = currentDate || new Date();
  const currentTime = today.getTime();

  // Проверяем, является ли день сегодняшним
  const isToday = new Date(date).toDateString() === today.toDateString();

  const slots = timeLabels.map((timeLabel) => {
    const [h, m] = timeLabel.split(':').map(Number);

    const slotStart = new Date(`${date}T00:00:00`);
    slotStart.setHours(h, m, 0, 0);

    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(slotEnd.getMinutes() + 15);

    const slotStartTs = slotStart.getTime();
    const slotEndTs = slotEnd.getTime();

    // 1️⃣ Проверяем рабочее время
    const isWorkingSlot = day.schedule?.some((interval) =>
      isInInterval(slotStartTs, slotEndTs, interval.startDate ?? '', interval.endDate ?? ''),
    );

    if (!isWorkingSlot) {
      return null;
    }

    // 2️⃣ Проверяем занятость
    const busySlot = day.busySlots?.find((interval) =>
      isInInterval(slotStartTs, slotEndTs, interval.startDate ?? '', interval.endDate ?? ''),
    );

    let status: ScheduleSlotStatus = 'available';

    if (busySlot) {
      status = busySlot.isOccupiedByCurrent ? 'reserved' : 'unavailable';
    }

    // 3️⃣ Правило 1: если слот в прошлом, делаем его unavailable
    if (isToday && slotStartTs < currentTime) {
      status = 'unavailable';
    }

    return {
      end: formatLocalIso(slotEnd),
      id: `${date}_${timeLabel}`,
      start: formatLocalIso(slotStart),
      status,
    };
  });

  // Правило 2: если все слоты unavailable (нет available или reserved) и день сегодняшний, удаляем день
  const hasAvailableOrReservedSlot = slots.some(
    (slot) => slot && (slot.status === 'available' || slot.status === 'reserved'),
  );

  // Если это сегодняшний день и нет доступных слотов, не показываем день
  if (isToday && !hasAvailableOrReservedSlot) {
    return null;
  }

  const dateObj = new Date(date);
  const month = dateObj.toLocaleDateString('ru-RU', {
    month: 'long',
  });

  return {
    id: date,
    label: dateObj.toLocaleDateString('ru-RU', {
      day: 'numeric',
    }),
    slots,
    subLabel: month.charAt(0).toUpperCase() + month.slice(1),
  };
};

// Генератор временных меток с интервалом 15 минут
export const generateTimeLabels = (
  startHour: number = 9,
  endHour: number = 18,
  intervalMinutes: number = 15,
): string[] => {
  const labels: string[] = [];
  const totalMinutes = (endHour - startHour) * 60;
  const intervals = totalMinutes / intervalMinutes;

  for (let i = 0; i <= intervals; i++) {
    const totalMinutes = startHour * 60 + i * intervalMinutes;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    labels.push(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`);
  }

  return labels;
};

// Временные метки с интервалом 15 минут (9:00 - 12:15)
export const timeLabels15min = generateTimeLabels(
  Number(TIME.at(0)?.split(':')[0]),
  Number(TIME.at(-1)?.split(':')[0]),
  15,
);

// Преобразование таблицы в полную таблицу

/**
 * Параметры для создания расписания с пустыми слотами
 */
interface ScheduleOptions {
  /** Начальная дата периода (YYYY-MM-DD) */
  startDate?: string;
  /** Количество дней в периоде */
  daysCount: number;
  /** Временные метки (каждый час) */
  timeLabels?: readonly string[];
  /** Интервал между слотами в минутах (по умолчанию 15 минут) */
  intervalMinutes?: number;
  /** Статус для пустых слотов */
  emptySlotStatus?: ScheduleSlotStatus;
}

/**
 * Генерирует временные метки с заданным интервалом
 */
const generateTimeSlots = (
  timeLabels: readonly string[],
  intervalMinutes: number = 15,
): string[] => {
  const slots: string[] = [];

  for (let i = 0; i < timeLabels.length; i++) {
    const currentTime = timeLabels[i];
    const [currentHours, currentMinutes] = currentTime.split(':').map(Number);

    // Если это не последняя временная метка
    if (i < timeLabels.length - 1) {
      const nextTime = timeLabels[i + 1];
      const [nextHours, nextMinutes] = nextTime.split(':').map(Number);

      // Вычисляем разницу в минутах между текущим и следующим временем
      const currentTotalMinutes = currentHours * 60 + currentMinutes;
      const nextTotalMinutes = nextHours * 60 + nextMinutes;
      const diffMinutes = nextTotalMinutes - currentTotalMinutes;

      // Создаем слоты с заданным интервалом между текущим и следующим временем
      for (let j = 0; j < diffMinutes; j += intervalMinutes) {
        const slotMinutes = currentTotalMinutes + j;
        const slotHours = Math.floor(slotMinutes / 60);
        const slotMins = slotMinutes % 60;
        slots.push(
          `${slotHours.toString().padStart(2, '0')}:${slotMins.toString().padStart(2, '0')}`,
        );
      }
    } else {
      // Для последней временной метки создаем один слот
      slots.push(currentTime);
    }
  }

  return slots;
};

/**
 * Создает дни с пустыми слотами для заданного периода
 */
const createEmptyScheduleDays = (options: ScheduleOptions): ScheduleDay[] => {
  const {
    daysCount,
    emptySlotStatus = 'unavailable',
    intervalMinutes = 15,
    startDate = new Date().toISOString().split('T')[0],
    timeLabels = TIME,
  } = options;

  const startDateObj = new Date(startDate);

  if (Number.isNaN(startDateObj.getTime())) {
    throw new TypeError(`Invalid start date: ${startDate}`);
  }

  // Генерируем детализированные временные слоты
  const detailedTimeSlots = generateTimeSlots(timeLabels, intervalMinutes);

  const scheduleDays: ScheduleDay[] = [];

  for (let i = 0; i < daysCount; i++) {
    const currentDate = new Date(startDateObj);
    currentDate.setDate(startDateObj.getDate() + i);

    const dateStr = currentDate.toISOString().split('T')[0];
    const month = currentDate.toLocaleDateString('ru-RU', { month: 'long' });
    const day = currentDate.getDate().toString();

    // Создаем слоты для каждого времени в локальном времени (как в mapDayScheduleToGridDay),
    // чтобы выбранное пользователем время 13:30 не превращалось в 10:30 UTC в запросе
    const slots: ScheduleSlot[] = detailedTimeSlots.map((timeSlot) => {
      const [hours, minutes] = timeSlot.split(':').map(Number);
      const slotStart = new Date(currentDate);
      slotStart.setHours(hours, minutes, 0, 0);

      const slotEnd = new Date(slotStart);
      slotEnd.setMinutes(slotEnd.getMinutes() + intervalMinutes);

      return {
        end: formatLocalIso(slotEnd),
        id: `${dateStr}_${timeSlot}`,
        span: 1,
        start: formatLocalIso(slotStart),
        status: emptySlotStatus,
      };
    });

    scheduleDays.push({
      id: dateStr,
      label: day,
      slots,
      subLabel: month.charAt(0).toUpperCase() + month.slice(1),
    });
  }

  return scheduleDays;
};

/**
 * Объединяет существующие дни с днями, содержащими пустые слоты
 * Сохраняет null значения из существующих дней
 */
const mergeScheduleWithEmptySlots = (
  existingDays: ScheduleDay[],
  emptyDays: ScheduleDay[],
): ScheduleDay[] => {
  // Создаем мапу для быстрого поиска дней по ID
  const emptyDaysMap = new Map(emptyDays.map((day) => [day.id, day]));
  const resultDays: ScheduleDay[] = [];

  // Объединяем существующие дни с пустыми
  for (const existingDay of existingDays) {
    const emptyDay = emptyDaysMap.get(existingDay.id);

    if (emptyDay) {
      // Если есть соответствующий пустой день, объединяем слоты
      const mergedSlots = mergeSlotsForDay(existingDay.slots, emptyDay.slots);
      resultDays.push({
        ...existingDay,
        slots: mergedSlots,
      });
      emptyDaysMap.delete(existingDay.id);
    } else {
      // Если нет соответствующего пустого дня, оставляем как есть
      resultDays.push(existingDay);
    }
  }

  // Добавляем оставшиеся пустые дни
  for (const emptyDay of emptyDaysMap.values()) {
    resultDays.push(emptyDay);
  }

  // Сортируем дни по дате
  return resultDays.toSorted((a, b) => a.id.localeCompare(b.id));
};

/**
 * Объединяет слоты для одного дня
 * Сохраняет null значения и приоритет существующих слотов
 */
const mergeSlotsForDay = (
  existingSlots: Array<ScheduleSlot | null | undefined>,
  emptySlots: Array<ScheduleSlot | null | undefined>,
): Array<ScheduleSlot | null | undefined> => {
  // Создаем мапу для быстрого поиска существующих слотов по ID
  const existingSlotsMap = new Map<string, ScheduleSlot | null | undefined>();

  for (const slot of existingSlots) {
    if (slot) {
      existingSlotsMap.set(slot.id, slot);
    } else {
      // Для null слотов нужно проверить, есть ли они в emptySlots
      // Найдем соответствующий empty slot по времени
      const slotTime = getSlotTimeFromIndex(existingSlots.indexOf(slot), emptySlots);
      if (slotTime) {
        existingSlotsMap.set(slotTime.id, null);
      }
    }
  }

  // Объединяем слоты
  return emptySlots.map((emptySlot) => {
    const existingSlot = existingSlotsMap.get(emptySlot?.id ?? '');

    if (existingSlot !== undefined) {
      // Если есть существующий слот (или null), возвращаем его
      return existingSlot;
    }

    // Возвращаем пустой слот
    return emptySlot;
  });
};

/**
 * Вспомогательная функция для получения времени слота по индексу
 */
const getSlotTimeFromIndex = (
  index: number,
  emptySlots: Array<ScheduleSlot | null | undefined>,
): ScheduleSlot | null => {
  if (index >= 0 && index < emptySlots.length) {
    return emptySlots[index] ?? null;
  }
  return null;
};

/**
 * Основной форматтер для создания полного расписания
 */
export const createFullSchedule = (
  existingDays: ScheduleDay[],
  periodOptions: ScheduleOptions,
): ScheduleDay[] => {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const today = new Date().toISOString().split('T')[0];

  // Если сегодня нет доступных слотов, то не отображаем день
  const startDate = existingDays[0]?.slots.some((slot) => slot?.status === 'available')
    ? tomorrow
    : today;

  // Создаем дни с пустыми слотами (каждые 15 минут)
  const emptyDays = createEmptyScheduleDays({
    startDate,
    ...periodOptions,
    intervalMinutes: 15, // Форсируем 15-минутные интервалы
  });

  // Объединяем с существующими днями
  return mergeScheduleWithEmptySlots(existingDays, emptyDays);
};
