// Checkbox.stories.tsx
import type { Meta, StoryObj } from '@storybook/nextjs';

import { useState } from 'react';

import { Label } from '../';
import { Checkbox } from '../';

const meta: Meta<typeof Checkbox> = {
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  component: Checkbox,
  tags: ['autodocs'],
  title: 'Shared/UI/Checkbox',
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

// 1. Базовая
export const Default: Story = {
  args: {
    id: 'checkbox-default',
  },
};

// 2. С текстом
export const WithLabel: Story = {
  render: () => (
    <div className="flex items-center space-x-2">
      <Checkbox id="terms" />
      <Label htmlFor="terms">Принять условия соглашения</Label>
    </div>
  ),
};

// 3. Отключенная
export const Disabled: Story = {
  args: {
    disabled: true,
    id: 'checkbox-disabled',
  },
};

// 4. Частично выбранная (indeterminate)
export const Indeterminate: Story = {
  render: function Render() {
    const [checked, setChecked] = useState<boolean | 'indeterminate'>('indeterminate');

    return (
      <div className="flex items-center space-x-2">
        <Checkbox checked={checked} id="indeterminate" onCheckedChange={setChecked} />
        <Label htmlFor="indeterminate">Выбрать все</Label>
      </div>
    );
  },
};

// 5. Список вариантов
export const CheckboxList: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<string[]>(['item1']);

    const items = [
      { id: 'item1', label: 'Уведомления по email' },
      { id: 'item2', label: 'SMS уведомления' },
      { id: 'item3', label: 'Push-уведомления' },
    ];

    return (
      <div className="space-y-2">
        {items.map((item) => (
          <div className="flex items-center space-x-2" key={item.id}>
            <Checkbox
              checked={selected.includes(item.id)}
              id={item.id}
              onCheckedChange={(checked) => {
                setSelected(
                  checked ? [...selected, item.id] : selected.filter((id) => id !== item.id),
                );
              }}
            />
            <Label htmlFor={item.id}>{item.label}</Label>
          </div>
        ))}
        <div className="text-sm text-muted-foreground mt-2">
          Выбрано: {selected.length} из {items.length}
        </div>
      </div>
    );
  },
};

// 6. Форма настроек
export const SettingsForm: Story = {
  render: () => (
    <div className="space-y-4 w-64">
      <h3 className="font-medium">Настройки уведомлений</h3>
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Checkbox defaultChecked id="news" />
          <Label htmlFor="news">Новости и обновления</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox id="marketing" />
          <Label htmlFor="marketing">Маркетинговые рассылки</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox defaultChecked id="security" />
          <Label htmlFor="security">Уведомления безопасности</Label>
        </div>
      </div>
    </div>
  ),
};
