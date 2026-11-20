'use client';

import type { DateRange } from 'react-day-picker';

import * as React from 'react';

import { Calendar } from '@/shared/ui';

import './template-calendar.css';

export interface TemplateCalendarProps {
  mode: 'period' | 'single';
  selectedRange?: DateRange | undefined;
  selectedDates?: Date[];
  currentMonth: Date;
  onMonthChange: (month: Date) => void;
  onDateChange: (dates: Date | Date[] | DateRange | undefined) => void;
  currentTemplateId: string;
  unavailableDates?: Date[];
}

/**
 * Компонент календаря для выбора дат установки шаблона
 * @param props - Свойства компонента
 * @returns JSX элемент календаря
 */
export function TemplateCalendar({
  currentMonth,
  mode,
  onDateChange,
  onMonthChange,
  selectedDates,
  selectedRange,
}: TemplateCalendarProps): React.JSX.Element {
  // Календарь полностью кликабельный - все даты можно выбирать и изменять
  // Недоступные даты (красные) визуально отмечены через CSS, но кликабельны

  // Убеждаемся, что для режима multiple всегда передается массив
  const calendarValue = React.useMemo(() => {
    if (mode === 'period') {
      return selectedRange;
    } else {
      // В режиме multiple всегда должен быть массив
      return Array.isArray(selectedDates) ? selectedDates : [];
    }
  }, [mode, selectedRange, selectedDates]);

  const handleDateChange = React.useCallback(
    (dates: Date | Date[] | DateRange | undefined) => {
      onDateChange(dates);
    },
    [onDateChange],
  );

  return (
    <div className="template-calendar-install w-full px-8" style={{ pointerEvents: 'auto' }}>
      <Calendar
        className="w-full"
        disablePastDates={false} // Разрешаем выбирать любые даты, включая прошлые
        mode={mode === 'period' ? 'range' : 'multiple'}
        month={currentMonth}
        onChange={handleDateChange}
        onMonthChange={onMonthChange}
        value={calendarValue}
      />
    </div>
  );
}
