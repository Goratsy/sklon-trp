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
  month?: Date;
  onMonthChange?: (month: Date) => void;
  disablePastDates?: boolean; // Опция для отключения автоматической блокировки прошлых дат
  classNames?: React.ComponentProps<typeof CalendarShadcn>['classNames'];
  disableArrowPastMonth?: boolean;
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

export const Calendar: React.FC<CalendarProps> = ({
  className,
  classNames,
  disableArrowPastMonth = true,
  disabledDates = [],
  disablePastDates = true, // По умолчанию блокируем прошлые даты
  mode = 'single',
  month,
  onChange,
  onMonthChange,
  value,
  ...props
}) => {
  // Внутреннее состояние для неконтролируемого использования
  const [selected, setSelected] = React.useState<Date | Date[] | DateRange | undefined>(value);

  React.useEffect(() => {
    // Обновляем состояние при изменении value или mode
    if (mode === 'multiple') {
      // В режиме multiple всегда ожидаем массив
      if (Array.isArray(value)) {
        setSelected(value);
      } else {
        // При смене режима сбрасываем на пустой массив, а не undefined
        setSelected([]);
      }
    } else if (mode === 'range') {
      // В режиме range ожидаем DateRange
      if (
        value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        'from' in (value as DateRange)
      ) {
        setSelected(value as DateRange);
      } else {
        setSelected(undefined);
      }
    } else {
      // В режиме single ожидаем Date
      if (
        value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        !('from' in (value as DateRange))
      ) {
        setSelected(value as Date);
      } else {
        setSelected(undefined);
      }
    }
  }, [value, mode]);

  // Нормализуем входные даты в объекты Date
  const normalizedDisabled = useMemo(() => normalizedDasabledDates(disabledDates), [disabledDates]);

  // Дни до сегодняшнего дня (исключая сегодня) нужно отключать, только если disablePastDates = true
  const todayStart = React.useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  // Формируем массив disabled правил для react-day-picker
  const disabled = React.useMemo(() => {
    if (disablePastDates) {
      return disabledList(todayStart, normalizedDisabled);
    }
    // Если disablePastDates = false, блокируем только явно указанные disabledDates
    return disabledList(null, normalizedDisabled);
  }, [disablePastDates, normalizedDisabled, todayStart]);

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
          classNames={classNames}
          disableArrowPastMonth={disableArrowPastMonth}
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
          classNames={classNames}
          disableArrowPastMonth={disableArrowPastMonth}
          disabled={disabled}
          formatters={{ formatCaption, formatWeekdayName }}
          mode="multiple"
          month={month}
          onMonthChange={onMonthChange}
          onSelect={handleSelect}
          selected={Array.isArray(selected) ? selected : []}
          showOutsideDays
          weekStartsOn={1}
          {...props}
        />
      )}

      {mode === 'range' && (
        <CalendarShadcn
          classNames={classNames}
          disableArrowPastMonth={disableArrowPastMonth}
          disabled={disabled}
          formatters={{ formatCaption, formatWeekdayName }}
          mode="range"
          month={month}
          onMonthChange={onMonthChange}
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
