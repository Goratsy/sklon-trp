'use client';

import { Minus, Plus as PlusIcon, Trash2, X } from 'lucide-react';
import * as React from 'react';

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

import { timeLabels15min } from './mock';

const MOCK_SPORTS = [
  { id: 1, name: 'Горные лыжи' },
  { id: 2, name: 'Сноуборд' },
  { id: 3, name: 'Беговые лыжи' },
  { id: 4, name: 'Сноуборд-фристайл' },
];

const DURATIONS = ['1.5', '2', '3', '4', '5', '6'];

export interface EditLessonDrawerFormData {
  adults: number;
  children: number;
  date: string;
  duration: string;
  resort?: string;
  sportId: number;
  sportType: string;
  startTime: string;
}

export interface EditLessonDrawerProps {
  lessonNumber?: number;
  onDelete?: () => void;
  onOpenChange: (open: boolean) => void;
  onSave?: (data: EditLessonDrawerFormData) => void;
  open: boolean;
  /** Опции курорта (при показе поля «Курорт»). В дальнейшем подставляются из API. */
  resortOptions?: { id: string; name: string }[];
  showResort?: boolean;
  /** Триггер (например, иконка карандаша). При клике открывает дровер. */
  trigger?: React.ReactNode;
}

function getTodayDate(): string {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = today.getFullYear();
  return `${day}.${month}.${year}`;
}

function getDateOptions(): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    dates.push(`${day}.${month}.${year}`);
  }
  return dates;
}

/**
 * Проверяет, является ли дата прошедшей (раньше сегодня)
 */
function isDatePast(dateStr: string): boolean {
  const [day, month, year] = dateStr.split('.').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return date < today;
}

/**
 * Проверяет, является ли дата сегодняшней
 */
function isDateToday(dateStr: string): boolean {
  const [day, month, year] = dateStr.split('.').map(Number);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  return date.getTime() === today.getTime();
}

/**
 * Проверяет, является ли время прошедшим для указанной даты
 */
function isTimePast(dateStr: string, timeStr: string): boolean {
  const [day, month, year] = dateStr.split('.').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);
  const dateTime = new Date(year, month - 1, day, hours, minutes);
  const now = new Date();
  return dateTime < now;
}

const dateOptions = getDateOptions();

