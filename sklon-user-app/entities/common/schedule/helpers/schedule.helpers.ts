import type { ScheduleDay, ScheduleSlot, ScheduleSlotStatus } from './schedule.types';

export const statusClasses: Record<ScheduleSlotStatus, string> = {
  available: 'bg-schedule-available',
  booked: 'bg-schedule-booked',
  reserved: 'bg-schedule-reserved',
  unavailable: 'bg-schedule-unavailable',
};

export const statusLabels: Record<ScheduleSlotStatus, string> = {
  available: 'свободный слот',
  booked: 'выбранный вами слот',
  reserved: 'забронированный слот',
  unavailable: 'недоступный слот',
};

export const legendIndicatorClasses: Record<ScheduleSlotStatus, string> = {
  available: 'bg-schedule-available',
  booked: 'bg-schedule-booked',
  reserved: 'bg-schedule-reserved',
  unavailable: 'bg-schedule-unavailable',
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
  slot: ScheduleSlot | undefined,
  dayId: string,
  slotIndex: number,
  timeLabel: string,
): ScheduleSlot {
  return (
    slot ?? {
      id: `${dayId}-${slotIndex}`,
      start: timeLabel,
      status: 'unavailable',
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
  day: ScheduleDay,
  timeLabel: string,
  slot: ScheduleSlot | undefined,
  statusLabel: string,
): string {
  const dayLabel = `${day.label}${day.subLabel ? ` ${day.subLabel}` : ''}`;
  const timeRange = slot?.end ? ` – ${slot.end}` : '';
  return `${dayLabel}, ${timeLabel}${timeRange}, ${statusLabel}`;
}
