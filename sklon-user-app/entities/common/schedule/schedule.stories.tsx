import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui';

import type {
  ScheduleDay,
  ScheduleSlotClickPayload,
  ScheduleSlotStatus,
} from './helpers/schedule.types';

import { ScheduleGrid, ScheduleLegend } from './';

const meta: Meta<typeof ScheduleGrid> = {
  component: ScheduleGrid,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Entities/Common/ScheduleGrid',
};

export default meta;
type Story = StoryObj<typeof ScheduleGrid>;

// Генератор дней
const createDay = (id: string, label: string, subLabel?: string): ScheduleDay => ({
  id,
  label,
  slots: [],
  subLabel,
});

// Генератор слотов
const createSlot = (id: string, status: ScheduleSlotStatus, span = 1, label?: string) => ({
  id,
  label,
  span,
  start: '10:00',
  status,
});

function handleSlotClick(payload: ScheduleSlotClickPayload) {
  console.log('Слот кликнут:', payload);
}

// Временные метки
const defaultTimeLabels = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

// Пример 1: Базовое расписание
export const BasicSchedule: Story = {
  args: {
    columnCount: 5,
    days: [
      {
        ...createDay('mon', 'Пн', '1 апр'),
        slots: [
          createSlot('mon-1', 'available', 1, 'Свободно'),
          createSlot('mon-2', 'booked', 2, 'Занято'),
          null,
          createSlot('mon-4', 'available'),
          createSlot('mon-5', 'reserved'),
          null,
          createSlot('mon-7', 'unavailable'),
          createSlot('mon-8', 'available'),
        ],
      },
      {
        ...createDay('tue', 'Вт', '2 апр'),
        slots: [
          null,
          createSlot('tue-2', 'available', 3, '3 слота'),
          null,
          null,
          null,
          createSlot('tue-6', 'reserved'),
          createSlot('tue-7', 'available'),
          createSlot('tue-8', 'available'),
        ],
      },
      {
        ...createDay('wed', 'Ср', '3 апр'),
        slots: [
          createSlot('wed-1', 'booked'),
          createSlot('wed-2', 'booked'),
          createSlot('wed-3', 'booked'),
          createSlot('wed-4', 'available', 2),
          null,
          null,
          createSlot('wed-7', 'unavailable'),
          createSlot('wed-8', 'unavailable'),
        ],
      },
      {
        ...createDay('thu', 'Чт', '4 апр'),
        slots: [
          createSlot('thu-1', 'available'),
          createSlot('thu-2', 'available'),
          createSlot('thu-3', 'available'),
          createSlot('thu-4', 'available'),
          createSlot('thu-5', 'available'),
          createSlot('thu-6', 'available'),
          createSlot('thu-7', 'available'),
          createSlot('thu-8', 'available'),
        ],
      },
      {
        ...createDay('fri', 'Пт', '5 апр'),
        slots: [
          createSlot('fri-1', 'unavailable'),
          createSlot('fri-2', 'unavailable'),
          createSlot('fri-3', 'unavailable'),
          createSlot('fri-4', 'unavailable'),
          createSlot('fri-5', 'unavailable'),
          createSlot('fri-6', 'unavailable'),
          createSlot('fri-7', 'unavailable'),
          createSlot('fri-8', 'unavailable'),
        ],
      },
    ],
    timeLabels: defaultTimeLabels,
  },
  render: (args) => (
    <div className="p-6 max-w-4xl overflow-hidden">
      <h2 className="text-xl font-bold mb-4">Расписание занятий</h2>
      <div className="pb-[410px] overflow-auto">
        <ScheduleGrid {...args} />
      </div>
      <ScheduleLegend>
        <Button variant="ghost">Очистить</Button>
        <Button variant="confirm">Продолжить</Button>
        <Button className="col-span-2" variant="default">
          Сохранить
        </Button>
      </ScheduleLegend>
    </div>
  ),
};

// Пример 2: Расписание с обработкой кликов
export const WithSlotClicks: Story = {
  args: {
    columnCount: 3,
    days: [
      {
        ...createDay('day1', 'Сегодня', '15 апр'),
        slots: [
          createSlot('slot1', 'available', 1, 'Выбрать'),
          createSlot('slot2', 'available', 2, 'Длинный слот'),
          null,
          createSlot('slot4', 'reserved', 1, 'Зарезервировано'),
          createSlot('slot5', 'booked'),
        ],
      },
      {
        ...createDay('day2', 'Завтра', '16 апр'),
        slots: [
          createSlot('slot6', 'available'),
          createSlot('slot7', 'unavailable'),
          createSlot('slot8', 'available'),
          createSlot('slot9', 'available'),
          null,
        ],
      },
      {
        ...createDay('day3', 'Ср', '17 апр'),
        slots: [
          null,
          createSlot('slot11', 'available'),
          createSlot('slot12', 'booked'),
          createSlot('slot13', 'available'),
          createSlot('slot14', 'reserved'),
        ],
      },
    ],
    timeLabels: ['08:00', '09:00', '10:00', '11:00', '12:00'],
  },
  render: (args) => {
    return (
      <div className="p-6 max-w-3xl">
        <h2 className="text-xl font-bold mb-4">Выбор времени для записи</h2>
        <p className="text-sm text-muted-foreground mb-4">Кликните на свободный слот для записи</p>
        <ScheduleGrid {...args} onSlotClick={(val) => handleSlotClick(val)} />
        <ScheduleLegend>
          <Button variant="ghost">Очистить</Button>
          <Button variant="confirm">Продолжить</Button>
        </ScheduleLegend>
      </div>
    );
  },
};

