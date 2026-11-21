'use client';

import { FC } from 'react';

import { InstructorRating } from '@/entities';
import { InstructorReview } from '@/entities/instructor/review';
import { Accordion } from '@/shared/ui';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinnerLogo';

import { formatDaysAgo } from './helpers';
import { useInstructorRatings } from './hook';

type DrawerAccordionProps = {
  instructorId: number;
  description: string;
  rating: number;
  shouldGetRatings: boolean;
};

export const DrawerAccordion: FC<DrawerAccordionProps> = ({
  description,
  instructorId,
  rating,
  shouldGetRatings,
}) => {
  const { error, isLoading, ratingsDistribution, reviews } = useInstructorRatings(
    instructorId,
    shouldGetRatings,
  );

  const accordionItems = [
    {
      content: <div>{description}</div>,
      title: 'Описание',
    },
    {
      content: (
        <div className="flex flex-col gap-[27px]">
          <InstructorRating ratingsDistribution={ratingsDistribution} />

          <div className="flex flex-col">
            {!error &&
              !isLoading &&
              reviews.map((review, index) => (
                <InstructorReview
                  className="py-5 px-2 border-b border-secondary first:pt-0 last:pb-0 last:border-none"
                  daysAgo={formatDaysAgo(review.dateOfCreate)}
                  firstName={review.fromUser?.firstName ?? ''}
                  key={index}
                  lastName={review.fromUser?.lastName ?? ''}
                  rating={review.score ?? 0}
                  text={review.notes ?? ''}
                />
              ))}

            {!error && !isLoading && reviews.length === 0 && (
              <div>На данный момент нет отзывов</div>
            )}

            {error && <div>Ошибка загрузки отзывов</div>}

            {isLoading && (
              <div className="flex justify-center">
                <SpinnerLogo className="size-14" />
              </div>
            )}
          </div>
        </div>
      ),
      title: (
        <span>
          Оценка пользователей
          <div className="absolute right-7 top-1/2 -translate-y-1/2 text-primary font-semibold text-[26px] leading-none">
            {rating > 0 ? rating.toFixed(1) : '0.0'}
          </div>
        </span>
      ),
    },
  ];

  return (
    <Accordion
      accordionItems={accordionItems}
      collapsible
      triggerClassName="relative text-[16px]"
      type="single"
      variant="asCard"
    />
  );
};
