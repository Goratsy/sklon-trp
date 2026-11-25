import { HeatScheduleDay, HeatScheduleSlot, HeatScheduleSlotStatus } from './schedule.types';

export const statusClasses: Record<HeatScheduleSlotStatus, string> = {
  'heat-20-40': 'bg-heat-schedule-more-20-less-40',
  'heat-40-60': 'bg-heat-schedule-more-40-less-60',
  'heat-60-80': 'bg-heat-schedule-more-60-less-80',
  'heat-less-20': 'bg-heat-schedule-less-20',
  'heat-more-80': 'bg-heat-schedule-more-80',
  unavailable: 'bg-heat-schedule-less-20',
};

export const statusLabels: Record<HeatScheduleSlotStatus, string> = {
  'heat-20-40': 'забронировано 20% - 40%',
  'heat-40-60': 'забронировано 40% - 60%',
  'heat-60-80': 'забронировано 60% - 80%',
  'heat-less-20': 'забронировано < 20%',
  'heat-more-80': 'забронировано > 80%',
  unavailable: 'забронировано < 20%',
};

export const legendIndicatorClasses: Record<HeatScheduleSlotStatus, string> = {
  'heat-20-40': 'bg-heat-schedule-more-20-less-40',
  'heat-40-60': 'bg-heat-schedule-more-40-less-60',
  'heat-60-80': 'bg-heat-schedule-more-60-less-80',
  'heat-less-20': 'bg-heat-schedule-less-20',
  'heat-more-80': 'bg-heat-schedule-more-80',
  unavailable: 'bg-heat-schedule-less-20',
};

/**
 * Вычисляет доступный span для слота с учетом границ расписания
 * @param span - Желаемый span слота
 * @param slotIndex - Индекс слота
 * @param totalSlots - Общее количество слотов
 * @returns Доступный span для слота
 */
export function calculateAvailableSpan(
  span: number,
  slotIndex: number,
  totalSlots: number,
): number {
  return Math.min(span, Math.max(totalSlots - slotIndex, 1));
}

/**
 * Создает резолвленный слот из данных или создает дефолтный
 * @param slot - Существующий слот или undefined
 * @param dayId - ID дня
 * @param slotIndex - Индекс слота
 * @param timeLabel - Метка времени
 * @returns Резолвленный слот
 */
export function resolveSlot(
  slot: HeatScheduleSlot | undefined,
  dayId: string,
  slotIndex: number,
  timeLabel: string,
): HeatScheduleSlot {
  return (
    slot ?? {
      id: `${dayId}-${slotIndex}`,
      start: timeLabel,
      status: 'heat-less-20',
    }
  );
}

/**
 * Создает aria-label для слота
 * @param day - День расписания
 * @param timeLabel - Метка времени
 * @param slot - Слот
 * @param statusLabel - Метка статуса
 * @returns Aria-label строка
 */
export function createSlotAriaLabel(
  day: HeatScheduleDay,
  timeLabel: string,
  slot: HeatScheduleSlot | undefined,
  statusLabel: string,
): string {
  const dayLabel = `${day.label}${day.subLabel ? ` ${day.subLabel}` : ''}`;
  const timeRange = slot?.end ? ` – ${slot.end}` : '';
  return `${dayLabel}, ${timeLabel}${timeRange}, ${statusLabel}`;
}