// Пример 3: Длинные слоты (span > 1)
export const WithLongSlots: Story = {
  args: {
    columnCount: 4,
    days: [
      {
        ...createDay('mon', 'Пн', ''),
        slots: [
          createSlot('mon-1', 'available', 3, 'Утро'),
          null,
          null,
          createSlot('mon-4', 'booked', 2, 'Обед'),
          null,
          createSlot('mon-6', 'available', 1, 'Вечер'),
        ],
      },
      {
        ...createDay('tue', 'Вт', ''),
        slots: [createSlot('tue-1', 'available', 6, 'Полный день'), null, null, null, null, null],
      },
      {
        ...createDay('wed', 'Ср', ''),
        slots: [
          createSlot('wed-1', 'reserved', 2),
          null,
          createSlot('wed-3', 'available', 3),
          null,
          null,
          createSlot('wed-6', 'booked', 1),
        ],
      },
      {
        ...createDay('thu', 'Чт', ''),
        slots: [
          null,
          createSlot('thu-2', 'available', 4),
          null,
          null,
          null,
          createSlot('thu-6', 'unavailable', 1),
        ],
      },
    ],
    timeLabels: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00'],
  },
  render: (args) => (
    <div className="p-6 max-w-4xl">
      <h2 className="text-xl font-bold mb-4">Расписание с длинными слотами</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Слоты могут занимать несколько временных интервалов
      </p>
      <ScheduleGrid {...args} />
    </div>
  ),
};

// Пример 4: Недельное расписание тренера
export const TrainerWeeklySchedule: Story = {
  args: {
    columnCount: 7,
    days: [
      {
        ...createDay('mon', 'Пн', '8 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i >= 8 && i <= 10
            ? createSlot(`mon-${i}`, 'booked', 1, 'Занят')
            : createSlot(`mon-${i}`, 'available'),
        ),
      },
      {
        ...createDay('tue', 'Вт', '9 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i === 2 || i === 6 || i === 9
            ? createSlot(`tue-${i}`, 'booked', 1, 'Индивид.')
            : createSlot(`tue-${i}`, 'available'),
        ),
      },
      {
        ...createDay('wed', 'Ср', '10 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i >= 4 && i <= 7
            ? createSlot(`wed-${i}`, 'reserved', 4, 'Группа')
            : i >= 9
              ? createSlot(`wed-${i}`, 'unavailable')
              : createSlot(`wed-${i}`, 'available'),
        ),
      },
      {
        ...createDay('thu', 'Чт', '11 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i % 3 === 0 ? createSlot(`thu-${i}`, 'booked') : createSlot(`thu-${i}`, 'available'),
        ),
      },
      {
        ...createDay('fri', 'Пт', '12 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i <= 5
            ? createSlot(`fri-${i}`, 'unavailable')
            : createSlot(`fri-${i}`, 'available', 1, 'Вечер'),
        ),
      },
      {
        ...createDay('sat', 'Сб', '13 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i >= 10 ? createSlot(`sat-${i}`, 'available') : null,
        ),
      },
      {
        ...createDay('sun', 'Вс', '14 апр'),
        slots: Array.from({ length: 12 }, () => createSlot('sun', 'unavailable', 1, 'Выходной')),
      },
    ],
    timeLabels: [
      '08:00',
      '09:00',
      '10:00',
      '11:00',
      '12:00',
      '13:00',
      '14:00',
      '15:00',
      '16:00',
      '17:00',
      '18:00',
      '19:00',
    ],
  },
  render: (args) => (
    <div className="p-4 max-w-7xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Расписание тренера на неделю</h2>
        <p className="text-sm text-muted-foreground mt-2">8-14 апреля 2024 • Все временные слоты</p>
      </div>
      <ScheduleGrid {...args} />
      <div className="mt-6 flex gap-4 text-sm">
        <div className="flex s-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500"></div>
          <span>Свободно</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-blue-500"></div>
          <span>Зарезервировано</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500"></div>
          <span>Занято</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-gray-300"></div>
          <span>Недоступно</span>
        </div>
      </div>
    </div>
  ),
};
