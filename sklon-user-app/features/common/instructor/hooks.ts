'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { parseInstructorsQueryFromSearchParams } from '@/features/common/instructorForms/query';
import {
  api,
  type HttpValidationProblemDetails,
  type InstructorFilterRequest,
  type InstructorSchoolFilterResponse,
} from '@/shared/api';

import { combineDateAndTimeToLocalIso, formatLocalIso } from '../common.time';
import { IS_DEV_MODE } from '../common.utils';
import { TIME } from '../instructorForms/constants';
import { useResortNameToId } from '../instructorForms/hooks';
import { SearchFormData } from '../instructorForms/types';

type UseInstructorsSearchParams = {
  LessonsPageNumber?: number;
  LessonsPageSize?: number;
};

export const useInstructorsExtensiveSearch = ({
  LessonsPageNumber = 1,
  LessonsPageSize = 1,
}: UseInstructorsSearchParams) => {
  const searchParams = useSearchParams();

  const [data, setData] = useState<InstructorSchoolFilterResponse | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const requestData = parseInstructorsQueryFromSearchParams(
          new URLSearchParams(searchParams.toString()),
        );

        const response = await api.schools.getInstructors({
          query: {
            ...requestData,
            LessonsPageNumber,
            LessonsPageSize,
          },
          signal: controller.signal,
        });

        setData(response.data ?? null);
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      controller.abort();
    };
  }, [searchParams, LessonsPageNumber, LessonsPageSize]);

  return {
    data,
    error,
    isLoading,
  };
};

// Хук-запрос на получение количества инструкторов при измнении формы поиска инструкторов
export const useInstructorsCount = (formData: SearchFormData) => {
  const [count, setCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<HttpValidationProblemDetails | string | null>(null);

  const resortId = useResortNameToId(formData.resort);
  const memoDate = formatLocalIso(formData.dateData.date ?? '').split('T')[0];

  // Мемоизируем только нужные поля из formData
  const memoizedValues = useMemo(
    () => ({
      // Для даты используем только строку YYYY-MM-DD для сравнения
      date: memoDate,
      duration: formData.dateData.duration,
      endTime: formData.dateData.endTime,
      resort: formData.resort,
      sport: formData.sport,
      startTime: formData.dateData.startTime,
      studentsAdults: formData.students.adults,
      studentsChildren: formData.students.children,
      studentsType: formData.students.type,
    }),
    [
      memoDate,
      formData.dateData.startTime,
      formData.dateData.endTime,
      formData.dateData.duration,
      formData.resort,
      formData.sport,
      formData.students.type,
      formData.students.adults,
      formData.students.children,
    ],
  );

  useEffect(() => {
    const fetchCount = async () => {
      if (!memoizedValues.date || !resortId) {
        setCount(null);
        return;
      }

      const date = formatLocalIso(memoizedValues.date);
      const instructionDurationInMinutes = Number(memoizedValues.duration) * 60 || undefined;
      const age = memoizedValues.studentsType === 'adults' ? 'GrownUp' : 'Child';
      const clientsAmount = memoizedValues.studentsAdults + memoizedValues.studentsChildren;

      // Устанавливаем значения по умолчанию для времени, если они не указаны
      const startTime = memoizedValues.startTime || TIME[0];
      const endTime = memoizedValues.endTime || TIME.at(-1);

      // Преобразуем форму в формат запроса
      const requestBody: InstructorFilterRequest = {
        age: memoizedValues.studentsType !== 'none' ? age : undefined,
        clientsAmount: clientsAmount > 0 ? clientsAmount : undefined,
        instructionDurationInMinutes,
        resortId,
        sportId: Number(memoizedValues.sport) || undefined,
        startWindows: [
          {
            endDate: combineDateAndTimeToLocalIso(date, endTime),
            startDate: combineDateAndTimeToLocalIso(date, startTime),
          },
        ],
      };

      // Убираем undefined поля
      const cleanBody = Object.fromEntries(
        Object.entries(requestBody).filter((arr) => arr[1] !== undefined),
      );

      if (IS_DEV_MODE) {
        console.group('Запрос на получение количества инструкторов');
        console.log('Данные из формы ввода:', {
          date: memoizedValues.date,
          original: {
            endTime: memoizedValues.endTime,
            startTime: memoizedValues.startTime,
          },
          used: {
            endTime,
            startTime,
          },
        });
        console.log('Тело запроса:', cleanBody);
        console.groupEnd();
      }

      try {
        setIsLoading(true);
        setError(null);

        const response = await api.instructors.filterCount({
          body: cleanBody as InstructorFilterRequest,
        });

        if (response.error) {
          setError(response.error);
          setCount(null);
        } else {
          setCount(response.data?.count ?? null);
        }
      } catch (error_) {
        setError(error_ instanceof Error ? error_.message : 'Failed to fetch count');
        setCount(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCount();
  }, [
    memoizedValues.date,
    memoizedValues.startTime,
    memoizedValues.endTime,
    memoizedValues.duration,
    memoizedValues.resort,
    memoizedValues.sport,
    memoizedValues.studentsType,
    memoizedValues.studentsAdults,
    memoizedValues.studentsChildren,
    resortId,
  ]);

  return { count, error, isLoading };
};
