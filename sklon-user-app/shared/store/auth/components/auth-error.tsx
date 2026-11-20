'use client';

import { ErrorMessage } from '@/shared/ui/error-message';

interface AuthErrorProps {
  /**
   * Сообщение об ошибке
   */
  error: string | null;
  /**
   * Дополнительные CSS классы
   */
  className?: string;
  /**
   * Callback для закрытия ошибки (опционально, если не передан, компонент управляет видимостью сам)
   */
  onClose?: () => void;
}

/**
 * Компонент для отображения ошибок авторизации
 * Используется в формах входа, регистрации и подтверждения телефона
 * Является оберткой над универсальным компонентом ErrorMessage
 *
 * @param props - Свойства компонента
 * @param props.error - Сообщение об ошибке
 * @param props.className - Дополнительные CSS классы
 * @param props.onClose - Callback для закрытия ошибки (опционально)
 * @returns JSX элемент с сообщением об ошибке или null
 */
export function AuthError({ className, error, onClose }: AuthErrorProps) {
  return <ErrorMessage className={className} message={error} onClose={onClose} />;
}
