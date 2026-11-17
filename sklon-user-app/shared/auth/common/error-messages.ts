/**
 * Типы ошибок авторизации
 */
export type AuthErrorType =
  | 'INVALID_CREDENTIALS'
  | 'INVALID_SMS_CODE'
  | 'PHONE_REQUIRED'
  | 'PASSWORD_REQUIRED'
  | 'SMS_CODE_REQUIRED'
  | 'EMAIL_REQUIRED'
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR'
  | 'VALIDATION_ERROR'
  | 'UNKNOWN_ERROR';

/**
 * Сообщения об ошибках для пользователя
 */
export const AUTH_ERROR_MESSAGES: Record<AuthErrorType, string> = {
  EMAIL_REQUIRED: 'Введите электронную почту',
  INVALID_CREDENTIALS: 'Неверный номер телефона или пароль',
  INVALID_SMS_CODE: 'Код введен неверно',
  NETWORK_ERROR: 'Ошибка сети. Проверьте подключение к интернету',
  PASSWORD_REQUIRED: 'Введите пароль',
  PHONE_REQUIRED: 'Введите номер телефона',
  SERVER_ERROR: 'Ошибка сервера. Попробуйте позже',
  SMS_CODE_REQUIRED: 'Введите код подтверждения',
  UNKNOWN_ERROR: 'Произошла ошибка. Попробуйте снова',
  VALIDATION_ERROR: 'Проверьте правильность введенных данных',
};

/**
 * Интерфейс для ошибки авторизации
 */
export interface AuthError {
  type: AuthErrorType;
  message: string;
  originalError?: unknown;
}

/**
 * Нормализует ошибку в стандартный формат AuthError
 * @param error - Ошибка (может быть Error, string, объект)
 * @param context - Контекст ошибки (login, register, verify-phone)
 * @returns Нормализованная ошибка AuthError
 */
export function normalizeAuthError(
  error: unknown,
  context: 'login' | 'register' | 'verify-phone' = 'login',
): AuthError {
  let errorMessage = '';
  let errorType: AuthErrorType = 'UNKNOWN_ERROR';

  // Если это строка
  if (typeof error === 'string') {
    errorMessage = error;
  }
  // Если это Error
  else if (error instanceof Error) {
    errorMessage = error.message;
  }
  // Если это объект с ошибкой
  else if (error && typeof error === 'object') {
    const errorObj = error as Record<string, unknown>;

    // Пытаемся извлечь сообщение об ошибке
    if ('detail' in errorObj && errorObj.detail) {
      errorMessage = String(errorObj.detail);
    } else if ('title' in errorObj && errorObj.title) {
      errorMessage = String(errorObj.title);
    } else if ('message' in errorObj && errorObj.message) {
      errorMessage = String(errorObj.message);
    } else if ('error' in errorObj && errorObj.error) {
      errorMessage = String(errorObj.error);
    } else if ('errors' in errorObj && Array.isArray(errorObj.errors)) {
      const errors = errorObj.errors as Array<Record<string, unknown>>;
      const errorMessages = errors
        .map((err) => {
          if (typeof err === 'string') return err;
          if ('message' in err) return String(err.message);
          if ('error' in err) return String(err.error);
          return JSON.stringify(err);
        })
        .filter(Boolean);
      errorMessage = errorMessages.length > 0 ? errorMessages.join(', ') : '';
    }
  }

  // Определяем тип ошибки на основе сообщения
  const lowerMessage = errorMessage.toLowerCase();

  switch (context) {
    case 'verify-phone': {
      // Для SMS кода фильтруем сообщения о пароле
      if (
        lowerMessage.includes('парол') ||
        lowerMessage.includes('password') ||
        lowerMessage.includes('заглавн') ||
        lowerMessage.includes('uppercase') ||
        lowerMessage.includes('букв')
      ) {
        errorType = 'INVALID_SMS_CODE';
        errorMessage = AUTH_ERROR_MESSAGES.INVALID_SMS_CODE;
      } else if (
        lowerMessage.includes('код') ||
        lowerMessage.includes('неверн') ||
        lowerMessage.includes('неправильн') ||
        lowerMessage.includes('invalid') ||
        lowerMessage.includes('code')
      ) {
        errorType = 'INVALID_SMS_CODE';
        errorMessage = AUTH_ERROR_MESSAGES.INVALID_SMS_CODE;
      }

      break;
    }
    case 'register': {
      // Обработка ошибок валидации при регистрации
      if (
        lowerMessage.includes('firstname') ||
        lowerMessage.includes('имя') ||
        lowerMessage.includes('required') ||
        lowerMessage.includes('обязател')
      ) {
        // Если есть несколько ошибок, показываем общую ошибку валидации
        if (
          lowerMessage.includes('email') ||
          lowerMessage.includes('почт') ||
          lowerMessage.includes('password') ||
          lowerMessage.includes('парол')
        ) {
          errorType = 'VALIDATION_ERROR';
          errorMessage = AUTH_ERROR_MESSAGES.VALIDATION_ERROR;
        } else {
          errorType = 'VALIDATION_ERROR';
          errorMessage = 'Заполните все обязательные поля';
        }
      } else if (
        lowerMessage.includes('email') ||
        lowerMessage.includes('почт') ||
        lowerMessage.includes('неверн') ||
        lowerMessage.includes('invalid') ||
        lowerMessage.includes('формат')
      ) {
        errorType = 'VALIDATION_ERROR';
        errorMessage = 'Проверьте правильность введенных данных';
      } else if (lowerMessage.includes('password') || lowerMessage.includes('парол')) {
        // Для регистрации через SMS пароль не нужен, это ошибка валидации
        errorType = 'VALIDATION_ERROR';
        errorMessage = AUTH_ERROR_MESSAGES.VALIDATION_ERROR;
      }

      break;
    }
    case 'login': {
      if (
        lowerMessage.includes('неверн') ||
        lowerMessage.includes('неправильн') ||
        lowerMessage.includes('invalid') ||
        lowerMessage.includes('credentials')
      ) {
        errorType = 'INVALID_CREDENTIALS';
        errorMessage = AUTH_ERROR_MESSAGES.INVALID_CREDENTIALS;
      }

      break;
    }
    // No default
  }

  // Проверяем на ошибки сервера СНАЧАЛА (500 ошибки - это ошибки сервера, а не сети)
  if (
    lowerMessage.includes('server') ||
    lowerMessage.includes('500') ||
    lowerMessage.includes('сервер') ||
    lowerMessage.includes('internal server error')
  ) {
    errorType = 'SERVER_ERROR';
    errorMessage = AUTH_ERROR_MESSAGES.SERVER_ERROR;
  }
  // Проверяем на сетевые ошибки (только если это не ошибка сервера)
  else if (
    lowerMessage.includes('network') ||
    lowerMessage.includes('fetch') ||
    lowerMessage.includes('cors') ||
    lowerMessage.includes('сеть') ||
    lowerMessage.includes('failed to fetch')
  ) {
    errorType = 'NETWORK_ERROR';
    errorMessage = AUTH_ERROR_MESSAGES.NETWORK_ERROR;
  }

  // Если не определили тип, используем оригинальное сообщение или дефолтное
  if (errorType === 'UNKNOWN_ERROR' && !errorMessage) {
    errorMessage = AUTH_ERROR_MESSAGES.UNKNOWN_ERROR;
  }

  return {
    message: errorMessage,
    originalError: error,
    type: errorType,
  };
}
