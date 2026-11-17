import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';

import { api, GetApiInstructorsByIdData } from '@/shared/api/client';

import { buildUserPhotoUrl, toDateLabel, toTimeRange } from './home.helpers';
// import { mockInstructorsData } from './home.mock';
import { ApiResult, InstructorCardVM, WithHomePageDataProps } from './home.types';

export function withHomeData<TProps extends object>(
  Component: React.ComponentType<TProps & WithHomePageDataProps>,
) {
  return function HomeContainer(props: TProps) {
    const [upcomingCards, setUpcomingCards] = useState<InstructorCardVM[]>([]);

    useEffect(() => {
      let cancelled = false;

      const load = async () => {
        const futureRes = (await api.orders.getFuture()) as ApiResult<{ items?: unknown[] }>;

        const items = futureRes.data?.items ?? [];
        if (!Array.isArray(items) || items.length === 0) {
          if (!cancelled) setUpcomingCards([]);
          return;
        }

        const mapped = await Promise.all(
          items.map(async (raw) => {
            const item = raw as {
              id?: number;
              sport?: string;
              startDate?: string;
              endDate?: string;
              instructor?: { id?: number; firstName?: string; lastName?: string };
            };

            const instructorId = item.instructor?.id;
            const instructorName = [item.instructor?.firstName, item.instructor?.lastName]
              .filter(Boolean)
              .join(' ')
              .trim();

            let instructorRes: Awaited<ReturnType<typeof api.instructors.getById>> | undefined;

            if (instructorId != null) {
              const query: GetApiInstructorsByIdData['query'] = {
                scheduleEnd: item.endDate ?? '',
                scheduleStart: item.startDate ?? '',
              };

              instructorRes = await api.instructors.getById({
                path: { id: instructorId },
                query,
              });
            }

            const rating = instructorRes?.data?.rating?.rating;
            const numberReviews = instructorRes?.data?.rating?.feedbackCount;
            const category = instructorRes?.data?.instructionTypes?.[0];

            const vm: InstructorCardVM = {
              action: () => {},
              category: category ?? '',
              date: toDateLabel(item.startDate),
              id: item.id ?? `${instructorId ?? ''}-${item.startDate ?? ''}`,
              imageUrl: buildUserPhotoUrl(instructorId) ?? '',
              location: '',
              name: instructorName || 'Инструктор',
              numberReviews: numberReviews ?? 0,
              rating: rating ?? 0,
              resort: '',
              sport: item.sport ?? '',
              time: toTimeRange(item.startDate, item.endDate) ?? '',
            };

            return vm;
          }),
        );

        if (!cancelled) setUpcomingCards(mapped.filter(Boolean));
      };

      void load();

      return () => {
        cancelled = true;
      };
    }, []);

    const value = useMemo(() => ({ upcomingCards }), [upcomingCards]);

    // TODO убрать перед продакшеном
    // const isDevMode = process.env.NODE_ENV === 'development';

    // if (isDevMode) {
    //   value = {
    //     upcomingCards: mockInstructorsData,
    //   };
    // }
    // ====================================

    return <Component {...props} {...value} />;
  };
}
