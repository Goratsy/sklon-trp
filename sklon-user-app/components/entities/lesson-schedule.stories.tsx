import type { Meta, StoryObj } from "@storybook/nextjs";
import {
  LessonSchedule,
  type ScheduleSlot,
  type ScheduleSlotStatus,
} from "./lesson-schedule";
import { Button } from "@/shared/ui/button";

const timeLabels = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
];

const createSlots = (
  dayId: string,
  overrides: Partial<Record<number, ScheduleSlotStatus>>,
  labels?: Partial<Record<number, string>>,
  spans?: Partial<Record<number, number>>
) => {
  const total = timeLabels.length;
  const slots: Array<ScheduleSlot | null | undefined> = new Array(total).fill(
    undefined
  );

  for (let index = 0; index < total; index += 1) {
    if (slots[index] !== undefined) {
      continue;
    }

    const spanValue = Math.max(spans?.[index] ?? 1, 1);
    const slot: ScheduleSlot = {
      id: `${dayId}-${index}`,
      start: timeLabels[index],
      end: timeLabels[Math.min(index + spanValue, total)],
      status: overrides[index] ?? ("unavailable" as const),
      label: labels?.[index],
      span: spanValue > 1 ? spanValue : undefined,
    };

    slots[index] = slot;

    if (spanValue > 1) {
      for (
        let offset = 1;
        offset < spanValue && index + offset < total;
        offset += 1
      ) {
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
  spans?: Partial<Record<number, number>>
) => ({
  id: dayId,
  label,
  subLabel,
  slots: createSlots(dayId, overrides, labels, spans),
});

const days = [
  createDay("2025-08-18", "18", "Августа", {
    5: "reserved",
    6: "reserved",
    7: "reserved",
    10: "booked",
    11: "booked",
    12: "booked",
    13: "booked",
  }),
  createDay("2025-08-19", "19", "Августа", {
    12: "booked",
    13: "booked",
    14: "booked",
    15: "booked",
  }),
  createDay("2025-08-20", "20", "Августа", {
    2: "available",
    3: "available",
    4: "available",
  }),
  createDay("2025-08-21", "21", "Августа", {
    6: "reserved",
    7: "reserved",
    8: "reserved",
    9: "reserved",
  }),
  createDay("2025-08-22", "22", "Августа", {
    6: "reserved",
    7: "reserved",
    8: "reserved",
    9: "reserved",
  }),
  createDay("2025-08-23", "23", "Августа", {
    10: "booked",
    11: "booked",
    12: "booked",
    13: "booked",
  }),
  createDay("2025-08-24", "24", "Августа", {
    2: "available",
    3: "available",
    4: "available",
  }),
];

const meta = {
  title: "Entities/LessonSchedule",
  component: LessonSchedule,
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    onSlotClick: { action: "slot-click" },
    onPrev: { action: "prev" },
    onNext: { action: "next" },
    footerActions: { control: false },
  },
  args: {
    title: "Расписание",
    days,
    timeLabels,
    legendItems: [
      { status: "available", label: "Свободный слот" },
      { status: "reserved", label: "Слот ученика" },
      { status: "booked", label: "Забронированный вами слот" },
      { status: "unavailable", label: "Недоступный слот" },
    ],
    footerActions: (
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button variant="orange" className="w-full sm:w-auto">
          Редактировать
        </Button>
        <Button variant="primary" className="w-full sm:w-auto">
          Назначить своего ученика
        </Button>
        <Button variant="default" className="w-full sm:w-auto">
          Шаблоны
        </Button>
      </div>
    ),
  },
} satisfies Meta<typeof LessonSchedule>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const spanningDays = [
  createDay(
    "2025-01-18",
    "18",
    "Января",
    {
      4: "reserved",
      10: "booked",
      12: "booked",
    },
    {
      4: "Ученица Анна",
      10: "Семейное занятие",
    },
    {
      4: 4,
      10: 2,
      12: 3,
    }
  ),
  createDay("2025-01-19", "19", "Января", {
    2: "available",
    3: "available",
    4: "available",
  }),
  createDay("2025-01-20", "20", "Января", {
    6: "reserved",
    7: "reserved",
    8: "reserved",
  }),
];

export const WithSpanningSlots: Story = {
  args: {
    days: spanningDays,
  },
};


