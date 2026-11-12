import type { Meta, StoryObj } from "@storybook/nextjs";
import { InstructorCard } from "./instructor-card";
import { Button } from "@/shared/ui/button";

const meta = {
  title: "Entities/InstructorCard",
  component: InstructorCard,
  parameters: {
    layout: "centered",
  },
  args: {
    name: "Иван Иванов",
    sport: "Сноуборд",
    category: "Детский",
    date: "21.12.2025",
    time: "08:00 – 10:30",
    location: "Канатная дорога «Лунная»",
    imageUrl: "https://cataas.com/cat",
  },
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
    name: "Иван Иванов",
    sport: "Сноуборд",
    category: "dfsdfdfssdfsdfsdffdssdffdsffdsfsdsdfsdfsdffdf",
    date: "21.12.2025",
    time: "08:00 – 10:30",
    location: "Канатная дорога «Лунная»",
    imageUrl: "https://cataas.com/cat",
  },
};
