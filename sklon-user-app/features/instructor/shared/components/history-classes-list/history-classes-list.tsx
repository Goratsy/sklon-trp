'use client';

import * as React from 'react';

import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

import type { UpcomingClass } from '../upcoming-classes-list';

import { PastClassCard } from '../past-class-card';
import { UpcomingClassCard } from '../upcoming-class-card';

interface HistoryClassesListProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Список занятий (предстоящих или прошедших)
   */
  classes: UpcomingClass[];
  /**
   * Тип карточек: 'upcoming' для предстоящих, 'past' для прошедших
   */
  type?: 'upcoming' | 'past';
}

/**
 * Список занятий в вертикальном списке с кликабельными карточками
 * @param props - Свойства компонента
 * @returns JSX элемент списка занятий
 */
export const HistoryClassesList = React.forwardRef<HTMLDivElement, HistoryClassesListProps>(
  ({ classes, className, type = 'upcoming', ...props }, ref) => {
    if (classes.length === 0) {
      return (
        <div
          className={cn('flex flex-1 items-center justify-center text-center px-4', className)}
          ref={ref}
          {...props}
        >
          <Typography className="leading-relaxed" color="secondary" variant="p" weight="light">
            На данный момент у Вас нет занятий.
          </Typography>
        </div>
      );
    }

    return (
      <div
        className={cn('w-full flex flex-col gap-4 items-center', className)}
        ref={ref}
        {...props}
      >
        {classes.map((classItem) => (
          <div className="w-full max-w-[350px]" key={classItem.id}>
            {type === 'past' ? (
              <PastClassCard className="w-full" {...classItem} />
            ) : (
              <UpcomingClassCard className="w-full" clickable {...classItem} />
            )}
          </div>
        ))}
      </div>
    );
  },
);

HistoryClassesList.displayName = 'HistoryClassesList';
