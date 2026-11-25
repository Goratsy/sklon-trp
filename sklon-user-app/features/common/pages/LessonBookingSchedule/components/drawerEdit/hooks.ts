import { useEffect, useMemo, useRef, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

import { ScheduleDay, ScheduleSlot } from '@/entities/common/schedule/helpers/schedule.types';
import { DURATIONS, MAX_STUDENTS, MIN_STUDENTS } from '@/features/common/instructorForms/constants';
import { calculateDuration } from '@/features/common/instructorForms/utils';
import { OrderDraftFormValues } from '@/features/common/order';
import { addPausesAroundBookings } from '@/features/common/schedule/helpers';
import { Age } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';

import { updateFormState } from '../../hooks';
import { LocalState } from '../../types';

const DEFAULT_FORM_STATES: LocalState = {
  bookedSlotIds: new Set<string>(),
  durationHours: null,
  resortId: 1,
  selectedDayId: null,
  selectedSlotId: null,
  sportId: null,
  studentCount: 0,
  studentType: null,
};

type MultiLessonState = {
  lessons: LocalState[];
  activeLessonIndex: number;
};

const createDefaultState = (): MultiLessonState => ({
  activeLessonIndex: 0,
  lessons: [{ ...DEFAULT_FORM_STATES, bookedSlotIds: new Set<string>() }],
});

const cloneLessons = (lessons: LocalState[]): LocalState[] =>
  lessons.map((lesson) => ({
    ...lesson,
    bookedSlotIds: new Set<string>(lesson.bookedSlotIds),
  }));

const cloneState = (state: MultiLessonState): MultiLessonState => ({
  activeLessonIndex: state.activeLessonIndex,
  lessons: cloneLessons(state.lessons),
});

const buildLessonsSignature = (lessons: OrderDraftFormValues['lessons'] | undefined) =>
  JSON.stringify(
    (lessons ?? []).map((l) => ({
      age: l?.age ?? null,
      clientsCount: l?.clientsCount ?? null,
      endDate: l?.endDate ?? null,
      sportId: l?.sportId ?? null,
      startDate: l?.startDate ?? null,
    })),
  );

export const useDrawerEditState = (
  scheduleDays: ScheduleDay[],
  setScheduleDays: (days: ScheduleDay[]) => void,
  resetBookedSlots: ({ shouldResetStates }: { shouldResetStates?: boolean }) => void,
) => {
  const { control, getValues, setValue } = useFormContext<OrderDraftFormValues>();
  const {
    state: { resorts, sports },
  } = useAppStorage();

  const formLessons = useWatch({
    control,
    name: 'lessons',
  }) as OrderDraftFormValues['lessons'] | undefined;

  const hydratedRef = useRef(false);
  const localChangedRef = useRef(false);
  const lastExternalSignatureRef = useRef<string>('');

  const [initialState, setInitialState] = useState<MultiLessonState>(createDefaultState);
  const [state, setState] = useState<MultiLessonState>(createDefaultState);

  const markLocalChanged = () => {
    localChangedRef.current = true;
  };

  const activeLesson = useMemo(
    () => state.lessons[state.activeLessonIndex] || DEFAULT_FORM_STATES,
    [state.lessons, state.activeLessonIndex],
  );

  const allBookedSlotIds = useMemo(() => {
    const bookedSet = new Set<string>();
    for (const lesson of state.lessons) {
      for (const id of lesson.bookedSlotIds) bookedSet.add(id);
    }
    return bookedSet;
  }, [state.lessons]);

  const selectedDay = useMemo(() => {
    if (!activeLesson.selectedDayId) return null;
    return scheduleDays.find((d) => d.id === activeLesson.selectedDayId) ?? null;
  }, [scheduleDays, activeLesson.selectedDayId]);

  const selectedSlot = useMemo(() => {
    if (!activeLesson.selectedSlotId || !selectedDay) return null;
    return (
      selectedDay.slots.find(
        (s): s is ScheduleSlot => Boolean(s) && s?.id === activeLesson.selectedSlotId,
      ) ?? null
    );
  }, [selectedDay, activeLesson.selectedSlotId]);

  const availableSlots = useMemo<ScheduleSlot[]>(() => {
    if (!selectedDay) return [];

    const slots = selectedDay.slots;
    const currentLessonBooked = activeLesson.bookedSlotIds;
    const MIN_DURATION_HOURS = 1;
    const allowedDurations = DURATIONS.filter((d) => d >= MIN_DURATION_HOURS);

    const isOwnBooked = (idx: number) => {
      const s = slots[idx];
      return !!s && currentLessonBooked.has(s.id);
    };

    const isBookedByOther = (idx: number) => {
      const s = slots[idx];
      if (!s) return false;
      return allBookedSlotIds.has(s.id) && !currentLessonBooked.has(s.id);
    };

    const isFreeForCurrentLesson = (idx: number) => {
      const s = slots[idx];
      if (!s) return false;
      if (isBookedByOther(idx)) return false;
      if (isOwnBooked(idx)) return true; // разрешаем редактировать свой уже забронированный период
      return s.status === 'available'; // unavailable никогда не свободный
    };

    const hasValidSeparation = (start: number, end: number) => {
      // слева: нельзя примыкать к чужому занятию
      if (start - 1 >= 0 && isBookedByOther(start - 1)) return false;

      // если до чужого занятия 1 слот, этот слот обязан быть unavailable
      if (start - 2 >= 0 && isBookedByOther(start - 2)) {
        const gap = slots[start - 1];
        if (!gap || gap.status !== 'unavailable') return false;
      }

      // справа: нельзя примыкать к чужому занятию
      if (end + 1 < slots.length && isBookedByOther(end + 1)) return false;

      // если до следующего чужого занятия 1 слот, этот слот обязан быть unavailable
      if (end + 2 < slots.length && isBookedByOther(end + 2)) {
        const gap = slots[end + 1];
        if (!gap || gap.status !== 'unavailable') return false;
      }

      return true;
    };

    return slots.filter((slot, start): slot is ScheduleSlot => {
      if (!slot) return false;

      // unavailable никогда не должен попадать в availableSlots
      if (slot.status === 'unavailable' && !isOwnBooked(start)) return false;

      return allowedDurations.some((duration) => {
        const slotsNeeded = duration * 4; // 15 мин * 4 = 1 час
        const end = start + slotsNeeded - 1;
        if (end >= slots.length) return false;

        for (let i = start; i <= end; i++) {
          if (!isFreeForCurrentLesson(i)) return false;
        }

        // обязательный разрыв между разными занятиями
        if (!hasValidSeparation(start, end)) return false;

        return true;
      });
    });
  }, [selectedDay, activeLesson.bookedSlotIds, allBookedSlotIds]);

  const availableDurations = useMemo(() => {
    if (!selectedSlot || !selectedDay) return [];

    const selectedSlotIndex = selectedDay.slots.findIndex(
      (slot) => slot && slot.id === selectedSlot.id,
    );
    if (selectedSlotIndex === -1) return [];

    const currentLessonBooked = activeLesson.bookedSlotIds;
    const result: number[] = [];

    for (const duration of DURATIONS) {
      const slotsNeeded = duration * 4;
      let canBook = true;

      for (let i = 0; i < slotsNeeded; i++) {
        const slotIndex = selectedSlotIndex + i;
        if (slotIndex >= selectedDay.slots.length) {
          canBook = false;
          break;
        }

        const slot = selectedDay.slots[slotIndex];
        if (!slot) {
          canBook = false;
          break;
        }

        const isBookedByOtherLesson =
          allBookedSlotIds.has(slot.id) && !currentLessonBooked.has(slot.id);

        const isCurrentLessonSlot = slot.id === activeLesson.selectedSlotId;

        if ((slot.status !== 'available' && !isCurrentLessonSlot) || isBookedByOtherLesson) {
          canBook = false;
          break;
        }
      }

      if (canBook) result.push(duration);
    }

    return result;
  }, [
    selectedSlot,
    selectedDay,
    activeLesson.selectedSlotId,
    activeLesson.bookedSlotIds,
    allBookedSlotIds,
  ]);

  const updateLesson = (lessonIndex: number, updates: Partial<LocalState>) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((lesson, index) =>
        index === lessonIndex ? { ...lesson, ...updates } : lesson,
      ),
    }));
  };

  const addLesson = () => {
    markLocalChanged();
    setState((prev) => ({
      activeLessonIndex: prev.lessons.length,
      lessons: [...prev.lessons, { ...DEFAULT_FORM_STATES, bookedSlotIds: new Set<string>() }],
    }));
  };

  const removeLesson = (lessonIndex: number) => {
    if (state.lessons.length <= 1) return;
    markLocalChanged();

    setState((prev) => {
      const newLessons = prev.lessons.filter((_, index) => index !== lessonIndex);
      const newActiveIndex = Math.min(prev.activeLessonIndex, newLessons.length - 1);

      return {
        activeLessonIndex: Math.max(0, newActiveIndex),
        lessons: newLessons,
      };
    });
  };

  const setActiveLesson = (index: number) => {
    setState((prev) => ({
      ...prev,
      activeLessonIndex: Math.max(0, Math.min(index, prev.lessons.length - 1)),
    }));
  };

  const handleIncrementWithType = (type: Age) => {
    if (state.activeLessonIndex === undefined) return;
    markLocalChanged();

    updateLesson(state.activeLessonIndex, {
      studentCount: Math.min(
        activeLesson.studentType === type ? activeLesson.studentCount + 1 : MIN_STUDENTS + 1,
        MAX_STUDENTS,
      ),
      studentType: type,
    });
  };

  const handleDecrementWithType = (type: Age) => {
    if (state.activeLessonIndex === undefined || activeLesson.studentType !== type) return;
    markLocalChanged();

    updateLesson(state.activeLessonIndex, {
      studentCount: Math.max(activeLesson.studentCount - 1, MIN_STUDENTS),
    });
  };

  const selectDay = (dayId: string) => {
    if (state.activeLessonIndex === undefined) return;
    markLocalChanged();

    updateLesson(state.activeLessonIndex, {
      bookedSlotIds: new Set<string>(),
      durationHours: null,
      selectedDayId: dayId,
      selectedSlotId: null,
    });
  };

  const selectResort = (value: string) => {
    markLocalChanged();

    const id = Number(value);
    const resortId = Number.isNaN(id) ? (resorts?.find((s) => s.name === value)?.id ?? null) : id;

    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((lesson) => ({ ...lesson, resortId })),
    }));
  };

  const selectSport = (value: string) => {
    if (state.activeLessonIndex === undefined) return;
    markLocalChanged();

    const id = Number(value);
    const sportId = Number.isNaN(id) ? (sports?.find((s) => s.name === value)?.id ?? null) : id;

    updateLesson(state.activeLessonIndex, { sportId });
  };

  const selectSlot = (slot: ScheduleSlot) => {
    if (state.activeLessonIndex === undefined) return;

    /// и в selectSlot добавь защиту от unavailable:
    const isUnavailable = slot.status === 'unavailable';
    const isBookedByAnotherLesson =
      allBookedSlotIds.has(slot.id) && !activeLesson.bookedSlotIds.has(slot.id);

    if (state.activeLessonIndex === undefined || isUnavailable || isBookedByAnotherLesson) return;

    markLocalChanged();

    updateLesson(state.activeLessonIndex, {
      bookedSlotIds: new Set<string>(),
      durationHours: null,
      selectedSlotId: slot.id,
    });
  };

  const selectDuration = (value: number) => {
    if (
      state.activeLessonIndex === undefined ||
      !availableDurations.includes(value) ||
      !selectedSlot ||
      !selectedDay
    ) {
      return;
    }

    markLocalChanged();

    const selectedSlotIndex = selectedDay.slots.findIndex(
      (slot) => slot && slot.id === selectedSlot.id,
    );
    if (selectedSlotIndex === -1) return;

    const slotsNeeded = value * 4;
    const newBooked = new Set<string>();

    for (let i = 0; i < slotsNeeded; i++) {
      const slot = selectedDay.slots[selectedSlotIndex + i];
      if (slot) newBooked.add(slot.id);
    }

    updateLesson(state.activeLessonIndex, {
      bookedSlotIds: newBooked,
      durationHours: value,
    });
  };

  const isSameState = (a: MultiLessonState, b: MultiLessonState) => {
    if (a.lessons.length !== b.lessons.length) return false;

    for (let i = 0; i < a.lessons.length; i++) {
      const lessonA = a.lessons[i];
      const lessonB = b.lessons[i];

      if (
        lessonA.durationHours !== lessonB.durationHours ||
        lessonA.resortId !== lessonB.resortId ||
        lessonA.selectedDayId !== lessonB.selectedDayId ||
        lessonA.selectedSlotId !== lessonB.selectedSlotId ||
        lessonA.sportId !== lessonB.sportId ||
        lessonA.studentCount !== lessonB.studentCount ||
        lessonA.studentType !== lessonB.studentType
      ) {
        return false;
      }

      if (lessonA.bookedSlotIds.size !== lessonB.bookedSlotIds.size) return false;
      for (const id of lessonA.bookedSlotIds) {
        if (!lessonB.bookedSlotIds.has(id)) return false;
      }
    }

    return true;
  };

  const resetStates = () => {
    // Откатываем только локальные несохранённые изменения к последнему применённому снимку,
    // а не сбрасываем всё в дефолт (из-за этого и происходила повторная гидрация старых lessons).
    const snapshot = cloneState(initialState);

    setState(snapshot);
    localChangedRef.current = false;
    hydratedRef.current = true;
    lastExternalSignatureRef.current = buildLessonsSignature(getValues('lessons'));
  };

  const findSlotInSchedule = (dayId: string | null, slotId: string | null): ScheduleSlot | null => {
    if (!dayId || !slotId) return null;
    return (
      scheduleDays
        .find((d) => d.id === dayId)
        ?.slots.find((s): s is ScheduleSlot => Boolean(s) && s?.id === slotId) ?? null
    );
  };

  const ensureFormLessonsLength = (targetLength: number) => {
    const current = (getValues('lessons') ?? []) as OrderDraftFormValues['lessons'];
    if (current.length === targetLength) return;

    const resized = Array.from({ length: targetLength }, (_, i) => current[i] ?? ({} as unknown));
    setValue('lessons', resized as OrderDraftFormValues['lessons']);
  };

  const apply = () => {
    // 1) синхронизируем размер массива lessons в RHF (добавления/удаления — только тут)
    ensureFormLessonsLength(state.lessons.length);

    // 2) пересобираем scheduleDays, опираясь ТОЛЬКО на локальный state.lessons
    resetBookedSlots({});

    let nextDays: ScheduleDay[] = [...scheduleDays];

    for (const lessonState of state.lessons) {
      const slot = findSlotInSchedule(lessonState.selectedDayId, lessonState.selectedSlotId);
      if (!slot || !lessonState.durationHours) continue;

      const bookingStart = new Date(slot.start).getTime();
      const bookingEnd = bookingStart + lessonState.durationHours * 60 * 60 * 1000;

      nextDays = nextDays.map((day) => ({
        ...day,
        slots: day.slots.map((s) => {
          if (!s) return null;

          const slotStart = new Date(s.start).getTime();
          if (slotStart >= bookingStart && slotStart < bookingEnd) {
            return { ...s, originalStatus: s.status, status: 'booked' as const };
          }

          return s;
        }),
      }));
    }

    nextDays = nextDays.map((day) => ({
      ...day,
      slots: addPausesAroundBookings(day.slots),
    }));

    // 3) теперь КОМИТим локальные черновики в глобальную форму
    for (const [index, lessonState] of state.lessons.entries()) {
      const slot = findSlotInSchedule(lessonState.selectedDayId, lessonState.selectedSlotId);
      updateFormState(lessonState, setValue, slot, index); // slot может быть null — updateFormState должен уметь чистить поля
    }

    setScheduleDays(nextDays);

    // 4) фиксируем снимок "сохранённого" локального состояния
    const snapshot = cloneState(state);
    setInitialState(snapshot);
    localChangedRef.current = false;
    hydratedRef.current = true;
    lastExternalSignatureRef.current = buildLessonsSignature(getValues('lessons'));
  };

  const canSave = state.lessons.every((lesson) =>
    Boolean(
      lesson.selectedSlotId &&
      lesson.durationHours &&
      lesson.sportId &&
      lesson.resortId &&
      lesson.selectedDayId &&
      lesson.studentType &&
      lesson.studentCount > 0,
    ),
  );

  const isDirty = !isSameState(state, initialState);

  useEffect(() => {
    if (scheduleDays.length === 0) return;
    if (!formLessons?.length) return;

    const externalSignature = buildLessonsSignature(formLessons);
    const shouldHydrate =
      !hydratedRef.current ||
      (!localChangedRef.current && externalSignature !== lastExternalSignatureRef.current);

    if (!shouldHydrate) return;

    const findDayAndSlot = (dateString?: string) => {
      if (!dateString) return { dayId: null as string | null, slotId: null as string | null };

      const date = new Date(dateString).getTime();

      for (const day of scheduleDays) {
        for (const slot of day.slots) {
          if (!slot) continue;
          const slotStart = new Date(slot.start).getTime();

          if (slotStart === date) {
            return { dayId: day.id, slotId: slot.id };
          }
        }
      }

      return { dayId: null as string | null, slotId: null as string | null };
    };

    const getBookedSlotIds = (
      dayId: string | null,
      slotId: string | null,
      durationHours: number | null,
    ) => {
      if (!dayId || !slotId || !durationHours) return new Set<string>();

      const day = scheduleDays.find((d) => d.id === dayId);
      if (!day) return new Set<string>();

      const slotIndex = day.slots.findIndex((s) => s?.id === slotId);
      if (slotIndex === -1) return new Set<string>();

      const slotsNeeded = durationHours * 4;
      const booked = new Set<string>();

      for (let i = 0; i < slotsNeeded; i++) {
        const slot = day.slots[slotIndex + i];
        if (slot) booked.add(slot.id);
      }

      return booked;
    };

    const mappedLessons: LocalState[] = formLessons.map((lesson) => {
      const duration =
        lesson.startDate && lesson.endDate
          ? calculateDuration(lesson.startDate, lesson.endDate)
          : null;

      const { dayId, slotId } = findDayAndSlot(lesson.startDate);

      return {
        ...DEFAULT_FORM_STATES,
        bookedSlotIds: getBookedSlotIds(dayId, slotId, duration),
        durationHours: duration,
        selectedDayId: dayId,
        selectedSlotId: slotId,
        sportId: lesson.sportId ?? null,
        studentCount: lesson.clientsCount || 0,
        studentType: lesson.age ?? null,
      };
    });

    if (mappedLessons.length === 0) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((prev) => {
      const activeLessonIndex = Math.max(
        0,
        Math.min(prev.activeLessonIndex, mappedLessons.length - 1),
      );
      return { activeLessonIndex, lessons: mappedLessons };
    });

    setInitialState({
      activeLessonIndex: 0,
      lessons: cloneLessons(mappedLessons),
    });

    hydratedRef.current = true;
    localChangedRef.current = false;
    lastExternalSignatureRef.current = externalSignature;
  }, [scheduleDays, formLessons]);

  return {
    activeLesson,
    activeLessonIndex: state.activeLessonIndex,
    addLesson,
    allBookedSlotIds,
    apply,
    availableDurations,
    availableSlots,
    canSave,
    handleDecrementWithType,
    handleIncrementWithType,
    isDirty,
    lessons: state.lessons,
    removeLesson,
    resetStates,
    selectDay,
    selectDuration,
    selectResort,
    selectSlot,
    selectSport,
    setActiveLesson,
  };
};
