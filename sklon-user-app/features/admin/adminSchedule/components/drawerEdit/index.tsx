'use client';

import { SquarePen, Trash2 } from 'lucide-react';
import { useState } from 'react';

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerLayout,
  DrawerTrigger,
  QuantitiesButton,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

// const time = [
//   '4:00',
//   '5:00',
//   '6:00',
//   '7:00',
//   '8:00',
//   '9:00',
//   '10:00',
//   '11:00',
//   '12:00',
//   '13:00',
//   '14:00',
//   '15:00',
//   '16:00',
//   '17:00',
//   '18:00',
//   '19:00',
//   '20:00',
//   '21:00',
//   '22:00',
//   '23:00',
// ] as const;

const SPORTS = [
  { label: 'Горные лыжи', value: 'gornye-lyzhi' },
  { label: 'Сноуборд', value: 'snowboard' },
  { label: 'Беговые лыжи', value: 'begovye-lyzhi' },
  { label: 'Сноуборд-фристайл', value: 'snowboard-freestyle' },
] as const;

const DATE_OPTIONS = [
  '18.01.2026',
  '19.01.2026',
  '20.01.2026',
  '21.01.2026',
  '22.01.2026',
  '23.01.2026',
  '24.01.2026',
  '25.01.2026',
] as const;

const TIME_OPTIONS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00',
] as const;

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

export const DrawerEdit = ({ page }: { page: string }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [sport, setSport] = useState<string>(SPORTS[0]!.value);
  const [date, setDate] = useState<string>(DATE_OPTIONS[0]);
  const [time, setTime] = useState<string>(TIME_OPTIONS[6]); // 14:00

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const localDuration = 1.5;
  const type = 'children';

  return (
    <Drawer direction="bottom" onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        {page === 'schedule' && (
          <div className="relative cursor-pointer duration-200 ease-in-out hover:opacity-70 active:opacity-50">
            <SquarePen className="relative size-[17px] text-link" />
          </div>
        )}
      </DrawerTrigger>

      <DrawerContent
        className="max-h-[85vh] md:max-w-maximum md:mx-auto rounded-t-2xl px-5 overflow-y-auto"
        shouldDisplayCloser
      >
        <DrawerLayout
          contentClassName="pb-6"
          footer={
            <DrawerFooter className="pb-8">
              <DrawerClose asChild>
                <Button onClick={handleCancel}>Сохранить</Button>
              </DrawerClose>
            </DrawerFooter>
          }
        >
          <div className="flex justify-between items-center mb-[25px]">
            <Typography variant="h3">Занятие №1</Typography>
            <button
              aria-label="Удалить"
              className="shrink-0 text-destructive cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
              type="button"
            >
              <Trash2 className="size-4" />
            </button>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Вид спорта</Typography>

            <Select onValueChange={(v) => setSport(v)} value={sport}>
              <SelectTrigger className="shadow-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SPORTS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mb-3.5">
            <Typography variant="h3">Дата занятия</Typography>

            <Select onValueChange={(v) => setDate(v)} value={date}>
              <SelectTrigger className="shadow-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DATE_OPTIONS.map((d) => {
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
            <Typography variant="h3">Время начала занятия</Typography>

            <Select onValueChange={(v) => setTime(v)} value={time}>
              <SelectTrigger className="shadow-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIME_OPTIONS.map((t) => {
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

          <div>
            <Typography className="mb-5" variant="h3">
              Ученики
            </Typography>

            <div className="flex flex-col gap-[18px] pl-2.5">
              {/* Взрослые */}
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
                    //   disabled={type === 'children'}
                    isIncrement={false}
                    //   onClick={decAdults}
                  />
                  <span
                    className={`w-4 text-center duration-200 transition-colors ease-in-out ${type === 'children' ? 'text-secondary' : ''}`}
                  >
                    {/* {adults} */}1
                  </span>
                  <QuantitiesButton
                  // disabled={type === 'children'} isIncrement onClick={incAdults}
                  />
                </div>
              </div>

              {/* Дети */}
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
                    //   disabled={type === 'adults'}
                    isIncrement={false}
                    //   onClick={decChildren}
                  />
                  <span className={`w-4 text-center duration-200 transition-colors ease-in-out `}>
                    {/* ${type === 'adults' ? 'text-secondary' : ''} */}
                    {/* {children} */}0
                  </span>
                  <QuantitiesButton
                  // disabled={type === 'adults'} isIncrement onClick={incChildren}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Выбор длительности */}
          <div className="px-[66px]">
            <Typography
              className="mb-[15px] mt-4 text-center"
              color="grey"
              variant="p"
              weight="light"
            >
              Длительность занятия в часах
            </Typography>

            <div className="grid grid-cols-3 gap-2.5">
              {[1, 1.5, 2, 3, 4, 5].map((value) => (
                <Button
                  className={`${value === localDuration ? 'bg-button-tertiary text-white' : 'bg-white text-secondary-foreground shadow-sm'}`}
                  key={value}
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
