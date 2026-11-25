import { useEffect, useMemo, useState } from 'react';
import { useFormContext } from 'react-hook-form';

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

// Тип для состояния нескольких занятий
type MultiLessonState = {
  lessons: LocalState[];
  activeLessonIndex: number;
};

export const useDrawerEditState = (
  scheduleDays: ScheduleDay[],
  setScheduleDays: (days: ScheduleDay[]) => void,
  resetBookedSlots: ({ shouldResetStates }: { shouldResetStates?: boolean }) => void,
  initialValues: OrderDraftFormValues,
) => {
  const { getValues, setValue } = useFormContext<OrderDraftFormValues>();
  const {
    state: { resorts, sports },
  } = useAppStorage();

  // Инициализируем состояние с одним занятием по умолчанию
  const [initialState, setInitialState] = useState<MultiLessonState>({
    activeLessonIndex: 0,
    lessons: [{ ...DEFAULT_FORM_STATES, bookedSlotIds: new Set<string>() }],
  });

  const [state, setState] = useState<MultiLessonState>({
    activeLessonIndex: 0,
    lessons: [{ ...DEFAULT_FORM_STATES, bookedSlotIds: new Set<string>() }],
  });

  // Текущее активное занятие
  const activeLesson = useMemo(() => {
    return state.lessons[state.activeLessonIndex] || DEFAULT_FORM_STATES;
  }, [state.lessons, state.activeLessonIndex]);

  // Объединяем все забронированные слоты из всех занятий
  const allBookedSlotIds = useMemo(() => {
    const bookedSet = new Set<string>();
    for (const lesson of state.lessons) {
      for (const id of lesson.bookedSlotIds) bookedSet.add(id);
    }
    return bookedSet;
  }, [state.lessons]);

  // Получаем выбранный день для активного занятия
  const selectedDay = useMemo(() => {
    if (!activeLesson.selectedDayId) return null;
    return scheduleDays.find((d) => d.id === activeLesson.selectedDayId);
  }, [scheduleDays, activeLesson.selectedDayId]);

  // Получаем выбранный слот для активного занятия
  const selectedSlot = useMemo(() => {
    if (!activeLesson.selectedSlotId || !selectedDay) return null;

    const slot = selectedDay.slots.find(
      (s): s is ScheduleSlot => !!s && s.id === activeLesson.selectedSlotId,
    );

    return slot;
  }, [selectedDay, activeLesson.selectedSlotId]);

  // Получаем все доступные слоты для выбранного дня (исключая забронированные другими занятиями)
  const availableSlots = useMemo<ScheduleSlot[]>(() => {
    if (!selectedDay) return [];

    const currentLessonBooked = activeLesson.bookedSlotIds;

    return selectedDay.slots.filter((slot): slot is ScheduleSlot => {
      if (!slot) return false;

      const isBookedByOtherLesson =
        allBookedSlotIds.has(slot.id) && !currentLessonBooked.has(slot.id);

      const isCurrentLessonSlot = slot.id === activeLesson.selectedSlotId;

      return (slot.status === 'available' && !isBookedByOtherLesson) || isCurrentLessonSlot;
    });
  }, [selectedDay, activeLesson.selectedSlotId, activeLesson.bookedSlotIds, allBookedSlotIds]);

  // Определяем доступные продолжительности на основе выбранного слота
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

      if (canBook) {
        result.push(duration);
      }
    }

    return result;
  }, [
    selectedSlot,
    selectedDay,
    activeLesson.selectedSlotId,
    activeLesson.bookedSlotIds,
    allBookedSlotIds,
  ]);

  // Обновить конкретное занятие
  const updateLesson = (lessonIndex: number, updates: Partial<LocalState>) => {
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((lesson, index) =>
        index === lessonIndex ? { ...lesson, ...updates } : lesson,
      ),
    }));
  };

  // Добавить новое занятие
  const addLesson = () => {
    const newLesson: LocalState = {
      ...DEFAULT_FORM_STATES,
      bookedSlotIds: new Set<string>(),
    };

    console.log(newLesson);

    setState((prev) => ({
      activeLessonIndex: prev.lessons.length, // Активируем новое занятие
      lessons: [...prev.lessons, newLesson],
    }));
  };

  // Удалить занятие
  const removeLesson = (lessonIndex: number) => {
    if (state.lessons.length <= 1) return; // Нельзя удалить последнее занятие

    setState((prev) => {
      const newLessons = prev.lessons.filter((_, index) => index !== lessonIndex);
      const newActiveIndex = Math.min(prev.activeLessonIndex, newLessons.length - 1);

      return {
        activeLessonIndex: newActiveIndex,
        lessons: newLessons,
      };
    });
  };

  // Переключиться на другое занятие
  const setActiveLesson = (index: number) => {
    setState((prev) => ({
      ...prev,
      activeLessonIndex: index,
    }));
  };

  // Обработчики для активного занятия
  const handleIncrementWithType = (type: Age) => {
    if (state.activeLessonIndex === undefined) return;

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

    updateLesson(state.activeLessonIndex, {
      studentCount: Math.max(activeLesson.studentCount - 1, MIN_STUDENTS),
    });
  };

  const selectDay = (dayId: string) => {
    if (state.activeLessonIndex === undefined) return;

    updateLesson(state.activeLessonIndex, {
      durationHours: null,
      selectedDayId: dayId,
      selectedSlotId: null,
    });

    // Очищаем время занятия в форме для конкретного индекса
    setValue(`lessons.${state.activeLessonIndex}.startDate`, '');
    setValue(`lessons.${state.activeLessonIndex}.endDate`, '');

    // Обновляем форму с новым состоянием
    const updatedLesson = { ...activeLesson, selectedDayId: dayId, selectedSlotId: null };
    updateFormState(updatedLesson, setValue, null, state.activeLessonIndex);
  };

  const selectResort = (value: string) => {
    const id = Number(value);
    const resortId = Number.isNaN(id) ? (resorts?.find((s) => s.name === value)?.id ?? null) : id;

    // Курорт общий для всех занятий
    setState((prev) => ({
      ...prev,
      lessons: prev.lessons.map((lesson) => ({ ...lesson, resortId })),
    }));
  };

  const selectSport = (value: string) => {
    if (state.activeLessonIndex === undefined) return;

    const id = Number(value);
    const sportId = Number.isNaN(id) ? (sports?.find((s) => s.name === value)?.id ?? null) : id;

    updateLesson(state.activeLessonIndex, { sportId });

    // Обновляем форму с новым видом спорта
    const updatedLesson = { ...activeLesson, sportId };
    updateFormState(updatedLesson, setValue, selectedSlot ?? null, state.activeLessonIndex);
  };

  const selectSlot = (slot: ScheduleSlot) => {
    if (state.activeLessonIndex === undefined || allBookedSlotIds.has(slot.id)) return;

    updateLesson(state.activeLessonIndex, {
      durationHours: null,
      selectedSlotId: slot.id,
    });

    // Обновляем форму с новым слотом
    const updatedLesson = { ...activeLesson, selectedSlotId: slot.id };
    updateFormState(updatedLesson, setValue, slot, state.activeLessonIndex);
  };

  const selectDuration = (value: number) => {
    if (
      state.activeLessonIndex === undefined ||
      !availableDurations.includes(value) ||
      !selectedSlot ||
      !selectedDay
    )
      return;

    const selectedSlotIndex = selectedDay.slots.findIndex(
      (slot) => slot && slot.id === selectedSlot.id,
    );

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

    const updatedLesson = {
      ...activeLesson,
      bookedSlotIds: newBooked,
      durationHours: value,
    };

    updateFormState(updatedLesson, setValue, selectedSlot, state.activeLessonIndex);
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

      if (lessonA.bookedSlotIds.size !== lessonB.bookedSlotIds.size) {
        return false;
      }

      for (const id of lessonA.bookedSlotIds) {
        if (!lessonB.bookedSlotIds.has(id)) {
          return false;
        }
      }
    }

    return true;
  };

  const resetStates = () => {
    setInitialState({
      activeLessonIndex: 0,
      lessons: [{ ...DEFAULT_FORM_STATES, bookedSlotIds: new Set<string>() }],
    });
    setState({
      activeLessonIndex: 0,
      lessons: [{ ...DEFAULT_FORM_STATES, bookedSlotIds: new Set<string>() }],
    });
  };

  const apply = () => {
    const { lessons } = getValues();

    resetBookedSlots({});

    // Создаем обновленные дни с новыми бронированиями
    let nextDays: ScheduleDay[] = [...scheduleDays];

    // Сначала применяем все бронирования от всех занятий
    for (const [index, lessonState] of state.lessons.entries()) {
      const lessonData = lessons[index];
      if (!lessonData?.startDate || !lessonData?.endDate) continue;

      const bookingStart = new Date(lessonData.startDate).getTime();
      const bookingEnd = new Date(lessonData.endDate).getTime();

      nextDays = nextDays.map((day) => ({
        ...day,
        slots: day.slots.map((slot) => {
          if (!slot) return null;

          const slotStart = new Date(slot.start).getTime();

          // Проверяем пересечение временных интервалов
          if (slotStart >= bookingStart && slotStart < bookingEnd) {
            // Помечаем слот как забронированный и сохраняем оригинальный статус
            return {
              ...slot,
              originalStatus: slot.status, // сохраняем для последующей обработки пауз
              status: 'booked' as const,
            };
          }

          // Если слот был временно забронирован, но не попадает в интервал - освобождаем
          if (
            lessonState.bookedSlotIds.has(slot.id) &&
            !(slotStart >= bookingStart && slotStart < bookingEnd)
          ) {
            return { ...slot, status: 'available' as const };
          }

          return slot;
        }),
      }));
    }

    // Теперь добавляем паузы (unavailable) вокруг забронированных слотов
    nextDays = nextDays.map((day) => ({
      ...day,
      slots: addPausesAroundBookings(day.slots),
    }));

    // Обновляем форму с последними данными для всех занятий с использованием индекса
    for (const [index, lessonState] of state.lessons.entries()) {
      const slot =
        scheduleDays
          .find((d) => d.id === lessonState.selectedDayId)
          ?.slots.find((s) => s?.id === lessonState.selectedSlotId) || null;

      // Теперь передаем индекс занятия
      updateFormState(lessonState, setValue, slot, index);
    }

    // Обновляем расписание
    setScheduleDays(nextDays);

    setInitialState({
      activeLessonIndex: state.activeLessonIndex,
      lessons: state.lessons.map((lesson) => ({
        ...lesson,
        bookedSlotIds: new Set(lesson.bookedSlotIds),
      })),
    });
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
    if (scheduleDays.length === 0 || initialValues.lessons.length === 0) return;

    const findDayAndSlot = (dateString?: string) => {
      if (!dateString) return { dayId: null, slotId: null };

      const date = new Date(dateString).getTime();

      for (const day of scheduleDays) {
        for (const slot of day.slots) {
          if (!slot) continue;

          const slotStart = new Date(slot.start).getTime();

          if (slotStart === date) {
            return {
              dayId: day.id,
              slotId: slot.id,
            };
          }
        }
      }

      return { dayId: null, slotId: null };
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

    const lessons = initialValues.lessons.map((lesson) => {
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

    const newState = {
      activeLessonIndex: 0,
      lessons,
    };

    queueMicrotask(() => {
      setInitialState(newState);
      setState(newState);
    });
  }, [scheduleDays, initialValues.lessons]);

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
