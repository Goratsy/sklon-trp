import { useMemo, useState } from 'react';
import { useFormContext, UseFormSetValue } from 'react-hook-form';

import { ScheduleDay, ScheduleSlot } from '@/entities/common/schedule/helpers/schedule.types';
import { DURATIONS, MAX_STUDENTS, MIN_STUDENTS } from '@/features/common/instructorForms/constants';
import { OrderDraftFormValues } from '@/features/common/order';
import { Age } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';

type LocalState = {
  selectedDayId: string | null;
  selectedSlotId: string | null;
  durationHours: number | null;
  bookedSlotIds: Set<string>;
  resortId: number | null;
  sportId: number | null;
  studentType: Age | null;
  studentCount: number;
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Переводит любую ISO-строку (в т.ч. UTC с Z) в локальное время "YYYY-MM-DDTHH:mm:ss" */
const toLocalIso = (iso: string): string => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const updateFormState = (
  state: LocalState,
  setValue: UseFormSetValue<OrderDraftFormValues>,
  selectedSlot: ScheduleSlot | null,
) => {
  // Обновляем данные о клиентах
  setValue('lessons.0.clientsCount', state.studentCount);
  setValue('lessons.0.age', state.studentType || undefined);

  // Обновляем время занятия всегда в локальном времени (слот может быть в UTC)
  if (selectedSlot) {
    const startLocal = toLocalIso(selectedSlot.start);
    setValue('lessons.0.startDate', startLocal);

    const duration = state.durationHours ?? 1;
    const endDate = new Date(selectedSlot.start);
    endDate.setTime(endDate.getTime() + duration * 60 * 60 * 1000);
    setValue('lessons.0.endDate', toLocalIso(endDate.toISOString()));
  }

  // Обновляем курорт и вид спорта
  if (state.resortId) {
    setValue('resortId', state.resortId);
  }

  if (state.sportId) {
    setValue('lessons.0.sportId', state.sportId);
  }
};

export const useDrawerEditState = (
  scheduleDays: ScheduleDay[],
  setScheduleDays: (days: ScheduleDay[]) => void,
  resetBookedSlots: () => void,
) => {
  const { getValues, setValue } = useFormContext<OrderDraftFormValues>();
  const {
    state: { resorts, sports },
  } = useAppStorage();

  const [state, setState] = useState<LocalState>({
    bookedSlotIds: new Set(),
    durationHours: null,
    resortId: null,
    selectedDayId: null,
    selectedSlotId: null,
    sportId: null,
    studentCount: 0,
    studentType: null,
  });

  // Получаем выбранный день
  const selectedDay = useMemo(() => {
    if (!state.selectedDayId) return null;
    return scheduleDays.find((d) => d.id === state.selectedDayId);
  }, [scheduleDays, state.selectedDayId]);

  // Получаем выбранный слот
  const selectedSlot = useMemo(() => {
    if (!state.selectedSlotId || !selectedDay) return null;

    const slot = selectedDay.slots.find(
      (s): s is ScheduleSlot => !!s && s.id === state.selectedSlotId,
    );

    // Если слот был ранее забронирован, возвращаем его с исходным статусом 'available'
    if (slot && state.bookedSlotIds.has(slot.id)) {
      return { ...slot, status: 'available' as const };
    }

    return slot;
  }, [selectedDay, state.selectedSlotId, state.bookedSlotIds]);

  // Получаем все доступные слоты для выбранного дня
  const availableSlots = useMemo<ScheduleSlot[]>(() => {
    if (!selectedDay) return [];

    return selectedDay.slots.filter((slot): slot is ScheduleSlot => {
      if (!slot) return false;

      return slot.status === 'available' || state.bookedSlotIds.has(slot.id);
    });
  }, [selectedDay, state.bookedSlotIds]);

  // Определяем доступные продолжительности на основе выбранного слота
  const availableDurations = useMemo(() => {
    if (!selectedSlot || !selectedDay) return [];

    // Находим индекс выбранного слота в массиве слотов дня
    const selectedSlotIndex = selectedDay.slots.findIndex(
      (slot) => slot && slot.id === selectedSlot.id,
    );

    if (selectedSlotIndex === -1) return [];

    // Проверяем каждую продолжительность
    const result: number[] = [];

    for (const duration of DURATIONS) {
      const slotsNeeded = duration * 4; // 4 слота по 15 минут в часе
      let canBook = true;

      // Проверяем доступность следующих слотов
      for (let i = 0; i < slotsNeeded; i++) {
        const slotIndex = selectedSlotIndex + i;

        // Если выходим за пределы массива
        if (slotIndex >= selectedDay.slots.length) {
          canBook = false;
          break;
        }

        const slot = selectedDay.slots[slotIndex];

        // Если слот null или недоступен (не 'available' и не временно забронирован)
        if (!slot || (slot.status !== 'available' && !state.bookedSlotIds.has(slot.id))) {
          canBook = false;
          break;
        }
      }

      if (canBook) {
        result.push(duration);
      }
    }

    return result;
  }, [selectedSlot, selectedDay, state.bookedSlotIds]);

  const handleIncrementWithType = (type: Age) => {
    setState((prev) => {
      // Если выбран другой тип - меняем тип и ставим MIN_STUDENTS
      if (prev.studentType !== type) {
        const newState = {
          ...prev,
          studentCount: MIN_STUDENTS + 1,
          studentType: type,
        };
        return newState;
      }

      // Если уже выбран этот тип - увеличиваем счетчик
      const newCount = Math.min(prev.studentCount + 1, MAX_STUDENTS);

      const newState = {
        ...prev,
        studentCount: newCount,
      };

      return newState;
    });
  };

  const handleDecrementWithType = (type: Age) => {
    setState((prev) => {
      // Уменьшаем только если выбран этот тип
      if (prev.studentType !== type) return prev;

      const newCount = Math.max(prev.studentCount - 1, MIN_STUDENTS);
      const newState = {
        ...prev,
        studentCount: newCount,
      };

      return newState;
    });
  };

  const selectDay = (dayId: string) => {
    const newState = {
      ...state,
      durationHours: null,
      selectedDayId: dayId,
      selectedSlotId: null,
    };

    setState(newState);
    updateFormState(newState, setValue, null); // selectedSlot будет null

    // Очищаем время занятия
    setValue('lessons.0.startDate', '');
    setValue('lessons.0.endDate', '');
  };

  const selectResort = (resortName: string) => {
    const resortResponse = resorts?.find((resort) => resort.name === resortName);
    const newState = {
      ...state,
      resortId: resortResponse?.id ?? null,
    };

    setState(newState);
    updateFormState(newState, setValue, selectedSlot ?? null);
  };

  const selectSport = (value: string) => {
    // value приходит как id спорта (строка) из селекта "виды спорта с бэка"
    const id = Number(value);
    const sportId = Number.isNaN(id) ? sports?.find((s) => s.name === value)?.id ?? null : id;
    const newState = {
      ...state,
      sportId,
    };

    setState(newState);
    updateFormState(newState, setValue, selectedSlot ?? null);
  };

  const selectSlot = (slot: ScheduleSlot) => {
    // Если слот уже забронирован временно, не позволяем выбрать его снова
    if (state.bookedSlotIds.has(slot.id)) {
      return;
    }

    const newState = {
      ...state,
      durationHours: null,
      selectedSlotId: slot.id,
    };

    setState(newState);
    updateFormState(newState, setValue, slot);
  };

  const selectDuration = (value: number) => {
    if (!availableDurations.includes(value) || !selectedSlot) return;

    const newState = {
      ...state,
      durationHours: value,
    };

    setState(newState);
    updateFormState(newState, setValue, selectedSlot);
  };

  const canSave = Boolean(
    state.selectedSlotId &&
    state.durationHours &&
    state.sportId &&
    state.resortId &&
    state.selectedDayId &&
    state.studentType &&
    state.studentCount > 0,
  );

  const apply = () => {
    const { lessons } = getValues();
    const startDate = lessons[0]?.startDate;
    const endDate = lessons[0]?.endDate;

    if (!startDate || !endDate) return;

    const bookingStart = new Date(startDate).getTime();
    const bookingEnd = new Date(endDate).getTime();

    resetBookedSlots();

    // Создаем обновленные дни с новыми бронированиями
    const nextDays: ScheduleDay[] = scheduleDays.map((day) => ({
      ...day,
      slots: day.slots.map((slot) => {
        if (!slot) return null;

        const slotStart = new Date(slot.start).getTime();

        // Проверяем пересечение временных интервалов
        if (slotStart >= bookingStart && slotStart < bookingEnd) {
          return { ...slot, status: 'booked' as const };
        }

        // Если слот был временно забронирован, но не попадает в интервал - освобождаем
        if (
          state.bookedSlotIds.has(slot.id) &&
          !(slotStart >= bookingStart && slotStart < bookingEnd)
        ) {
          return { ...slot, status: 'available' as const };
        }

        return slot;
      }),
    }));

    // Обновляем форму с последними данными
    updateFormState(state, setValue, selectedSlot ?? null);

    // Обновляем расписание
    setScheduleDays(nextDays);
  };

  return {
    apply,
    availableDurations,
    availableSlots,
    canSave,
    handleDecrementWithType,
    handleIncrementWithType,
    selectDay,
    selectDuration,
    selectedDay,
    selectedSlot,
    selectResort,
    selectSlot,
    selectSport,
    state,
  };
};
