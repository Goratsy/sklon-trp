'use client';

import type { DateRange } from 'react-day-picker';

import React, { useMemo } from 'react';

import { Calendar as CalendarShadcn } from '@/shared/shadcn';

import {
  disabledList,
  formatCaption,
  formatWeekdayName,
  normalizedDasabledDates,
} from './calendar.helpers';

export type CalendarMode = 'single' | 'multiple' | 'range';

export type CalendarProps = {
  disabledDates?: (Date | string)[];
  mode?: CalendarMode;
  value?: Date | Date[] | DateRange | undefined;
  onChange?: (value: Date | Date[] | DateRange | undefined) => void;
  className?: string;
};

/**
 * Компонент календаря с поддержкой всех стандартных атрибутов
 * @param props - Свойства календаря
 * @param props.disabledDates - Дни (Date или ISO-строки), которые нужно дополнительно отключить
 * @param props.mode - Режим выбора даты: single (одиночный) | multiple (множенственный) | range (диапазон)
 * @param props.value - Контролируемое значение
 * @param props.onChange - Колбэк при изменении даты выбора (для контролируемого использования)
 * @returns JSX элемент календаря
 */

const Calendar: React.FC<CalendarProps> = ({
  className,
  disabledDates = [],
  mode = 'single',
  onChange,
  value,
  ...props
}) => {
  // Внутреннее состояние для неконтролируемого использования
  const [selected, setSelected] = React.useState<Date | Date[] | DateRange | undefined>(value);

  React.useEffect(() => {
    setSelected(value);
  }, [value]);

  // Нормализуем входные даты в объекты Date
  const normalizedDisabled = useMemo(() => normalizedDasabledDates(disabledDates), [disabledDates]);

  // Дни до сегодняшнего дня (исключая сегодня) нужно отключать
  const todayStart = React.useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  // Формируем массив disabled правил для react-day-picker
  const disabled = React.useMemo(
    () => disabledList(todayStart, normalizedDisabled),
    [normalizedDisabled, todayStart],
  );

  const handleSelect = React.useCallback(
    (val: Date | Date[] | DateRange | undefined) => {
      setSelected(val);
      onChange?.(val);
    },
    [onChange],
  );

  return (
    <div className={className}>
      {mode === 'single' && (
        <CalendarShadcn
          disabled={disabled}
          formatters={{ formatCaption, formatWeekdayName }}
          mode="single"
          onSelect={handleSelect}
          selected={selected as Date | undefined}
          showOutsideDays
          weekStartsOn={1}
          {...props}
        />
      )}

      {mode === 'multiple' && (
        <CalendarShadcn
          disabled={disabled}
          formatters={{ formatCaption, formatWeekdayName }}
          mode="multiple"
          onSelect={handleSelect}
          selected={selected as Date[] | undefined}
          showOutsideDays
          weekStartsOn={1}
          {...props}
        />
      )}

      {mode === 'range' && (
        <CalendarShadcn
          disabled={disabled}
          formatters={{ formatCaption, formatWeekdayName }}
          mode="range"
          onSelect={handleSelect}
          required={false}
          selected={selected as DateRange | undefined}
          showOutsideDays
          weekStartsOn={1}
          {...props}
        />
      )}
    </div>
  );
};

export default Calendar;
