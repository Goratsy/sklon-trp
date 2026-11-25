import { Dispatch, memo, SetStateAction } from 'react';

import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { SearchFormData } from '@/features/common/instructorForms/types';
import { OrderDraftFormValues } from '@/features/common/order';
import { InstructorMainInfoResponse } from '@/shared/api';
import { Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { PageType } from '../..';
import { DrawerEdit } from '../drawerEdit';

interface HeaderProps {
  instructorData: InstructorMainInfoResponse | undefined;
  isDrawerEditOpen: boolean;
  isInstructorDataLoading: boolean;
  initialValues: OrderDraftFormValues;
  page: PageType;
  resetBookedSlots: ({ shouldResetStates }: { shouldResetStates?: boolean }) => void;
  scheduleDays: ScheduleDay[];
  searchFormData: Partial<SearchFormData>;
  setIsDrawerEditOpen: Dispatch<SetStateAction<boolean>>;
  setScheduleDays: Dispatch<SetStateAction<ScheduleDay[]>>;
  onResetStatesReady: (fn: () => void) => void;
}

const HeaderComponent = ({
  initialValues,
  instructorData,
  isDrawerEditOpen,
  isInstructorDataLoading,
  onResetStatesReady,
  page,
  resetBookedSlots,
  scheduleDays,
  searchFormData,
  setIsDrawerEditOpen,
  setScheduleDays,
}: HeaderProps) => {
  return (
    <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 overflow-y-hidden shrink-0 min-h-[52px]">
      <BackLink />

      <Typography
        className="absolute left-1/2 -translate-x-1/2 text-center"
        color="primary"
        variant="h2"
      >
        Расписание
      </Typography>

      <DrawerEdit
        initialValues={initialValues}
        instructorData={instructorData}
        isDrawerEditOpen={isDrawerEditOpen}
        isInstructorDataLoading={isInstructorDataLoading}
        onResetStatesReady={onResetStatesReady}
        page={page}
        resetBookedSlots={resetBookedSlots}
        scheduleDays={scheduleDays}
        searchFormData={searchFormData}
        setIsDrawerEditOpen={setIsDrawerEditOpen}
        setScheduleDays={setScheduleDays}
      />
    </div>
  );
};

export const Header = memo(HeaderComponent);
