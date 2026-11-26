import type { Meta, StoryObj } from '@storybook/nextjs';

import { QuantitiesButton } from './quantities-button';

const meta = {
  argTypes: {
    disabled: {
      control: 'boolean',
      description: 'Состояние кнопки',
    },
    isIncrement: {
      control: 'boolean',
      description: 'Тип кнопки: плюс (увеличить) или минус (уменьшить)',
    },
  },
  component: QuantitiesButton,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/UI/QuantitiesButton',
} satisfies Meta<typeof QuantitiesButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// Вариант 1: Кнопка увеличения (плюс)
export const Increment: Story = {
  args: {
    isIncrement: true,
  },
};

// Вариант 2: Кнопка уменьшения (минус)
export const Decrement: Story = {
  args: {
    isIncrement: false,
  },
};

// Вариант 3: Кнопка уменьшения disabled state
export const Disabled: Story = {
  args: {
    disabled: true,
    isIncrement: false,
  },
};
