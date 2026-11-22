'use client';

import { CalendarDays, User } from 'lucide-react';
import { Clock } from 'lucide-react';
import { MapPin } from 'lucide-react';
import { forwardRef, HTMLAttributes } from 'react';

import { formatInstructorExperience } from '@/features/common/instructor/helpers';
import CheckMark from '@/public/reactSVG/CheckMark';
import Star from '@/public/reactSVG/Star';
import { cn } from '@/shared/lib/utils';
import { Avatar, Button, Typography } from '@/shared/ui';

type DivAttributes = HTMLAttributes<HTMLDivElement>;

export type InstructorLgCardData = {
  name: string;
  sports: string[];
  rating: number;
  experienceInMonths: number;
  resort: string;
  numberReviews: number;
  date: string;
  time: string;
  location: string;
  studentName?: string;
  imageUrl: string;
  action?: () => void;
};

type InstructorLgCardProps = DivAttributes & InstructorLgCardData;

export const InstructorLgCard = forwardRef<HTMLDivElement, InstructorLgCardProps>(
  (
    {
      action,
      className,
      date,
      experienceInMonths,
      imageUrl,
      location,
      name,
      numberReviews,
      rating,
      resort,
      sports,
      studentName,
      time,
      ...props
    },
    ref,
  ) => {
    return (
      <article
        className={cn(
          'w-full px-[15px] pt-[15px] pb-2.5 shadow-xl bg-white font-ga text-secondary-foreground rounded-[25px]',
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
        <section className="flex flex-col gap-1 my-[11px]">
          <div className="flex gap-[5px]">
            <MapPin className="inline-block size-[17px] shrink-0" color="var(--primary)" />
            <div className="mt-0.5">
              <Typography as="div" className="mb-1.5" color="black" variant="span" weight="light">
                {resort}
              </Typography>
              <Typography as="div" className="mb-0.5" color="black" variant="span" weight="light">
                Место встречи:
              </Typography>
              <Typography as="div" color="black" variant="span" weight="medium">
                {location || 'Не указан'}
              </Typography>
            </div>
          </div>
          <div className="flex gap-[5px] items-center">
            <CalendarDays className="inline-block size-[17px] shrink-0" color="var(--primary)" />
            <Typography as="div" color="black" variant="span" weight="medium">
              {date}
            </Typography>
          </div>
          <div className="flex gap-[5px] items-center">
            <Clock className="inline-block size-[17px] shrink-0" color="var(--primary)" />
            <Typography as="div" color="black" variant="span" weight="medium">
              {time}
            </Typography>
          </div>
          {studentName && (
            <div className="flex gap-[5px] items-center">
              <User className="inline-block size-[17px] shrink-0" color="var(--primary)" />
              <Typography as="div" color="black" variant="span" weight="medium">
                {studentName}
              </Typography>
            </div>
          )}
        </section>
        {!studentName && (
          <footer className="px-[30px]">
            <Button className="text-[12px]" disabled onClick={action} size="sm" variant="confirm">
              Перейти в чат
            </Button>
          </footer>
        )}
      </article>
    );
  },
);

InstructorLgCard.displayName = 'InstructorLgCard';
