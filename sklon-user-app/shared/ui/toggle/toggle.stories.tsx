// Toggle.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { useState } from 'react';

import { Toggle } from '../';

const meta: Meta<typeof Toggle> = {
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  component: Toggle,
  tags: ['autodocs'],
  title: 'Shared/UI/Toggle',
};

export default meta;
type Story = StoryObj<typeof Toggle>;

// 1. Базовый Toggle
export const Default: Story = {
  args: {},
};

// 2. С состоянием
export const WithState: Story = {
  render: function Render() {
    const [isOn, setIsOn] = useState(false);

    return (
      <div className="space-y-4">
        <Toggle checked={isOn} onChange={(e) => setIsOn(e.target.checked)} />
        <p className="text-sm">
          Состояние: <span className="font-medium">{isOn ? 'Включено' : 'Выключено'}</span>
        </p>
      </div>
    );
  },
};

// 3. В интерфейсе
export const InInterface: Story = {
  render: () => (
    <div className="space-y-4 w-64">
      <div className="flex items-center justify-between">
        <span className="text-sm">Уведомления</span>
        <Toggle />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm">Темная тема</span>
        <Toggle defaultChecked />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Автообновление</span>
        <Toggle disabled />
      </div>
    </div>
  ),
};
