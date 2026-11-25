'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { OrderDraftFormValues, OrderFormProvider, OrderLessonDraft } from '@/features/common/order';
import { CREATE_DEFAULT_ORDER_FORM } from '@/features/common/order/constants';
import { SCHEDULE_START_DATE } from '@/features/common/schedule/constants';
import { createFullSchedule } from '@/features/common/schedule/helpers';
import { useInfiniteInstructorSchedule } from '@/features/common/schedule/hooks';
import { useAppStorage } from '@/shared/store/app';
import { useUser } from '@/shared/store/auth';
import { useInstructorSearchStorage } from '@/shared/store/session';

import { Header } from './components/headerComponent';
import { PageToggleButtons } from './components/pageToggleButtons';
import { Schedule } from './components/schedule';
import { Tariffs } from './components/tariffs';
import { createLessonsFromSearch } from './helpers';
import { useApplyDraftBookingToSchedule, useInstructor } from './hooks';

export type PageType = 'schedule' | 'tariffs';

export const LessonBookingSchedule = () => {
  const resetStatesRef = useRef<() => void>(() => {});
  const instructorSearchAppliedRef = useRef(false);
  const pendingLessonsRef = useRef<OrderLessonDraft[]>([]);

  const pathname = usePathname();
  const instructorId = Number(pathname.split('/')[2]);

  const { getInstructorSearch } = useInstructorSearchStorage();
  const [instructorSearch] = useState(() => getInstructorSearch());

  const currentUser = useUser();
  const isClient = currentUser?.role === 'Client';

  const { clearOrderDraft, getOrderDraft } = useAppStorage();
  const applyDraftBooking = useApplyDraftBookingToSchedule();
  const draft = getOrderDraft();

  const isDraftApplicable = draft?.form?.instructorId === instructorId;
  const shouldShowPreview = draft?.shouldShowPreview;
  const shouldApplyDraftForm = isDraftApplicable && shouldShowPreview;

  const [isDrawerEditOpen, setIsDrawerEditOpen] = useState(false);
  const [scheduleDays, setScheduleDays] = useState<ScheduleDay[]>([]);
  const [page, setPage] = useState<PageType>('schedule');

  const isSchedulePage = page === 'schedule';
  const isTarrifsPage = page === 'tariffs';

  // Запрос на получение данных инструктора
  const { instructor: instructorData, isLoading: isInstructorDataLoading } = useInstructor({
    instructorId: instructorId,
  });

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

  // Запрос на получение расписания инструктора
  const {
    isLoading: scheduleIsLoading,
    loadNextChunk,
    rawDays: scheduleMappedDays,
  } = useInfiniteInstructorSchedule({
    initialScheduleStart: SCHEDULE_START_DATE,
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
        pendingLessonsRef.current = []; // очищаем ожидающие уроки
      }

      setScheduleDays(scheduleMappedDays);
    },
    [instructorId, currentUser?.firstName, currentUser?.lastName, methods, scheduleMappedDays],
  );

  // Эффект для добавления новых дней (подгрузка при скролле)
  useEffect(() => {
    if (scheduleMappedDays.length === 0) return;

    queueMicrotask(() => {
      setScheduleDays((prev) => {
        const existingIds = new Set(prev.map((d) => d.id));
        const newDays = scheduleMappedDays.filter((d) => !existingIds.has(d.id));

        if (newDays.length === 0) return prev; // предотвращаем лишние обновления

        // Если есть ожидающие уроки (из draft или поиска), применяем их только к новым дням
        let newDaysWithBooking = newDays;
        if (pendingLessonsRef.current.length > 0) {
          newDaysWithBooking = applyDraftBooking({
            lessons: pendingLessonsRef.current,
            scheduleDays: newDays,
          });
        }

        return [...prev, ...newDaysWithBooking];
      });
    });
  }, [scheduleMappedDays, applyDraftBooking]);

  // Эффект для применения draft (при заходе с черновиком)
  useEffect(() => {
    if (scheduleMappedDays.length === 0) return;
    if (!isDraftApplicable || !shouldShowPreview || !isClient) return;
    if (!draft?.form?.lessons?.length) return;

    const lessons = draft.form.lessons;
    pendingLessonsRef.current = lessons;

    const nextDays = applyDraftBooking({
      lessons,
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

  // Эффект для применения поисковых параметров (instructorSearch)
  useEffect(() => {
    if (instructorSearchAppliedRef.current) return;
    if (scheduleMappedDays.length === 0) return;
    if (shouldApplyDraftForm) return;
    if (!instructorSearch?.dateData?.date) return;

    instructorSearchAppliedRef.current = true;

    const lessons = createLessonsFromSearch(instructorSearch, scheduleMappedDays);
    if (lessons.length === 0) return;

    pendingLessonsRef.current = lessons;

    const nextDays = applyDraftBooking({
      lessons,
      scheduleDays: scheduleMappedDays,
    });

    queueMicrotask(() => {
      setScheduleDays(nextDays);
    });

    methods.reset({
      ...methods.getValues(),
      lessons,
    });
  }, [scheduleMappedDays, shouldApplyDraftForm, applyDraftBooking, methods, instructorSearch]);

  return (
    <OrderFormProvider methods={methods}>
      <section
        className={`relative pt-top max-w-maximum mx-auto no-scrollbar ${isSchedulePage ? 'flex flex-col h-dvh touch-pan-y' : 'pb-bottom-padding'}`}
      >
        <Header
          instructorData={instructorData}
          isDrawerEditOpen={isDrawerEditOpen}
          isInstructorDataLoading={isInstructorDataLoading}
          onResetStatesReady={handleResetStatesReady}
          page={page}
          resetBookedSlots={resetBookedSlots}
          scheduleDays={scheduleMappedDays}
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
