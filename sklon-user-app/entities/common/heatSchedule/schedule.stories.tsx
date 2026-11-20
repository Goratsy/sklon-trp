import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui';

import type {
  HeatScheduleDay,
  HeatScheduleSlotClickPayload,
  HeatScheduleSlotStatus,
} from './helpers/schedule.types';

import { HeatScheduleGrid, HeatScheduleLegend } from './';

const meta: Meta<typeof HeatScheduleGrid> = {
  component: HeatScheduleGrid,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Entities/Common/HeatScheduleGrid',
};

export default meta;
type Story = StoryObj<typeof HeatScheduleGrid>;

// Генератор дней
const createDay = (id: string, label: string, subLabel?: string): HeatScheduleDay => ({
  id,
  label,
  slots: [],
  subLabel,
});

// Генератор слотов
const createSlot = (id: string, status: HeatScheduleSlotStatus, span = 1, label?: string) => ({
  id,
  label,
  span,
  start: '10:00',
  status,
});

function handleSlotClick(payload: HeatScheduleSlotClickPayload) {
  console.log('Слот кликнут:', payload);
}

// Временные метки
const defaultTimeLabels = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

// Пример 1: Базовое расписание
export const BasicHeatSchedule: Story = {
  args: {
    columnCount: 5,
    days: [
      {
        ...createDay('mon', 'Пн', '1 апр'),
        slots: [
          createSlot('mon-1', 'heat-more-80', 1, 'Свободно'),
          createSlot('mon-2', 'heat-40-60', 2, 'Занято'),
          null,
          createSlot('mon-4', 'heat-more-80'),
          createSlot('mon-5', 'heat-20-40'),
          null,
          createSlot('mon-7', 'heat-less-20'),
          createSlot('mon-8', 'heat-more-80'),
        ],
      },
      {
        ...createDay('tue', 'Вт', '2 апр'),
        slots: [
          null,
          createSlot('tue-2', 'heat-more-80', 3, '3 слота'),
          null,
          null,
          null,
          createSlot('tue-6', 'heat-20-40'),
          createSlot('tue-7', 'heat-more-80'),
          createSlot('tue-8', 'heat-more-80'),
        ],
      },
      {
        ...createDay('wed', 'Ср', '3 апр'),
        slots: [
          createSlot('wed-1', 'heat-40-60'),
          createSlot('wed-2', 'heat-40-60'),
          createSlot('wed-3', 'heat-40-60'),
          createSlot('wed-4', 'heat-more-80', 2),
          null,
          null,
          createSlot('wed-7', 'heat-less-20'),
          createSlot('wed-8', 'heat-less-20'),
        ],
      },
      {
        ...createDay('thu', 'Чт', '4 апр'),
        slots: [
          createSlot('thu-1', 'heat-more-80'),
          createSlot('thu-2', 'heat-more-80'),
          createSlot('thu-3', 'heat-more-80'),
          createSlot('thu-4', 'heat-more-80'),
          createSlot('thu-5', 'heat-more-80'),
          createSlot('thu-6', 'heat-more-80'),
          createSlot('thu-7', 'heat-more-80'),
          createSlot('thu-8', 'heat-more-80'),
        ],
      },
      {
        ...createDay('fri', 'Пт', '5 апр'),
        slots: [
          createSlot('fri-1', 'heat-less-20'),
          createSlot('fri-2', 'heat-less-20'),
          createSlot('fri-3', 'heat-less-20'),
          createSlot('fri-4', 'heat-less-20'),
          createSlot('fri-5', 'heat-less-20'),
          createSlot('fri-6', 'heat-less-20'),
          createSlot('fri-7', 'heat-less-20'),
          createSlot('fri-8', 'heat-less-20'),
        ],
      },
    ],
    timeLabels: defaultTimeLabels,
  },
  render: (args) => (
    <div className="p-6 max-w-4xl overflow-hidden">
      <h2 className="text-xl font-bold mb-4">Расписание занятий</h2>
      <div className="pb-[410px] overflow-auto">
        <HeatScheduleGrid {...args} />
      </div>
      <HeatScheduleLegend>
        <Button variant="ghost">Очистить</Button>
        <Button variant="confirm">Продолжить</Button>
        <Button className="col-span-2" variant="default">
          Сохранить
        </Button>
      </HeatScheduleLegend>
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
          createSlot('slot1', 'heat-more-80', 1, 'Выбрать'),
          createSlot('slot2', 'heat-more-80', 2, 'Длинный слот'),
          null,
          createSlot('slot4', 'heat-20-40', 1, 'Зарезервировано'),
          createSlot('slot5', 'heat-40-60'),
        ],
      },
      {
        ...createDay('day2', 'Завтра', '16 апр'),
        slots: [
          createSlot('slot6', 'heat-more-80'),
          createSlot('slot7', 'heat-less-20'),
          createSlot('slot8', 'heat-more-80'),
          createSlot('slot9', 'heat-more-80'),
          null,
        ],
      },
      {
        ...createDay('day3', 'Ср', '17 апр'),
        slots: [
          null,
          createSlot('slot11', 'heat-more-80'),
          createSlot('slot12', 'heat-40-60'),
          createSlot('slot13', 'heat-more-80'),
          createSlot('slot14', 'heat-20-40'),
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
        <HeatScheduleGrid {...args} onSlotClick={(val) => handleSlotClick(val)} />
        <HeatScheduleLegend>
          <Button variant="ghost">Очистить</Button>
          <Button variant="confirm">Продолжить</Button>
        </HeatScheduleLegend>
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
          createSlot('mon-1', 'heat-more-80', 3, 'Утро'),
          null,
          null,
          createSlot('mon-4', 'heat-40-60', 2, 'Обед'),
          null,
          createSlot('mon-6', 'heat-more-80', 1, 'Вечер'),
        ],
      },
      {
        ...createDay('tue', 'Вт', ''),
        slots: [
          createSlot('tue-1', 'heat-more-80', 6, 'Полный день'),
          null,
          null,
          null,
          null,
          null,
        ],
      },
      {
        ...createDay('wed', 'Ср', ''),
        slots: [
          createSlot('wed-1', 'heat-20-40', 2),
          null,
          createSlot('wed-3', 'heat-more-80', 3),
          null,
          null,
          createSlot('wed-6', 'heat-40-60', 1),
        ],
      },
      {
        ...createDay('thu', 'Чт', ''),
        slots: [
          null,
          createSlot('thu-2', 'heat-more-80', 4),
          null,
          null,
          null,
          createSlot('thu-6', 'heat-less-20', 1),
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
      <HeatScheduleGrid {...args} />
    </div>
  ),
};