export function EditLessonDrawer({
  lessonNumber = 1,
  onDelete,
  onOpenChange,
  onSave,
  open,
  resortOptions = [{ id: 'smt', name: 'Архыз' }],
  showResort = false,
  trigger,
}: EditLessonDrawerProps): React.JSX.Element {
  const [sportId, setSportId] = React.useState(MOCK_SPORTS[0]!.id);
  const [sportType, setSportType] = React.useState(MOCK_SPORTS[0]!.name);
  const [date, setDate] = React.useState('');
  const [startTime, setStartTime] = React.useState('00:00');
  const [adults, setAdults] = React.useState(1);
  const [children, setChildren] = React.useState(0);
  const [duration, setDuration] = React.useState('2');
  const [resort, setResort] = React.useState(resortOptions[0]?.id ?? '');

  React.useEffect(() => {
    if (open && !date) {
      setDate(getTodayDate());
    }
  }, [open, date]);

  const handleSave = React.useCallback(() => {
    const data: EditLessonDrawerFormData = {
      adults,
      children,
      date: date || getTodayDate(),
      duration,
      sportId,
      sportType,
      startTime,
    };
    if (showResort && resort) {
      data.resort = resort;
    }
    onSave?.(data);
    onOpenChange(false);
  }, [
    adults,
    children,
    date,
    duration,
    onOpenChange,
    onSave,
    resort,
    showResort,
    sportId,
    sportType,
    startTime,
  ]);

  const formContent = (
    <div className="flex flex-col pt-6 pb-8">
      <div className="sticky top-0 bg-background z-10 flex justify-end mb-2 h-8">
        <button
          className="text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
          onClick={() => onOpenChange(false)}
          type="button"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="flex justify-between items-center mb-6">
        <Typography variant="h3" weight="medium">
          Занятие №{lessonNumber}
        </Typography>
        <button
          aria-label="Удалить"
          className="shrink-0 text-destructive cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
          onClick={onDelete}
          type="button"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      {showResort && (
        <div className="flex justify-between items-center mb-3.5">
          <Label>Курорт</Label>
          <Select disabled onValueChange={setResort} value={resort}>
            <SelectTrigger className="w-[140px] h-8 text-[13px] shadow-sm">
              <SelectValue placeholder="Выберите курорт" />
            </SelectTrigger>
            <SelectContent>
              {resortOptions.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex justify-between items-center mb-3.5">
        <Label>Вид спорта</Label>
        <Select
          onValueChange={(value) => {
            const s = MOCK_SPORTS.find((x) => x.id.toString() === value);
            if (s) {
              setSportId(s.id);
              setSportType(s.name);
            }
          }}
          value={sportId.toString()}
        >
          <SelectTrigger className="w-[140px] h-8 text-[13px]">
            <SelectValue placeholder="Выберите вид спорта" />
          </SelectTrigger>
          <SelectContent>
            {MOCK_SPORTS.map((s) => (
              <SelectItem key={s.id} value={s.id.toString()}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-between items-center mb-3.5">
        <Label>Дата занятия</Label>
        <Select onValueChange={setDate} value={date}>
          <SelectTrigger className="w-[140px] h-8 text-[13px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {dateOptions.map((d) => {
              const isPast = isDatePast(d);
              return (
                <SelectItem disabled={isPast} key={d} value={d}>
                  {d}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-between items-center mb-6">
        <Label>Время начала занятия</Label>
        <Select onValueChange={setStartTime} value={startTime}>
          <SelectTrigger className="w-[140px] h-8 text-[13px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {timeLabels15min.map((t) => {
              const isPast = isDateToday(date) && isTimePast(date, t);
              return (
                <SelectItem disabled={isPast} key={t} value={t}>
                  {t}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        <Typography className="font-medium" variant="p">
          Ученики
        </Typography>
        <div className="flex justify-between items-center">
          <div className="flex flex-col gap-0.5 pl-4">
            <Typography variant="p">Взрослые</Typography>
            <Typography className="text-[12px] text-secondary" variant="span">
              старше 16 лет
            </Typography>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="flex size-8 items-center justify-center rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
              onClick={() => setAdults((p) => Math.max(0, p - 1))}
              type="button"
            >
              <Minus className="size-4" />
            </button>
            <Typography className="w-8 text-center">{adults}</Typography>
            <button
              className="flex size-8 items-center justify-center rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
              onClick={() => setAdults((p) => p + 1)}
              type="button"
            >
              <PlusIcon className="size-4" />
            </button>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex flex-col gap-0.5 pl-4">
            <Typography variant="p">Дети</Typography>
            <Typography className="text-[12px] text-secondary" variant="span">
              от 3-х до 16-ти лет
            </Typography>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="flex size-8 items-center justify-center rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
              onClick={() => setChildren((p) => Math.max(0, p - 1))}
              type="button"
            >
              <Minus className="size-4" />
            </button>
            <Typography className="w-8 text-center">{children}</Typography>
            <button
              className="flex size-8 items-center justify-center rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
              onClick={() => setChildren((p) => p + 1)}
              type="button"
            >
              <PlusIcon className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 mb-6">
        <Typography className="text-center" variant="h3">
          Длительность занятия в часах
        </Typography>
        <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto">
          {DURATIONS.map((d) => {
            const isDisabled = d === '5' || d === '6';
            return (
              <button
                className={`h-10 rounded-lg border py-2 px-6 font-semibold transition-colors
                  ${
                    isDisabled
                      ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 opacity-50'
                      : duration === d
                        ? 'border-orange bg-orange text-white'
                        : 'border-secondary bg-white text-secondary-foreground hover:opacity-70'
                  }`}
                disabled={isDisabled}
                key={d}
                onClick={() => !isDisabled && setDuration(d)}
                type="button"
              >
                {d}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center px-[25px] max-w-maximum mx-auto w-full">
        <Button className="w-full" onClick={handleSave} size="default" variant="orange">
          Сохранить
        </Button>
      </div>
    </div>
  );

  return (
    <Drawer direction="bottom" onOpenChange={onOpenChange} open={open}>
      {trigger != null ? (
        <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      ) : null}
      <DrawerContent
        className="max-h-[85vh] md:max-w-maximum md:mx-auto rounded-t-2xl px-5 overflow-y-auto"
        shouldDisplayCloser
      >
        <DrawerTitle className="sr-only">Отредактируйте параметры занятия</DrawerTitle>
        {formContent}
      </DrawerContent>
    </Drawer>
  );
}
