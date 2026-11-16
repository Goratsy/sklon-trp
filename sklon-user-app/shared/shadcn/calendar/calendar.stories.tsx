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
    numberOfMonths: {
      control: { max: 3, min: 1, type: 'number' },
    },
    showOutsideDays: {
      control: 'boolean',
    },
    showWeekNumber: {
      control: 'boolean',
    },
  },
  component: Calendar,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/Shadcn/Calendar',
};

export default meta;
type Story = StoryObj<typeof Calendar>;

// Пример 1: Множественный выбор с русской локализацией
export const MultipleSelection: Story = {
  args: {
    formatters: {
      formatCaption: (date) =>
        date.toLocaleDateString('ru-RU', {
          month: 'long',
          year: 'numeric',
        }),
      formatWeekdayName: (date) =>
        date.toLocaleDateString('ru-RU', { weekday: 'short' }).toUpperCase(),
    },
    mode: 'multiple',
    numberOfMonths: 2,
    showOutsideDays: true,
  },
  render: function Render(args) {
    const [selectedDates, setSelectedDates] = useState<Date[]>([]);

    return (
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-2">Выбор нескольких дат</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Выберите несколько дат для бронирования или мероприятий
          </p>
        </div>

        <Calendar
          {...args}
          mode="multiple"
          onSelect={(dates) => {
            setSelectedDates(dates || []);
            console.log('Выбранные даты:', dates);
          }}
          selected={selectedDates}
        />

        <div className="mt-6 p-4 bg-muted/20 rounded-lg">
          <h3 className="font-semibold mb-2">Выбрано дат: {selectedDates.length}</h3>
          {selectedDates.length > 0 ? (
            <div className="text-sm space-y-1">
              {selectedDates
                .toSorted((a, b) => a.getTime() - b.getTime())
                .map((date, index) => (
                  <div className="flex items-center gap-2" key={index}>
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span>
                      {date.toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'long',
                        weekday: 'short',
                      })}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Даты не выбраны</p>
          )}
        </div>
      </div>
    );
  },
};

// Пример 2: Множественный выбор с ограничениями
export const MultipleSelectionWithLimits: Story = {
  args: {
    mode: 'multiple',
    numberOfMonths: 1,
  },
  render: function Render(args) {
    const [selectedDates, setSelectedDates] = useState<Date[]>([
      new Date(),
      new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    ]);

    // Заблокируем некоторые даты
    const disabledDates = [
      { dayOfWeek: [0, 6] }, // выходные
      new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // конкретная дата
    ];

    // Ограничение выбора до 5 дат
    const handleSelect = (dates: Date[] | undefined) => {
      if (dates && dates.length > 5) {
        alert('Можно выбрать не более 5 дат');
        return;
      }
      setSelectedDates(dates || []);
    };

    return (
      <div className="p-4">
        <div className="mb-4">
          <h3 className="font-bold">Выбор до 5 дат</h3>
          <p className="text-sm text-muted-foreground">* Выходные и некоторые даты заблокированы</p>
        </div>

        <Calendar
          {...args}
          disabled={disabledDates}
          formatters={{
            formatWeekdayName: (date) => date.toLocaleDateString('ru-RU', { weekday: 'narrow' }),
          }}
          mode="multiple"
          onSelect={handleSelect}
          selected={selectedDates}
        />

        <div className="mt-4 text-sm">
          <div className="flex items-center gap-4 mb-2">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm bg-destructive/20 border border-destructive"></div>
              <span>Заблокировано</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm bg-primary"></div>
              <span>Выбрано</span>
            </div>
          </div>
          <p>Выбрано: {selectedDates.length}/5 дат</p>
        </div>
      </div>
    );
  },
};

// Пример 3: Одиночный выбор с кастомной стилизацией
export const SingleSelection: Story = {
  args: {
    mode: 'single',
    showOutsideDays: false,
  },
  render: function Render(args) {
    const [date, setDate] = useState<Date | undefined>(new Date());

    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Выбор даты</h2>
        <Calendar
          {...args}
          formatters={{
            formatCaption: (date) =>
              date.toLocaleDateString('ru-RU', {
                month: 'long',
                year: 'numeric',
              }),
            formatWeekdayName: (date) => date.toLocaleDateString('ru-RU', { weekday: 'short' }),
          }}
          mode="single"
          onSelect={setDate}
          selected={date}
        />
        <div className="mt-4 p-3 bg-primary/10 rounded-md">
          <p className="font-medium">Выбранная дата:</p>
          <p className="text-lg">
            {date
              ? date.toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  weekday: 'long',
                  year: 'numeric',
                })
              : 'Дата не выбрана'}
          </p>
        </div>
      </div>
    );
  },
};

