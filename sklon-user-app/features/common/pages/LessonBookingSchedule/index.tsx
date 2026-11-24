'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { parseSearchParamsToForm } from '@/features/common/instructorForms/query';
import { SearchFormData } from '@/features/common/instructorForms/types';
import { OrderDraftFormValues, OrderFormProvider } from '@/features/common/order';
import { CREATE_DEFAULT_ORDER_FORM } from '@/features/common/order/constants';
import { scheduleEnd, scheduleStart } from '@/features/common/schedule/constants';
import { createFullSchedule } from '@/features/common/schedule/helpers';
import { useInstructorSchedule } from '@/features/common/schedule/hook';
import { useAppStorage } from '@/shared/store/app';
import { useUser } from '@/shared/store/auth';
import { Button, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerEdit } from './components/drawerEdit';
import { Schedule } from './components/schedule';
import { Tariffs } from './components/tariffs';
import { useApplyDraftBookingToSchedule, useInstructor } from './hooks';

const stylePrimaryButton = 'bg-primary text-white text-[13px]';
const styleGhostButton = 'bg-white text-primary text-[13px] border border-secondary';

type PageType = 'schedule' | 'tariffs';

export const LessonBookingSchedule = () => {
  const resetStatesRef = useRef<() => void>(() => {});

  const pathname = usePathname();
  const instructorId = Number(pathname.split('/')[2]);

  const searchParams = useSearchParams();
  const qs = useMemo(() => searchParams.toString(), [searchParams]);

  const currentUser = useUser();
  const isClient = currentUser?.role === 'Client';

  const { clearOrderDraft, getOrderDraft } = useAppStorage();
  const applyDraftBooking = useApplyDraftBookingToSchedule();
  const draft = getOrderDraft();

  const isDraftApplicable = draft?.form?.instructorId === instructorId;
  const shouldShowPreview = draft?.shouldShowPreview;
  const shouldApplyDraftForm = isDraftApplicable && shouldShowPreview;

  const [initialValues] = useState<OrderDraftFormValues>(() => {
    if (shouldApplyDraftForm) {
      return draft!.form;
    }

    return CREATE_DEFAULT_ORDER_FORM(
      instructorId,
      `${currentUser?.firstName} ${currentUser?.lastName}`,
    );
  });

  const methods = useForm<OrderDraftFormValues>({
    defaultValues: initialValues,
    mode: 'onChange',
  });

  const [isDrawerEditOpen, setIsDrawerEditOpen] = useState(false);

  const [scheduleDays, setScheduleDays] = useState<ScheduleDay[]>([]);
  const fullDays2Weeks = useMemo(
    () => createFullSchedule(scheduleDays, { daysCount: 14 }),
    [scheduleDays],
  );

  const [searchFormData, setSearchFormData] = useState<Partial<SearchFormData>>({});

  const [page, setPage] = useState<PageType>('schedule');
  const isSchedulePage = page === 'schedule';
  const isTarrifsPage = page === 'tariffs';

  // Запрос на получение данных инструктора
  const { instructor: instructorData, isLoading: isInstructorDataLoading } = useInstructor({
    instructorId: instructorId,
  });

  // Запрос на получение расписания инструктора
  const { days: scheduleMappedDays, isLoading: scheduleIsLoading } = useInstructorSchedule({
    instructorId: instructorId,
    scheduleEnd,
    scheduleStart,
  });

  const resetBookedSlots = ({ shouldResetStates = false }: { shouldResetStates?: boolean }) => {
    if (shouldResetStates) {
      // reset drawer state
      resetStatesRef.current?.();

      // reset form
      methods.reset(
        CREATE_DEFAULT_ORDER_FORM(
          instructorId,
          `${currentUser?.firstName} ${currentUser?.lastName}`,
        ),
      );
    }

    // reset schedule
    setScheduleDays(scheduleMappedDays);
  };

  useEffect(() => {
    const partial = parseSearchParamsToForm(new URLSearchParams(qs));
    setSearchFormData(partial);
  }, [qs]);

  useEffect(() => {
    setScheduleDays(scheduleMappedDays);
  }, [scheduleMappedDays]);

  useEffect(() => {
    if (scheduleMappedDays.length === 0) return;
    if (!isDraftApplicable || !shouldShowPreview || !isClient) return;
    if (!draft?.form?.lessons?.length) return;

    const nextDays = applyDraftBooking({
      lessons: draft.form.lessons,
      scheduleDays: scheduleMappedDays,
    });

    setScheduleDays(nextDays);

    clearOrderDraft();
  }, [
    scheduleMappedDays,
    isDraftApplicable,
    shouldShowPreview,
    applyDraftBooking,
    clearOrderDraft,
    draft?.form?.lessons,
    isClient,
  ]);

  return (
    <OrderFormProvider methods={methods}>
      <section
        className={`relative pt-top max-w-maximum mx-auto no-scrollbar ${isSchedulePage ? 'flex flex-col h-dvh touch-pan-y' : 'pb-bottom-padding'}`}
      >
        <div className="relative flex items-center justify-between gap-2 pr-5 overflow-y-hidden shrink-0">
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
            onResetStatesReady={(fn) => {
              resetStatesRef.current = fn;
            }}
            page={page}
            resetBookedSlots={resetBookedSlots}
            scheduleDays={scheduleMappedDays}
            searchFormData={searchFormData}
            setIsDrawerEditOpen={setIsDrawerEditOpen}
            setScheduleDays={setScheduleDays}
          />
        </div>

        <div className="pt-2.5 pb-[15px] shrink-0">
          <div className="flex gap-[5px] px-[78px]">
            <Button
              className={page === 'schedule' ? stylePrimaryButton : styleGhostButton}
              onClick={() => setPage('schedule')}
              size="md"
              variant="custom"
            >
              Расписание
            </Button>
            <Button
              className={page === 'tariffs' ? stylePrimaryButton : styleGhostButton}
              onClick={() => setPage('tariffs')}
              size="md"
              variant="custom"
            >
              Тарифы
            </Button>
          </div>
        </div>

        {isSchedulePage && (
          <Schedule
            days={fullDays2Weeks}
            instructorData={instructorData}
            isLoading={scheduleIsLoading}
            resetBookedSlots={resetBookedSlots}
            setIsDrawerEditOpen={setIsDrawerEditOpen}
            shouldOpenDrawerByDefault={shouldApplyDraftForm}
          />
        )}

        {!isSchedulePage && <Tariffs enabledRequest={isTarrifsPage} instructorId={instructorId} />}
      </section>
    </OrderFormProvider>
  );
};
