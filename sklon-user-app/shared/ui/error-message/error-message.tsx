'use client';

import { AlertTriangle, X } from 'lucide-react';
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
 * Показывает треугольную иконку с восклицательным знаком справа от текста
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
        'relative flex items-center gap-3 rounded-xl border border-destructive bg-white p-4 text-sm text-black shadow-md',
        className,
      )}
      key={message}
      role="alert"
    >
      <div className="flex-1 leading-relaxed font-normal">{message}</div>
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" strokeWidth={2.5} />
        <button
          aria-label="Закрыть"
          className="rounded-lg p-1.5 transition-all cursor-pointer hover:opacity-70 active:scale-95 focus:outline-none focus:ring-2 focus:ring-destructive focus:ring-offset-1 text-destructive"
          onClick={handleClose}
          type="button"
        >
          <X className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
