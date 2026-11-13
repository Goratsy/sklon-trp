import type { Meta, StoryObj } from '@storybook/nextjs';

import { Link } from './link';

const meta = {
  argTypes: {
    asChild: {
      control: 'boolean',
    },
    children: {
      control: 'text',
    },
    href: {
      control: 'text',
    },
  },
  component: Link,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/UI/Link',
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof Link>;

// 1. Базовая ссылка (Next.js Link)
export const Default: Story = {
  args: {
    children: 'Перейти в дашборд',
    href: '/dashboard',
  },
};

// 2. Внешняя ссылка с asChild
export const External: Story = {
  args: {
    asChild: true,
    children: 'GitHub репозиторий',
    href: 'https://github.com',
    rel: 'noopener noreferrer',
    target: '_blank',
  },
  name: 'Внешняя ссылка',
};

// 3. Ссылка с кастомными стилями
export const Styled: Story = {
  args: {
    children: 'Настройки профиля',
    className: 'font-bold text-blue-600 hover:text-blue-800',
    href: '/settings',
  },
  name: 'С кастомными стилями',
};

// 4. Ссылка в контексте (пример использования)
export const InContext: Story = {
  name: 'Пример в контексте',
  render: () => (
    <div className="max-w-sm space-y-4">
      <p>
        Это текст с{' '}
        <Link className="font-medium" href="/docs">
          ссылкой на документацию
        </Link>
        , которая поможет вам разобраться.
      </p>
      <div className="flex gap-4 pt-4">
        <Link href="/">Главная</Link>
        <Link href="/about">О нас</Link>
        <Link href="/contact">Контакты</Link>
      </div>
    </div>
  ),
};
