import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from '@/shared/ui/button/button';

import { LessonSchedule, ScheduleSlot, ScheduleSlotStatus } from './lesson-schedule';

const timeLabels = [
  '08:00',
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
];

const createSlots = (
  dayId: string,
  overrides: Partial<Record<number, ScheduleSlotStatus>>,
  labels?: Partial<Record<number, string>>,
  spans?: Partial<Record<number, number>>,
) => {
  const total = timeLabels.length;
  const slots: Array<ScheduleSlot | null | undefined> = Array.from<ScheduleSlot | null | undefined>(
    {
      length: total,
    },
  ).fill(null);

  for (let index = 0; index < total; index += 1) {
    if (slots[index] !== undefined) {
      continue;
    }

    const spanValue = Math.max(spans?.[index] ?? 1, 1);
    const slot: ScheduleSlot = {
      end: timeLabels[Math.min(index + spanValue, total)],
      id: `${dayId}-${index}`,
      label: labels?.[index],
      span: spanValue > 1 ? spanValue : undefined,
      start: timeLabels[index],
      status: overrides[index] ?? ('unavailable' as const),
    };

    slots[index] = slot;

    if (spanValue > 1) {
      for (let offset = 1; offset < spanValue && index + offset < total; offset += 1) {
        slots[index + offset] = null;
      }
    }
  }

  return slots;
};

const createDay = (
  dayId: string,
  label: string,
  subLabel: string,
  overrides: Partial<Record<number, ScheduleSlotStatus>>,
  labels?: Partial<Record<number, string>>,
  spans?: Partial<Record<number, number>>,
) => ({
  id: dayId,
  label,
  slots: createSlots(dayId, overrides, labels, spans),
  subLabel,
});

const days = [
  createDay('2025-08-18', '18', 'Августа', {
    5: 'reserved',
    6: 'reserved',
    7: 'reserved',
    10: 'booked',
    11: 'booked',
    12: 'booked',
    13: 'booked',
  }),
  createDay('2025-08-19', '19', 'Августа', {
    12: 'booked',
    13: 'booked',
    14: 'booked',
    15: 'booked',
  }),
  createDay('2025-08-20', '20', 'Августа', {
    2: 'available',
    3: 'available',
    4: 'available',
  }),
  createDay('2025-08-21', '21', 'Августа', {
    6: 'reserved',
    7: 'reserved',
    8: 'reserved',
    9: 'reserved',
  }),
  createDay('2025-08-22', '22', 'Августа', {
    6: 'reserved',
    7: 'reserved',
    8: 'reserved',
    9: 'reserved',
  }),
  createDay('2025-08-23', '23', 'Августа', {
    10: 'booked',
    11: 'booked',
    12: 'booked',
    13: 'booked',
  }),
  createDay('2025-08-24', '24', 'Августа', {
    2: 'available',
    3: 'available',
    4: 'available',
  }),
];

const meta = {
  args: {
    days,
    footerActions: (
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button className="w-full sm:w-auto" variant="orange">
          Редактировать
        </Button>
        <Button className="w-full sm:w-auto" variant="primary">
          Назначить своего ученика
        </Button>
        <Button className="w-full sm:w-auto" variant="default">
          Шаблоны
        </Button>
      </div>
    ),
    legendItems: [
      { label: 'Свободный слот', status: 'available' },
      { label: 'Слот ученика', status: 'reserved' },
      { label: 'Забронированный вами слот', status: 'booked' },
      { label: 'Недоступный слот', status: 'unavailable' },
    ],
    timeLabels,
    title: 'Расписание',
  },
  argTypes: {
    footerActions: { control: false },
    onNext: { action: 'next' },
    onPrev: { action: 'prev' },
    onSlotClick: { action: 'slot-click' },
  },
  component: LessonSchedule,
  parameters: {
    layout: 'fullscreen',
  },
  title: 'Entities/Common/LessonSchedule',
} satisfies Meta<typeof LessonSchedule>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const spanningDays = [
  createDay(
    '2025-01-18',
    '18',
    'Января',
    {
      4: 'reserved',
      10: 'booked',
      12: 'booked',
    },
    {
      4: 'Ученица Анна',
      10: 'Семейное занятие',
    },
    {
      4: 4,
      10: 2,
      12: 3,
    },
  ),
  createDay('2025-01-19', '19', 'Января', {
    2: 'available',
    3: 'available',
    4: 'available',
  }),
  createDay('2025-01-20', '20', 'Января', {
    6: 'reserved',
    7: 'reserved',
    8: 'reserved',
  }),
];

export const WithSpanningSlots: Story = {
  args: {
    days: spanningDays,
  },
};
