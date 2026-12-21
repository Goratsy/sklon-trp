import { useEffect, useMemo, useRef, useState } from 'react';

import { buildInstructorFilterBody, findIdByName } from '@/features/common/instructorForms/helpers';
import { normalizeSearchQuery } from '@/features/common/instructorForms/query';
import { MapToCardArg, SearchFormData } from '@/features/common/instructorForms/types';
import { trackGoal } from '@/shared/analytics/metrica';
import { api } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';

import { searchErrorCategory, searchOutcomeGoal } from './search-analytics';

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
  const [outcome, setOutcome] = useState<{
    id: number;
    kind: 'results' | 'empty' | 'error';
    displayedCount?: number;
    errorCategory?: 'network' | 'server' | 'unknown';
    phase: 'initial' | 'repeat';
    resortId?: number;
    sportId?: number;
    durationMinutes?: number;
  } | null>(null);
  const requestIdRef = useRef(0);
  const completedSearchRef = useRef(false);

  const isReady = Boolean(resorts?.length && sports?.length);

  // ⬅️ Храним предыдущее значение instructor
  const prevInstructorRef = useRef<string>('');

  const depsKey = useMemo(() => JSON.stringify(filter), [filter]);

  useEffect(() => {
    if (!filter || !isReady) return;

    let cancelled = false;
    const controller = new AbortController();
    const requestId = ++requestIdRef.current;
    const phase = completedSearchRef.current ? 'repeat' : 'initial';

    const load = async () => {
      setIsLoading(true);
      setError(null);
      setOutcome(null);

      const resortId = findIdByName(resorts, filter.resort);
      const sportId = findIdByName(sports, filter.sport);
      const durationMinutes = filter.dateData.duration
        ? Number(filter.dateData.duration) * 60
        : undefined;
      const complete = (
        kind: 'results' | 'empty' | 'error',
        displayedCount?: number,
        errorCategory?: 'network' | 'server' | 'unknown',
      ) => {
        if (cancelled) return;
        completedSearchRef.current = true;
        setOutcome({
          displayedCount,
          durationMinutes,
          errorCategory,
          id: requestId,
          kind,
          phase,
          resortId: resortId ?? undefined,
          sportId: sportId ?? undefined,
        });
      };

      try {
        const currentInstructor = normalizeSearchQuery(filter.instructor);
        const prevInstructor = prevInstructorRef.current;

        const instructorChanged = currentInstructor !== '' && currentInstructor !== prevInstructor;

        // ===============================
        // ПОИСК — ТОЛЬКО ЕСЛИ ИЗМЕНИЛСЯ instructor
        // ===============================
        if (instructorChanged) {
          const res = await api.instructors.search({
            query: {
              query: currentInstructor,
            },
            signal: controller.signal,
          });
          if (!res.response.ok) {
            if (res.response.status === 0) throw new TypeError('Network failure');
            throw new Error(`HTTP ${res.response.status}`);
          }
          if (!Array.isArray(res.data?.items)) throw new Error('Invalid search response');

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

          if (!cancelled) {
            prevInstructorRef.current = currentInstructor;
            setData(mapped);
            complete(mapped.length > 0 ? 'results' : 'empty', mapped.length);
          }
          return;
        }

        // ===============================
        // 🎛 ФИЛЬТРАЦИЯ
        // ===============================
        if (!resortId) {
          if (!cancelled) setData([]);
          return;
        }

        const body = buildInstructorFilterBody(filter, resortId, sportId);

        const res = await api.instructors.filter({
          body,
          query: {
            PageNumber: 1,
            PageSize: 50,
          },
          signal: controller.signal,
        });
        if (!res.response.ok) {
          if (res.response.status === 0) throw new TypeError('Network failure');
          throw new Error(`HTTP ${res.response.status}`);
        }
        if (!Array.isArray(res.data?.items)) throw new Error('Invalid filter response');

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

        if (!cancelled) {
          setData(mapped);
          complete(mapped.length > 0 ? 'results' : 'empty', mapped.length);
        }
      } catch (error_) {
        if (!cancelled && !controller.signal.aborted) {
          setData([]);
          setError(error_ instanceof Error ? error_ : new Error('Failed to load instructors'));
          complete('error', undefined, searchErrorCategory(error_));
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [filter, depsKey, isReady, mapToCard, resorts, sports]);

  useEffect(() => {
    if (!outcome || isLoading) return;
    const params = {
      displayed_count: outcome.displayedCount,
      duration_minutes: outcome.durationMinutes,
      error_category: outcome.errorCategory,
      resort_id: outcome.resortId,
      search_phase: outcome.phase,
      sport: outcome.sportId,
    };
    trackGoal(searchOutcomeGoal(outcome.kind), params, { repeatable: true });
  }, [outcome, isLoading]);

  return {
    data,
    error,
    isError: Boolean(error),
    isLoading,
  };
}
