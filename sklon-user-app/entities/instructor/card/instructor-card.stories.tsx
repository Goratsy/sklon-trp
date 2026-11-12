import type { Meta, StoryObj } from "@storybook/nextjs";

import { Button } from "@/shared/ui/button/button";

import { InstructorCard } from "./instructor-card";

const meta = {
  args: {
    category: "Детский",
    date: "21.12.2025",
    imageUrl: "https://cataas.com/cat",
    location: "Канатная дорога «Лунная»",
    name: "Иван Иванов",
    sport: "Сноуборд",
    time: "08:00 – 10:30",
  },
  component: InstructorCard,
  parameters: {
    layout: "centered",
  },
  title: "Entities/InstructorCard",
} satisfies Meta<typeof InstructorCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Compact: Story = {
  args: {
    size: "compact",
  },
};

export const WithCustomAction: Story = {
  args: {
    action: (
      <Button className="w-full" variant="primary">
        Забронировать занятие
      </Button>
    ),
  },
};

export const Test: Story = {
  args: {
    category: "dfsdfdfssdfsdfsdffdssdffdsffdsfsdsdfsdfsdffdf",
    date: "21.12.2025",
    imageUrl: "https://cataas.com/cat",
    location: "Канатная дорога «Лунная»",
    name: "Иван Иванов",
    sport: "Сноуборд",
    time: "08:00 – 10:30",
  },
};
