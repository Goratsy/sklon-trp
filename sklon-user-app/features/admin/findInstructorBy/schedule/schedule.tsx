'use client';

import { Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { useResorts } from '@/features/instructor/pages/schedule/use-resorts';
import { ordersApi } from '@/shared/network/shared';
import { Button, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { AssignStudentModal } from './assign-student-modal';
import { mockInstructorDays, timeLabels15min } from './mock';
import { OpenSlotsModal } from './open-slots-modal';
import { ScheduleInstructionModal } from './schedule-modal';

type InstructorType = 'open' | 'closed';

interface InstructorScheduleProps {
  instructorType?: InstructorType;
  /** Id инструктора для создания заказа (например из URL). Если не передан, «Продолжить» ведёт в корзину */
  instructorId?: number;
}

export function InstructorSchedule({ instructorId, instructorType = 'open' }: InstructorScheduleProps) {
  const router = useRouter();
  const { firstResortId } = useResorts();
  const [days, setDays] = React.useState<ScheduleDay[]>(() => structuredClone(mockInstructorDays));
  const [isCreatingOrder, setIsCreatingOrder] = React.useState(false);
  const [orderError, setOrderError] = React.useState<string | null>(null);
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

  const selectedSlots = React.useMemo(() => {
    const slots: Array<{ day: ScheduleDay; slotIndex: number; timeLabel: string }> = [];
    for (const day of days) {
      for (const [slotIndex, slot] of day.slots.entries()) {
        if (slot && slot.status === 'booked') {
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
    return timeLabels15min.indexOf(time);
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
    setOrderError(null);
  }, [assignedLessons]);

  const toISODateTime = React.useCallback(
    (dateStr: string, time: string, duration: string): { startDate: string; endDate: string } => {
      const [day, month, year] = dateStr.split('.').map(Number);
      const [hours, minutes] = time.split(':').map(Number);
      const durationHours = Number.parseFloat(duration);
      const startDate = new Date(year!, month! - 1, day, hours, minutes);
      const endDate = new Date(startDate);
      endDate.setHours(endDate.getHours() + durationHours);
      return {
        endDate: endDate.toISOString(),
        startDate: startDate.toISOString(),
      };
    },
    [],
  );

  const handleContinue = React.useCallback(async () => {
    if (assignedLessons.length === 0) return;

    const firstLesson = assignedLessons[0]!;
    const canCreateOrder =
      instructorId != null &&
      firstResortId != null &&
      firstLesson.sportId != null;

    if (canCreateOrder) {
      setIsCreatingOrder(true);
      setOrderError(null);
      try {
        const hasAdults = assignedLessons.some((l) => l.adults > 0);
        const age = hasAdults ? 'GrownUp' : 'Child';
        const totalClients = assignedLessons.reduce(
          (sum, l) => sum + l.adults + l.children,
          0,
        );
        const clientsNames: string[] = [];
        let adultCount = 0;
        let childCount = 0;
        for (const lesson of assignedLessons) {
          for (let i = 0; i < lesson.adults; i++) {
            adultCount++;
            clientsNames.push(`Взрослый ${adultCount}`);
          }
          for (let i = 0; i < lesson.children; i++) {
            childCount++;
            clientsNames.push(`Ребенок ${childCount}`);
          }
        }
        const lessons = assignedLessons.map((l) => {
          const { endDate, startDate } = toISODateTime(l.date, l.startTime, l.duration);
          return { endDate, startDate };
        });

        const body: Parameters<typeof ordersApi.create>[0] = {
          age,
          clientsAmount: totalClients,
          clientsNames: clientsNames.length > 0 ? clientsNames : undefined,
          lessons,
        };
        if (instructorId != null && instructorId !== 0) {
          body.instructorId = instructorId;
        }
        if (firstResortId != null && firstResortId !== 0) {
          body.resortId = firstResortId;
        }
        if (firstLesson.sportId != null && firstLesson.sportId !== 0) {
          body.sportId = firstLesson.sportId;
        }
        const orderResult = await ordersApi.create(body);

        if ('error' in orderResult) {
          const msg =
            typeof orderResult.error === 'string' ? orderResult.error : 'Не удалось создать заказ';
          setOrderError(msg);
          return;
        }
        type OrderResult = { data: { id?: string } };
        const orderData = (orderResult as unknown as OrderResult).data;
        if (orderData?.id) {
          router.push(`/instructor/schedule/orders/${orderData.id}`);
        } else {
          setOrderError('Не удалось создать заказ');
        }
      } catch (error_) {
        const msg = error_ instanceof Error ? error_.message : 'Ошибка при создании заказа';
        setOrderError(msg);
      } finally {
        setIsCreatingOrder(false);
      }
      return;
    }

    const lessonsToCart = assignedLessons.map((lesson) => ({
      adults: lesson.adults,
      children: lesson.children,
      date: lesson.date,
      duration: lesson.duration,
      sportType: lesson.sportType,
      startTime: lesson.startTime,
    }));
    sessionStorage.setItem('instructor-cart-lessons', JSON.stringify(lessonsToCart));
    router.push('/instructor/schedule/cart');
  }, [
    assignedLessons,
    instructorId,
    firstResortId,
    toISODateTime,
    router,
  ]);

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

  return (
    <section
      className={`relative h-screen flex flex-col pt-4 ${isEditMode ? 'pb-schedule-legend-1-row' : 'pb-schedule-legend-2-rows'} max-w-maximum mx-auto bg-background no-scrollbar overflow-hidden`}
    >
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4 shrink-0">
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
        <ScheduleGrid columnCount={columnCount} days={days} readonly timeLabels={timeLabels15min} />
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
          mode={slotsModalMode}
          onOpenChange={(open) => {
            setIsOpenSlotsModalOpen(open);
            if (!open) {
              setIsEditMode(false);
            }
          }}
          open={isOpenSlotsModalOpen}
          selectedSlots={selectedSlots}
          timeLabels={timeLabels15min}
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
        <div className="fixed bottom-0 left-0 right-0 flex flex-col items-center justify-center px-[25px] pb-8 bg-background pt-4 border-t border-secondary">
          {orderError && (
            <div className="w-full max-w-maximum text-center text-destructive text-sm mb-2.5">
              {orderError}
            </div>
          )}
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
