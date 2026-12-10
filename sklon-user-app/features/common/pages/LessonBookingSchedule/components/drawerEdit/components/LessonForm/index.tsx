// components/LessonForm.tsx
'use client';

import { FC } from 'react';

import { ScheduleDay, ScheduleSlot } from '@/entities/common/schedule/helpers/schedule.types';
import { DURATIONS, MAX_STUDENTS, MIN_STUDENTS } from '@/features/common/instructorForms/constants';
import { Age, SportResponse } from '@/shared/api';
import {
  Button,
  QuantitiesButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

import { LocalState } from '../../../../types';

/** Показывает время слота в локальном часовом поясе (HH:mm) */
function formatSlotTimeLocal(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

type LessonFormProps = {
  lessonIndex: number;
  sportsForSelect: SportResponse[];
  scheduleDays: ScheduleDay[];
  state: LocalState;
  availableSlots: ScheduleSlot[];
  availableDurations: number[];
  onSelectSport: (value: string) => void;
  onSelectDay: (dayId: string) => void;
  onSelectSlot: (slot: ScheduleSlot) => void;
  onSelectDuration: (value: number) => void;
  onIncrementStudents: (type: Age) => void;
  onDecrementStudents: (type: Age) => void;
  onRemoveLesson: () => void;
  canRemove: boolean;
  selectResort: (value: string) => void;
  resortId: number | null;
};

export const LessonForm: FC<LessonFormProps> = ({
  availableDurations,
  availableSlots,
  canRemove,
  lessonIndex,
  onDecrementStudents,
  onIncrementStudents,
  onRemoveLesson,
  onSelectDay,
  onSelectDuration,
  onSelectSlot,
  onSelectSport,
  resortId,
  scheduleDays,
  selectResort,
  sportsForSelect,
  state,
}) => {
  return (
    <div className="border-b border-gray-200 pb-6 mb-6 last:border-0">
      <div className="flex justify-between items-center mb-[25px]">
        <Typography variant="h3">Занятие №{lessonIndex + 1}</Typography>

        <Button
          className="w-1/3"
          disabled={!canRemove}
          onClick={onRemoveLesson}
          size="md"
          variant="delete"
        >
          Удалить
        </Button>
      </div>

      {/* Курорт (общий для всех занятий) */}
      <div className="flex justify-between items-center mb-3.5">
        <Typography variant="h3">Курорт</Typography>

        <Select
          defaultValue="Солнечная долина"
          disabled
          onValueChange={selectResort}
          value={resortId != null ? String(resortId) : undefined}
        >
          <SelectTrigger className="shadow-sm">
            <SelectValue placeholder="Выберите курорт" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Солнечная долина</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-between items-center mb-3.5">
        <Typography variant="h3">Вид спорта</Typography>

        <Select
          key={lessonIndex}
          onValueChange={onSelectSport}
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

        <Select
          key={lessonIndex}
          onValueChange={onSelectDay}
          value={state.selectedDayId ?? undefined}
        >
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
            if (slot) onSelectSlot(slot);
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
                onClick={() => onDecrementStudents('GrownUp')}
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
                onClick={() => onIncrementStudents('GrownUp')}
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
                disabled={state.studentType === 'GrownUp' || state.studentCount === MIN_STUDENTS}
                isIncrement={false}
                onClick={() => onDecrementStudents('Child')}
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
                onClick={() => onIncrementStudents('Child')}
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
              onClick={() => onSelectDuration(value)}
              size="md"
              type="button"
              variant="custom"
            >
              {value}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};
