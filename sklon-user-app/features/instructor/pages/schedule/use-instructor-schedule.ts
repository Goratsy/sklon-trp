'use client';

import { useCallback, useEffect, useState } from 'react';

import type { ScheduleDay, ScheduleSlot } from '@/entities/common/schedule/helpers/schedule.types';
import type { BusySlot, DayScheduleResponse, SlotApiModel } from '@/shared/api';

import { useAuth } from '@/shared/auth';
import { instructorApi } from '@/shared/network/instructor';

import { generateTimeLabels } from './mock';

interface UseInstructorScheduleResult {
  days: ScheduleDay[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Временные метки с интервалом 15 минут (8:00 - 21:00)
const TIME_LABELS = generateTimeLabels(8, 21, 0, 15);

// Названия дней недели
const DAY_LABELS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

// Названия месяцев в родительном падеже
const MONTHS = [
  'Января',
  'Февраля',
  'Марта',
  'Апреля',
  'Мая',
  'Июня',
  'Июля',
  'Августа',
  'Сентября',
  'Октября',
  'Ноября',
  'Декабря',
];

/**
 * Форматирует дату в локальном времени в формат YYYY-MM-DD
 */
function formatDateToYYYYMMDD(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Парсит строку даты (YYYY-MM-DD или ISO) в локальную дату
 */
function parseDateString(dateStr: string): Date {
  // Если это просто YYYY-MM-DD, парсим в локальном времени
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  }
  // Иначе парсим как ISO и конвертируем в локальное время
  const date = new Date(dateStr);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Форматирует дату в "18 Января"
 */
function formatDateSubLabel(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/**
 * Преобразует ISO строку даты в time label (HH:MM)
 */
function isoToTimeLabel(isoString?: string): string | null {
  if (!isoString) return null;
  const date = new Date(isoString);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Проверяет, попадает ли время в диапазон слота
 */
function isTimeInSlot(timeLabel: string, slot: SlotApiModel | BusySlot | null): boolean {
  if (!slot) return false;
  const startTime = isoToTimeLabel(slot.startDate);
  const endTime = isoToTimeLabel(slot.endDate);
  
  if (!startTime || !endTime) return false;
  
  return timeLabel >= startTime && timeLabel < endTime;
}

/**
 * Определяет статус слота на основе данных бэкенда
 */
function getSlotStatus(
  timeLabel: string,
  openSlots: SlotApiModel[],
  busySlots: BusySlot[],
): 'available' | 'booked' | 'reserved' | 'unavailable' {
  // Проверяем занятые слоты
  for (const busySlot of busySlots) {
    if (isTimeInSlot(timeLabel, busySlot)) {
      // Если занят текущим пользователем — booked, иначе — reserved
      return busySlot.isOccupiedByCurrent ? 'booked' : 'reserved';
    }
  }

  // Проверяем открытые слоты
  for (const openSlot of openSlots) {
    if (isTimeInSlot(timeLabel, openSlot)) {
      return 'available';
    }
  }

  // Если слот не открыт и не занят — недоступен
  return 'unavailable';
}

/**
 * Генерирует дни с пустыми (unavailable) слотами на указанное количество дней
 */
function generateEmptyDays(daysCount: number = 14): ScheduleDay[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const result: ScheduleDay[] = [];

  for (let dayIndex = 0; dayIndex < daysCount; dayIndex++) {
    const date = new Date(today);
    date.setDate(today.getDate() + dayIndex);

    const slots: ScheduleSlot[] = TIME_LABELS.map((timeLabel, slotIndex) => ({
      id: `day-${dayIndex}-slot-${slotIndex}`,
      span: 1,
      start: timeLabel,
      status: 'unavailable' as const,
    }));

    result.push({
      id: `day-${dayIndex}`,
      label: DAY_LABELS[date.getDay()],
      slots,
      subLabel: formatDateSubLabel(date),
    });
  }

  return result;
}

/**
 * Преобразует данные с бэкенда в формат ScheduleDay[]
 * Если бэк вернул пустые данные — генерируем дни со всеми unavailable слотами
 */
function transformScheduleData(apiDays: DayScheduleResponse[], daysCount: number = 14): ScheduleDay[] {
  // Если нет данных с бэка — возвращаем пустые дни (все unavailable)
  if (!apiDays || apiDays.length === 0) {
    return generateEmptyDays(daysCount);
  }

  // Создаём Map для быстрого поиска данных по дате
  const apiDaysByDate = new Map<string, DayScheduleResponse>();
  for (const apiDay of apiDays) {
    if (apiDay.date) {
      // Парсим дату в локальном времени и нормализуем к формату YYYY-MM-DD
      const parsedDate = parseDateString(apiDay.date);
      const dateKey = formatDateToYYYYMMDD(parsedDate);
      apiDaysByDate.set(dateKey, apiDay);
    }
  }

  // Генерируем дни на указанный период
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const result: ScheduleDay[] = [];

  for (let dayIndex = 0; dayIndex < daysCount; dayIndex++) {
    const date = new Date(today);
    date.setDate(today.getDate() + dayIndex);
    const dateKey = formatDateToYYYYMMDD(date);

    // Ищем данные для этой даты
    const apiDay = apiDaysByDate.get(dateKey);
    const openSlots = apiDay?.schedule || [];
    const busySlots = apiDay?.busySlots || [];

    const slots: ScheduleSlot[] = TIME_LABELS.map((timeLabel, slotIndex) => {
      const status = getSlotStatus(timeLabel, openSlots, busySlots);

      return {
        id: `day-${dayIndex}-slot-${slotIndex}`,
        span: 1,
        start: timeLabel,
        status,
      };
    });

    result.push({
      id: `day-${dayIndex}`,
      label: DAY_LABELS[date.getDay()],
      slots,
      subLabel: formatDateSubLabel(date),
    });
  }

  return result;
}

/**
 * Генерирует диапазон дат для запроса (14 дней от сегодня)
 * API ожидает даты в формате date-time без указания таймзоны
 * Формат: YYYY-MM-DDTHH:mm:ss (без Z и без таймзоны)
 */
function getDateRange(daysCount: number = 14): { start: string; end: string } {
  // Создаем дату начала (сегодня 00:00:00)
  const now = new Date();
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0, // час
    0, // минута
    0, // секунда
    0  // миллисекунды
  );

  // Создаем дату окончания (через daysCount-1 дней, 23:59:59)
  const end = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysCount - 1,
    23, // час
    59, // минута
    59, // секунда
    999 // миллисекунды
  );

  // Форматируем даты в ISO формат без таймзоны (YYYY-MM-DDTHH:mm:ss)
  const formatDateTime = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  return {
    end: formatDateTime(end),
    start: formatDateTime(start),
  };
}

/**
 * Хук для получения расписания инструктора с бэкенда
 *
 * @param instructorId - ID инструктора (если не передан, используется ID текущего пользователя)
 * @param useMock - Использовать мок данные (по умолчанию false)
 * @param enabled - Загружать расписание (по умолчанию true)
 */
export function useInstructorSchedule(
  instructorId?: number,
  useMock: boolean = false,
  enabled: boolean = true,
): UseInstructorScheduleResult {
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const [days, setDays] = useState<ScheduleDay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Используем переданный ID или ID текущего пользователя
  const effectiveInstructorId = instructorId ?? user?.id;

  const fetchSchedule = useCallback(async (): Promise<void> => {
    // Ждём загрузку авторизации
    if (isAuthLoading) {
      return;
    }

    // Если не авторизован и не используем мок — показываем пустую сетку
    if (!isAuthenticated && !useMock) {
      setDays(generateEmptyDays(14));
      setIsLoading(false);
      return;
    }

    // Если нет ID инструктора — показываем пустую сетку
    if (!effectiveInstructorId && !useMock) {
      setDays(generateEmptyDays(14));
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      if (useMock) {
        // Импортируем мок данные динамически
        const { mockInstructorDays } = await import('./mock');
        setDays(structuredClone(mockInstructorDays));
        setIsLoading(false);
        return;
      }

      // Проверяем, что ID инструктора есть
      if (!effectiveInstructorId) {
        const errorMsg = 'ID инструктора не найден';
        setError(errorMsg);
        setDays(generateEmptyDays(14));
        return;
      }

      const { end, start } = getDateRange(14);

      const result = await instructorApi.getSchedule({
        path: { id: effectiveInstructorId },
        query: {
          scheduleEnd: end,
          scheduleStart: start,
        },
      });

      if ('error' in result && result.error) {
        const errorMessage = typeof result.error === 'string' ? result.error : 'Не удалось загрузить расписание';
        setError(errorMessage);
        // Даже при ошибке показываем пустую сетку (все слоты недоступны)
        setDays(generateEmptyDays(14));
        return;
      }

      const data = result.data as { items?: DayScheduleResponse[] } | undefined;

      // Преобразуем данные (если items пустой — вернёт дни с unavailable слотами)
      const transformedDays = transformScheduleData(data?.items || [], 14);
      setDays(transformedDays);
    } catch (error_) {
      const message = error_ instanceof Error ? error_.message : 'Ошибка загрузки расписания';
      setError(message);
      // При ошибке тоже показываем пустую сетку
      setDays(generateEmptyDays(14));
    } finally {
      setIsLoading(false);
    }
  }, [isAuthLoading, isAuthenticated, effectiveInstructorId, useMock]);

  useEffect(() => {
    if (!enabled) return;
    void fetchSchedule();
  }, [enabled, fetchSchedule]);

  return {
    days,
    error,
    isLoading,
    refetch: fetchSchedule,
  };
}

export { TIME_LABELS };
