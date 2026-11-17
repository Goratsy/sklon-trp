import Image from 'next/image';
import * as React from 'react';

import CheckMark from '@/public/reactSVG/CheckMark';
import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

interface StudentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  resort: string;
  isStrongUser: boolean;
  date: string;
  time: string;
  location: string;
  imageUrl: string;
}

export const StudentSmCard = React.forwardRef<HTMLDivElement, StudentCardProps>(
  ({ className, date, imageUrl, isStrongUser, name, resort, time, ...props }, ref) => {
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
          <div className="flex flex-col gap-[3px]">
            <div className="flex gap-[5px] items-center pt-0.5">
              <Typography as="span" color="primary" variant="p" weight="medium">
                {name}
              </Typography>
              {isStrongUser && <CheckMark className="inline-block size-[15px]" />}
            </div>

            <Typography className="leading-[100%]" color="muted" variant="span" weight="light">
              {resort}
            </Typography>
            <Typography className="leading-[100%]" color="muted" variant="span" weight="light">
              {date}
            </Typography>
            <Typography className="leading-[100%]" color="muted" variant="span" weight="light">
              {time}
            </Typography>
          </div>
        </header>
      </article>
    );
  },
);

StudentSmCard.displayName = 'StudentSmCard';
