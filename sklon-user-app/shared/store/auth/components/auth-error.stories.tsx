import type { Meta, StoryObj } from '@storybook/nextjs';

import { AUTH_ERROR_MESSAGES } from '../common/error-messages';
import { AuthError } from './auth-error';

const meta: Meta<typeof AuthError> = {
  component: AuthError,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/Auth/AuthError',
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Компонент для отображения ошибок авторизации
 * Используется в формах входа, регистрации и подтверждения телефона
 */
export const Default: Story = {
  args: {
    error: 'Неверный номер телефона или пароль',
  },
};

/**
 * Ошибка при неверном SMS коде
 */
export const InvalidSmsCode: Story = {
  args: {
    error: AUTH_ERROR_MESSAGES.INVALID_SMS_CODE,
  },
};

/**
 * Ошибка при неверных учетных данных
 */
export const InvalidCredentials: Story = {
  args: {
    error: AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS,
  },
};

/**
 * Ошибка сети
 */
export const NetworkError: Story = {
  args: {
    error: AUTH_ERROR_MESSAGES.NETWORK_ERROR,
  },
};

/**
 * Ошибка сервера
 */
export const ServerError: Story = {
  args: {
    error: AUTH_ERROR_MESSAGES.SERVER_ERROR,
  },
};

/**
 * Ошибка валидации
 */
export const ValidationError: Story = {
  args: {
    error: AUTH_ERROR_MESSAGES.VALIDATION_ERROR,
  },
};

/**
 * Состояние без ошибки (компонент не отображается)
 */
export const NoError: Story = {
  args: {
    error: null,
  },
};

/**
 * Компонент с автоматическим закрытием
 * Крестик всегда отображается и позволяет закрыть ошибку
 */
export const WithAutoClose: Story = {
  args: {
    error: AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS,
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

/**
 * Все типы ошибок
 */
export const AllErrorTypes: Story = {
  render: () => (
    <div className="space-y-4 w-96">
      <h3 className="text-lg font-semibold mb-4">Все типы ошибок авторизации:</h3>
      {Object.entries(AUTH_ERROR_MESSAGES).map(([type, message]) => (
        <AuthError error={message} key={type} />
      ))}
    </div>
  ),
};
