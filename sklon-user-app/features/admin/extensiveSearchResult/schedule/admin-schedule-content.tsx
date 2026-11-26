'use client';

import { Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { useCurrentSchool } from '@/features/admin/adminSchedule/hooks/use-current-school';
import { useCreateOrderFromAssigned } from '@/features/common/assignOrder';
import { timeLabels15min } from '@/features/common/schedule/helpers';
import { AssignStudentModal } from '@/features/instructor/pages/schedule/assign-student-modal';
import { OpenSlotsModal } from '@/features/instructor/pages/schedule/open-slots-modal';
import {
  TIME_LABELS,
  useInstructorSchedule,
} from '@/features/instructor/pages/schedule/use-instructor-schedule';
import { type InstructorAllInfoResponse, instructorApi } from '@/shared/network/instructor';
import { useAppStorage } from '@/shared/store/app';
import { Button, ScheduleInstructionModal, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/back-button';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

type InstructorType = 'open' | 'closed';

interface InstructorScheduleProps {
  instructorId?: number;
  instructorType?: InstructorType;
}

const ADMIN_INSTRUCTOR_PROFILE_CACHE_KEY = 'admin_instructor_profile';

function getAdminInstructorProfileCacheKey(instructorId: number): string {
  return `${ADMIN_INSTRUCTOR_PROFILE_CACHE_KEY}_${instructorId}`;
}

/** Страница назначения заказа: расписание с бэка, создание заказа по instructorId из пропа. */
export function InstructorSchedule({
  instructorId,
  instructorType = 'open',
}: InstructorScheduleProps) {
  const router = useRouter();
  const { state: appStorage } = useAppStorage();
  const { resortId: schoolResortId } = useCurrentSchool();
  const firstResortId = appStorage.resorts?.[0]?.id;
  const effectiveResortId =
    instructorId != null ? (schoolResortId ?? firstResortId) : firstResortId;
  const [instructorSportsNames, setInstructorSportsNames] = React.useState<string[]>([]);

  const hasInstructorId = instructorId != null && instructorId > 0;

  // Профиль инструктора (sports): из кэша sessionStorage; запрос только при отсутствии кэша для этого instructorId
  React.useEffect(() => {
    if (!hasInstructorId) return;
    const id = instructorId!;
    const cacheKey = getAdminInstructorProfileCacheKey(id);

    let hasValidCache = false;
    try {
      const raw = globalThis.window.sessionStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw) as { sports?: string[] };
        if (cached && typeof cached === 'object' && Array.isArray(cached.sports)) {
          setInstructorSportsNames(cached.sports);
          hasValidCache = true;
        }
      }
    } catch {
      // ignore
    }

    if (hasValidCache) return;

    let cancelled = false;
    const fetchInstructor = async () => {
      try {
        const result = await instructorApi.getById({ path: { id } });
        if (cancelled) return;
        const data = result.data as InstructorAllInfoResponse | undefined;
        if (data) {
          const sports = data.sports ?? [];
          setInstructorSportsNames(sports);
          try {
            globalThis.window.sessionStorage.setItem(cacheKey, JSON.stringify({ sports }));
          } catch {
            // ignore
          }
        }
      } catch {
        if (!cancelled) setInstructorSportsNames([]);
      }
    };
    void fetchInstructor();
    return () => {
      cancelled = true;
    };
  }, [hasInstructorId, instructorId]);

  const instructorSports = React.useMemo(() => {
    const sports = appStorage.sports ?? [];
    const names = new Set(instructorSportsNames);
    return sports
      .filter((s) => s.id != null && s.name && names.has(s.name))
      .map((s) => ({ id: s.id as number, name: s.name as string }));
  }, [appStorage.sports, instructorSportsNames]);

  // Используем тот же хук, что и инструктор (он сам генерирует диапазон дат)
  const {
    days: backendDays,
    isLoading: scheduleLoading,
    refetch: refetchSchedule,
  } = useInstructorSchedule(hasInstructorId ? instructorId : undefined);

  const [days, setDays] = React.useState<ScheduleDay[]>([]);
  React.useEffect(() => {
    if (!hasInstructorId) return;
    setDays(structuredClone(backendDays));
  }, [hasInstructorId, backendDays]);

  const [isInstructionModalOpen, setIsInstructionModalOpen] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [isOpenSlotsModalOpen, setIsOpenSlotsModalOpen] = React.useState(false);
  const [slotsModalMode, setSlotsModalMode] = React.useState<'open' | 'close'>('open');
  const [isAssignStudentModalOpen, setIsAssignStudentModalOpen] = React.useState(false);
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

  const { createOrder, isCreating: isCreatingOrder } = useCreateOrderFromAssigned({
    assignedLessons,
    instructorId: instructorId ?? null,
    resortId: effectiveResortId ?? null,
  });

  const columnCount = days.length;
  const isOpen = instructorType === 'open';

  // Выбранные слоты для закрытия (available — зелёные), как у инструктора
  const selectedSlots = React.useMemo(() => {
    const slots: Array<{ day: ScheduleDay; slotIndex: number; timeLabel: string }> = [];
    for (const day of days) {
      for (const [slotIndex, slot] of day.slots.entries()) {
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
    if (instructorId) {
      router.push(`/admin/extensiveSearchResult/schedule/templates?instructorId=${instructorId}`);
    } else {
      router.push('/admin/extensiveSearchResult/schedule/templates');
    }
  }, [router, instructorId]);

  const handleAssignStudent = React.useCallback(() => {
    setCurrentLessonNumber(1);
    setIsAssignStudentModalOpen(true);
  }, []);

  const handleAddLesson = React.useCallback((lessonNumber: number) => {
    setCurrentLessonNumber(lessonNumber);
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

      const sportId = data.sportId ?? 1;
      setAssignedLessons((prev) => [
        ...prev,
        {
          adults: data.adults || 0,
          children: data.children || 0,
          date: data.date,
          duration: data.duration,
          slotIndices,
          sportId,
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
            sportId: lesson.sportId ?? 1,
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
    if (assignedLessons.length === 0) return;
    const idToSend = instructorId != null && instructorId > 0 ? instructorId : undefined;
    const orderId = await createOrder(idToSend);
    if (orderId != null && idToSend != null) {
      router.push(
        `/admin/extensiveSearchResult/schedule/order/${orderId}?instructorId=${idToSend}`,
      );
    } else if (orderId != null) {
      router.push(`/instructor/schedule/order/${orderId}`);
    }
  }, [assignedLessons, createOrder, instructorId, router]);

  const handleInfoClick = React.useCallback(() => {
    setIsInstructionModalOpen(true);
  }, []);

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

  const handleCloseSlots = React.useCallback(() => {
    setSlotsModalMode('close');
    setIsOpenSlotsModalOpen(true);
  }, []);

  const handleOpenSlots = React.useCallback(() => {
    setSlotsModalMode('open');
    setIsOpenSlotsModalOpen(true);
  }, []);

  return (
    <section
      className={`relative h-screen flex flex-col pt-4 ${isEditMode ? 'pb-schedule-legend-1-row' : 'pb-schedule-legend-2-rows'} max-w-maximum mx-auto bg-background no-scrollbar overflow-hidden`}
    >
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0 min-h-[52px]">
        <BackLink
          href={isEditMode ? undefined : '/admin/extensiveSearchResult'}
          onClick={() => {
            if (isEditMode) setIsEditMode(false);
          }}
        />

        <Typography
          className="absolute left-1/2 -translate-x-1/2 text-center"
          color="primary"
          variant="h2"
        >
          Расписание
        </Typography>

        {isOpen && (
          <button
            aria-label="Информация о редактировании расписания"
            className="flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
            onClick={handleInfoClick}
            type="button"
          >
            <Info className="size-5" />
          </button>
        )}

        {!isOpen && <div className="w-8" />}
      </div>

      <div className="pl-2.5 flex-1 min-h-0">
        {hasInstructorId && scheduleLoading ? (
          <div className="flex items-center justify-center h-full text-secondary-foreground">
            <SpinnerLogo className="size-9" />
          </div>
        ) : (
          <ScheduleGrid
            columnCount={columnCount}
            days={days}
            readonly
            timeLabels={timeLabels15min}
          />
        )}
      </div>

      {assignedLessons.length === 0 && (
        <ScheduleLegend>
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

      {isOpen && (
        <ScheduleInstructionModal
          onOpenChange={setIsInstructionModalOpen}
          open={isInstructionModalOpen}
        />
      )}

      {isOpen && isEditMode && (
        <OpenSlotsModal
          days={days}
          defaultInstructorId={instructorId}
          mode={slotsModalMode}
          onOpenChange={(open) => {
            setIsOpenSlotsModalOpen(open);
            if (!open) {
              setIsEditMode(false);
            }
          }}
          onSlotsUpdated={() => void refetchSchedule()}
          open={isOpenSlotsModalOpen}
          resortId={effectiveResortId ?? undefined}
          selectedSlots={selectedSlots}
          timeLabels={TIME_LABELS}
        />
      )}

      <AssignStudentModal
        getAvailableDurations={getAvailableDurations}
        getAvailableTimes={getAvailableTimes}
        instructorSports={instructorSports}
        lessonNumber={currentLessonNumber}
        onAddLesson={handleAddLesson}
        onOpenChange={(open) => {
          setIsAssignStudentModalOpen(open);
          if (!open && isEditMode) {
            setIsEditMode(false);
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
        open={isAssignStudentModalOpen}
      />

      {assignedLessons.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-20 flex flex-col items-center justify-center px-[25px] pb-8 bg-background pt-4 border-t border-secondary">
          <div className="w-full max-w-maximum grid grid-cols-2 gap-2.5">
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
      )}
    </section>
  );
}
