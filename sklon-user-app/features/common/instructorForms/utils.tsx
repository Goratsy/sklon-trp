import { Spinner } from '@/shared/ui/spinner';

import { TIME } from './constants';
import { SearchFormData, TimeValue } from './types';

export const parseDateFromLocalISO = (v: string | null): Date | null => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d : null;
};

export const formatDateTimeToISO = (date: Date, time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);

  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);

  return result.toISOString();
};

export const extractTimeValue = (value: Date | string | null): TimeValue | null => {
  if (!value) return null;

  const date = new Date(value);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const timeValue = `${hours}:${minutes.toString().padStart(2, '0')}`;

  return TIME.includes(timeValue as TimeValue) ? (timeValue as TimeValue) : null;
};

export const parseNumber = (v: string | null): number | null => {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

export const parseStudentsType = (v: string | null): SearchFormData['students']['type'] => {
  if (v === 'adults' || v === 'children' || v === 'none') return v;
  return 'none';
};

export const calculateDuration = (startDate: string, endDate: string): number => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Разница в миллисекундах
  const diffInMs = end.getTime() - start.getTime();

  // Конвертируем в часы
  const diffInHours = diffInMs / (1000 * 60 * 60);

  // Округляем до 2 знаков после запятой
  return Math.round(diffInHours * 100) / 100;
};

export const formatDateToFull = (date: Date | string): string => {
  const DATE = typeof date === 'string' ? new Date(date) : date;

  return DATE.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

/**
 * Форматирует ISO даты в диапазон времени (пример): "8:00 – 10:30"
 */
export const formatTimeRangeFromISO = (startDateISO: string, endDateISO: string): string => {
  const start = new Date(startDateISO);
  const end = new Date(endDateISO);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return '';
  }

  const format = (date: Date): string => {
    const hours = date.getHours(); // без ведущего нуля
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${hours}:${minutes}`;
  };

  return `${format(start)} – ${format(end)}`;
};

// Для кнопок поиска (показа количества инструкторов)
/**
 * Склонение слова "инструктор" в зависимости от числа
 * @param count - количество инструкторов
 * @returns строка с правильным склонением
 */
export const getInstructorWord = (count: number): string => {
  if (count === 0) return 'инструктора';

  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  // Для чисел 11-14 используется "инструкторов"
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return 'инструкторов';
  }

  // Для остальных чисел смотрим на последнюю цифру
  switch (lastDigit) {
    case 1: {
      return 'инструктор';
    }
    case 2:
    case 3:
    case 4: {
      return 'инструктора';
    }
    default: {
      return 'инструкторов';
    }
  }
};

/**
 * Возвращает текст для кнопки с учетом количества инструкторов
 */
export const getButtonLabel = (count: number | null, isLoading: boolean) => {
  if (isLoading) {
    return <Spinner className="size-6" />;
  }

  if (count === null || count === 0) {
    return 'Инструкторы не найдены';
  }

  return `Показать ${count} ${getInstructorWord(count)}`;
};