// Пример 4: Выбор диапазона дат
export const RangeSelection: Story = {
  args: {
    mode: 'range',
    numberOfMonths: 2,
    showOutsideDays: true,
  },
  render: function Render(args) {
    const [range, setRange] = useState<DateRange | undefined>({
      from: new Date(),
      to: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    });

    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Выбор периода</h2>
        <Calendar
          {...args}
          formatters={{
            formatWeekdayName: (date) =>
              date.toLocaleDateString('ru-RU', { weekday: 'short' }).slice(0, 2),
          }}
          mode="range"
          onSelect={setRange}
          selected={range}
        />

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/20 rounded-lg">
            <h3 className="font-semibold mb-2">Начало периода</h3>
            <p className="text-lg">
              {range?.from ? range.from.toLocaleDateString('ru-RU') : 'Не выбрано'}
            </p>
          </div>
          <div className="p-4 bg-muted/20 rounded-lg">
            <h3 className="font-semibold mb-2">Конец периода</h3>
            <p className="text-lg">
              {range?.to ? range.to.toLocaleDateString('ru-RU') : 'Не выбрано'}
            </p>
          </div>
        </div>

        {range?.from && range?.to && (
          <div className="mt-4 p-4 bg-primary/10 rounded-lg">
            <p className="font-medium">Длительность:</p>
            <p className="text-lg">
              {Math.ceil((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24)) + 1}{' '}
              дней
            </p>
          </div>
        )}
      </div>
    );
  },
};

// Пример 5: Календарь с заблокированными датами
export const WithDisabledDays: Story = {
  args: {
    mode: 'single',
  },
  render: function Render(args) {
    const [date, setDate] = useState<Date | undefined>(new Date());

    // Прошедшие дни + конкретные даты
    const disabledDays = [
      { from: new Date(0), to: new Date(Date.now() - 24 * 60 * 60 * 1000) }, // все прошедшие дни
      { dayOfWeek: [0, 6] }, // выходные
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // конкретная дата через неделю
      new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // через две недели
    ];

    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Календарь с ограничениями</h2>
        <div className="mb-4 space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm bg-destructive/20 border border-destructive"></div>
            <span>Прошедшие даты и выходные недоступны</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-destructive/40"></div>
            <span>Конкретные даты заблокированы</span>
          </div>
        </div>

        <Calendar
          {...args}
          disabled={disabledDays}
          formatters={{
            formatWeekdayName: (date) => date.toLocaleDateString('ru-RU', { weekday: 'short' }),
          }}
          fromDate={new Date()} // только от сегодня
          mode="single"
          onSelect={setDate}
          selected={date}
          toDate={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)} // +30 дней
        />
      </div>
    );
  },
};

// Пример 6: Календарь с номерами недель
export const WithWeekNumbers: Story = {
  args: {
    mode: 'single',
    showOutsideDays: true,
    showWeekNumber: true,
    weekStartsOn: 1, // неделя начинается с понедельника
  },
  render: function Render(args) {
    const [date, setDate] = useState<Date | undefined>(new Date());

    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Календарь с номерами недель</h2>
        <Calendar
          {...args}
          formatters={{
            formatWeekdayName: (date) => date.toLocaleDateString('ru-RU', { weekday: 'narrow' }),
            formatWeekNumberHeader: () => '№ нед.',
          }}
          mode="single"
          onSelect={setDate}
          selected={date}
        />
      </div>
    );
  },
};

