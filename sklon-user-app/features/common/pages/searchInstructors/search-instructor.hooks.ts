import { useEffect, useMemo, useRef, useState } from 'react';

import { buildInstructorFilterBody, findIdByName } from '@/features/common/instructorForms/helpers';
import { normalizeSearchQuery } from '@/features/common/instructorForms/query';
import { MapToCardArg, SearchFormData } from '@/features/common/instructorForms/types';
import { api } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';

export function useInstructorsByFilter<TCard>({
  filter,
  mapToCard,
}: {
  filter: SearchFormData | null;
  mapToCard: (x: MapToCardArg) => TCard;
}) {
  const {
    state: { resorts, sports },
  } = useAppStorage();

  const [data, setData] = useState<TCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const isReady = Boolean(resorts?.length && sports?.length);

  // ⬅️ Храним предыдущее значение instructor
  const prevInstructorRef = useRef<string>('');

  const depsKey = useMemo(() => JSON.stringify(filter), [filter]);

  useEffect(() => {
    if (!filter || !isReady) return;

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const currentInstructor = normalizeSearchQuery(filter.instructor);
        const prevInstructor = prevInstructorRef.current;

        const instructorChanged = currentInstructor !== '' && currentInstructor !== prevInstructor;

        // Обновляем ref сразу
        prevInstructorRef.current = currentInstructor;

        // ===============================
        // ПОИСК — ТОЛЬКО ЕСЛИ ИЗМЕНИЛСЯ instructor
        // ===============================
        if (instructorChanged) {
          const res = await api.instructors.search({
            query: {
              query: currentInstructor,
            },
          });

          const mapped =
            (res.data?.items
              ?.map((item) => {
                if (!item?.id) return null;

                return mapToCard({
                  description: item.description ?? '',
                  experienceInMonths: item.experienceInMonths ?? 0,
                  firstName: item.firstName ?? '',
                  instructorId: item.id,
                  lastName: item.lastName ?? '',
                  rating: item.rating?.average ?? 0,
                  reviewsCount: item.rating?.count ?? 0,
                  sports: item.sports ?? [],
                  tariffs: item.tariffs ?? [],
                });
              })
              .filter(Boolean) as TCard[]) ?? [];

          if (!cancelled) setData(mapped);
          return;
        }

        // ===============================
        // 🎛 ФИЛЬТРАЦИЯ
        // ===============================
        const resortId = findIdByName(resorts, filter.resort);
        if (!resortId) {
          setData([]);
          return;
        }

        const sportId = findIdByName(sports, filter.sport);
        const body = buildInstructorFilterBody(filter, resortId, sportId);

        const res = await api.instructors.filter({
          body,
          query: {
            PageNumber: 1,
            PageSize: 50,
          },
        });

        const mapped =
          (res.data?.items
            ?.map((row) => {
              const item = row.item;
              if (!item?.id) return null;

              return mapToCard({
                description: item.description ?? '',
                experienceInMonths: item.experienceInMonths ?? 0,
                firstName: item.firstName ?? '',
                instructorId: item.id,
                lastName: item.lastName ?? '',
                rating: item.rating?.average ?? 0,
                reviewsCount: item.rating?.count ?? 0,
                slotEnd: row.meta?.endDate,
                slotStart: row.meta?.startDate,
                sports: item.sports ?? [],
                tariffs: item.tariffs ?? [],
              });
            })
            .filter(Boolean) as TCard[]) ?? [];

        if (!cancelled) setData(mapped);
      } catch (error_) {
        if (!cancelled) {
          setData([]);
          setError(error_ instanceof Error ? error_ : new Error('Failed to load instructors'));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [filter, depsKey, isReady, mapToCard, resorts, sports]);

  return {
    data,
    error,
    isError: Boolean(error),
    isLoading,
  };
}
