// InstructorSmCard.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { InstructorSmCard } from '.';

const meta: Meta<typeof InstructorSmCard> = {
  component: InstructorSmCard,
  tags: ['autodocs'],
  title: 'Entities/Instructor/Card/Small',
};

export default meta;
type Story = StoryObj<typeof InstructorSmCard>;

// 1. Базовая карточка
export const Default: Story = {
  args: {
    date: '15 декабря 2024',
    imageUrl: 'https://cataas.com/cat',
    location: 'Станция «Вершина», кафе «Эдельвейс»',
    name: 'Александр Иванов',
    resort: 'Горнолыжный курорт «Солнечная долина»',
    time: '10:00 - 12:00',
  },
};

// 2. Карточка с высоким рейтингом
export const HighRated: Story = {
  args: {
    date: 'Завтра',
    imageUrl: 'https://cataas.com/cat',
    location: 'Отель «Гранд», лобби',
    name: 'Мария Петрова',

    resort: 'Красная Поляна',
    time: '11:00 - 13:00',
  },
};

// 3. Карточка эксперта
export const ExpertInstructor: Story = {
  args: {
    date: '20-25 декабря 2024',
    imageUrl: 'https://cataas.com/cat',
    location: 'Горная база «Эльбрус»',
    name: 'Дмитрий Смирнов',
    resort: 'Домбай',
    time: '09:00 - 16:00',
  },
};
