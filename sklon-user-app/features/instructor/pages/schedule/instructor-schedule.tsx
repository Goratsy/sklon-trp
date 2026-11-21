'use client';

import { Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { useAuth } from '@/shared/auth';
import { instructorApi } from '@/shared/network/instructor';
import { Button, ErrorMessage, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { AssignStudentModal } from './assign-student-modal';
import { OpenSlotsModal } from './open-slots-modal';
import { ScheduleInstructionModal } from './schedule-instruction-modal';
import { TIME_LABELS, useInstructorSchedule } from './use-instructor-schedule';

type InstructorType = 'open' | 'closed';

interface InstructorScheduleProps {
  instructorType?: InstructorType;
}

export function InstructorSchedule({ instructorType = 'open' }: InstructorScheduleProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [isAccredited, setIsAccredited] = React.useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = React.useState(false);
  const [orderError, setOrderError] = React.useState<string | null>(null);
  
  // Загружаем данные инструктора для получения статуса аккредитации
  React.useEffect(() => {
    const fetchInstructorData = async () => {
      if (!user?.id) return;
      
      try {
        const result = await instructorApi.getById({ path: { id: user.id } });
        if ('data' in result && result.data) {
          const instructorData = result.data;
          setIsAccredited(instructorData.isAccredited ?? false);
        }
      } catch {
        // Игнорируем ошибки загрузки данных инструктора
      }
    };
    
    void fetchInstructorData();
  }, [user?.id]);
  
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
    setIsAssignStudentModalOpen(true);
  }, []);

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

  const handleContinue = React.useCallback(() => {
    if (assignedLessons.length === 0) {
      setOrderError('Добавьте хотя бы одно занятие');
      return;
    }

    setIsCreatingOrder(true);
    setOrderError(null);

    try {
      // Мок: сохраняем занятия в формате корзины и переходим на страницу «Итоговый чек» (InstructorCart)
      const lessonsToCart = assignedLessons.map((lesson) => ({
        adults: lesson.adults,
        children: lesson.children,
        date: lesson.date,
        duration: lesson.duration,
        sportType: lesson.sportType || 'Сноуборд',
        startTime: lesson.startTime,
      }));
      sessionStorage.setItem('instructor-cart-lessons', JSON.stringify(lessonsToCart));
      router.push('/instructor/schedule/cart');
    } finally {
      setIsCreatingOrder(false);
    }
  }, [assignedLessons, router]);

  const handleInfoClick = React.useCallback(() => {
    setIsInstructionModalOpen(true);
  }, []);

  // const handleScheduleSlotClick = React.useCallback(
  //   (payload: ScheduleSlotClickPayload) => {
  //     const { dayIndex, slotIndex } = payload;
  //     const slot = payload.slot;

  //     if (isEditMode) {
  //       if (slot.status === 'reserved') {
  //         return;
  //       }

  //       setDays((prevDays) => {
  //         const newDays = structuredClone(prevDays);
  //         const targetDay = newDays[dayIndex];
  //         const targetSlot = targetDay.slots[slotIndex];

  //         if (targetSlot) {
  //           switch (targetSlot.status) {
  //             case 'available': {
  //               targetSlot.status = 'booked';
  //               break;
  //             }
  //             case 'booked': {
  //               targetSlot.status = 'available';
  //               break;
  //             }
  //             case 'unavailable': {
  //               targetSlot.status = 'booked';
  //               break;
  //             }
  //           }
  //         }

  //         return newDays;
  //       });
  //     } else {
  //       if (slot.status !== 'available' && slot.status !== 'booked') {
  //         return;
  //       }

  //       setDays((prevDays) => {
  //         const newDays = structuredClone(prevDays);
  //         const targetDay = newDays[dayIndex];
  //         const targetSlot = targetDay.slots[slotIndex];

  //         if (targetSlot) {
  //           targetSlot.status = targetSlot.status === 'available' ? 'booked' : 'available';
  //         }

  //         return newDays;
  //       });
  //     }
  //   },
  //   [isEditMode],
  // );

  const handleCloseSlots = React.useCallback(() => {
    setSlotsModalMode('close');
    setIsOpenSlotsModalOpen(true);
  }, []);

  const handleOpenSlots = React.useCallback(() => {
    setSlotsModalMode('open');
    setIsOpenSlotsModalOpen(true);
  }, []);

  // Показываем загрузку
  if (isLoading) {
    return (
      <section className="relative pt-4 pb-8 w-full max-w-maximum mx-auto min-h-screen bg-background">
        <div className="flex items-center justify-center py-12">
          <Typography color="secondary" variant="p" weight="light">
            Загрузка расписания...
          </Typography>
        </div>
      </section>
    );
  }

  return (
    <section className="relative pt-4 pb-8 w-full max-w-maximum mx-auto min-h-screen bg-background">
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4">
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

        {isOpen && isAccredited && (
          <button
            aria-label="Информация о редактировании расписания"
            className="flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
            onClick={handleInfoClick}
            type="button"
          >
            <Info className="size-5" />
          </button>
        )}

        {(!isOpen || !isAccredited) && <div className="w-8" />}
      </div>

      <ErrorMessage message={error} />

      <div
        className={`pl-2.5 ${assignedLessons.length > 0 ? 'pb-48' : 'pb-40'} max-h-[calc(100vh-200px)] overflow-y-auto`}
      >
        <ScheduleGrid columnCount={columnCount} days={days} readonly timeLabels={TIME_LABELS} />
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
          mode={slotsModalMode}
          onOpenChange={(open) => {
            setIsOpenSlotsModalOpen(open);
            if (!open) {
              setIsEditMode(false);
            }
          }}
          onSlotsUpdated={refetchSchedule}
          open={isOpenSlotsModalOpen}
          selectedSlots={selectedSlots}
          timeLabels={TIME_LABELS}
        />
      )}

      <AssignStudentModal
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
        <div className="fixed bottom-0 left-0 right-0 flex items-center justify-center px-[25px] pb-8 bg-background pt-4 border-t border-secondary">
          <div className="w-full max-w-maximum flex flex-col gap-2.5">
            {orderError && (
              <div className="text-center text-destructive text-sm">{orderError}</div>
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
                onClick={handleContinue}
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
