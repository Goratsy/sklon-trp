'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { parseSearchParamsToForm } from '@/features/common/instructorForms/query';
import { SearchFormData } from '@/features/common/instructorForms/types';
import { OrderDraftFormValues, OrderFormProvider } from '@/features/common/order';
import { CREATE_DEFAULT_ORDER_FORM } from '@/features/common/order/constants';
import { scheduleStart } from '@/features/common/schedule/constants';
import { createFullSchedule } from '@/features/common/schedule/helpers';
import { useInfiniteInstructorSchedule } from '@/features/common/schedule/hooks';
import { useAppStorage } from '@/shared/store/app';
import { useUser } from '@/shared/store/auth';

import { Header } from './components/headerComponent';
import { PageToggleButtons } from './components/pageToggleButtons';
import { Schedule } from './components/schedule';
import { Tariffs } from './components/tariffs';
import { useApplyDraftBookingToSchedule, useInstructor } from './hooks';

export type PageType = 'schedule' | 'tariffs';

export const LessonBookingSchedule = () => {
  const resetStatesRef = useRef<() => void>(() => { });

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

  const [searchFormData, setSearchFormData] = useState<Partial<SearchFormData>>({});

  const [page, setPage] = useState<PageType>('schedule');
  const isSchedulePage = page === 'schedule';
  const isTarrifsPage = page === 'tariffs';

  // Запрос на получение данных инструктора
  const { instructor: instructorData, isLoading: isInstructorDataLoading } = useInstructor({
    instructorId: instructorId,
  });

  // Запрос на получение расписания инструктора
  const {
    isLoading: scheduleIsLoading,
    loadNextChunk,
    rawDays: scheduleMappedDays,
  } = useInfiniteInstructorSchedule({
    initialScheduleStart: scheduleStart,
    instructorId,
    setLocalRewDays: setScheduleDays,
  });

  const fullDays2Weeks = useMemo(() => {
    if (scheduleDays.length === 0) return scheduleDays;
    return createFullSchedule(scheduleDays, { daysCount: 14 });
  }, [scheduleDays]);

  const handleResetStatesReady = useCallback((fn: () => void) => {
    resetStatesRef.current = fn;
  }, []);

  const resetBookedSlots = useCallback(
    ({ shouldResetStates = false }: { shouldResetStates?: boolean }) => {
      if (shouldResetStates) {
        resetStatesRef.current?.();

        methods.reset(
          CREATE_DEFAULT_ORDER_FORM(
            instructorId,
            `${currentUser?.firstName} ${currentUser?.lastName}`,
          ),
        );
      }

      setScheduleDays(scheduleMappedDays);
    },
    [instructorId, currentUser?.firstName, currentUser?.lastName, methods, scheduleMappedDays],
  );

  useEffect(() => {
    const partial = parseSearchParamsToForm(new URLSearchParams(qs));
    queueMicrotask(() => {
      setSearchFormData(partial);
    });
  }, [qs]);

  useEffect(() => {
    queueMicrotask(() => {
      setScheduleDays((prev: ScheduleDay[]) => {
        const existing = new Set(prev.map((d) => d.id));
        const next = scheduleMappedDays.filter((d) => !existing.has(d.id));
        return [...prev, ...next];
      });
    });
  }, [scheduleMappedDays]);

  useEffect(() => {
    if (scheduleMappedDays.length === 0) return;
    if (!isDraftApplicable || !shouldShowPreview || !isClient) return;
    if (!draft?.form?.lessons?.length) return;

    const nextDays = applyDraftBooking({
      lessons: draft.form.lessons,
      scheduleDays: scheduleMappedDays,
    });

    queueMicrotask(() => {
      setScheduleDays(nextDays);
    });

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
        <Header
          initialValues={initialValues}
          instructorData={instructorData}
          isDrawerEditOpen={isDrawerEditOpen}
          isInstructorDataLoading={isInstructorDataLoading}
          onResetStatesReady={handleResetStatesReady}
          page={page}
          resetBookedSlots={resetBookedSlots}
          scheduleDays={scheduleMappedDays}
          searchFormData={searchFormData}
          setIsDrawerEditOpen={setIsDrawerEditOpen}
          setScheduleDays={setScheduleDays}
        />
        <PageToggleButtons page={page} setPage={setPage} />

        {isSchedulePage && (
          <Schedule
            days={fullDays2Weeks}
            instructorData={instructorData}
            isLoading={scheduleIsLoading}
            loadNextChunk={loadNextChunk}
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
