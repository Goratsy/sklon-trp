import { forwardRef, HTMLAttributes } from 'react';

import { formatInstructorExperience } from '@/features/common/instructor/helpers';
import CheckMark from '@/public/reactSVG/CheckMark';
import Star from '@/public/reactSVG/Star';
import { cn } from '@/shared/lib/utils';
import { Avatar, Typography } from '@/shared/ui';

type DivAttributes = HTMLAttributes<HTMLDivElement>;

export type InstructorMdCardData = {
  name: string;
  sports: string[];
  category: string;
  rating: number;
  description: string;
  numberReviews: number;
  imageUrl: string;
  experienceInMonths: number;
};

type InstructorMdCardProps = DivAttributes & InstructorMdCardData;

export const InstructorMdCard = forwardRef<HTMLDivElement, InstructorMdCardProps>(
  (
    {
      className,
      description,
      experienceInMonths,
      imageUrl,
      name,
      numberReviews,
      rating,
      sports,
      ...props
    },
    ref,
  ) => {
    return (
      <article
        className={cn(
          'w-full p-[15px] shadow-xl bg-white font-ga text-secondary-foreground rounded-[25px]',
          className,
        )}
        {...props}
        ref={ref}
      >
        <header className="flex gap-3 ">
          <Avatar alt={name} size={75} src={imageUrl} />
          <div>
            <div className="flex gap-[5px] items-center pt-0.5 mb-1.5">
              <Typography as="span" color="primary" variant="p" weight="medium">
                {name}
              </Typography>
              <CheckMark className="inline-block size-[15px]" />
            </div>

            <div className="text-secondary">
              <div className="flex items-center leading-none">
                <Star className="size-3 mr-0.5 text-star" />
                <Typography
                  className="mr-[5px] mt-px text-[10px]"
                  color="secondary"
                  variant="span"
                  weight="light"
                >
                  {rating}
                  <Typography className="mx-1" color="secondary" variant="interpunct" />
                  {numberReviews}
                </Typography>
              </div>
              <div className="leading-none mt-1">
                {/* TODO: добавить категории и остальные параметры при необходимости. Нормально переносить интерпункты */}
                <Typography color="secondary" variant="span" weight="light">
                  {sports?.at(0) || 'Нет данных'}

                  {sports?.at(1) && (
                    <span>
                      <Typography color="greyDark" variant="interpunct" />
                      {sports?.at(1)}
                    </span>
                  )}

                  <span>
                    <Typography color="greyDark" variant="interpunct" />
                    {formatInstructorExperience(experienceInMonths) || 'Нет данных'}
                  </span>
                </Typography>
              </div>
            </div>
          </div>
        </header>
        <section className="mt-[11px] text-balance line-clamp-4">
          <Typography color="muted" variant="p" weight="light">
            {description}
          </Typography>
        </section>
      </article>
    );
  },
);

InstructorMdCard.displayName = 'InstructorMdCard';
