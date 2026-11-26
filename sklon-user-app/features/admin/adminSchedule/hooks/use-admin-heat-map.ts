'use client';

import { useCallback, useEffect, useState } from 'react';

import type {
  HeatScheduleDay,
  HeatScheduleSlotStatus,
} from '@/entities/common/heatSchedule/helpers/schedule.types';
import type { DayHeatMapApiModel, HeatMapResponse, TimeHeatMapApiModel } from '@/shared/api';

import { api } from '@/shared/api';

import { generateTimeLabels } from '../components/schedule/mock';

const timeLabels15min = generateTimeLabels(8, 21, 0, 15);

/** Форматирует дату в YYYY-MM-DD */
function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Возвращает массив дат на следующие N дней начиная с сегодня (YYYY-MM-DD) */
function getNextDays(count: number): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push(toISODate(d));
  }
  return dates;
}

const DAY_LABELS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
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

function formatDateLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (Number.isNaN(d) || Number.isNaN(m)) return dateStr;
  const date = new Date(y, (m ?? 1) - 1, d ?? 1);
  return `${date.getDate()} ${MONTHS[date.getMonth()] ?? ''}`;
}

function dayOfWeekShort(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (Number.isNaN(d) || Number.isNaN(m)) return '—';
  const date = new Date(y, (m ?? 1) - 1, d ?? 1);
  return DAY_LABELS[date.getDay()] ?? '—';
}

/** Нормализует время из API (HH:mm или HH:mm:ss) в HH:mm */
function normalizeTime(t: string | undefined): string {
  if (!t) return '00:00';
  const part = t.slice(0, 5);
  return /^\d{2}:\d{2}$/.test(part) ? part : '00:00';
}

function occupancyToStatus(occupancy: number | undefined): HeatScheduleSlotStatus {
  if (occupancy == null || Number.isNaN(occupancy)) return 'heat-less-20';
  const o = occupancy > 1 ? occupancy / 100 : occupancy;
  if (o < 0) return 'heat-less-20';
  if (o < 0.2) return 'heat-less-20';
  if (o < 0.4) return 'heat-20-40';
  if (o < 0.6) return 'heat-40-60';
  if (o < 0.8) return 'heat-60-80';
  return 'heat-more-80';
}

function mapHeatMapResponseToDays(data: HeatMapResponse | null | undefined): HeatScheduleDay[] {
  const days = data?.days ?? [];
  if (days.length === 0) return [];

  return days.map((day: DayHeatMapApiModel, dayIndex: number) => {
    const dateStr = day.date ?? '';
    const times = day.times ?? [];
    const slots = timeLabels15min.map((timeLabel, slotIndex) => {
      const timeItem = times.find(
        (t: TimeHeatMapApiModel) => normalizeTime(t.timeStart) === timeLabel,
      );
      const occupancy = timeItem?.occupancy;
      const status = occupancyToStatus(occupancy);
      return {
        id: `day-${dayIndex}-slot-${slotIndex}`,
        span: 1,
        start: timeLabel,
        status,
      };
    });

    return {
      id: `day-${dayIndex}`,
      label: dayOfWeekShort(dateStr),
      slots,
      subLabel: formatDateLabel(dateStr),
    };
  });
}

export function useAdminHeatMap(schoolId: number | null) {
  const [days, setDays] = useState<HeatScheduleDay[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHeatMap = useCallback(async () => {
    if (schoolId == null) {
      setDays([]);
      setError(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const dates = getNextDays(14);
      const result = await api.schools.getHeatMapById({
        path: { id: schoolId },
        query: { Dates: dates },
      });
      if ('error' in result && result.error) {
        setError('Не удалось загрузить тепловую карту');
        setDays([]);
        return;
      }
      const data = 'data' in result ? (result.data as HeatMapResponse) : null;
      setDays(mapHeatMapResponseToDays(data));
    } catch {
      setError('Не удалось загрузить тепловую карту');
      setDays([]);
    } finally {
      setIsLoading(false);
    }
  }, [schoolId]);

  useEffect(() => {
    void fetchHeatMap();
  }, [fetchHeatMap]);

  return { days, error, fetchHeatMap, isLoading };
}
