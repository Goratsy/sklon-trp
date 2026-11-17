'use client';

import type { DateRange } from 'react-day-picker';

import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { type DayData, InstructorChart } from '@/entities/instructor/chart';
import { cn } from '@/shared/lib/utils';
import { Button, Calendar, Drawer, DrawerContent, DrawerTitle, ErrorMessage, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import '../schedule/calendar.css';

// Мок данные для графика (в реальном приложении будут приходить с API)
const mockChartData: DayData[] = [
  { day: 'Пн', earnings: 5000, lessons: 3 },
  { day: 'Вт', earnings: 7500, lessons: 5 },
  { day: 'Ср', earnings: 3000, lessons: 2 },
  { day: 'Чт', earnings: 10_000, lessons: 6 },
  { day: 'Пт', earnings: 20_500, lessons: 5 },
  { day: 'Сб', earnings: 20_500, lessons: 5 },
  { day: 'Вс', earnings: 15_000, lessons: 8 },
];

type TabType = 'week' | 'period';

export function InstructorIncome() {
  const router = useRouter();
  const [chartData] = useState<DayData[]>(mockChartData);
  const [error] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('week');
  const [selectedWeek, setSelectedWeek] = useState('18.01.2026 – 25.01.2026');
  const [isPeriodModalOpen, setIsPeriodModalOpen] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<DateRange | undefined>(undefined);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const nextMonth = new Date(currentMonth);
  nextMonth.setMonth(nextMonth.getMonth() + 1);

  const totalEarnings = chartData.reduce((sum, day) => sum + day.earnings, 0);
  const daysCount = chartData.length;

  const handleDownloadStats = (): void => {
    console.log('Выгрузить статистику за неделю');
  };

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
      sessionStorage.setItem(
        'instructor-income-selected-period',
        JSON.stringify({
          from: selectedPeriod.from.toISOString(),
          to: selectedPeriod.to.toISOString(),
        }),
      );
      router.push('/instructor/income/statistics');
    }
  };

  const formatPeriod = (range: DateRange | undefined): string => {
    if (!range?.from || !range?.to) return '';
    const formatDate = (date: Date): string => {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}.${month}.${year}`;
    };
    return `${formatDate(range.from)} – ${formatDate(range.to)}`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      <div className="flex flex-1 flex-col items-center px-4 pt-4">
        <div className="w-full max-w-[400px] flex flex-col flex-1">
          <div className="flex items-center gap-4 mb-6 w-full">
            <BackLink href="/instructor" />
            <Typography className="flex-1 text-center" color="primary" variant="h2" weight="medium">
              Доходы
            </Typography>
            <div className="w-[60px]" />
          </div>

          <ErrorMessage message={error} />

          <div className="flex flex-col gap-6">
            <div className="flex gap-2">
                <Button
                  className={cn(
                    'flex-1 py-2 px-3 rounded-xl',
                    activeTab === 'week'
                      ? 'bg-primary text-white'
                      : 'bg-white border border-secondary text-primary hover:opacity-70',
                  )}
                  onClick={() => setActiveTab('week')}
                  size="custom"
                  variant="custom"
                >
                  Неделя
                </Button>
                <Button
                  className={cn(
                    'flex-1 py-2 px-3 rounded-xl',
                    activeTab === 'period'
                      ? 'bg-primary text-white'
                      : 'bg-white border border-secondary text-primary hover:opacity-70',
                  )}
                  onClick={() => {
                    setActiveTab('period');
                    if (!selectedPeriod?.from || !selectedPeriod?.to) {
                      setIsPeriodModalOpen(true);
                    }
                  }}
                  size="custom"
                  variant="custom"
                >
                  Выбранный период
                </Button>
              </div>

            {activeTab === 'week' && (
                <div className="flex flex-col gap-2 items-center">
                  <Typography className="text-center" color="black" variant="h3" weight="medium">
                    Выберете неделю
                  </Typography>
                  <Select onValueChange={setSelectedWeek} value={selectedWeek}>
                    <SelectTrigger className="w-auto min-w-[200px] [&_svg]:text-black">
                      <SelectValue placeholder="Выберите неделю" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="18.01.2026 – 25.01.2026">18.01.2026 – 25.01.2026</SelectItem>
                      <SelectItem value="11.01.2026 – 18.01.2026">11.01.2026 – 18.01.2026</SelectItem>
                      <SelectItem value="04.01.2026 – 11.01.2026">04.01.2026 – 11.01.2026</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

            {activeTab === 'period' && (
                <div className="flex flex-col gap-2 items-center">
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
                </div>
              )}

            <div className="w-full bg-white rounded-[22px] shadow-xl-dark p-5">
              <div className="flex flex-col gap-1 mb-8">
                  <Typography color="black" variant="h3" weight="medium">
                    {totalEarnings.toLocaleString('ru-RU')}₽
                  </Typography>
                  <Typography className="text-sm" color="secondary" variant="span" weight="light">
                    Итого за {daysCount} дней
                  </Typography>
                </div>
              <InstructorChart data={chartData} />
            </div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 px-[25px] max-w-md mx-auto w-full py-2 bg-background z-10">
        <Button
          className="w-full"
          onClick={handleDownloadStats}
          size="default"
          variant="confirm"
        >
          {activeTab === 'week' ? 'Выгрузить статистику за неделю' : 'Выгрузить статистику за период'}
        </Button>
      </div>

      <Drawer direction="bottom" onOpenChange={setIsPeriodModalOpen} open={isPeriodModalOpen}>
        <DrawerContent className="max-h-[90vh] h-[90vh] md:max-w-md md:mx-auto rounded-t-2xl px-5 overflow-y-auto [&[data-vaul-drawer-direction=bottom]]:!mt-0 [&[data-vaul-drawer-direction=bottom]]:!max-h-[98vh]">
          <DrawerTitle className="sr-only">Выберете период</DrawerTitle>
          <div className="flex flex-col pt-6 items-center h-full">
            <div className="flex items-center justify-between mb-6 w-full relative">
              <div className="flex-1" />
              <Typography className="absolute left-1/2 transform -translate-x-1/2" color="primary" variant="p" weight="medium">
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
                  today: '[&_button::before]:!size-[35px] [&_button::before]:!left-0 [&_button::before]:!top-0',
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
                  today: '[&_button::before]:!size-[35px] [&_button::before]:!left-0 [&_button::before]:!top-0',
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

            <div className="px-[25px] max-w-md mx-auto w-full pb-6 mt-auto">
              <Button
                className="w-full"
                onClick={handleSavePeriod}
                size="default"
                variant="orange"
              >
                Сохранить
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
