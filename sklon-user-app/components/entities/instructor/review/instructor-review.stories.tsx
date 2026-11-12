import type { Meta, StoryObj } from "@storybook/nextjs";
import { InstructorReview } from "./instructor-review";

const meta = {
  title: "Entities/InstructorReview",
  component: InstructorReview,
  parameters: {
    layout: "centered",
  },
  args: {
    firstName: "Татьяна",
    lastName: "Антонова",
    daysAgo: 3,
    rating: 1,
    text: "Разочарована. Приложение вылетает при попытке оплатить занятие. Потратила время впустую — так и не удалось забронировать инструктора.",
  },
} satisfies Meta<typeof InstructorReview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ShortText: Story = {
  args: {
    firstName: "Иван",
    lastName: "Петров",
    daysAgo: 1,
    rating: 5,
    text: "Отличный инструктор!",
  },
};

export const LongText: Story = {
  args: {
    firstName: "Диана",
    lastName: "Александрова",
    daysAgo: 3,
    rating: 3,
    text: "В целом удобно, можно быстро найти инструктора, но интерфейс немного запутан. Хотелось бы больше фильтров и возможность сравнивать цены. Также было бы здорово видеть отзывы других учеников перед бронированием.",
  },
};

export const Today: Story = {
  args: {
    firstName: "Мария",
    lastName: "Смирнова",
    daysAgo: 0,
    rating: 4,
    text: "Хороший сервис, все работает отлично.",
  },
};

export const Yesterday: Story = {
  args: {
    firstName: "Алексей",
    lastName: "Кузнецов",
    daysAgo: 1,
    rating: 5,
    text: "Прекрасный опыт!",
  },
};

