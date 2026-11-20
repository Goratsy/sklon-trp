'use client';

import type { DateRange } from 'react-day-picker';

import { X } from 'lucide-react';
import { useState } from 'react';

import { Button, Calendar, Drawer, DrawerContent, DrawerTitle, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import '../schedule/calendar.css';

const handleDownloadStats = (): void => {
  console.log('Выгрузить статистику за период');
};

const formatDate = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
};

export function InstructorIncomeStatistics() {
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<DateRange | undefined>(() => {
    if (globalThis.window !== undefined) {
      const saved = sessionStorage.getItem('instructor-income-selected-period');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return {
            from: new Date(parsed.from),
            to: new Date(parsed.to),
          };
        } catch {
          return undefined;
        }
      }
    }
    return undefined;
  });
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const nextMonth = new Date(currentMonth);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  const handlePeriodChange = (value: DateRange | Date | Date[] | undefined): void => {
    if (value && typeof value === 'object' && !Array.isArray(value) && 'from' in value) {
      setSelectedPeriod(value as DateRange);
    } else {
      setSelectedPeriod(undefined);
    }
  };

  const handleSavePeriod = (): void => {
    if (selectedPeriod?.from && selectedPeriod?.to) {
      setIsPeriodModalOpen(false);
    }
  };

  const formatPeriod = (range: DateRange | undefined): string => {
    if (!range?.from || !range?.to) return '';

    return `${formatDate(range.from)} – ${formatDate(range.to)}`;
  };

  const getDaysCount = (range: DateRange | undefined): number => {
    if (!range?.from || !range?.to) return 0;
    const diffTime = Math.abs(range.to.getTime() - range.from.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      <div className="flex flex-1 flex-col items-center px-4 pt-4">
        <div className="w-full max-w-maximum flex flex-col flex-1">
          <div className="flex items-center gap-4 mb-6 w-full">
            <BackLink href="/instructor/income" />
            <Typography className="flex-1 text-center" color="primary" variant="h2" weight="medium">
              Доходы
            </Typography>
            <div className="w-[60px]" />
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <Typography className="text-center" color="black" variant="h3" weight="medium">
                Выберете период
              </Typography>
              <button
                className="w-full bg-white border border-secondary rounded-xl px-4 py-3 flex items-center gap-2 text-left hover:opacity-70 transition-opacity"
                onClick={() => setIsPeriodModalOpen(true)}
                type="button"
              >
                <svg
                  className="size-5 text-primary"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <Typography className="flex-1" color="black" variant="p" weight="light">
                  {selectedPeriod?.from && selectedPeriod?.to
                    ? formatPeriod(selectedPeriod)
                    : 'Выберите период'}
                </Typography>
              </button>

              {selectedPeriod?.from && selectedPeriod?.to && (
                <div className="flex flex-col gap-4">
                  <Typography className="text-center" color="black" variant="h3" weight="medium">
                    Статистика за выбранный период
                  </Typography>

                  <div className="flex flex-col gap-3">
                    <div className="bg-white rounded-[15px] shadow-xs p-4">
<<<<<<< HEAD
                        <Typography color="black" variant="h3" weight="medium">
                          228.320₽
                        </Typography>
                        <Typography className="text-sm" color="secondary" variant="span" weight="light">
                          Итого за {getDaysCount(selectedPeriod)} день
                        </Typography>
                      </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                        <Typography color="black" variant="h3" weight="medium">
                          31 занятие
                        </Typography>
                        <Typography className="text-sm" color="secondary" variant="span" weight="light">
                          Количество проведенных занятий
                        </Typography>
                      </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                        <Typography color="black" variant="h3" weight="medium">
                          73 часа
                        </Typography>
                        <Typography className="text-sm" color="secondary" variant="span" weight="light">
                          Количество проведенных часов
                        </Typography>
                      </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                        <Typography color="black" variant="h3" weight="medium">
                          22 урока
                        </Typography>
                        <Typography className="text-sm" color="secondary" variant="span" weight="light">
                          Количество индивидуальных занятий
                        </Typography>
                      </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                      <Typography color="black" variant="h3" weight="medium">
                        228.320₽
                      </Typography>
                      <Typography
                        className="text-sm"
                        color="secondary"
                        variant="span"
                        weight="light"
                      >
                        Итого за {getDaysCount(selectedPeriod)} день
                      </Typography>
                    </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                      <Typography color="black" variant="h3" weight="medium">
                        31 занятие
                      </Typography>
                      <Typography
                        className="text-sm"
                        color="secondary"
                        variant="span"
                        weight="light"
                      >
                        Количество проведенных занятий
                      </Typography>
                    </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                      <Typography color="black" variant="h3" weight="medium">
                        73 часа
                      </Typography>
                      <Typography
                        className="text-sm"
                        color="secondary"
                        variant="span"
                        weight="light"
                      >
                        Количество проведенных часов
                      </Typography>
                    </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                      <Typography color="black" variant="h3" weight="medium">
                        22 урока
                      </Typography>
                      <Typography
                        className="text-sm"
                        color="secondary"
                        variant="span"
                        weight="light"
                      >
                        Количество индивидуальных занятий
                      </Typography>
                    </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                      <Typography color="black" variant="h3" weight="medium">
                        9 уроков
                      </Typography>
                      <Typography
                        className="text-sm"
                        color="secondary"
                        variant="span"
                        weight="light"
                      >
                        Количество групповых занятий
                      </Typography>
                    </div>

                    <div className="bg-white rounded-[15px] shadow-xs p-4">
                      <Typography color="black" variant="h3" weight="medium">
                        12 уроков
                      </Typography>
                      <Typography
                        className="text-sm"
                        color="secondary"
                        variant="span"
                        weight="light"
                      >
                        Количество детских занятий
                      </Typography>
                    </div>
>>>>>>> origin/main
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 px-[25px] max-w-maximum mx-auto w-full py-2 bg-background z-10">
        <Button className="w-full" onClick={handleDownloadStats} size="default" variant="confirm">
          Выгрузить статистику за период
        </Button>
      </div>

      <Drawer direction="bottom" onOpenChange={setIsPeriodModalOpen} open={isPeriodModalOpen}>
        <DrawerContent className="max-h-[90vh] h-[90vh] md:max-w-maximum md:mx-auto rounded-t-2xl px-5 overflow-y-auto [&[data-vaul-drawer-direction=bottom]]:!mt-0 [&[data-vaul-drawer-direction=bottom]]:!max-h-[98vh]">
          <DrawerTitle className="sr-only">Выберете период</DrawerTitle>
          <div className="flex flex-col pt-6 items-center h-full">
            <div className="flex items-center justify-between mb-6 w-full relative">
              <div className="flex-1" />
              <Typography
                className="absolute left-1/2 transform -translate-x-1/2"
                color="primary"
                variant="p"
                weight="medium"
              >
                Выберете период
              </Typography>
              <button
                className="text-primary hover:opacity-70 active:opacity-50 transition-opacity ml-auto"
                onClick={() => setIsPeriodModalOpen(false)}
                type="button"
              >
                <X className="size-6" />
              </button>
            </div>

            <div className="flex flex-col gap-2 w-full items-center flex-1">
              <Calendar
                className="calendar-range-fix mb-4 origin-top"
                classNames={{
                  range_middle: 'rounded-none !bg-transparent',
                  today:
                    '[&_button::before]:!size-[35px] [&_button::before]:!left-0 [&_button::before]:!top-0',
                }}
                disablePastDates={false}
                mode="range"
                month={currentMonth}
                onChange={handlePeriodChange}
                onMonthChange={(month) => {
                  setCurrentMonth(month);
                }}
                value={selectedPeriod}
              />
              <Calendar
                className="calendar-range-fix mb-4 origin-top [&_.rdp-nav]:hidden"
                classNames={{
                  range_middle: 'rounded-none !bg-transparent',
                  today:
                    '[&_button::before]:!size-[35px] [&_button::before]:!left-0 [&_button::before]:!top-0',
                }}
                disablePastDates={false}
                mode="range"
                month={nextMonth}
                onChange={handlePeriodChange}
                onMonthChange={(month) => {
                  setCurrentMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1));
                }}
                value={selectedPeriod}
              />
            </div>

            <div className="px-[25px] max-w-maximum mx-auto w-full pb-6 mt-auto">
              <Button className="w-full" onClick={handleSavePeriod} size="default" variant="orange">
                Сохранить
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
