'use client';

import { Info, SquarePen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import type { Age } from '@/shared/api';

import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { api } from '@/shared/api';
import { useAuth } from '@/shared/auth';
import { type InstructorAllInfoResponse, instructorApi } from '@/shared/network/instructor';
import { useAppStorage } from '@/shared/store/app';
import { Button, ErrorMessage, ScheduleInstructionModal, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

import { AssignStudentModal } from './assign-student-modal';
import { OpenSlotsModal } from './open-slots-modal';
import { TIME_LABELS, useInstructorSchedule } from './use-instructor-schedule';
import { useResorts } from './use-resorts';

type InstructorType = 'open' | 'closed';

interface InstructorScheduleProps {
  instructorType?: InstructorType;
}

/** Форматирует Date в локальное время "YYYY-MM-DDTHH:mm" (то, что выбрали в модалке — то и уходит в запрос) */
function formatLocalDateTime(d: Date): string {
  const y = d.getFullYear();
  const M = String(d.getMonth() + 1).padStart(2, '0');
  const D = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${M}-${D}T${h}:${m}`;
}

/** Дата DD.MM.YYYY и время HH:mm → строка "YYYY-MM-DDTHH:mm" в локальном времени (без UTC) */
function toStartDateISO(dateStr: string, timeStr: string): string {
  const [day, month, year] = dateStr.split('.').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  const d = new Date(year, month - 1, day, hours, minutes, 0, 0);
  return formatLocalDateTime(d);
}

/** Добавляет часы к дате и возвращает "YYYY-MM-DDTHH:mm" в локальном времени */
function addHoursToLocal(startLocal: string, hours: number): string {
  const d = new Date(startLocal);
  d.setTime(d.getTime() + hours * 60 * 60 * 1000);
  return formatLocalDateTime(d);
}

const INSTRUCTOR_PROFILE_CACHE_KEY = 'instructor_schedule_profile';

function getInstructorProfileCacheKey(userId: number): string {
  return `${INSTRUCTOR_PROFILE_CACHE_KEY}_${userId}`;
}

export function InstructorSchedule({ instructorType = 'open' }: InstructorScheduleProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { state: appStorage } = useAppStorage();
  const { firstResortId: resortIdFromHook } = useResorts();
  const firstResortId = appStorage.resorts?.[0]?.id ?? resortIdFromHook;
  const [instructorProfile, setInstructorProfile] = React.useState<{ sports?: string[] } | null>(
    () => {
      if (globalThis.window === undefined || !user?.id) return null;
      try {
        const raw = globalThis.window.sessionStorage.getItem(getInstructorProfileCacheKey(user.id));
        if (raw) {
          const parsed = JSON.parse(raw) as { sports?: string[] };
          return parsed && typeof parsed === 'object'
            ? { sports: Array.isArray(parsed.sports) ? parsed.sports : [] }
            : null;
        }
      } catch {
        // ignore
      }
      return null;
    },
  );
  const [isAccredited, setIsAccredited] = React.useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = React.useState(false);
  const [orderError, setOrderError] = React.useState<string | null>(null);

  // Данные инструктора (sports, isAccredited): берём из кэша sessionStorage, запрос — только при отсутствии кэша
  React.useEffect(() => {
    if (!user?.id) return;

    const cacheKey = getInstructorProfileCacheKey(user.id);

    const fetchInstructorData = async () => {
      try {
        const result = await instructorApi.getById({ path: { id: user.id } });
        const data = result.data as InstructorAllInfoResponse | undefined;
        if (data) {
          const profile = { isAccredited: data.isAccredited ?? false, sports: data.sports ?? [] };
          setInstructorProfile({ sports: profile.sports });
          setIsAccredited(profile.isAccredited);
          try {
            globalThis.window.sessionStorage.setItem(
              cacheKey,
              JSON.stringify({ isAccredited: profile.isAccredited, sports: profile.sports }),
            );
          } catch {
            // ignore
          }
        }
      } catch {
        // Игнорируем ошибки загрузки данных инструктора
      }
    };

    let hasValidCache = false;
    try {
      const raw = globalThis.window.sessionStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw) as { sports?: string[]; isAccredited?: boolean };
        if (cached && typeof cached === 'object') {
          setInstructorProfile({ sports: Array.isArray(cached.sports) ? cached.sports : [] });
          if (typeof cached.isAccredited === 'boolean') setIsAccredited(cached.isAccredited);
          hasValidCache = true;
        }
      }
    } catch {
      // ignore
    }
    if (!hasValidCache) void fetchInstructorData();
  }, [user?.id]);

  // Виды спорта только этого инструктора (из справочника по именам из профиля)
  const instructorSports = React.useMemo(() => {
    const sports = appStorage.sports ?? [];
    // eslint-disable-next-line unicorn/no-useless-collection-argument -- fallback [] needed for new Set(undefined)
    const names = new Set(instructorProfile?.sports ?? []);
    return sports
      .filter((s) => s.id != null && s.name && names.has(s.name))
      .map((s) => ({ id: s.id as number, name: s.name as string }));
  }, [appStorage.sports, instructorProfile?.sports]);

  // Загружаем расписание с бэкенда
  const { days: backendDays, error, isLoading, refetch: refetchSchedule } = useInstructorSchedule();

  // Локальное состояние для редактирования (инициализируется данными с бэка)
  const [days, setDays] = React.useState<ScheduleDay[]>([]);

  // Синхронизируем с данными бэкенда
  React.useEffect(() => {
    if (backendDays.length > 0) {
      setDays(structuredClone(backendDays));
    }
  }, [backendDays]);
  const [isInstructionModalOpen, setIsInstructionModalOpen] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isOpenSlotsModalOpen, setIsOpenSlotsModalOpen] = React.useState(false);
  const [slotsModalMode, setSlotsModalMode] = React.useState<'open' | 'close'>('open');
  /** Заголовок дровера слотов: при открытии по иконке редактирования — «Редактировать слоты» */
  const [slotsDrawerTitle, setSlotsDrawerTitle] = React.useState<string | null>(null);
  const [isAssignStudentModalOpen, setIsAssignStudentModalOpen] = React.useState(false);
  /** Индекс занятия для редактирования (0-based); null = не редактируем */
  const [editAssignedLessonIndex, setEditAssignedLessonIndex] = React.useState<number | null>(null);
  const [currentLessonNumber, setCurrentLessonNumber] = React.useState(1);
  const [assignedLessons, setAssignedLessons] = React.useState<
    Array<{
      date: string;
      startTime: string;
      duration: string;
      sportId: number;
      sportType: string;
      adults: number;
      children: number;
      slotIndices: Array<{ dayIndex: number; slotIndex: number }>;
    }>
  >([]);

  const columnCount = days.length;
  const isOpen = instructorType === 'open';

  // Выбранные слоты для закрытия (available - зеленые слоты)
  const selectedSlots = React.useMemo(() => {
    const slots: Array<{ day: ScheduleDay; slotIndex: number; timeLabel: string }> = [];
    for (const day of days) {
      for (const [slotIndex, slot] of day.slots.entries()) {
        // Для режима закрытия выбираем available слоты (зеленые)
        if (slot && slot.status === 'available') {
          slots.push({
            day,
            slotIndex,
            timeLabel: slot.start,
          });
        }
      }
    }
    return slots;
  }, [days]);

  const handleEditSchedule = React.useCallback(() => {
    setIsEditMode(true);
  }, []);

  const handleTemplates = React.useCallback(() => {
    router.push('/instructor/schedule/templates');
  }, [router]);

  const handleAssignStudent = React.useCallback(() => {
    setCurrentLessonNumber(1);
    setEditAssignedLessonIndex(null);
    setIsAssignStudentModalOpen(true);
  }, []);

  /** Открыть дровер редактирования назначенного занятия (первое в списке) */
  const handleEditAssignedLessonClick = React.useCallback(() => {
    if (assignedLessons.length > 0) {
      setEditAssignedLessonIndex(0);
      setIsAssignStudentModalOpen(true);
    }
  }, [assignedLessons.length]);

  const handleAddLesson = React.useCallback((lessonNumber: number) => {
    setCurrentLessonNumber(lessonNumber);
    // Модальное окно остается открытым с новым номером занятия
  }, []);

  const findSlotIndex = React.useCallback((time: string): number => {
    return TIME_LABELS.indexOf(time);
  }, []);

  const durationToSlots = React.useCallback((duration: string): number => {
    const hours = Number.parseFloat(duration);
    return Math.round(hours * 4);
  }, []);

  const formatDateForSubLabel = React.useCallback((dateStr: string): string | null => {
    const parts = dateStr.split('.');
    if (parts.length !== 3) {
      return null;
    }
    const day = Number.parseInt(parts[0], 10);
    const month = Number.parseInt(parts[1], 10) - 1;
    const year = Number.parseInt(parts[2], 10);
    const date = new Date(year, month, day);

    const months = [
      'Января',
      'Февраля',
      'Марта',
      'Апреля',
      'Мая',
      'Июня',
      'Июля',
      'Августа',
      'Сентября',
      'Октября',
      'Ноября',
      'Декабря',
    ];
    return `${date.getDate()} ${months[date.getMonth()]}`;
  }, []);

  // Получить список доступных времён для указанной даты (только слоты, где свободен минимум 1 час)
  const getAvailableTimes = React.useCallback(
    (dateStr: string): string[] => {
      const formattedDate = formatDateForSubLabel(dateStr);
      if (!formattedDate) {
        return [];
      }

      const day = days.find((d) => d.subLabel === formattedDate);
      if (!day) {
        return [];
      }

      const result: string[] = [];
      const slots = day.slots;

      for (let index = 0; index < slots.length; index++) {
        // Минимум 1 час = 4 слота по 15 мин
        let canStart = true;
        for (let i = 0; i < 4; i++) {
          const slot = slots[index + i];
          if (!slot || slot.status !== 'available') {
            canStart = false;
            break;
          }
        }
        if (canStart) {
          const timeLabel = TIME_LABELS[index];
          if (timeLabel) {
            result.push(timeLabel);
          }
        }
      }

      return result;
    },
    [days, formatDateForSubLabel],
  );

  // Получить доступные длительности для выбранных даты и времени
  const getAvailableDurations = React.useCallback(
    (dateStr: string, timeStr: string): string[] => {
      const formattedDate = formatDateForSubLabel(dateStr);
      if (!formattedDate) {
        return [];
      }

      const day = days.find((d) => d.subLabel === formattedDate);
      if (!day) {
        return [];
      }

      const startIndex = TIME_LABELS.indexOf(timeStr);
      if (startIndex === -1) {
        return [];
      }

      const result: string[] = [];

      // Возможные длительности: 1, 1.5, 2, 3, 4, 5 часов
      const candidateDurations = [1, 1.5, 2, 3, 4, 5];

      for (const duration of candidateDurations) {
        const slotsNeeded = Math.round(duration * 4);
        let canBook = true;

        for (let i = 0; i < slotsNeeded; i++) {
          const slotIndex = startIndex + i;
          const slot = day.slots[slotIndex];

          if (!slot || slot.status !== 'available') {
            canBook = false;
            break;
          }
        }

        if (canBook) {
          result.push(String(duration));
        }
      }

      return result;
    },
    [days, formatDateForSubLabel],
  );

  const handleSaveAssignedLesson = React.useCallback(
    (data: {
      date: string;
      startTime: string;
      duration: string;
      sportId?: number;
      sportType?: string;
      adults?: number;
      children?: number;
    }) => {
      const formattedDate = formatDateForSubLabel(data.date);
      if (!formattedDate) {
        return;
      }

      const dayIndex = days.findIndex((day) => day.subLabel === formattedDate);

      if (dayIndex === -1) {
        return;
      }

      const startSlotIndex = findSlotIndex(data.startTime);
      if (startSlotIndex === -1) {
        return;
      }

      const slotsCount = durationToSlots(data.duration);
      const slotIndices: Array<{ dayIndex: number; slotIndex: number }> = [];

      setDays((prevDays) => {
        const newDays = structuredClone(prevDays);
        const targetDay = newDays[dayIndex];

        for (let i = 0; i < slotsCount; i++) {
          const slotIndex = startSlotIndex + i;
          if (slotIndex < targetDay.slots.length && targetDay.slots[slotIndex]) {
            const slot = targetDay.slots[slotIndex];
            if (slot && slot.status !== 'reserved') {
              slot.status = 'booked';
              slotIndices.push({ dayIndex, slotIndex });
            }
          }
        }

        return newDays;
      });

      setAssignedLessons((prev) => [
        ...prev,
        {
          adults: data.adults || 0,
          children: data.children || 0,
          date: data.date,
          duration: data.duration,
          slotIndices,
          sportId: (data as { sportId?: number }).sportId || 0,
          sportType: data.sportType || 'Горные лыжи',
          startTime: data.startTime,
        },
      ]);
    },
    [days, findSlotIndex, durationToSlots, formatDateForSubLabel],
  );

  const handleSaveAllAssignedLessons = React.useCallback(
    (
      lessons: Array<{
        date: string;
        startTime: string;
        duration: string;
        sportId?: number;
        sportType?: string;
        adults?: number;
        children?: number;
      }>,
    ) => {
      let allSlotIndices: Array<{
        date: string;
        startTime: string;
        duration: string;
        sportId: number;
        sportType: string;
        adults: number;
        children: number;
        slotIndices: Array<{ dayIndex: number; slotIndex: number }>;
      }> = [];

      setDays((prevDays) => {
        const newDays = structuredClone(prevDays);
        for (const day of newDays) {
          for (const slot of day.slots) {
            if (slot && slot.status === 'booked') {
              slot.status = 'available';
            }
          }
        }

        allSlotIndices = [];

        for (const lesson of lessons) {
          const formattedDate = formatDateForSubLabel(lesson.date);
          if (!formattedDate) {
            continue;
          }

          const dayIndex = newDays.findIndex((day) => day.subLabel === formattedDate);
          if (dayIndex === -1) {
            continue;
          }

          const startSlotIndex = findSlotIndex(lesson.startTime);
          if (startSlotIndex === -1) {
            continue;
          }

          const slotsCount = durationToSlots(lesson.duration);
          const slotIndices: Array<{ dayIndex: number; slotIndex: number }> = [];
          const targetDay = newDays[dayIndex];

          for (let i = 0; i < slotsCount; i++) {
            const slotIndex = startSlotIndex + i;
            if (slotIndex < targetDay.slots.length && targetDay.slots[slotIndex]) {
              const slot = targetDay.slots[slotIndex];
              if (slot && slot.status !== 'reserved') {
                slot.status = 'booked';
                slotIndices.push({ dayIndex, slotIndex });
              }
            }
          }

          allSlotIndices.push({
            adults: lesson.adults || 0,
            children: lesson.children || 0,
            date: lesson.date,
            duration: lesson.duration,
            slotIndices,
            sportId: lesson.sportId || 0,
            sportType: lesson.sportType || 'Горные лыжи',
            startTime: lesson.startTime,
          });
        }

        return newDays;
      });

      setAssignedLessons(allSlotIndices);
    },
    [findSlotIndex, durationToSlots, formatDateForSubLabel],
  );

  /** Обновить одно назначенное занятие (режим редактирования из дровера) */
  const handleUpdateAssignedLesson = React.useCallback(
    (data: {
      date: string;
      startTime: string;
      duration: string;
      sportId?: number;
      sportType?: string;
      adults?: number;
      children?: number;
    }) => {
      const index = editAssignedLessonIndex ?? 0;
      const prevLesson = assignedLessons[index];
      if (!prevLesson) {
        setEditAssignedLessonIndex(null);
        setIsAssignStudentModalOpen(false);
        return;
      }

      const formattedDate = formatDateForSubLabel(data.date);
      if (!formattedDate) return;

      const dayIndex = days.findIndex((day) => day.subLabel === formattedDate);
      if (dayIndex === -1) return;

      const startSlotIndex = findSlotIndex(data.startTime);
      if (startSlotIndex === -1) return;

      const slotsCount = durationToSlots(data.duration);
      const newSlotIndices: Array<{ dayIndex: number; slotIndex: number }> = [];

      setDays((prevDays) => {
        const newDays = structuredClone(prevDays);
        // Освобождаем старые слоты предыдущего занятия
        for (const { dayIndex: di, slotIndex: si } of prevLesson.slotIndices) {
          const slot = newDays[di]?.slots[si];
          if (slot && slot.status === 'booked') slot.status = 'available';
        }
        // Занимаем новые слоты
        const targetDay = newDays[dayIndex];
        for (let i = 0; i < slotsCount; i++) {
          const slotIndex = startSlotIndex + i;
          if (slotIndex < targetDay.slots.length && targetDay.slots[slotIndex]) {
            const slot = targetDay.slots[slotIndex];
            if (slot && slot.status !== 'reserved') {
              slot.status = 'booked';
              newSlotIndices.push({ dayIndex, slotIndex });
            }
          }
        }
        return newDays;
      });

      setAssignedLessons((prev) => {
        const next = [...prev];
        next[index] = {
          adults: data.adults ?? 0,
          children: data.children ?? 0,
          date: data.date,
          duration: data.duration,
          slotIndices: newSlotIndices,
          sportId: (data as { sportId?: number }).sportId ?? 0,
          sportType: data.sportType ?? 'Горные лыжи',
          startTime: data.startTime,
        };
        return next;
      });

      setEditAssignedLessonIndex(null);
      setIsAssignStudentModalOpen(false);
    },
    [
      assignedLessons,
      editAssignedLessonIndex,
      days,
      findSlotIndex,
      durationToSlots,
      formatDateForSubLabel,
    ],
  );

  const handleClearAssignedSlots = React.useCallback(() => {
    setDays((prevDays) => {
      const newDays = structuredClone(prevDays);
      for (const lesson of assignedLessons) {
        for (const { dayIndex, slotIndex } of lesson.slotIndices) {
          const slot = newDays[dayIndex]?.slots[slotIndex];
          if (slot && slot.status === 'booked') {
            slot.status = 'available';
          }
        }
      }
      return newDays;
    });
    setAssignedLessons([]);
  }, [assignedLessons]);

  const handleContinue = React.useCallback(async () => {
    if (assignedLessons.length === 0) {
      setOrderError('Добавьте хотя бы одно занятие');
      return;
    }

    if (!user?.id) {
      setOrderError('Необходимо авторизоваться');
      return;
    }

    setIsCreatingOrder(true);
    setOrderError(null);

    try {
      // Тело строго как в Swagger: instructorId, resortId, lessons (без meetingPlaceId, без clientsNames)
      const apiLessons = assignedLessons.map((lesson) => {
        const startDate = toStartDateISO(lesson.date, lesson.startTime);
        const durationHours = Number.parseFloat(lesson.duration);
        const endDate = addHoursToLocal(startDate, durationHours);
        const adults = lesson.adults ?? 0;
        const children = lesson.children ?? 0;
        const age: Age = adults > 0 ? 'GrownUp' : 'Child';
        return {
          age,
          clientsCount: adults + children,
          endDate,
          sportId: lesson.sportId ?? 1,
          startDate,
        };
      });

      const result = await api.orders.create({
        body: {
          instructorId: user.id,
          lessons: apiLessons,
          resortId: firstResortId ?? 1,
        },
      });

      if ('data' in result && result.data?.id != null) {
        const orderId = result.data.id;
        router.push(`/instructor/schedule/order/${orderId}`);
        void refetchSchedule();
        return;
      }

      // Пытаемся вытащить текст ошибки из ответа API
      if ('error' in result && result.error) {
        let apiErrorMessage = 'Не удалось создать заказ';
        const apiError = result.error as unknown;

        if (typeof apiError === 'object' && apiError !== null) {
          if ('detail' in apiError && typeof apiError.detail === 'string') {
            apiErrorMessage = apiError.detail;
          } else if ('message' in apiError && typeof apiError.message === 'string') {
            apiErrorMessage = apiError.message;
          }
        } else if (typeof apiError === 'string') {
          apiErrorMessage = apiError;
        }

        setOrderError(apiErrorMessage);
        void refetchSchedule();
        return;
      }

      setOrderError('Не удалось создать заказ');
      void refetchSchedule();
    } catch (error_) {
      // Пытаемся извлечь детальное сообщение об ошибке от бэкенда
      let errorMessage = 'Ошибка при создании заказа';
      if (error_ && typeof error_ === 'object' && 'error' in error_) {
        const apiError = error_.error;
        if (typeof apiError === 'object' && apiError !== null) {
          if ('detail' in apiError && typeof apiError.detail === 'string') {
            errorMessage = apiError.detail;
          } else if ('message' in apiError && typeof apiError.message === 'string') {
            errorMessage = apiError.message;
          }
        } else if (typeof apiError === 'string') {
          errorMessage = apiError;
        }
      } else if (error_ instanceof Error) {
        errorMessage = error_.message;
      }
      setOrderError(errorMessage);
      void refetchSchedule();
    } finally {
      setIsCreatingOrder(false);
    }
  }, [assignedLessons, firstResortId, refetchSchedule, router, user?.id]);

  const handleInfoClick = React.useCallback(() => {
    setIsInstructionModalOpen(true);
  }, []);

  const handleCloseSlots = React.useCallback(() => {
    setSlotsDrawerTitle(null);
    setSlotsModalMode('close');
    setIsOpenSlotsModalOpen(true);
  }, []);

  const handleOpenSlots = React.useCallback(() => {
    setSlotsDrawerTitle(null);
    setSlotsModalMode('open');
    setIsOpenSlotsModalOpen(true);
  }, []);

  /** Открыть дровер редактирования (тот же, что «Открыть слоты», с заголовком «Редактировать слоты») */
  const handleEditDrawerOpen = React.useCallback(() => {
    setSlotsDrawerTitle('Редактировать слоты');
    setSlotsModalMode('open');
    setIsOpenSlotsModalOpen(true);
  }, []);

  // Показываем загрузку
  if (isLoading) {
    return (
      <section className="relative flex flex-col min-h-screen w-full max-w-maximum mx-auto bg-background pt-4">
        <div className="flex flex-1 flex-col items-center justify-center min-h-[60vh]">
          <SpinnerLogo className="size-9" />
        </div>
      </section>
    );
  }

  return (
    <section className="relative flex flex-col h-dvh max-w-maximum mx-auto bg-background pt-4 overflow-hidden">
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px]">
        <BackLink
          href={isEditMode ? undefined : '/instructor'}
          onClick={() => {
            if (isEditMode) {
              setIsEditMode(false);
            }
          }}
        />

        <Typography
          className="absolute left-1/2 -translate-x-1/2 text-center"
          color="primary"
          variant="h2"
        >
          Расписание
        </Typography>

        {isOpen && isAccredited && !isEditMode && assignedLessons.length === 0 && (
          <button
            aria-label="Информация о редактировании расписания"
            className="flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
            onClick={handleInfoClick}
            type="button"
          >
            <Info className="size-5" />
          </button>
        )}

        {isOpen && isAccredited && isEditMode && (
          <button
            aria-label="Редактировать расписание"
            className="flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
            onClick={handleEditDrawerOpen}
            type="button"
          >
            <SquarePen className="size-5" />
          </button>
        )}

        {assignedLessons.length > 0 && (
          <button
            aria-label="Редактировать назначенное занятие"
            className="relative flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
            onClick={handleEditAssignedLessonClick}
            type="button"
          >
            <SquarePen className="size-5" />
            <span aria-hidden className="absolute left-0 top-0 size-2 rounded-full bg-[#ff3636]" />
          </button>
        )}

        {(!isOpen || !isAccredited) && assignedLessons.length === 0 && <div className="w-8" />}
      </div>

      <ErrorMessage message={error} />

      <div
        className={`flex-1 min-h-0 flex flex-col pl-2.5 ${assignedLessons.length > 0 ? 'pb-32' : ''}`}
      >
        <ScheduleGrid
          className="h-full min-h-0"
          columnCount={columnCount}
          days={days}
          readonly
          timeLabels={TIME_LABELS}
        />
      </div>

      {assignedLessons.length === 0 && (
        <ScheduleLegend className="relative shrink-0">
          {isOpen ? (
            isEditMode ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 w-full">
                  <Button className="font-medium w-full" onClick={handleCloseSlots} variant="ghost">
                    Закрыть слоты
                  </Button>
                  <Button
                    className="font-medium w-full"
                    onClick={handleOpenSlots}
                    variant="confirm"
                  >
                    Открыть слоты
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-2.5 w-full">
                  {isAccredited && (
                    <div className="grid grid-cols-2 gap-2.5 w-full">
                      <Button
                        className="font-medium w-full"
                        onClick={handleEditSchedule}
                        variant="confirm"
                      >
                        Редактировать
                      </Button>
                      <Button
                        className="font-medium w-full"
                        onClick={handleTemplates}
                        variant="confirm"
                      >
                        Шаблоны
                      </Button>
                    </div>
                  )}
                  <Button
                    className="font-medium w-full"
                    onClick={handleAssignStudent}
                    variant="confirm"
                  >
                    Назначить своего ученика
                  </Button>
                </div>
              </>
            )
          ) : (
            <>
              <Button
                className="text-[13px] w-full"
                onClick={handleAssignStudent}
                variant="confirm"
              >
                Назначить своего ученика
              </Button>
              <button
                className="text-secondary-gray-light text-[10px] text-center w-full cursor-pointer duration-200 hover:opacity-70"
                onClick={handleInfoClick}
                type="button"
              >
                Редактировать расписание → инфо
              </button>
            </>
          )}
        </ScheduleLegend>
      )}

      {isOpen && isAccredited && (
        <ScheduleInstructionModal
          onOpenChange={setIsInstructionModalOpen}
          open={isInstructionModalOpen}
        />
      )}

      {isOpen && isAccredited && isEditMode && (
        <OpenSlotsModal
          days={days}
          drawerTitle={slotsDrawerTitle}
          mode={slotsModalMode}
          onOpenChange={(open) => {
            setIsOpenSlotsModalOpen(open);
            if (!open) {
              setSlotsDrawerTitle(null);
              setIsEditMode(false);
            }
          }}
          onSlotsUpdated={refetchSchedule}
          open={isOpenSlotsModalOpen}
          resortId={firstResortId ?? undefined}
          selectedSlots={selectedSlots}
          timeLabels={TIME_LABELS}
        />
      )}

      <AssignStudentModal
        getAvailableDurations={getAvailableDurations}
        getAvailableTimes={getAvailableTimes}
        initialLesson={
          editAssignedLessonIndex != null && assignedLessons[editAssignedLessonIndex]
            ? {
                adults: assignedLessons[editAssignedLessonIndex].adults,
                children: assignedLessons[editAssignedLessonIndex].children,
                date: assignedLessons[editAssignedLessonIndex].date,
                duration: assignedLessons[editAssignedLessonIndex].duration,
                sportId: assignedLessons[editAssignedLessonIndex].sportId,
                sportType: assignedLessons[editAssignedLessonIndex].sportType,
                startTime: assignedLessons[editAssignedLessonIndex].startTime,
              }
            : null
        }
        instructorSports={instructorSports}
        lessonNumber={currentLessonNumber}
        onAddLesson={handleAddLesson}
        onOpenChange={(open) => {
          setIsAssignStudentModalOpen(open);
          if (!open) {
            setEditAssignedLessonIndex(null);
            if (isEditMode) setIsEditMode(false);
          }
        }}
        onSave={(data) => {
          handleSaveAssignedLesson({
            adults: data.adults,
            children: data.children,
            date: data.date,
            duration: data.duration,
            sportId: data.sportId,
            sportType: data.sportType,
            startTime: data.startTime,
          });
        }}
        onSaveAll={handleSaveAllAssignedLessons}
        onUpdateLesson={handleUpdateAssignedLesson}
        open={isAssignStudentModalOpen}
      />

      {assignedLessons.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-center px-[25px] pb-8 bg-background pt-4 border-t border-secondary">
          <div className="w-full max-w-maximum flex flex-col gap-2.5">
            {orderError && (
              <ErrorMessage
                className="w-full"
                message={orderError}
                onClose={() => setOrderError(null)}
              />
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                className="font-medium w-full bg-white border border-secondary text-secondary-foreground"
                disabled={isCreatingOrder}
                onClick={handleClearAssignedSlots}
                variant="ghost"
              >
                Очистить
              </Button>
              <Button
                className="font-medium w-full"
                disabled={isCreatingOrder}
                onClick={() => void handleContinue()}
                variant="confirm"
              >
                {isCreatingOrder ? 'Создание заказа...' : 'Продолжить'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
