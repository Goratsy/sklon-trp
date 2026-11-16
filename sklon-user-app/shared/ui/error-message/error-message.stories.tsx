import type { Meta, StoryObj } from '@storybook/nextjs';

import { ErrorMessage } from './error-message';

const meta: Meta<typeof ErrorMessage> = {
  component: ErrorMessage,
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-background p-4">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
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
 * Ошибка с требованием указать информацию
 */
export const InformationRequired: Story = {
  args: {
    message: 'Вам необходимо указать информацию',
  },
};

/**
 * Ошибка оплаты
 */
export const PaymentError: Story = {
  args: {
    message: 'Ошибка оплаты. Попробуйте еще раз',
  },
};

/**
 * Ошибка получения данных
 */
export const DataRetrievalError: Story = {
  args: {
    message: 'Ошибка получения данных. Попробуйте еще раз',
  },
};

/**
 * Несколько ошибок (пример использования в списке)
 */
export const MultipleErrors: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <ErrorMessage message="Вам необходимо указать информацию" />
      <ErrorMessage message="Ошибка оплаты. Попробуйте еще раз" />
      <ErrorMessage message="Ошибка получения данных. Попробуйте еще раз" />
    </div>
  ),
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
 * Компонент с возможностью закрытия
 * Крестик отображается только если передан onClose
 */
export const WithCloseButton: Story = {
  args: {
    message: 'Произошла ошибка. Попробуйте снова',
    onClose: () => {
      console.log('Error closed');
    },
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
