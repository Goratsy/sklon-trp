import * as React from 'react';

import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

interface StatisticCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
}

export const StatisticCard: React.FC<StatisticCardProps> = ({
  className,
  description,
  title,
  ...props
}) => {
  return (
    <div
      className={cn(
        'w-full p-5 shadow-xl-dark bg-white font-ga leading-none text-black rounded-[22px]',
        className,
      )}
      {...props}
    >
      <Typography className="mb-1 leading-none" color="black" variant="h3" weight="medium">
        {title}
      </Typography>
      <Typography
        className="block leading-none text-balance"
        color="secondary"
        variant="span"
        weight="light"
      >
        {description}
      </Typography>
    </div>
  );
};
