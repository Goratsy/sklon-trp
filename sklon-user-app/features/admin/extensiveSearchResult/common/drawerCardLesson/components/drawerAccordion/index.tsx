'use client';

import { FC } from 'react';

import { InstructorMdCardData, InstructorRating } from '@/entities';
import { InstructorReview } from '@/entities/instructor/review';
import { Accordion } from '@/shared/ui';

import { mockInstructorReviews, mockRatingsDistribution } from '../../mock';

type DrawerAccordionProps = { data: InstructorMdCardData };

/**
 * Компонент аккордеона для отображения отзывов и рейтингов инструктора
 */
export const DrawerAccordion: FC<DrawerAccordionProps> = ({ data }) => {
  const accordionItems = [
    {
      content: <div>{data.description}</div>,
      title: `Описание`,
    },
    {
      content: (
        <div className="flex flex-col gap-[27px]">
          <InstructorRating ratingsDistribution={mockRatingsDistribution} />

          <div className="flex flex-col">
            {mockInstructorReviews.map((review, index) => (
              <InstructorReview
                className="py-5 px-2 border-b border-secondary first:pt-0 last:pb-0 last:border-none"
                daysAgo={review.daysAgo}
                firstName={review.firstName}
                key={index}
                lastName={review.lastName}
                rating={review.rating}
                text={review.text}
              />
            ))}
          </div>
        </div>
      ),
      title: (
        <span>
          Оценка пользователей
          <div className="absolute right-7 top-1/2 -translate-y-1/2 text-primary font-semibold text-[26px] leading-none">
            4.7
          </div>
        </span>
      ),
    },
  ];

  return (
    <div className="w-full">
      <Accordion
        accordionItems={accordionItems}
        collapsible
        triggerClassName="relative text-[16px]"
        type="single"
        variant="asCard"
      />
    </div>
  );
};
