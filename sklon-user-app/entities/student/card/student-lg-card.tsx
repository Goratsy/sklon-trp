import { CalendarDays } from 'lucide-react';
import { Clock } from 'lucide-react';
import { MapPin } from 'lucide-react';
import Image from 'next/image';
import * as React from 'react';

import CheckMark from '@/public/reactSVG/CheckMark';
import { cn } from '@/shared/lib/utils';
import { Button, Typography } from '@/shared/ui';

interface StudentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  sport: string;
  isStrongUser: boolean;
  category: string;
  resort: string;
  date: string;
  time: string;
  location: string;
  imageUrl: string;
  action: () => void;
}

export const StudentLgCard = React.forwardRef<HTMLDivElement, StudentCardProps>(
  (
    {
      action,
      category,
      className,
      date,
      imageUrl,
      isStrongUser,
      location,
      name,
      resort,
      sport,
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
          <Image
            alt={name}
            className="size-[75px] shrink-0 rounded-[15px] object-cover"
            height={75}
            src={imageUrl}
            unoptimized
            width={75}
          />
          <div>
            <div className="flex gap-[5px] items-center pt-3.5 mb-1">
              <Typography as="span" color="primary" variant="p" weight="medium">
                {name}
              </Typography>
              {isStrongUser && <CheckMark className="inline-block size-[15px]" />}
            </div>

            <div className="text-secondary leading-none">
              {/* TODO: добавить категории и остальные параметры при необходимости. Нормально переносить интерпункты */}
              <Typography color="secondary" variant="span" weight="light">
                {sport}
                <Typography color="secondary" variant="interpunct" />
                {category.split('\n').map((line, index) => (
                  <React.Fragment key={index}>
                    {index > 0 && <br />}
                    {line}
                  </React.Fragment>
                ))}
              </Typography>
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
                {location}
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
        </section>
        <footer className="px-[30px]">
          <Button className="text-[12px]" onClick={action} size="sm" variant="confirm">
            Перейти в чат
          </Button>
        </footer>
      </article>
    );
  },
);

StudentLgCard.displayName = 'StudentLgCard';