// Пример 7: Календарь с разным количеством месяцев
export const MultiMonthCalendar: Story = {
  args: {
    mode: 'range',
  },
  render: function Render(args) {
    const [range, setRange] = useState<DateRange | undefined>();
    const [monthCount, setMonthCount] = useState(2);

    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Календарь с {monthCount} месяцами</h2>

        <div className="mb-4 flex gap-2">
          {[1, 2, 3].map((count) => (
            <button
              className={`px-3 py-1 rounded-md text-sm ${
                monthCount === count
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80'
              }`}
              key={count}
              onClick={() => setMonthCount(count)}
            >
              {count} месяц{count > 1 ? 'а' : ''}
            </button>
          ))}
        </div>

        <Calendar
          {...args}
          formatters={{
            formatWeekdayName: (date) =>
              date.toLocaleDateString('ru-RU', { weekday: 'short' }).slice(0, 1),
          }}
          mode="range"
          numberOfMonths={monthCount}
          onSelect={setRange}
          selected={range}
        />

        <div className="mt-4 text-sm text-muted-foreground">
          {range?.from && range?.to
            ? `Выбран период с ${range.from.toLocaleDateString('ru-RU')} по ${range.to.toLocaleDateString('ru-RU')}`
            : 'Выберите период'}
        </div>
      </div>
    );
  },
};

// Пример 8: Календарь с сегодняшней датой
export const WithTodayHighlighted: Story = {
  args: {
    mode: 'single',
  },
  render: function Render(args) {
    const [date, setDate] = useState<Date | undefined>(new Date());

    return (
      <div className="p-6">
        <h2 className="text-xl font-bold mb-4">Сегодняшняя дата выделена</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Сегодняшняя дата обведена рамкой для удобства навигации
        </p>

        <Calendar
          {...args}
          formatters={{
            formatWeekdayName: (date) => date.toLocaleDateString('ru-RU', { weekday: 'short' }),
          }}
          mode="single"
          modifiers={{
            today: new Date(),
          }}
          onSelect={setDate}
          selected={date}
        />

        <div className="mt-4 flex items-center gap-2 text-sm">
          <div className="w-3 h-3 rounded-sm border-2 border-secondary"></div>
          <span>Сегодняшняя дата</span>
        </div>
      </div>
    );
  },
};

