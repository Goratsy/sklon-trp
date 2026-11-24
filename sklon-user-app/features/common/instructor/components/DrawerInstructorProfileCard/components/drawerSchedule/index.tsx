'use client';

import { FC } from 'react';

import { ScheduleGrid } from '@/entities/common/schedule';
import { scheduleEnd, scheduleStart } from '@/features/common/schedule/constants';
import { createFullSchedule, timeLabels15min } from '@/features/common/schedule/helpers';
import { useInstructorSchedule } from '@/features/common/schedule/hooks';
import { cn } from '@/shared/lib/utils';
import { Button, Typography } from '@/shared/ui';

interface DrawerScheduleProps {
  className?: string;
  redirect: () => void;
  shouldGetSchedule: boolean;
  instructorId: number;
}

export const DrawerSchedule: FC<DrawerScheduleProps> = ({
  className = '',
  instructorId,
  redirect,
  shouldGetSchedule,
}) => {
  const { days, isLoading } = useInstructorSchedule({
    enabled: shouldGetSchedule,
    instructorId,
    scheduleEnd,
    scheduleStart,
  });

  const fullDays2Weeks = createFullSchedule(days, { daysCount: 14 });
  const columnCount = fullDays2Weeks.length;

  return (
    <div className={cn('overflow-hidden', className)}>
      <div>
        <Typography className="text-center mb-2.5" color="primary" variant="h2">
          Расписание
        </Typography>

        <div className="flex gap-[5px] px-[78px]">
          <Button
            className="bg-primary text-white text-[13px]"
            onClick={redirect}
            size="md"
            variant="custom"
          >
            Расписание
          </Button>
          <Button
            className="bg-white text-primary text-[13px] border border-secondary"
            onClick={redirect}
            size="md"
            variant="custom"
          >
            Тарифы
          </Button>
        </div>
      </div>

      <div
        className="pl-2.5 pt-[15px] cursor-pointer duration-200 active:opacity-70"
        onClick={redirect}
      >
        <div className="pointer-events-none">
          {!isLoading && columnCount > 0 && (
            <ScheduleGrid
              className="max-h-full"
              columnCount={columnCount}
              days={fullDays2Weeks}
              readonly
              timeLabels={timeLabels15min}
            />
          )}

          {!isLoading && columnCount === 0 && (
            <div className="text-center">Не удолось загрузить расписание</div>
          )}

          {isLoading && <div className="text-center">Загрузка расписания...</div>}
        </div>
      </div>
    </div>
  );
};
