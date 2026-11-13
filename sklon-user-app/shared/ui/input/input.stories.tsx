import type { Meta, StoryObj } from '@storybook/nextjs';

import { Eye, EyeOff, Mail, Search } from 'lucide-react';
import React from 'react';

import { Input } from './input';

const meta: Meta<typeof Input> = {
  argTypes: {
    disabled: { control: 'boolean' },
    placeholder: { control: 'text' },
    type: { control: 'text' },
  },
  component: Input,
  tags: ['autodocs'],
  title: 'Shared/UI/Input',
};

export default meta;
type Story = StoryObj<typeof Input>;

// 1. Поиск с иконкой
export const SearchInput: Story = {
  args: {
    icon: <Search className="h-full w-full" />,
    placeholder: 'Поиск...',
  },
};

// 2. Email поле
export const EmailInput: Story = {
  args: {
    className: '',
    placeholder: 'email@example.com',
    type: 'email',
  },
};

// 3. Пароль с переключателем видимости
export const PasswordInput: Story = {
  render: function Render() {
    const [showPassword, setShowPassword] = React.useState(false);

    return (
      <Input
        className="pl-10"
        icon={
          showPassword ? (
            <EyeOff
              className="h-full w-full text-gray-500 cursor-pointer"
              onClick={() => setShowPassword(false)}
            />
          ) : (
            <Eye
              className="h-full w-full text-gray-500 cursor-pointer"
              onClick={() => setShowPassword(true)}
            />
          )
        }
        placeholder="Введите пароль"
        type={showPassword ? 'text' : 'password'}
      />
    );
  },
};

// 4. Отключенное поле
export const DisabledInput: Story = {
  args: {
    className: 'pl-10',
    disabled: true,
    icon: <Mail className="h-full w-full text-gray-400" />,
    placeholder: 'Неактивное поле',
  },
};
