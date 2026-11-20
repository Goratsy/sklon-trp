import { TIME } from './constants';
import { SearchFormData, TimeValue } from './types';

export const parseDateFromISO = (v: string | null): Date | null => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d : null;
};

export const extractTimeValue = (date: Date | null): TimeValue | null => {
  if (!date) return null;

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const value = `${hours}:${minutes.toString().padStart(2, '0')}`;

  return TIME.includes(value as TimeValue) ? (value as TimeValue) : null;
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
