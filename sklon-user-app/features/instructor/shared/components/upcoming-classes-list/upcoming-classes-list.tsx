'use client';

import * as React from 'react';

import { cn } from '@/shared/lib/utils';
import { Carousel, Typography } from '@/shared/ui';

import { UpcomingClassCard } from '../upcoming-class-card';

export interface UpcomingClass {
  id: number;
  studentName: string;
  studentPhotoUrl: string;
  isVerified?: boolean;
  sport: string;
  studentsCount: number;
  tariff: string;
  resort: string;
  meetingPlace: string;
  date: string;
  time: string;
  chatId?: number;
  /** Номер заказа с бэка (для дровера) */
  orderId?: number;
  /** Статус занятия с бэка */
  status?: string;
  /** Длительность в часах (для отображения в дровере) */
  durationHours?: number;
}

interface UpcomingClassesListProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Список предстоящих занятий
   */
  classes: UpcomingClass[];
  /**
   * Делает карточки кликабельными — по клику открывается дровер с деталями занятия
   */
  cardClickable?: boolean;
}

/**
 * Список предстоящих занятий с горизонтальной прокруткой и индикатором слайдера
 * @param props - Свойства компонента
 * @returns JSX элемент списка предстоящих занятий
 */
export const UpcomingClassesList = React.forwardRef<HTMLDivElement, UpcomingClassesListProps>(
  ({ cardClickable = false, classes, className, ...props }, ref) => {
    // Группируем занятия по 2 карточки на слайд, как и раньше по 2 в "ряду"
    const slides = React.useMemo(
      () =>
        Array.from({ length: Math.ceil(classes.length / 2) }, (_, index) =>
          classes.slice(index * 2, index * 2 + 2),
        ),
      [classes],
    );

    if (classes.length === 0) {
      return (
        <div
          className={cn('flex flex-1 items-center justify-center text-center px-4', className)}
          ref={ref}
          {...props}
        >
          <Typography className="leading-relaxed" color="secondary" variant="p" weight="light">
            На данный момент у Вас нет
            <br />
            предстоящих занятий.
          </Typography>
        </div>
      );
    }

    return (
      <div className={cn('w-full', className)} ref={ref} {...props}>
        <Carousel
          className="w-full"
          classNameSlide="min-w-[290px] py-0"
          classNameSlideContainer="pr-4 mb-0 pt-5 pb-3"
        >
          {slides.map((slideClasses, slideIndex) => (
            <div className="flex flex-col gap-4" key={slideIndex}>
              {slideClasses.map((classItem, idx) => (
                <UpcomingClassCard
                  clickable={cardClickable}
                  key={Number.isFinite(classItem.id) ? classItem.id : `slide-${slideIndex}-${idx}`}
                  {...classItem}
                />
              ))}
            </div>
          ))}
        </Carousel>
      </div>
    );
  },
);

UpcomingClassesList.displayName = 'UpcomingClassesList';
