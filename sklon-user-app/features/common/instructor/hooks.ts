'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import { parseInstructorsQueryFromSearchParams } from '@/features/common/instructorForms/query';
import { api, InstructorSchoolFilterResponse } from '@/shared/api/client';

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
