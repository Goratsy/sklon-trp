'use client';

import { X } from 'lucide-react';
import { useState } from 'react';

import { cn } from '@/shared/lib/utils';

interface ErrorMessageProps {
  /**
   * Сообщение об ошибке
   */
  message: string | null;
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
 * Универсальный компонент для отображения ошибок
 * Используется для отображения любых ошибок в приложении
 * Автоматически показывает крестик для закрытия
 *
 * @param props - Свойства компонента
 * @param props.message - Сообщение об ошибке
 * @param props.className - Дополнительные CSS классы
 * @param props.onClose - Callback для закрытия ошибки (опционально)
 * @returns JSX элемент с сообщением об ошибке или null
 */
export function ErrorMessage({ className, message, onClose }: ErrorMessageProps) {
  const [isVisible, setIsVisible] = useState(true);

  // Если ошибки нет или компонент скрыт, не рендерим
  if (!message || !isVisible) {
    return null;
  }

  const handleClose = (): void => {
    setIsVisible(false);
    // Если передан внешний callback, вызываем его
    if (onClose) {
      onClose();
    }
  };

  return (
    <div
      className={cn(
        'relative rounded-xl p-4 text-sm shadow-md bg-button-delete text-destructive',
        className,
      )}
      key={message}
      role="alert"
    >
      <div className="pr-8 leading-relaxed font-normal">{message}</div>
      <button
        aria-label="Закрыть"
        className="absolute right-2 top-2 rounded-lg p-1.5 transition-all hover:opacity-70 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 text-destructive"
        onClick={handleClose}
        type="button"
      >
        <X className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}
