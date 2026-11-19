'use client';

import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';

import type { InstructorMainInfoResponse } from '@/shared/api';

import { InstructorLgCard } from '@/entities';
import { api } from '@/shared/api/client';
import { TypeAccordion } from '@/shared/ui/';

import { mockAccordionData } from './clientHistory.mock';

type InjectedProps = {
  accordionData: TypeAccordion | null;
  isInstructors: boolean;
};

const toUserPhotoUrl = (userId?: number) => (userId ? `/api/users/${userId}/photo` : undefined);

export function withClientHistoryInstructors(Component: React.ComponentType<InjectedProps>) {
  return function ClientHistoryInstructorsContainer() {
    const [instructors, setInstructors] = useState<InstructorMainInfoResponse[]>([]);

    useEffect(() => {
      let cancelled = false;

      const load = async () => {
        const res = await api.instructors.getTop();

        if (!('data' in res) || !res.data?.items) {
          if (!cancelled) setInstructors([]);
          return;
        }

        if (!cancelled) setInstructors(res.data.items);
      };

      void load();

      return () => {
        cancelled = true;
      };
    }, []);

    let accordionData: TypeAccordion | null = useMemo(() => {
      if (instructors.length === 0) return null;

      return {
        accordionItems: [
          {
            content: (
              <div className="flex flex-col gap-2.5 px-[25px]">
                {instructors.map((i) => (
                  <InstructorLgCard
                    action={() => {}}
                    category={i.instructionTypes?.[0] ?? ''}
                    date=""
                    imageUrl={toUserPhotoUrl(i.id) ?? ''}
                    key={i.id}
                    location=""
                    name={[i.firstName, i.lastName].filter(Boolean).join(' ') || 'Инструктор'}
                    numberReviews={i.rating?.feedbackCount ?? 0}
                    rating={i.rating?.rating ?? 0}
                    resort=""
                    sport={i.sports?.[0] ?? ''}
                    time=""
                  />
                ))}
              </div>
            ),
            title: 'Инструкторы',
          },
        ],
        collapsible: true,
        defaultValue: 'item-0',
        type: 'single',
        variant: 'default',
      };
    }, [instructors]);

    const isDevMode = process.env.NODE_ENV === 'development';

    if (isDevMode) {
      accordionData = mockAccordionData;
    }

    return <Component accordionData={accordionData} isInstructors={!!instructors} />;
  };
}
