import type { InstructorFilterRequest, SportResponse } from '@/shared/api';

import {
  DEFAULT_EXTENSIVE_SEARCH_FORM_DATA,
  TIME,
} from '@/features/common/instructorForms/constants';
import { ExtensiveSearchFormData } from '@/features/common/instructorForms/types';

import { formatLocalIso } from '../common.time';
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
export const isSameDate = (value1: Date | string | null, value2: Date | string | null): boolean => {
  if (!value1 || !value2) return false;

  const date1 = new Date(value1);
  const date2 = new Date(value2);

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

  // Дефолтные значения для dateData
  const effectiveDateData = {
    date: dateData?.date ?? DEFAULT_SEARCH_FORM_DATA.dateData.date,
    duration: dateData?.duration ?? undefined,
    endTime: dateData?.endTime ?? TIME.at(-1)!,
    startTime: dateData?.startTime ?? TIME[0],
  };

  const age =
    students.type === 'adults' ? 'GrownUp' : students.type === 'children' ? 'Child' : null;

  const clientsAmount =
    students.type === 'adults'
      ? students.adults || undefined
      : students.type === 'children'
        ? students.children || undefined
        : students.adults + students.children || undefined;

  let startWindows: InstructorFilterRequest['startWindows'] = [];
  let instructionDurationInMinutes: InstructorFilterRequest['instructionDurationInMinutes'];

  if (effectiveDateData.date) {
    const base = effectiveDateData.date;

    const [sh, sm] = effectiveDateData.startTime.split(':').map(Number);
    const [eh, em] = effectiveDateData.endTime.split(':').map(Number);

    const startDate = new Date(base);
    startDate.setHours(sh, sm, 0, 0);

    const endDate = new Date(base);
    endDate.setHours(eh, em, 0, 0);

    startWindows = [
      {
        endDate: formatLocalIso(endDate, true),
        startDate: formatLocalIso(startDate, true),
      },
    ];

    instructionDurationInMinutes = effectiveDateData.duration
      ? Number(effectiveDateData.duration) * 60
      : undefined;
  }

  return {
    age,
    clientsAmount,
    instructionDurationInMinutes,
    resortId,
    sportId,
    startWindows,
  };
};

// Нормализированные данных формы обширного поиска для админа

export function getNormalizedSearchExtensiveFormValues(
  storedValues: ExtensiveSearchFormData | undefined,
): ExtensiveSearchFormData {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const storedDate = storedValues?.dateData?.date ? new Date(storedValues.dateData.date) : null;

  const isFutureDate = storedDate && storedDate >= today;

  return {
    ...DEFAULT_EXTENSIVE_SEARCH_FORM_DATA,
    ...storedValues,
    dateData: {
      ...DEFAULT_EXTENSIVE_SEARCH_FORM_DATA.dateData,
      ...storedValues?.dateData,
      date: isFutureDate ? storedDate : DEFAULT_EXTENSIVE_SEARCH_FORM_DATA.dateData.date,
    },
  };
}
