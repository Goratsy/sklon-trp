import { FC } from 'react';
import { useFormContext } from 'react-hook-form';

import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { OrderDraftFormValues } from '@/features/common/order';
import { timeLabels15min } from '@/features/common/schedule/helpers';
import { InstructorMainInfoResponse } from '@/shared/api';
import { Button } from '@/shared/ui';

import { DrawerVenue } from './components/drawerVenue';

type ScheduleProps = {
  days: ScheduleDay[];
  isLoading: boolean;
  resetBookedSlots: () => void;
  instructorData: InstructorMainInfoResponse | undefined;
};

export const Schedule: FC<ScheduleProps> = ({
  days,
  instructorData,
  isLoading,
  resetBookedSlots,
}) => {
  const { watch } = useFormContext<OrderDraftFormValues>();
  const columnCount = days.length;

  const formValues = watch();

  const isFormValid = (): boolean => {
    if (!formValues.instructorId) return false;
    if (!formValues.resortId) return false;

    if (!formValues.lessons || formValues.lessons.length === 0) return false;

    const firstLesson = formValues.lessons[0];
    if (!firstLesson) return false;

    // if (!firstLesson.sportId) return false;
    if (!firstLesson.age) return false;
    if (!firstLesson.clientsCount || firstLesson.clientsCount <= 0) return false;
    if (!firstLesson.startDate) return false;
    if (!firstLesson.endDate) return false;

    return true;
  };

  const disableContinueButton = !isFormValid();

  return (
    <div className="pl-2.5 h-full flex-1 flex flex-col min-h-0 gap-2.5">
      <div className="flex-1 min-h-0">
        {!isLoading && columnCount !== 0 && (
          <ScheduleGrid
            className="h-full"
            columnCount={columnCount}
            days={days}
            readonly
            timeLabels={timeLabels15min}
          />
        )}

        {!isLoading && columnCount === 0 && (
          <div className="h-full flex items-center justify-center text-center">
            Не удалось загрузить расписание
          </div>
        )}

        {isLoading && (
          <div className="h-full flex items-center justify-center text-center">
            Загрузка расписания...
          </div>
        )}
      </div>

      <ScheduleLegend childrenClassName="flex-row" className="relative shrink-0">
        <Button onClick={resetBookedSlots} variant="ghost">
          Очистить
        </Button>
        <DrawerVenue
          disableContinueButton={disableContinueButton}
          instructorData={instructorData}
        />
      </ScheduleLegend>
    </div>
  );
};