// Пример 4: Недельное расписание тренера
export const TrainerWeeklyHeatSchedule: Story = {
  args: {
    columnCount: 7,
    days: [
      {
        ...createDay('mon', 'Пн', '8 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i >= 8 && i <= 10
            ? createSlot(`mon-${i}`, 'heat-40-60', 1, 'Занят')
            : createSlot(`mon-${i}`, 'heat-more-80'),
        ),
      },
      {
        ...createDay('tue', 'Вт', '9 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i === 2 || i === 6 || i === 9
            ? createSlot(`tue-${i}`, 'heat-40-60', 1, 'Индивид.')
            : createSlot(`tue-${i}`, 'heat-more-80'),
        ),
      },
      {
        ...createDay('wed', 'Ср', '10 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i >= 4 && i <= 7
            ? createSlot(`wed-${i}`, 'heat-20-40', 4, 'Группа')
            : i >= 9
              ? createSlot(`wed-${i}`, 'heat-less-20')
              : createSlot(`wed-${i}`, 'heat-more-80'),
        ),
      },
      {
        ...createDay('thu', 'Чт', '11 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i % 3 === 0
            ? createSlot(`thu-${i}`, 'heat-40-60')
            : createSlot(`thu-${i}`, 'heat-more-80'),
        ),
      },
      {
        ...createDay('fri', 'Пт', '12 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i <= 5
            ? createSlot(`fri-${i}`, 'heat-less-20')
            : createSlot(`fri-${i}`, 'heat-more-80', 1, 'Вечер'),
        ),
      },
      {
        ...createDay('sat', 'Сб', '13 апр'),
        slots: Array.from({ length: 12 }, (_, i) =>
          i >= 10 ? createSlot(`sat-${i}`, 'heat-more-80') : null,
        ),
      },
      {
        ...createDay('sun', 'Вс', '14 апр'),
        slots: Array.from({ length: 12 }, () => createSlot('sun', 'heat-less-20', 1, 'Выходной')),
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
      <HeatScheduleGrid {...args} />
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
