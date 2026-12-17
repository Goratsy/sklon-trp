'use client';

import { Plus, SquarePen } from 'lucide-react';
import { Dispatch, FC, SetStateAction, useEffect, useMemo, useState } from 'react';

import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { trackGoal } from '@/shared/analytics/metrica';
import { InstructorMainInfoResponse } from '@/shared/api';
import { cn } from '@/shared/lib/utils';
import { useAppStorage } from '@/shared/store/app';
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
} from '@/shared/ui';
import ConfirmDialog from '@/shared/ui/confirm-dialog';

import { LessonForm } from './components';
import { useDrawerEditState } from './hooks';

const MAX_AMOUNT_OF_LESSONS = 5;
const AVARAGE_AMOUNT_OF_LESSONS = 3;

type DrawerEditProps = {
  scheduleDays: ScheduleDay[];
  setScheduleDays: (days: ScheduleDay[]) => void;
  page: string;
  resetBookedSlots: ({ shouldResetStates }: { shouldResetStates?: boolean }) => void;
  instructorData: InstructorMainInfoResponse | undefined;
  isInstructorDataLoading: boolean;
  isDrawerEditOpen: boolean;
  setIsDrawerEditOpen: Dispatch<SetStateAction<boolean>>;
  onResetStatesReady: (resetFn: () => void) => void;
};

export const DrawerEdit: FC<DrawerEditProps> = ({
  instructorData,
  isDrawerEditOpen,
  onResetStatesReady,
  page,
  resetBookedSlots,
  scheduleDays,
  setIsDrawerEditOpen,
  setScheduleDays,
}) => {
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);

  const { state: appStorage } = useAppStorage();

  const sportsForSelect = useMemo(() => {
    const sports = appStorage.sports ?? [];
    const instructorSportNames = new Set(instructorData?.sports);
    return sports.filter((s) => s.name && instructorSportNames.has(s.name));
  }, [appStorage.sports, instructorData?.sports]);

  const {
    activeLesson,
    activeLessonIndex,
    addLesson,
    apply,
    availableDurations,
    availableSlots,
    canSave,
    handleDecrementWithType,
    handleIncrementWithType,
    isDirty,
    lessons,
    removeLesson,
    resetStates,
    selectDay,
    selectDuration,
    selectResort,
    selectSlot,
    selectSport,
    setActiveLesson,
  } = useDrawerEditState(scheduleDays, setScheduleDays, resetBookedSlots);

  const handleOpenDrawer = (open: boolean) => {
    if (open) {
      setIsDrawerEditOpen(true);
      return;
    }

    if (!open) {
      if (!isDirty) {
        setIsDrawerEditOpen(false);
        return;
      }

      setOpenConfirmDialog(true);
      setIsDrawerEditOpen(false);
    }
  };

  const handleCancelDialog = () => {
    resetStates();
    setOpenConfirmDialog(false);
    setIsDrawerEditOpen(false);
  };

  const handleConfirmDialog = () => {
    setOpenConfirmDialog(false);
    setIsDrawerEditOpen(true);
  };

  const handleApplyChange = () => {
    apply();
    if (globalThis.location.pathname.startsWith('/client') && canSave && isDirty) {
      const lesson = lessons[0];
      trackGoal('lesson_selected', {
        duration_minutes: lesson.durationHours ? lesson.durationHours * 60 : undefined,
        instructor_id: instructorData?.id,
        participant_type: lesson.studentType ?? undefined,
        participants_count: lesson.studentCount,
        resort_id: lesson.resortId ?? undefined,
        sport: lesson.sportId ?? undefined,
      });
    }
    setIsDrawerEditOpen(false);
  };

  const handleRemoveLesson = (index: number) => {
    removeLesson(index);
  };

  useEffect(() => {
    onResetStatesReady?.(resetStates);
  }, [resetStates, onResetStatesReady]);

  return (
    <>
      <Drawer onOpenChange={handleOpenDrawer} open={isDrawerEditOpen}>
        <DrawerTrigger>
          {page === 'schedule' && (
            <div
              className={cn(
                'relative cursor-pointer duration-200 ease-in-out hover:opacity-70',
                canSave
                  ? 'after:absolute after:bg-destructive after:size-[7px] after:rounded-full after:-left-0.5 after:-top-0.5 active:opacity-50'
                  : '',
              )}
            >
              <SquarePen className="size-[17px] text-link" />
            </div>
          )}
        </DrawerTrigger>

        <DrawerContent shouldDisplayCloser>
          <DrawerLayout
            contentClassName="w-full"
            footer={
              <DrawerFooter className="flex flex-col gap-3 pt-0">
                <Button disabled={!canSave || !isDirty} onClick={handleApplyChange}>
                  Сохранить занятия
                </Button>
              </DrawerFooter>
            }
            header={
              <DrawerHeader>
                <DrawerTitle>Отредактируйте параметры занятий</DrawerTitle>
              </DrawerHeader>
            }
          >
            {/* Форма текущего занятия */}
            <LessonForm
              availableDurations={availableDurations}
              availableSlots={availableSlots}
              canRemove={lessons.length > 1}
              lessonIndex={activeLessonIndex}
              onDecrementStudents={handleDecrementWithType}
              onIncrementStudents={handleIncrementWithType}
              onRemoveLesson={() => handleRemoveLesson(activeLessonIndex)}
              onSelectDay={selectDay}
              onSelectDuration={selectDuration}
              onSelectSlot={selectSlot}
              onSelectSport={selectSport}
              resortId={activeLesson.resortId}
              scheduleDays={scheduleDays}
              selectResort={selectResort}
              sportsForSelect={sportsForSelect}
              state={activeLesson}
            />

            {/* Навигация по занятиям */}
            <div className="flex items-center justify-between gap-2">
              {lessons.length > 1 &&
                lessons.map((_, index) => (
                  <Button
                    className="aspect-square"
                    key={index}
                    onClick={() => setActiveLesson(index)}
                    size="md"
                    variant={activeLessonIndex === index ? 'blue' : 'lightBlue'}
                  >
                    {index + 1}
                  </Button>
                ))}

              {lessons.length < MAX_AMOUNT_OF_LESSONS && (
                <div className="flex items-center justify-center w-full">
                  <Button
                    className={cn(
                      'flex items-center justify-center gap-1.5 shrink-0',
                      lessons.length < AVARAGE_AMOUNT_OF_LESSONS ? 'w-auto' : '',
                    )}
                    onClick={addLesson}
                    size="md"
                    variant="blue"
                  >
                    {lessons.length < AVARAGE_AMOUNT_OF_LESSONS && 'Добавить занятие'}
                    <Plus className="size-6" />
                  </Button>
                </div>
              )}
            </div>
          </DrawerLayout>
        </DrawerContent>
      </Drawer>

      {/* Модальное окно подтверждения отмены */}
      <ConfirmDialog
        cancelButtonColor="text-destructive"
        cancelText="Выйти"
        confirmButtonColor="text-button-blue"
        confirmText="Отмена"
        isOpen={openConfirmDialog}
        message="Если вы выйдете сейчас, все внесённые изменения будут потеряны."
        onCancel={handleCancelDialog}
        onConfirm={handleConfirmDialog}
        title="Выйти без сохранения?"
      />
    </>
  );
};
