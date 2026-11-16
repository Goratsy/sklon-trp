import type { Meta, StoryObj } from '@storybook/nextjs';

import { ErrorMessage } from './error-message';

const meta: Meta<typeof ErrorMessage> = {
  component: ErrorMessage,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/UI/ErrorMessage',
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Универсальный компонент для отображения ошибок
 * Используется для отображения любых ошибок в приложении
 */
export const Default: Story = {
  args: {
    message: 'Произошла ошибка. Попробуйте снова',
  },
};

/**
 * Ошибка сети
 */
export const NetworkError: Story = {
  args: {
    message: 'Ошибка сети. Проверьте подключение к интернету',
  },
};

/**
 * Ошибка сервера
 */
export const ServerError: Story = {
  args: {
    message: 'Ошибка сервера. Попробуйте позже',
  },
};

/**
 * Ошибка загрузки данных
 */
export const LoadingError: Story = {
  args: {
    message: 'Не удалось загрузить предстоящие занятия',
  },
};

/**
 * Состояние без ошибки (компонент не отображается)
 */
export const NoError: Story = {
  args: {
    message: null,
  },
};

/**
 * Компонент с автоматическим закрытием
 * Крестик всегда отображается и позволяет закрыть ошибку
 */
export const WithAutoClose: Story = {
  args: {
    message: 'Произошла ошибка. Попробуйте снова',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Компонент автоматически управляет своей видимостью. При клике на крестик ошибка скрывается.',
      },
    },
  },
};
