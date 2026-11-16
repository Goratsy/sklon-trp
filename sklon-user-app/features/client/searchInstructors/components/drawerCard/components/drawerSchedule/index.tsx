'use client';

import { FC } from 'react';

import { ScheduleGrid } from '@/entities/common/schedule';
import { cn } from '@/shared/lib/utils';
import { Button, Typography } from '@/shared/ui';

import { handleScheduleSlotClick, mockDays, timeLabels15min } from './mock';

interface DrawerScheduleProps {
  className?: string;
}

/**
 * Компонент для отображения расписания в drawer/sidebar
 * Использует интервал 15 минут
 */
export const DrawerSchedule: FC<DrawerScheduleProps> = ({ className = '' }) => {
  const columnCount = mockDays.length;

  return (
    <div className={cn('overflow-hidden', className)}>
      <div>
        <Typography className="text-center mb-2.5" color="primary" variant="h2">
          Расписание
        </Typography>
        <div className="flex gap-[5px] px-[78px]">
          <Button className="bg-primary text-white text-[13px]" size="md" variant="custom">
            Расписание
          </Button>
          <Button
            className="bg-white text-primary text-[13px] border border-secondary"
            size="md"
            variant="custom"
          >
            Тарифы
          </Button>
        </div>
      </div>

      <div className="pl-2.5 pt-[15px]">
        <ScheduleGrid
          columnCount={columnCount}
          days={mockDays}
          onSlotClick={handleScheduleSlotClick}
          timeLabels={timeLabels15min}
        />
      </div>
    </div>
  );
};
