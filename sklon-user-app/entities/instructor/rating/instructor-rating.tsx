import * as React from 'react';

import Star from '@/public/icons/star_primary.svg';
import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

import { InstructorRatingHelper } from './instructor-rating.helpers';

export interface RatingsDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

export interface InstructorRatingProps extends React.HTMLAttributes<HTMLDivElement> {
  ratingsDistribution: RatingsDistribution;
}

export const InstructorRating = React.forwardRef<HTMLDivElement, InstructorRatingProps>(
  ({ className, ratingsDistribution, ...props }, ref) => {
    const totalReviews = InstructorRatingHelper.getTotalReviews(ratingsDistribution);

    return (
      <div className={cn('flex flex-col gap-4 w-full min-w-44', className)} ref={ref} {...props}>
        <div className="flex flex-col gap-2">
          {InstructorRatingHelper.ratings.map((rating) => {
            const count = ratingsDistribution[rating];
            const percentage = InstructorRatingHelper.getPercentage(count, totalReviews);

            return (
              <div className="flex items-center" key={rating}>
                <div className="relative flex items-center gap-1 text-primary w-[33px]">
                  <Typography
                    className="w-2 text-right"
                    color="primary"
                    variant="p"
                    weight="medium"
                  >
                    {rating}
                  </Typography>
                  <Star className="absolute left-[13px] top-px size-[13px] fill-primary text-primary" />
                </div>
                <div className="flex-1 h-0.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300 bg-primary"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);

InstructorRating.displayName = 'InstructorRating';