// Пример 9: Интерактивный календарь с переключением режимов
export const InteractiveCalendar: Story = {
  args: {},
  render: function Render(args) {
    const [mode, setMode] = useState<'single' | 'multiple' | 'range'>('single');
    const [singleDate, setSingleDate] = useState<Date | undefined>();
    const [multipleDates, setMultipleDates] = useState<Date[]>([]);
    const [range, setRange] = useState<DateRange | undefined>();

    const getSelectedCount = () => {
      switch (mode) {
        case 'single': {
          return singleDate ? 1 : 0;
        }
        case 'multiple': {
          return multipleDates.length;
        }
        case 'range': {
          return range?.from && range?.to ? 2 : range?.from ? 1 : 0;
        }
        default: {
          return 0;
        }
      }
    };

    const renderSelectedInfo = () => {
      switch (mode) {
        case 'single': {
          return singleDate ? (
            <div>
              <p className="font-medium">Выбрана дата:</p>
              <p>{singleDate.toLocaleDateString('ru-RU')}</p>
            </div>
          ) : null;
        }

        case 'multiple': {
          return multipleDates.length > 0 ? (
            <div>
              <p className="font-medium">Выбрано дат: {multipleDates.length}</p>
              <div className="mt-1 text-sm">
                {multipleDates.slice(0, 3).map((date, i) => (
                  <div key={i}>{date.toLocaleDateString('ru-RU')}</div>
                ))}
                {multipleDates.length > 3 && <div>...и еще {multipleDates.length - 3}</div>}
              </div>
            </div>
          ) : null;
        }

        case 'range': {
          return range?.from ? (
            <div>
              <p className="font-medium">Выбран период:</p>
              <p>
                {range.from.toLocaleDateString('ru-RU')}
                {range.to ? ` - ${range.to.toLocaleDateString('ru-RU')}` : ' (выберите конец)'}
              </p>
            </div>
          ) : null;
        }
      }
    };

    return (
      <div className="p-6 max-w-4xl">
        <h2 className="text-xl font-bold mb-4">Интерактивный календарь</h2>

        <div className="mb-6 flex gap-2">
          <button
            className={`px-4 py-2 rounded-md ${mode === 'single' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            onClick={() => setMode('single')}
          >
            Одна дата
          </button>
          <button
            className={`px-4 py-2 rounded-md ${mode === 'multiple' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            onClick={() => setMode('multiple')}
          >
            Несколько дат
          </button>
          <button
            className={`px-4 py-2 rounded-md ${mode === 'range' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
            onClick={() => setMode('range')}
          >
            Период
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            {mode === 'single' ? (
              <Calendar
                {...args}
                formatters={{
                  formatWeekdayName: (date) =>
                    date.toLocaleDateString('ru-RU', { weekday: 'short' }),
                }}
                mode="single"
                numberOfMonths={1}
                onSelect={setSingleDate}
                selected={singleDate}
              />
            ) : mode === 'multiple' ? (
              <Calendar
                {...args}
                formatters={{
                  formatWeekdayName: (date) =>
                    date.toLocaleDateString('ru-RU', { weekday: 'short' }),
                }}
                mode="multiple"
                numberOfMonths={1}
                onSelect={(dates) => setMultipleDates(dates || [])}
                selected={multipleDates}
              />
            ) : (
              <Calendar
                {...args}
                formatters={{
                  formatWeekdayName: (date) =>
                    date.toLocaleDateString('ru-RU', { weekday: 'short' }),
                }}
                mode="range"
                numberOfMonths={1}
                onSelect={setRange}
                selected={range}
              />
            )}
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-muted/20 rounded-lg">
              <h3 className="font-semibold mb-2">Режим: {getModeName(mode)}</h3>
              <p className="text-sm text-muted-foreground mb-4">{getModeDescription(mode)}</p>
              <p className="font-medium">Выбрано элементов: {getSelectedCount()}</p>
            </div>

            <div className="p-4 bg-primary/5 rounded-lg">
              <h3 className="font-semibold mb-2">Информация о выборе</h3>
              {renderSelectedInfo() || (
                <p className="text-muted-foreground">Нет выбранных элементов</p>
              )}
            </div>

            <div className="p-4 bg-muted/10 rounded-lg">
              <h3 className="font-semibold mb-2">Легенда</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-md bg-button-tertiary"></div>
                  <span>Выбранная дата</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-md bg-button-tertiary-light"></div>
                  <span>Дата в периоде</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-sm border border-secondary"></div>
                  <span>Сегодняшняя дата</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  },
};

// Вспомогательные функции
function getModeName(mode: string): string {
  switch (mode) {
    case 'single': {
      return 'Одна дата';
    }
    case 'multiple': {
      return 'Несколько дат';
    }
    case 'range': {
      return 'Период';
    }
    default: {
      return mode;
    }
  }
}

function getModeDescription(mode: string): string {
  switch (mode) {
    case 'single': {
      return 'Выберите одну дату';
    }
    case 'multiple': {
      return 'Выберите несколько дат (клик по дате добавляет/убирает её)';
    }
    case 'range': {
      return 'Выберите начальную и конечную даты периода';
    }
    default: {
      return '';
    }
  }
}

// Пример 10: Календарь в компактном виде
export const CompactCalendar: Story = {
  args: {
    mode: 'single',
    showOutsideDays: false,
    showWeekNumber: false,
  },
  render: function Render(args) {
    const [date, setDate] = useState<Date | undefined>();

    return (
      <div className="p-4 w-64">
        <h3 className="font-semibold mb-3">Компактный календарь</h3>
        <Calendar
          {...args}
          formatters={{
            formatCaption: (date) =>
              date
                .toLocaleDateString('ru-RU', {
                  month: 'short',
                  year: '2-digit',
                })
                .replace('.', ''),
            formatWeekdayName: (date) =>
              date.toLocaleDateString('ru-RU', { weekday: 'narrow' }).slice(0, 1),
          }}
          mode="single"
          onSelect={setDate}
          selected={date}
        />
        {date && (
          <div className="mt-3 text-sm text-center text-muted-foreground">
            Выбрано: {date.toLocaleDateString('ru-RU')}
          </div>
        )}
      </div>
    );
  },
};
