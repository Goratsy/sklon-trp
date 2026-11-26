'use client';

import { FC, useMemo, useState } from 'react';

import { ScheduleGrid } from '@/entities/common/schedule';
import { SCHEDULE_END_DATE, SCHEDULE_START_DATE } from '@/features/common/schedule/constants';
import { createFullSchedule, timeLabels15min } from '@/features/common/schedule/helpers';
import { useInstructorSchedule } from '@/features/common/schedule/hooks';
import { cn } from '@/shared/lib/utils';
import { useInstructorSearchStorage } from '@/shared/store/session';
import { Button, Typography } from '@/shared/ui';

import { highlightSelectedSlot } from './helpers';
import { TariffsPreview } from './tariffs-preview';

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

  const { days, isLoading } = useInstructorSchedule({
    enabled: shouldGetSchedule,
    instructorId,
    scheduleEnd: SCHEDULE_END_DATE,
    scheduleStart: SCHEDULE_START_DATE,
  });

  // Получаем данные из хранилища поиска
  const { getInstructorSearch } = useInstructorSearchStorage();
  const searchData = getInstructorSearch();

  const highlightedDays = useMemo(() => {
    const fullSchedule = createFullSchedule(days, { daysCount: 14 });
    return highlightSelectedSlot(fullSchedule, searchData);
  }, [days, searchData]);

  const columnCount = highlightedDays.length;

  return (
    <div className={cn('', className)}>
      <div>
        <Typography className="text-center mb-2.5" color="primary" variant="h2">
          {view === 'schedule' ? 'Расписание' : 'Тарифы'}
        </Typography>

        <div className="flex gap-[5px] px-[78px] pb-[15px]">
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
        <div className="pl-2.5 cursor-pointer duration-200 active:opacity-70" onClick={redirect}>
          <div>
            {!isLoading && columnCount > 0 && (
              <ScheduleGrid
                columnCount={columnCount}
                days={highlightedDays}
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
      )}

      {view === 'tariffs' && (
        <div className="overflow-y-auto max-h-[50vh]">
          <TariffsPreview enabled={view === 'tariffs'} instructorId={instructorId} />
        </div>
      )}
    </div>
  );
};
