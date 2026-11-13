import type { ScheduleDay, ScheduleSlot, ScheduleSlotStatus } from "./types";

export const statusClasses: Record<ScheduleSlotStatus, string> = {
  available:
    "bg-emerald-400/90 text-emerald-950 hover:bg-emerald-400 focus-visible:ring-emerald-400/60",
  booked:
    "bg-sky-500 text-white hover:bg-sky-600 focus-visible:ring-sky-500/60",
  reserved:
    "bg-orange-400 text-white hover:bg-orange-500 focus-visible:ring-orange-400/60",
  unavailable:
    "bg-slate-200 text-slate-500 hover:bg-slate-300 focus-visible:ring-slate-300",
};

export const statusLabels: Record<ScheduleSlotStatus, string> = {
  available: "Свободный слот",
  booked: "Забронированный вами слот",
  reserved: "Слот ученика",
  unavailable: "Недоступный слот",
};

export const legendIndicatorClasses: Record<ScheduleSlotStatus, string> = {
  available: "bg-emerald-400",
  booked: "bg-sky-500",
  reserved: "bg-orange-400",
  unavailable: "bg-slate-300",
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
  totalSlots: number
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
  timeLabel: string
): ScheduleSlot {
  return (
    slot ?? {
      id: `${dayId}-${slotIndex}`,
      start: timeLabel,
      status: "unavailable",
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
  statusLabel: string
): string {
  const dayLabel = `${day.label}${day.subLabel ? ` ${day.subLabel}` : ""}`;
  const timeRange = slot?.end ? ` – ${slot.end}` : "";
  return `${dayLabel}, ${timeLabel}${timeRange}, ${statusLabel}`;
}
