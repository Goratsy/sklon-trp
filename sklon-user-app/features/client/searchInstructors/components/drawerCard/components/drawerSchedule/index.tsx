'use client';

import { useRouter } from 'next/navigation';
import { FC } from 'react';

import { ScheduleGrid } from '@/entities/common/schedule';
import { cn } from '@/shared/lib/utils';
import { Button, Typography } from '@/shared/ui';

import { mockDays, timeLabels15min } from './mock';

interface DrawerScheduleProps {
  className?: string;
}

/**
 * Компонент для отображения расписания в drawer/sidebar
 * Использует интервал 15 минут
 */
export const DrawerSchedule: FC<DrawerScheduleProps> = ({ className = '' }) => {
  const router = useRouter();

  const columnCount = mockDays.length;

  const handleSchedule = () => {
    router.push('/client/schedule?from=schedule');
  };

  const handleTariffs = () => {
    router.push('/client/schedule?from=tariffs');
  };

  return (
    <div className={cn('overflow-hidden', className)}>
      <div>
        <Typography className="text-center mb-2.5" color="primary" variant="h2">
          Расписание
        </Typography>
        <div className="flex gap-[5px] px-[78px]">
          <Button
            className="bg-primary text-white text-[13px]"
            onClick={handleSchedule}
            size="md"
            variant="custom"
          >
            Расписание
          </Button>
          <Button
            className="bg-white text-primary text-[13px] border border-secondary"
            onClick={handleTariffs}
            size="md"
            variant="custom"
          >
            Тарифы
          </Button>
        </div>
      </div>

      <div
        className="pl-2.5 pt-[15px] cursor-pointer duration-200 active:opacity-70"
        onClick={handleSchedule}
      >
        <div className="pointer-events-none">
          <ScheduleGrid
            columnCount={columnCount}
            days={mockDays}
            readonly
            timeLabels={timeLabels15min}
          />
        </div>
      </div>
    </div>
  );
};
