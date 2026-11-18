// InstructorLgCard.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { InstructorLgCard } from '.';

const meta: Meta<typeof InstructorLgCard> = {
  argTypes: {
    action: { action: 'clicked' },
  },
  component: InstructorLgCard,
  tags: ['autodocs'],
  title: 'Entities/Instructor/Card/Large',
};

export default meta;
type Story = StoryObj<typeof InstructorLgCard>;

// 1. Базовая карточка
export const Default: Story = {
  args: {
    action: () => console.log('Перейти в чат с Александром'),
    category: 'Профессионал',
    date: '15 декабря 2024',
    imageUrl: 'https://cataas.com/cat',
    location: 'Станция «Вершина», кафе «Эдельвейс»',
    name: 'Александр Иванов',
    numberReviews: 127,
    rating: 4.8,
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Горные лыжи',
    time: '10:00 - 12:00',
  },
};

// 2. Карточка с высоким рейтингом
export const HighRated: Story = {
  args: {
    action: () => console.log('Перейти в чат с Марией'),
    category: 'Инструктор',
    date: 'Завтра',
    imageUrl: 'https://cataas.com/cat',
    location: 'Отель «Гранд», лобби',
    name: 'Мария Петрова',
    numberReviews: 89,
    rating: 4.9,
    resort: 'Красная Поляна',
    sport: 'Сноуборд',
    studentName: 'Василий Пупкин',
    time: '11:00 - 13:00',
  },
};

// 3. Карточка эксперта
export const ExpertInstructor: Story = {
  args: {
    action: () => console.log('Перейти в чат с Дмитрием'),
    category: 'Эксперт',
    date: '20-25 декабря 2024',
    imageUrl: 'https://cataas.com/cat',
    location: 'Горная база «Эльбрус»',
    name: 'Дмитрий Смирнов',
    numberReviews: 254,
    rating: 5,
    resort: 'Домбай',
    sport: 'Фрирайд',
    time: '09:00 - 16:00',
  },
};
