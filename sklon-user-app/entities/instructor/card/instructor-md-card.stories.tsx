// InstructorMdCard.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { InstructorMdCard } from '.';

const meta: Meta<typeof InstructorMdCard> = {
  component: InstructorMdCard,
  tags: ['autodocs'],
  title: 'Entities/Instructor/Card/Medium',
};

export default meta;
type Story = StoryObj<typeof InstructorMdCard>;

// 1. Базовая карточка
export const Default: Story = {
  args: {
    category: 'Профессионал',
    description:
      'Опытный инструктор по сноуборду с более чем восьмилетним стажем обучения. Специализируется на работе как с детьми, так и со взрослыми.',
    experienceInMonths: 96,
    imageUrl: 'https://cataas.com/cat',
    name: 'Александр Иванов',
    numberReviews: 127,
    rating: 4.8,
    sports: ['Горные лыжи'],
  },
};

// 2. Карточка с высоким рейтингом
export const HighRated: Story = {
  args: {
    category: 'Инструктор',
    description:
      'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industrys standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. ',
    experienceInMonths: 60,
    imageUrl: 'https://cataas.com/cat',
    name: 'Мария Петрова',
    numberReviews: 89,
    rating: 4.9,
    sports: ['Сноуборд'],
  },
};

// 3. Карточка эксперта
export const ExpertInstructor: Story = {
  args: {
    category: 'Эксперт',
    description:
      'It is a long established fact that a reader will be distracted by the readable content',
    experienceInMonths: 120,
    imageUrl: 'https://cataas.com/cat',
    name: 'Дмитрий Смирнов',
    numberReviews: 254,
    rating: 5,
    sports: ['Фрирайд'],
  },
};
