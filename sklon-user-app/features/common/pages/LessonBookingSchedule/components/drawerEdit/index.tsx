'use client';

import { SquarePen } from 'lucide-react';
import { FC, useMemo, useState } from 'react';

import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { DURATIONS, MAX_STUDENTS, MIN_STUDENTS } from '@/features/common/instructorForms/constants';
import { SearchFormData } from '@/features/common/instructorForms/types';
import { InstructorMainInfoResponse } from '@/shared/api';
import { useAppStorage } from '@/shared/store/app';
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  QuantitiesButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

import { useDrawerEditState } from './hooks';

/** Показывает время слота в локальном часовом поясе (HH:mm) */
function formatSlotTimeLocal(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

type DrawerEditProps = {
  scheduleDays: ScheduleDay[];
  setScheduleDays: (days: ScheduleDay[]) => void;
  searchFormData: Partial<SearchFormData>;
  page: string;
  resetBookedSlots: () => void;
  instructorData: InstructorMainInfoResponse | undefined;
  isInstructorDataLoading: boolean;
};

export const DrawerEdit: FC<DrawerEditProps> = ({
  instructorData,
  page,
  resetBookedSlots,
  scheduleDays,
  setScheduleDays,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { state: appStorage } = useAppStorage();
  // Виды спорта с бэка: показываем только те, что ведёт инструктор; value = id для отправки в заказе
  const sportsForSelect = useMemo(() => {
    const sports = appStorage.sports ?? [];
    // eslint-disable-next-line unicorn/no-useless-collection-argument -- fallback for Set when sports is undefined
    const instructorSportNames = new Set(instructorData?.sports ?? []);
    return sports.filter((s) => s.name && instructorSportNames.has(s.name));
  }, [appStorage.sports, instructorData?.sports]);

  const {
    apply,
    availableDurations,
    availableSlots,
    canSave,
    handleDecrementWithType,
    handleIncrementWithType,
    selectDay,
    selectDuration,
    selectResort,
    selectSlot,
    selectSport,
    state,
  } = useDrawerEditState(scheduleDays, setScheduleDays, resetBookedSlots);

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        {page === 'schedule' && (
          <div className="relative cursor-pointer after:absolute after:bg-destructive after:size-[7px] after:rounded-full after:-left-0.5 after:-top-0.5 duration-200 ease-in-out hover:opacity-70 active:opacity-50">
            <SquarePen className="size-[17px] text-link" />
          </div>
        )}
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          footer={
            <DrawerFooter>
              <DrawerClose asChild>
                <Button disabled={!canSave} onClick={apply}>
                  Сохранить
                </Button>
              </DrawerClose>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Отредактируйте параметры занятия</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="flex justify-between items-center mb-[25px]">
            <Typography variant="h3">Занятие №1</Typography>

            <Button className="w-1/3" disabled size="md" variant="delete">
              Удалить
            </Button>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Курорт</Typography>

            <Select onValueChange={selectResort}>
              <SelectTrigger className="shadow-sm">
                <SelectValue placeholder="Выберите курорт" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Архыз">Архыз</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Вид спорта</Typography>

            <Select
              onValueChange={selectSport}
              value={state.sportId != null ? String(state.sportId) : undefined}
            >
              <SelectTrigger className="shadow-sm">
                <SelectValue placeholder="Выберите спорт" />
              </SelectTrigger>
              <SelectContent>
                {sportsForSelect.map((sport) => (
                  <SelectItem key={sport.id} value={String(sport.id)}>
                    {sport.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Дата занятия</Typography>

            <Select onValueChange={selectDay} value={state.selectedDayId ?? undefined}>
              <SelectTrigger className="shadow-sm">
                <SelectValue placeholder="Выберите дату" />
              </SelectTrigger>
              <SelectContent>
                {scheduleDays.map((day) => (
                  <SelectItem key={day.id} value={day.id}>
                    {day.label} {day.subLabel?.slice(0, 3)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mb-6">
            <Typography variant="h3">Время начала</Typography>

            <Select
              disabled={!state.selectedDayId || availableSlots.length === 0}
              key={state.selectedDayId ?? 'no-day'}
              onValueChange={(id) => {
                const slot = availableSlots.find((s) => s.id === id);
                if (slot) selectSlot(slot);
              }}
              value={state.selectedSlotId ?? undefined}
            >
              <SelectTrigger className="shadow-sm">
                <SelectValue placeholder="Выберите время" />
              </SelectTrigger>
              <SelectContent>
                {availableSlots.map((slot) => (
                  <SelectItem key={slot.id} value={slot.id}>
                    {formatSlotTimeLocal(slot.start)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="mb-[35px]">
            <Typography className="mb-5" variant="h3">
              Ученики
            </Typography>

            <div className="flex flex-col gap-[18px] pl-2.5">
              <div className="flex justify-between items-center">
                <div className="flex flex-col gap-2">
                  <Typography className="leading-none" variant="p">
                    Взрослые
                  </Typography>
                  <Typography className="leading-none" color="greyLight" variant="span">
                    старше 16 лет
                  </Typography>
                </div>
                <div className="flex gap-[22px] items-center">
                  <QuantitiesButton
                    disabled={state.studentType === 'Child' || state.studentCount === MIN_STUDENTS}
                    isIncrement={false}
                    onClick={() => handleDecrementWithType('GrownUp')}
                  />
                  <span className="w-4 text-center">
                    {state.studentType === 'GrownUp' ? state.studentCount : 0}
                  </span>
                  <QuantitiesButton
                    disabled={
                      (state.studentType === 'Child' || state.studentCount >= MAX_STUDENTS) &&
                      state.studentCount !== 0
                    }
                    isIncrement
                    onClick={() => handleIncrementWithType('GrownUp')}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex flex-col gap-2">
                  <Typography className="leading-none" variant="p">
                    Дети
                  </Typography>
                  <Typography className="leading-none" color="greyLight" variant="span">
                    от 3-х до 16-ти лет
                  </Typography>
                </div>
                <div className="flex gap-[22px] items-center">
                  <QuantitiesButton
                    disabled={
                      state.studentType === 'GrownUp' || state.studentCount === MIN_STUDENTS
                    }
                    isIncrement={false}
                    onClick={() => handleDecrementWithType('Child')}
                  />
                  <span className="w-4 text-center">
                    {state.studentType === 'Child' ? state.studentCount : 0}
                  </span>
                  <QuantitiesButton
                    disabled={
                      (state.studentType === 'GrownUp' || state.studentCount >= MAX_STUDENTS) &&
                      state.studentCount !== 0
                    }
                    isIncrement
                    onClick={() => handleIncrementWithType('Child')}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="px-[66px]">
            <Typography className="mb-4 text-center" color="grey" variant="p" weight="light">
              Длительность занятия в часах
            </Typography>

            <div className="grid grid-cols-3 gap-2.5">
              {DURATIONS.map((value) => (
                <Button
                  className={
                    value === state.durationHours
                      ? 'bg-button-tertiary text-white'
                      : 'bg-white text-secondary-foreground shadow-sm'
                  }
                  disabled={!availableDurations.includes(value)}
                  key={value}
                  onClick={() => selectDuration(value)}
                  size="md"
                  type="button"
                  variant="custom"
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
