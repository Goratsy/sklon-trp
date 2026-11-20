'use client';

import * as React from 'react';
import { useMemo } from 'react';

import type { TypeAccordion } from '@/shared/ui';

import { InstructorLgCard } from '@/entities';

import { mockAccordionData } from './clientHistory.mock';
import { useClientHistoryInstructors } from './hooks/useClientHistoryInstructors';

type InjectedProps = {
  accordionData: TypeAccordion | null;
  isInstructors: boolean;
};

const toUserPhotoUrl = (userId?: number) => (userId ? `/api/users/${userId}/photo` : undefined);

export function withClientHistoryInstructors(Component: React.ComponentType<InjectedProps>) {
  return function ClientHistoryInstructorsContainer() {
    const { instructors } = useClientHistoryInstructors();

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
                    category={i.tariffs?.[0] ?? ''}
                    date=""
                    imageUrl={toUserPhotoUrl(i.id) ?? ''}
                    key={i.id}
                    location=""
                    name={[i.firstName, i.lastName].filter(Boolean).join(' ') || 'Инструктор'}
                    numberReviews={i.rating?.count ?? 0}
                    rating={i.rating?.average ?? 0}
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

    if (process.env.NODE_ENV === 'development') {
      accordionData = mockAccordionData;
    }

    return <Component accordionData={accordionData} isInstructors={instructors.length > 0} />;
  };
}
