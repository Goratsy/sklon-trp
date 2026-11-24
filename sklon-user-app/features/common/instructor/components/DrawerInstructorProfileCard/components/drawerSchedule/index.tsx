'use client';

import { FC, useState } from 'react';

import { ScheduleGrid } from '@/entities/common/schedule';
import { TIME_LABELS, useInstructorSchedule } from '@/features/instructor/pages/schedule/use-instructor-schedule';
import { cn } from '@/shared/lib/utils';
import { Button, Typography } from '@/shared/ui';

import { TariffsPreview } from './TariffsPreview';

const stylePrimaryButton = 'bg-primary text-white text-[13px]';
const styleGhostButton = 'bg-white text-primary text-[13px] border border-secondary';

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
  const [view, setView] = useState<'schedule' | 'tariffs'>('schedule');

  const { days, isLoading } = useInstructorSchedule(
    instructorId,
    false,
    shouldGetSchedule && view === 'schedule',
  );

  const columnCount = days.length;

  return (
    <div className={cn('overflow-hidden', className)}>
      <div>
        <Typography className="text-center mb-2.5" color="primary" variant="h2">
          {view === 'schedule' ? 'Расписание' : 'Тарифы'}
        </Typography>

        <div className="flex gap-[5px] px-[78px]">
          <Button
            className={view === 'schedule' ? stylePrimaryButton : styleGhostButton}
            onClick={() => setView('schedule')}
            size="md"
            variant="custom"
          >
            Расписание
          </Button>
          <Button
            className={view === 'tariffs' ? stylePrimaryButton : styleGhostButton}
            onClick={() => setView('tariffs')}
            size="md"
            variant="custom"
          >
            Тарифы
          </Button>
        </div>
      </div>

      {view === 'schedule' && (
        <div
          className="pl-2.5 pt-[15px] cursor-pointer duration-200 active:opacity-70"
          onClick={redirect}
        >
          <div className="pointer-events-none">
            {!isLoading && columnCount > 0 && (
              <ScheduleGrid
                className="max-h-full"
                columnCount={columnCount}
                days={days}
                readonly
                timeLabels={TIME_LABELS}
              />
            )}

            {!isLoading && columnCount === 0 && (
              <div className="text-center">Не удолось загрузить расписание</div>
            )}

            {isLoading && <div className="text-center">Загрузка расписания...</div>}
          </div>
        </div>
      )}

      {view === 'tariffs' && (
        <div className="pt-[15px] overflow-y-auto max-h-[50vh]">
          <TariffsPreview
            enabled={view === 'tariffs'}
            instructorId={instructorId}
          />
        </div>
      )}
    </div>
  );
};
