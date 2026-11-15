import type { Meta, StoryObj } from '@storybook/nextjs';

import { InstructorReview } from './instructor-review';

const meta = {
  args: {
    daysAgo: 3,
    firstName: 'Татьяна',
    lastName: 'Антонова',
    rating: 1,
    text: 'Разочарована. Приложение вылетает при попытке оплатить занятие. Потратила время впустую — так и не удалось забронировать инструктора.',
  },
  component: InstructorReview,
  parameters: {
    layout: 'centered',
  },
  title: 'Entities/Instructor/InstructorReview',
} satisfies Meta<typeof InstructorReview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ShortText: Story = {
  args: {
    daysAgo: 1,
    firstName: 'Иван',
    lastName: 'Петров',
    rating: 5,
    text: 'Отличный инструктор!',
  },
};

export const LongText: Story = {
  args: {
    daysAgo: 3,
    firstName: 'Диана',
    lastName: 'Александрова',
    rating: 3,
    text: 'В целом удобно, можно быстро найти инструктора, но интерфейс немного запутан. Хотелось бы больше фильтров и возможность сравнивать цены. Также было бы здорово видеть отзывы других учеников перед бронированием.',
  },
};

export const Today: Story = {
  args: {
    daysAgo: 0,
    firstName: 'Мария',
    lastName: 'Смирнова',
    rating: 4,
    text: 'Хороший сервис, все работает отлично.',
  },
};

export const Yesterday: Story = {
  args: {
    daysAgo: 1,
    firstName: 'Алексей',
    lastName: 'Кузнецов',
    rating: 5,
    text: 'Прекрасный опыт!',
  },
};
