// InstructorChart.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { InstructorChart } from './chart';

const meta: Meta<typeof InstructorChart> = {
  component: InstructorChart,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Entities/Instructor/InstructorChart',
};

export default meta;
type Story = StoryObj<typeof InstructorChart>;

// Пример 1: Стандартная неделя
export const StandardWeek: Story = {
  args: {
    className: 'w-full h-[400px] max-w-4xl',
    data: [
      { day: 'Пн', earnings: 4500, lessons: 8 },
      { day: 'Вт', earnings: 5200, lessons: 10 },
      { day: 'Ср', earnings: 3800, lessons: 6 },
      { day: 'Чт', earnings: 6100, lessons: 12 },
      { day: 'Пт', earnings: 4900, lessons: 9 },
      { day: 'Сб', earnings: 3200, lessons: 5 },
      { day: 'Вс', earnings: 2800, lessons: 4 },
    ],
  },
  render: (args) => (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Заработок за неделю</h2>
      <InstructorChart {...args} />
    </div>
  ),
};

// Пример 2: Пиковые дни (выше среднего выделены)
export const PeakDays: Story = {
  args: {
    className: 'w-full h-[400px] max-w-4xl',
    data: [
      { day: 'Пн', earnings: 2800, lessons: 5 },
      { day: 'Вт', earnings: 3100, lessons: 6 },
      { day: 'Ср', earnings: 4200, lessons: 8 },
      { day: 'Чт', earnings: 5800, lessons: 11 },
      { day: 'Пт', earnings: 7200, lessons: 14 },
      { day: 'Сб', earnings: 8500, lessons: 16 },
      { day: 'Вс', earnings: 6500, lessons: 12 },
    ],
  },
  render: (args) => (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Выходные — пик заработка</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Зеленые колонки — выше среднего, красные — ниже
      </p>
      <InstructorChart {...args} />
    </div>
  ),
};

// Пример 3: Неполная неделя
export const PartialWeek: Story = {
  args: {
    className: 'w-full h-[400px] max-w-3xl',
    data: [
      { day: 'Пн', earnings: 1500, lessons: 3 },
      { day: 'Вт', earnings: 2200, lessons: 4 },
      { day: 'Ср', earnings: 1800, lessons: 3 },
      { day: 'Чт', earnings: 2500, lessons: 5 },
    ],
  },
  render: (args) => (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Рабочие дни недели</h2>
      <InstructorChart {...args} />
    </div>
  ),
};

// Пример 4: Низкие показатели
export const LowEarnings: Story = {
  args: {
    className: 'w-full h-[350px] max-w-4xl',
    data: [
      { day: 'Пн', earnings: 800, lessons: 2 },
      { day: 'Вт', earnings: 1200, lessons: 3 },
      { day: 'Ср', earnings: 600, lessons: 1 },
      { day: 'Чт', earnings: 1500, lessons: 4 },
      { day: 'Пт', earnings: 900, lessons: 2 },
      { day: 'Сб', earnings: 500, lessons: 1 },
      { day: 'Вс', earnings: 400, lessons: 1 },
    ],
  },
  render: (args) => (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4">Неделя с низкой активностью</h2>
      <InstructorChart {...args} />
    </div>
  ),
};
