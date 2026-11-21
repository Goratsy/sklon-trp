import { ScheduleDay, ScheduleSlotStatus } from '@/entities/common/schedule/helpers/schedule.types';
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
): ScheduleDay => {
  const date = day.date;
  if (!date) {
    return { id: '', label: '', slots: [] };
  }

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

    return {
      end: formatLocalIso(slotEnd), // локальное ISO
      id: `${date}_${timeLabel}`,
      start: formatLocalIso(slotStart), // локальное ISO
      status,
    };
  });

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
