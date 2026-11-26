import * as React from 'react';
import { useMemo } from 'react';

import type { TypeAccordion } from '@/shared/ui';

import { InstructorLgCard, InstructorSmCard } from '@/entities';
import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { extractTimeValue, formatDateToFull } from '@/features/common/instructorForms/utils';
import { useIsAuthenticated } from '@/shared/auth';

import { DrawerLessonCard } from '../../common/instructor/components/DrawerLessonCard';
import { useClientHistoryInstructors } from './hooks';

type InjectedProps = {
  accordionData: TypeAccordion | null;
  isLessons: boolean;
  isLoading: boolean;
};

export function withClientHistoryInstructors(Component: React.ComponentType<InjectedProps>) {
  return function ClientHistoryInstructorsContainer() {
    const isAuth = useIsAuthenticated();

    const { futureLessons, historyLessons, isLoading } = useClientHistoryInstructors(isAuth);
    const isLessons = futureLessons.length > 0 || historyLessons.length > 0;

    const accordionData: TypeAccordion | null = useMemo(() => {
      // список будущих занятий
      const accordionFutureLessonItem = {
        content: (
          <div className="flex flex-col gap-2.5 px-[25px]">
            {futureLessons.map((lesson) => (
              <DrawerLessonCard key={lesson.id} lesson={lesson}>
                <InstructorLgCard
                  action={() => {}}
                  amountStudents={0}
                  date={formatDateToFull(lesson.startDate ?? '')}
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
                  sport={lesson.sport?.name ?? ''}
                  tariff={lesson.tariff?.clients ?? ''}
                  time={extractTimeValue(lesson.startDate ?? '') ?? ''}
                />
              </DrawerLessonCard>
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
              <DrawerLessonCard key={lesson.id} lesson={lesson}>
                <InstructorSmCard
                  date={formatDateToFull(lesson.startDate ?? '')}
                  imageUrl={buildUserPhotoUrl(lesson.id)}
                  key={lesson.id}
                  location={lesson.resort?.meetingPlace ?? ''}
                  name={
                    [lesson.instructor?.firstName, lesson.instructor?.lastName]
                      .filter(Boolean)
                      .join(' ') || 'Инструктор'
                  }
                  resort={lesson.resort?.name ?? ''}
                  time={lesson.startDate?.split('T')[1].slice(0, 5) ?? ''}
                />
              </DrawerLessonCard>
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
