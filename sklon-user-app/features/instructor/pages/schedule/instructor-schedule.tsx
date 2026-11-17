'use client';

import { Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import type {
  ScheduleDay,
  ScheduleSlotClickPayload,
} from '@/entities/common/schedule/helpers/schedule.types';

import { ScheduleGrid, ScheduleLegend } from '@/entities/common/schedule';
import { Button, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { AssignStudentModal } from './assign-student-modal';
import { mockInstructorDays, timeLabels15min } from './mock';
import { OpenSlotsModal } from './open-slots-modal';
import { ScheduleInstructionModal } from './schedule-instruction-modal';

type InstructorType = 'open' | 'closed';

interface InstructorScheduleProps {
  instructorType?: InstructorType;
}

/**
 * Компонент расписания инструктора
 * @param props - Свойства компонента
 * @returns JSX элемент расписания
 */
export function InstructorSchedule({
  instructorType = 'open',
}: InstructorScheduleProps): React.JSX.Element {
  const router = useRouter();
  const [days, setDays] = React.useState<ScheduleDay[]>(() => structuredClone(mockInstructorDays));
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
      sportType: string;
      adults: number;
      children: number;
      slotIndices: Array<{ dayIndex: number; slotIndex: number }>;
    }>
  >([]);

  const columnCount = days.length;
  const isOpen = instructorType === 'open';

  // Получаем выбранные слоты (оранжевые, booked)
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

  // Функция для нахождения индекса слота по времени
  const findSlotIndex = React.useCallback((time: string): number => {
    return timeLabels15min.indexOf(time);
  }, []);

  // Функция для преобразования длительности в количество слотов (15 минут = 1 слот)
  const durationToSlots = React.useCallback((duration: string): number => {
    const hours = Number.parseFloat(duration);
    return Math.round(hours * 4); // 4 слота в час (15 минут каждый)
  }, []);

  // Функция для форматирования даты в формат subLabel (например "18 Января")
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

  // Обработчик сохранения занятия из модального окна (одно занятие)
  const handleSaveAssignedLesson = React.useCallback(
    (data: {
      date: string;
      startTime: string;
      duration: string;
      sportType?: string;
      adults?: number;
      children?: number;
    }) => {
      // Эта функция вызывается для каждого занятия отдельно
      const formattedDate = formatDateForSubLabel(data.date);
      if (!formattedDate) {
        return;
      }

      // Находим индекс дня в расписании по subLabel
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

      // Помечаем слоты как booked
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

      // Сохраняем информацию о назначенном занятии
      setAssignedLessons((prev) => [
        ...prev,
        {
          adults: data.adults || 0,
          children: data.children || 0,
          date: data.date,
          duration: data.duration,
          slotIndices,
          sportType: data.sportType || 'Горные лыжи',
          startTime: data.startTime,
        },
      ]);
    },
    [days, findSlotIndex, durationToSlots, formatDateForSubLabel],
  );

  // Обработчик сохранения всех занятий сразу из модального окна
  const handleSaveAllAssignedLessons = React.useCallback(
    (
      lessons: Array<{
        date: string;
        startTime: string;
        duration: string;
        sportType?: string;
        adults?: number;
        children?: number;
      }>,
    ) => {
      let allSlotIndices: Array<{
        date: string;
        startTime: string;
        duration: string;
        sportType: string;
        adults: number;
        children: number;
        slotIndices: Array<{ dayIndex: number; slotIndex: number }>;
      }> = [];

      setDays((prevDays) => {
        const newDays = structuredClone(prevDays);
        // Сбрасываем все booked слоты в available (кроме reserved)
        for (const day of newDays) {
          for (const slot of day.slots) {
            if (slot && slot.status === 'booked') {
              slot.status = 'available';
            }
          }
        }

        // Применяем все занятия за один раз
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
            sportType: lesson.sportType || 'Горные лыжи',
            startTime: lesson.startTime,
          });
        }

        return newDays;
      });

      // Обновляем список назначенных занятий после обновления days
      setAssignedLessons(allSlotIndices);
    },
    [findSlotIndex, durationToSlots, formatDateForSubLabel],
  );

  // Обработчик очистки назначенных слотов
  const handleClearAssignedSlots = React.useCallback(() => {
    setDays((prevDays) => {
      const newDays = structuredClone(prevDays);
      for (const lesson of assignedLessons) {
        for (const { dayIndex, slotIndex } of lesson.slotIndices) {
          const slot = newDays[dayIndex]?.slots[slotIndex];
          if (slot && slot.status === 'booked') {
            // Возвращаем только если слот был booked (не reserved)
            slot.status = 'available';
          }
        }
      }
      return newDays;
    });
    setAssignedLessons([]);
  }, [assignedLessons]);

  // Обработчик продолжения
  const handleContinue = React.useCallback(() => {
    // Преобразуем assignedLessons в формат для корзины
    const lessonsToCart = assignedLessons.map((lesson) => ({
      adults: lesson.adults,
      children: lesson.children,
      date: lesson.date,
      duration: lesson.duration,
      sportType: lesson.sportType,
      startTime: lesson.startTime,
    }));

    // Сохраняем данные в sessionStorage для передачи на страницу корзины
    sessionStorage.setItem('instructor-cart-lessons', JSON.stringify(lessonsToCart));

    // Переходим на страницу корзины
    router.push('/instructor/schedule/cart');
  }, [assignedLessons, router]);

  const handleInfoClick = React.useCallback(() => {
    setIsInstructionModalOpen(true);
  }, []);

  /**
   * Обработчик клика по слоту расписания
   * В режиме редактирования: переключает между available/unavailable
   * В обычном режиме: переключает между available и booked (оранжевый)
   */
  const handleScheduleSlotClick = React.useCallback(
    (payload: ScheduleSlotClickPayload) => {
      const { dayIndex, slotIndex } = payload;
      const slot = payload.slot;

      if (isEditMode) {
        // В режиме редактирования: клик по слотам делает их оранжевыми (booked - выбранными)
        // Нельзя изменять забронированные слоты
        if (slot.status === 'reserved') {
          return;
        }

        setDays((prevDays) => {
          const newDays = structuredClone(prevDays);
          const targetDay = newDays[dayIndex];
          const targetSlot = targetDay.slots[slotIndex];

          if (targetSlot) {
            // Переключаем: available -> booked (оранжевый), booked -> available
            switch (targetSlot.status) {
              case 'available': {
                targetSlot.status = 'booked';

                break;
              }
              case 'booked': {
                targetSlot.status = 'available';

                break;
              }
              case 'unavailable': {
                targetSlot.status = 'booked';

                break;
              }
              // No default
            }
          }

          return newDays;
        });
      } else {
        // В обычном режиме: переключаем между available и booked (оранжевый)
        if (slot.status !== 'available' && slot.status !== 'booked') {
          return;
        }

        setDays((prevDays) => {
          const newDays = structuredClone(prevDays);
          const targetDay = newDays[dayIndex];
          const targetSlot = targetDay.slots[slotIndex];

          if (targetSlot) {
            // Переключаем статус: available -> booked, booked -> available
            targetSlot.status = targetSlot.status === 'available' ? 'booked' : 'available';
          }

          return newDays;
        });
      }
    },
    [isEditMode],
  );

  /**
   * Обработчик закрытия выбранных слотов (открывает модальное окно)
   */
  const handleCloseSlots = React.useCallback(() => {
    setSlotsModalMode('close');
    setIsOpenSlotsModalOpen(true);
  }, []);

  /**
   * Обработчик открытия модального окна с выбранными слотами
   */
  const handleOpenSlots = React.useCallback(() => {
    setSlotsModalMode('open');
    setIsOpenSlotsModalOpen(true);
  }, []);

  return (
    <section className="relative pt-4 pb-8 w-full max-w-[400px] mx-auto min-h-screen bg-background">
      {/* Заголовок с навигацией */}
      <div className="relative flex items-center justify-between gap-2 px-5 mb-4">
        <BackLink />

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

      {/* Сетка расписания */}
      <div className="pl-2.5 pb-40">
        <ScheduleGrid
          columnCount={columnCount}
          days={days}
          onSlotClick={handleScheduleSlotClick}
          timeLabels={timeLabels15min}
        />
      </div>

      {/* Легенда - показываем всегда, но кнопки скрываем если есть назначенные слоты */}
      <ScheduleLegend>
        {assignedLessons.length === 0 && (
          <>
            {isOpen ? (
              isEditMode ? (
                <>
                  <div className="grid grid-cols-2 gap-2.5 w-full">
                    <Button
                      className="font-medium w-full"
                      onClick={handleCloseSlots}
                      variant="ghost"
                    >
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
          </>
        )}
      </ScheduleLegend>

      {/* Кнопка Сохранить только когда открыто модальное окно "Открыть слоты" - теперь внутри модального окна */}

      {/* Модальное окно с инструкцией для открытого инструктора */}
      {isOpen && (
        <ScheduleInstructionModal
          onOpenChange={setIsInstructionModalOpen}
          open={isInstructionModalOpen}
        />
      )}

      {/* Модальное окно для открытия слотов */}
      {isOpen && isEditMode && (
        <OpenSlotsModal
          days={days}
          mode={slotsModalMode}
          onOpenChange={setIsOpenSlotsModalOpen}
          open={isOpenSlotsModalOpen}
          selectedSlots={selectedSlots}
          timeLabels={timeLabels15min}
        />
      )}

      {/* Модальное окно для назначения ученика */}
      <AssignStudentModal
        lessonNumber={currentLessonNumber}
        onAddLesson={handleAddLesson}
        onOpenChange={setIsAssignStudentModalOpen}
        onSave={(data) => {
          handleSaveAssignedLesson({
            adults: data.adults,
            children: data.children,
            date: data.date,
            duration: data.duration,
            sportType: data.sportType,
            startTime: data.startTime,
          });
        }}
        onSaveAll={handleSaveAllAssignedLessons}
        open={isAssignStudentModalOpen}
      />

      {/* Кнопки Очистить и Продолжить - показываются когда есть назначенные слоты */}
      {assignedLessons.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 flex items-center justify-center px-[25px] pb-8 bg-background pt-4 border-t border-secondary">
          <div className="w-full max-w-md px-[29px] grid grid-cols-2 gap-2.5">
            <Button
              className="font-medium w-full bg-white border border-secondary text-secondary-foreground"
              onClick={handleClearAssignedSlots}
              variant="ghost"
            >
              Очистить
            </Button>
            <Button className="font-medium w-full" onClick={handleContinue} variant="confirm">
              Продолжить
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
