// StatisticCard.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { StatisticCard } from './';

const meta: Meta<typeof StatisticCard> = {
  argTypes: {
    description: { control: 'text' },
    title: { control: 'text' },
  },
  component: StatisticCard,
  tags: ['autodocs'],
  title: 'Entities/Instructor/StatisticCard',
};

export default meta;
type Story = StoryObj<typeof StatisticCard>;

// 1. Базовая статистика
export const Default: Story = {
  args: {
    description: 'Учеников обучились за этот сезон',
    title: '154',
  },
};

// 2. Статистика с длинным описанием
export const WithLongDescription: Story = {
  args: {
    description: 'Учеников рекомендуют инструктора своим друзьям и знакомым',
    title: '98%',
  },
};

// 3. Группа карточек (дополнительный пример)
export const CardGroup: Story = {
  render: () => (
    <div className="flex flex-col gap-2.5 max-w-96">
      <StatisticCard description="Количество проведенных часов" title="73 часа" />
      <StatisticCard description="Количество проведенных занятий" title="31 занятие" />
      <StatisticCard description="Количество групповых занятий " title="9 уроков" />
      <StatisticCard description="Количество детских занятий" title="12 уроков" />
    </div>
  ),
};
