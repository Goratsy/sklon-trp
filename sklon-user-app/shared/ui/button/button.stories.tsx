import type { Meta, StoryObj } from '@storybook/nextjs';

import { Button } from './button';

const meta = {
  component: Button,
  title: 'Components/Button',
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'Продолжить',
    size: 'default',
    variant: 'default',
  },
};

export const Confirm: Story = {
  args: {
    children: 'Подтвердить заказ',
    size: 'default',
    variant: 'confirm',
  },
};

export const Delete: Story = {
  args: {
    children: 'Удалить бронь',
    size: 'md',
    variant: 'delete',
  },
};

export const Ghost: Story = {
  args: {
    children: 'Назад к списку',
    size: 'default',
    variant: 'ghost',
  },
};

export const Disabled: Story = {
  args: {
    children: 'Забронировано',
    disabled: true,
    size: 'default',
    variant: 'disabled',
  },
};

export const Small: Story = {
  args: {
    children: 'Фильтр',
    size: 'sm',
  },
};

export const Medium: Story = {
  args: {
    children: 'Сохранить',
    size: 'md',
  },
};

export const Large: Story = {
  args: {
    children: 'Забронировать инструктора',
    size: 'lg',
  },
};

export const IconButton: Story = {
  args: {
    children: '❤️',
    size: 'icon',
    variant: 'icon',
  },
  name: 'Icon',
};

export const ConfirmLarge: Story = {
  args: {
    children: 'Подтвердить оплату',
    size: 'lg',
    variant: 'confirm',
  },
  name: 'Confirm (Large)',
};

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <span className="mr-5">📅</span>
        Забронировать
      </>
    ),
    className: 'text-black bg-primary h-[100px] max-w-[190px]',
    size: 'custom',
    variant: 'custom',
  },
};
