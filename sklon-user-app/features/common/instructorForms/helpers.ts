import type { InstructorFilterRequest, SportResponse } from '@/shared/api';

import { DEFAULT_SEARCH_FORM_DATA } from './constants';
import { SearchFormData } from './types';

/**
 * Глубокое сравнение простых значений / объектов формы
 */
function isDifferent<T>(a: T, b: T): boolean {
  return JSON.stringify(a) !== JSON.stringify(b);
}

/**
 * Функция для сравнения дат (без времени)
 */
export const isSameDate = (date1: Date | null, date2: Date | null): boolean => {
  if (!date1 || !date2) return false;
  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
};

/**
 * Возвращает состояние формы поиска с учетом defaultValues
 */
export function getSearchFormStateFromValues({
  defaults = DEFAULT_SEARCH_FORM_DATA,
  values,
}: {
  values: SearchFormData;
  defaults?: SearchFormData;
}): {
  isInstructorFilled: boolean;
  isAnyFilterFilled: boolean;
} {
  const isInstructorFilled = (values.instructor?.trim() ?? '') !== (defaults.instructor ?? '');
  //   console.log(isInstructorFilled);
  //   console.log(values.instructor?.trim() ?? '', values);
  //   console.log(defaults.instructor ?? '', defaults);

  // Здесь 2 проверки на дату, для предотвращения коллизии функции isDifferent и логики сравнения дат
  const isDateFilled = isDifferent(values.dateData, defaults.dateData);
  const isDateYMDFilled = !isSameDate(values.dateData.date, defaults.dateData.date);

  const isResortFilled = values.resort !== defaults.resort;
  const isSportFilled = values.sport !== defaults.sport;
  const isStudentsFilled = isDifferent(values.students, defaults.students);

  const isAnyFilterFilled =
    (isDateFilled && isDateYMDFilled) || isResortFilled || isSportFilled || isStudentsFilled;

  return {
    isAnyFilterFilled,
    isInstructorFilled,
  };
}

export const findIdByName = <T extends SportResponse>(
  list: T[] | undefined,
  name: string | null | undefined,
): number | null => {
  if (!list || !name) return null;
  const n = name.trim();
  if (!n) return null;
  return list.find((i) => (i.name ?? '').trim() === n)?.id ?? null;
};

export const buildInstructorFilterBody = (
  data: SearchFormData,
  resortId: number,
  sportId: number | null,
): InstructorFilterRequest => {
  const { dateData, students } = data;

  const age =
    students.type === 'adults' ? 'GrownUp' : students.type === 'children' ? 'Child' : null;

  const clientsAmount =
    students.type === 'adults'
      ? students.adults || undefined
      : students.type === 'children'
        ? students.children || undefined
        : students.adults + students.children || undefined;

  let startWindows: InstructorFilterRequest['startWindows'] = [];

  if (dateData.date && dateData.startTime && dateData.endTime) {
    const base = dateData.date;

    const [sh, sm] = dateData.startTime.split(':').map(Number);
    const [eh, em] = dateData.endTime.split(':').map(Number);

    const startDate = new Date(base);
    startDate.setHours(sh, sm, 0, 0);

    const endDate = new Date(base);
    endDate.setHours(eh, em, 0, 0);

    startWindows = [
      {
        endDate: endDate.toISOString(),
        startDate: startDate.toISOString(),
      },
    ];
  }

  return {
    age,
    clientsAmount,
    instructionDurationInMinutes: dateData.duration ?? undefined,
    pageNumber: 1,
    pageSize: 50,
    resortId,
    sportId,
    startWindows,
  };
};
