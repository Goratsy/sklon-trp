import { forwardRef, HTMLAttributes } from 'react';

import Star from '@/public/reactSVG/star';
import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

import { formatTimeAgo } from './instructor-review.helpers';

export type InstructorReviewData = {
  firstName: string;
  lastName: string;
  daysAgo: number;
  rating: number;
  text: string;
};

type DivAttribute = HTMLAttributes<HTMLDivElement>;

type InstructorReviewProps = DivAttribute & InstructorReviewData;

export const InstructorReview = forwardRef<HTMLDivElement, InstructorReviewProps>(
  ({ className, daysAgo, firstName, lastName, rating, text, ...props }, ref) => {
    const displayName = `${firstName} ${lastName.charAt(0)}.`;

    return (
      <div className={cn('w-full bg-transparent', className)} ref={ref} {...props}>
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-[7px] mt-[5px]">
              <Typography
                className="leading-none ml-0.5"
                color="muted"
                variant="h3"
                weight="medium"
              >
                {displayName}
              </Typography>
              <Typography
                className="leading-none ml-0.5"
                color="greyLight"
                variant="span"
                weight="light"
              >
                {formatTimeAgo(daysAgo)}
              </Typography>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  className={`size-5 ${index < rating ? 'text-star' : 'text-secondary'}`}
                  key={index}
                />
              ))}
            </div>
          </div>

          <Typography className="text-balance" color="muted" variant="p" weight="extralight">
            {text}
          </Typography>
        </div>
      </div>
    );
  },
);

InstructorReview.displayName = 'InstructorReview';
