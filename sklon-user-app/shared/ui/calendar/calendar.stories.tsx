import type { Meta, StoryObj } from '@storybook/nextjs';
import type { DateRange } from 'react-day-picker';

import { useState } from 'react';

import { Calendar } from './';

const meta: Meta<typeof Calendar> = {
  argTypes: {
    mode: {
      control: 'select',
      options: ['single', 'multiple', 'range'],
    },
  },
  component: Calendar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/UI/Calendar',
};

export default meta;
type Story = StoryObj<typeof Calendar>;

// Пример 1: Одиночный выбор даты
export const SingleDate: Story = {
  args: {
    mode: 'single',
  },
  render: function Render(args) {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

    return (
      <div className="p-6 space-y-4">
        <h2 className="text-xl font-bold">Выбор даты</h2>
        <p className="text-sm text-muted-foreground">Прошедшие даты автоматически заблокированы</p>
        <Calendar
          {...args}
          className="rounded-lg"
          mode="single"
          onChange={(val) => setSelectedDate(val as Date)}
          value={selectedDate}
        />
        <div className="text-sm">
          Выбрано: {selectedDate?.toLocaleDateString('ru-RU') || 'дата не выбрана'}
        </div>
      </div>
    );
  },
};

// Пример 2: Множественный выбор дат
export const MultipleDates: Story = {
  args: {
    className: 'flex justify-center items-center',
    mode: 'multiple',
  },
  render: function Render(args) {
    const [selectedDates, setSelectedDates] = useState<Date[]>([
      new Date(),
      new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    ]);

    // Заблокируем несколько конкретных дат
    const disabledDates = [
      new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    ];

    return (
      <div className="p-6 space-y-4 max-w-lg">
        <h2 className="text-xl font-bold">Выбор нескольких дат</h2>
        <p className="text-sm text-muted-foreground">
          Выберите несколько дат для бронирования или мероприятий
        </p>
        <Calendar
          {...args}
          className={args.className}
          disabledDates={disabledDates}
          mode="multiple"
          onChange={(val) => setSelectedDates(val as Date[])}
          value={selectedDates}
        />
        <div className="space-y-2">
          <div className="text-sm font-medium">Выбрано дат: {selectedDates.length}</div>
          {selectedDates.length > 0 && (
            <div className="text-sm space-y-1">
              {selectedDates
                .toSorted((a, b) => a.getTime() - b.getTime())
                .map((date, index) => (
                  <div className="text-muted-foreground" key={index}>
                    • {date.toLocaleDateString('ru-RU')}
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    );
  },
};

// Пример 3: Выбор диапазона дат
export const RangeDate: Story = {
  args: {
    mode: 'range',
  },
  render: function Render(args) {
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
      from: new Date(),
      to: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    });

    const disabledDates = [
      new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // через 5 дней
      new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // через 10 дней
      new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // через 15 дней
    ];

    return (
      <div className="p-6 space-y-4 max-w-lg">
        <h2 className="text-xl font-bold">Выбор периода</h2>
        <p className="text-sm text-muted-foreground">Выберите начальную и конечную даты периода</p>
        <Calendar
          {...args}
          className=" rounded-lg"
          disabledDates={disabledDates}
          mode="range"
          onChange={(val) => setDateRange(val as DateRange)}
          value={dateRange}
        />
        <div className="space-y-2 text-sm">
          <div>
            <span className="font-medium">Начало: </span>
            <span className="text-muted-foreground">
              {dateRange?.from?.toLocaleDateString('ru-RU') || 'не выбрано'}
            </span>
          </div>
          <div>
            <span className="font-medium">Конец: </span>
            <span className="text-muted-foreground">
              {dateRange?.to?.toLocaleDateString('ru-RU') || 'не выбрано'}
            </span>
          </div>
          {dateRange?.from && dateRange?.to && (
            <div>
              <span className="font-medium">Длительность: </span>
              <span className="text-muted-foreground">
                {Math.ceil(
                  (dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24),
                ) + 1}{' '}
                дней
              </span>
            </div>
          )}
        </div>
      </div>
    );
  },
};

// Пример 4: Календарь с заблокированными датами
export const WithDisabledDates: Story = {
  args: {
    mode: 'single',
  },
  render: function Render(args) {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>();

    // Дополнительные заблокированные даты (будущие)
    const disabledDates = [
      new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // через 5 дней
      new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // через 10 дней
      new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // через 15 дней
    ];

    return (
      <div className="p-6 space-y-4">
        <h2 className="text-xl font-bold">Календарь с ограничениями</h2>
        <div className="text-sm space-y-1 text-muted-foreground">
          <p>• Прошедшие даты автоматически заблокированы</p>
          <p>• Три конкретные будущие даты также заблокированы</p>
        </div>
        <Calendar
          {...args}
          className=" rounded-lg"
          disabledDates={disabledDates}
          mode="single"
          onChange={(val) => setSelectedDate(val as Date)}
          value={selectedDate}
        />
        <div className="text-sm">
          <span className="font-medium">Статус: </span>
          <span className="text-muted-foreground">
            {selectedDate
              ? `Выбрана ${selectedDate.toLocaleDateString('ru-RU')}`
              : 'Дата не выбрана'}
          </span>
        </div>
      </div>
    );
  },
};
