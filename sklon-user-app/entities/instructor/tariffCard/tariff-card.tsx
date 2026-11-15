import Image from 'next/image';
import * as React from 'react';

import ImageDecor from '@/public/reactSVG/TariffCardImageDecor';
import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

interface TariffCardProps extends React.HTMLAttributes<HTMLDivElement> {
  price: number;
  period: string;
  imageUrl: string;
}

export const TariffCard: React.FC<TariffCardProps> = ({
  className,
  imageUrl,
  period,
  price,
  ...props
}) => {
  return (
    <article
      className={cn(
        'w-full px-2 pt-2 pb-[15px] shadow-xl bg-white font-ga rounded-[30px]',
        className,
      )}
      {...props}
    >
      <header className="relative w-full h-[156px] flex justify-end items-start">
        <Image
          alt={period}
          className="absolute top-0 left-0 w-full h-[156px] rounded-[22px] object-cover"
          height={75}
          src={imageUrl}
          width={75}
        />

        <ImageDecor className="absolute size-[21px] top-[35px] right-0" />

        <Typography
          className="relative pr-[7px] pt-[7px] pl-[9px] pb-2.5 bg-white rounded-bl-[10px]"
          color="primary"
          variant="p"
          weight="regular"
        >
          <ImageDecor className="absolute size-[13px] top-0 -left-[13px]" />
          {price}₽
        </Typography>
      </header>

      <section className="mt-[11px] pl-[9px]">
        <Typography className="leading-none mb-2" color="primary" variant="p" weight="regular">
          Период
        </Typography>

        <Typography className="leading-none" color="primary" variant="p" weight="regular">
          {period}
        </Typography>
      </section>
    </article>
  );
};
