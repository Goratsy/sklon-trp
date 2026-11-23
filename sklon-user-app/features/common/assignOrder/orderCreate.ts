import type { Age } from '@/shared/api';

import type { AssignedLesson } from './types';

/** Локальное время "YYYY-MM-DDTHH:mm" (без UTC) */
function formatLocalDateTime(d: Date): string {
  const y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, '0');
  const D = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${M}-${D}T${h}:${m}`;
}

/** Дата DD.MM.YYYY и время HH:mm → "YYYY-MM-DDTHH:mm" в локальном времени */
export function toStartDateISO(dateStr: string, timeStr: string): string {
  const [day, month, year] = dateStr.split('.').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  const d = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return formatLocalDateTime(d);
}

/** Добавляет часы к строке "YYYY-MM-DDTHH:mm", возвращает такую же строку в локальном времени */
export function addHoursToLocal(startLocal: string, hours: number): string {
  const d = new Date(startLocal);
  d.setTime(d.getTime() + hours * 60 * 60 * 1000);
  return formatLocalDateTime(d);
}

/** Тело запроса POST /api/orders в формате Swagger (локальное время, без meetingPlaceId/clientsNames) */
export interface OrderCreateBody {
  instructorId: number;
  resortId: number;
  lessons: Array<{
    sportId: number;
    age: Age;
    clientsCount: number;
    startDate: string;
    endDate: string;
  }>;
}

export function buildOrderCreateBody(
  assignedLessons: AssignedLesson[],
  instructorId: number,
  resortId: number,
): OrderCreateBody {
  const lessons = assignedLessons.map((lesson) => {
    const startDate = toStartDateISO(lesson.date, lesson.startTime);
    const durationHours = Number.parseFloat(lesson.duration);
    const endDate = addHoursToLocal(startDate, durationHours);
    const adults = lesson.adults ?? 0;
    const children = lesson.children ?? 0;
    const age: Age = adults > 0 ? 'GrownUp' : 'Child';
    return {
      age,
      clientsCount: adults + children,
      endDate,
      sportId: lesson.sportId ?? 1,
      startDate,
    };
  });

  return {
    instructorId,
    lessons,
    resortId,
  };
}
