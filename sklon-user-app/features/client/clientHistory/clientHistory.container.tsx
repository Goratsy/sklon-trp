'use client';

import * as React from 'react';
import { useMemo } from 'react';

import type { TypeAccordion } from '@/shared/ui';

import { InstructorLgCard } from '@/entities';
import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { formatDateToFull } from '@/features/common/instructorForms/utils';

import { DrawerLessonCards } from './components/drawerCard';
import { useClientHistoryInstructors } from './hooks';

type InjectedProps = {
  accordionData: TypeAccordion | null;
  isLessons: boolean;
  isLoading: boolean;
};

export function withClientHistoryInstructors(Component: React.ComponentType<InjectedProps>) {
  return function ClientHistoryInstructorsContainer() {
    const { futureLessons, historyLessons, isLoading } = useClientHistoryInstructors();
    const isLessons = futureLessons.length > 0 || historyLessons.length > 0;

    const accordionData: TypeAccordion | null = useMemo(() => {
      // список будущих занятий
      const accordionFutureLessonItem = {
        content: (
          <div className="flex flex-col gap-2.5 px-[25px]">
            {futureLessons.map((lesson) => (
              <DrawerLessonCards key={lesson.id} lesson={lesson}>
                <InstructorLgCard
                  action={() => {}}
                  date={formatDateToFull(lesson.startDate ?? '')}
                  experienceInMonths={lesson.instructor?.experienceInMonths ?? 0}
                  imageUrl={buildUserPhotoUrl(lesson.id)}
                  location={lesson.resort?.meetingPlace ?? ''}
                  name={
                    [lesson.instructor?.firstName, lesson.instructor?.lastName]
                      .filter(Boolean)
                      .join(' ') || 'Инструктор'
                  }
                  numberReviews={lesson.instructor?.rating?.count ?? 0}
                  rating={lesson.instructor?.rating?.average ?? 0}
                  resort={lesson.resort?.name ?? ''}
                  sports={lesson.instructor?.sports ?? ''}
                  time={lesson.startDate?.split('T')[1].slice(0, 5) ?? ''}
                />
              </DrawerLessonCards>
            ))}
          </div>
        ),
        title: 'Предстоящие занятия',
      };

      // список прошедших занятий
      const accordionHistoryLessonItem = {
        content: (
          <div className="flex flex-col gap-2.5 px-[25px]">
            {historyLessons.map((lesson) => (
              <InstructorLgCard
                action={() => {}}
                date={formatDateToFull(lesson.startDate ?? '')}
                experienceInMonths={lesson.instructor?.experienceInMonths ?? 0}
                imageUrl={buildUserPhotoUrl(lesson.id)}
                key={lesson.id}
                location={lesson.resort?.meetingPlace ?? ''}
                name={
                  [lesson.instructor?.firstName, lesson.instructor?.lastName]
                    .filter(Boolean)
                    .join(' ') || 'Инструктор'
                }
                numberReviews={lesson.instructor?.rating?.count ?? 0}
                rating={lesson.instructor?.rating?.average ?? 0}
                resort={lesson.resort?.name ?? ''}
                sports={lesson.instructor?.sports ?? ''}
                time={lesson.startDate?.split('T')[1].slice(0, 5) ?? ''}
              />
            ))}
          </div>
        ),
        title: 'Прошедшие занятия',
      };

      // показываем аккардион
      const accordionItems = [];
      if (futureLessons.length > 0) accordionItems.push(accordionFutureLessonItem);
      if (historyLessons.length > 0) accordionItems.push(accordionHistoryLessonItem);

      return {
        accordionItems,
        collapsible: true,
        defaultValue: 'item-0',
        type: 'single',
        variant: 'default',
      };
    }, [historyLessons, futureLessons]);

    return <Component accordionData={accordionData} isLessons={isLessons} isLoading={isLoading} />;
  };
}
