import { Dispatch, FC, memo, SetStateAction, useCallback } from 'react';
import { useFormContext } from 'react-hook-form';

import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { OrderDraftFormValues } from '@/features/common/order';
import { timeLabels15min } from '@/features/common/schedule/helpers';
import { InstructorMainInfoResponse } from '@/shared/api';
import { Button } from '@/shared/ui';

import { DrawerVenue } from './components/drawerVenue';
import { useHorizontalScrollEnd } from './hooks';

type ScheduleProps = {
  days: ScheduleDay[];
  isLoading: boolean;
  resetBookedSlots: ({ shouldResetStates }: { shouldResetStates?: boolean }) => void;
  instructorData: InstructorMainInfoResponse | undefined;
  setIsDrawerEditOpen: Dispatch<SetStateAction<boolean>>;
  shouldOpenDrawerByDefault?: boolean;
  loadNextChunk: () => Promise<void>;
};

const Component: FC<ScheduleProps> = ({
  days,
  instructorData,
  isLoading,
  loadNextChunk,
  resetBookedSlots,
  setIsDrawerEditOpen,
  shouldOpenDrawerByDefault = false,
}) => {
  const { watch } = useFormContext<OrderDraftFormValues>();
  const columnCount = days.length;

  const formValues = watch();

  const { onScroll } = useHorizontalScrollEnd({
    disabled: isLoading,
    offset: 150,
    onEndReached: loadNextChunk,
  });

  const hadnleSlotClick = useCallback(() => {
    setIsDrawerEditOpen(true);
  }, [setIsDrawerEditOpen]);

  const isFormValid = (): boolean => {
    if (!formValues.instructorId) return false;
    if (!formValues.resortId) return false;

    if (!formValues.lessons || formValues.lessons.length === 0) return false;

    const firstLesson = formValues.lessons[0];
    if (!firstLesson) return false;

    if (!firstLesson.sportId) return false;
    if (!firstLesson.age) return false;
    if (!firstLesson.clientsCount || firstLesson.clientsCount <= 0) return false;
    if (!firstLesson.startDate) return false;
    if (!firstLesson.endDate) return false;

    return true;
  };

  const disableContinueButton = !isFormValid();

  return (
    <div className="h-full flex-1 flex flex-col min-h-0 gap-2.5">
      <div className="flex-1 min-h-0 pl-2.5">
        {columnCount !== 0 && (
          <ScheduleGrid
            className="h-full"
            columnCount={columnCount}
            days={days}
            onScroll={onScroll}
            onSlotClick={hadnleSlotClick}
            timeLabels={timeLabels15min}
          />
        )}

        {!isLoading && columnCount === 0 && (
          <div className="h-full flex items-center justify-center text-center">
            Не удалось загрузить расписание
          </div>
        )}
      </div>

      <ScheduleLegend childrenClassName="flex-row" className="relative shrink-0">
        <Button onClick={() => resetBookedSlots({ shouldResetStates: true })} variant="ghost">
          Очистить
        </Button>
        <DrawerVenue
          disableContinueButton={disableContinueButton}
          instructorData={instructorData}
          shouldOpenDrawerByDefault={shouldOpenDrawerByDefault}
        />
      </ScheduleLegend>
    </div>
  );
};

export const Schedule = memo(Component);
