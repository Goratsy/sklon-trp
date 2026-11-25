'use client';

import { createPortal } from 'react-dom';

import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

interface ConfirmDialogProps {
  /** Открыт ли диалог */
  isOpen: boolean;
  /** Заголовок диалога */
  title: string;
  /** Описание/сообщение диалога */
  message: string;
  /** Текст на кнопке подтверждения */
  confirmText?: string;
  /** Текст на кнопке отмены */
  cancelText?: string;
  /** Цвет кнопки подтверждения (CSS класс или hex) */
  confirmButtonColor?: string;
  /** Цвет кнопки отмены (CSS класс или hex) */
  cancelButtonColor?: string;
  /** Функция при подтверждении */
  onConfirm: () => void;
  /** Функция при отмене */
  onCancel: () => void;
  /** Дополнительные CSS классы для контейнера */
  className?: string;
}

export default function ConfirmDialog({
  cancelButtonColor = 'text-[#6aa6ff]',
  cancelText = 'Не отменять',
  className = '',
  confirmButtonColor = 'text-destructive',
  confirmText = 'Отменить',
  isOpen,
  message,
  onCancel,
  onConfirm,
  title,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return createPortal(
    <>
      {/* Блокируем overlay Drawer */}
      <style>
        {`
                [data-vaul-drawer-wrapper] [data-slot="drawer-overlay"] {
                pointer-events: none !important;
                }
                `}
      </style>

      <div
        className={cn('fixed inset-0 z-[10001] flex items-center justify-center p-4', className)}
        // Гарантируем, что события клика не проходят сквозь модалку к дроверу под ней
        style={{ pointerEvents: 'auto' }}
      >
        {/* Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/50"
          onClick={onCancel}
          style={{ pointerEvents: 'auto' }}
        />

        {/* Dialog */}
        <div
          className="relative z-10 w-full max-w-[320px] bg-white overflow-hidden rounded-[14px]"
          style={{ pointerEvents: 'auto' }}
        >
          <div className="p-4">
            <Typography
              className="text-center text-[17px] leading-[22px] font-ga mb-0.5"
              color="black"
              size="title"
              variant="p"
              weight="medium"
            >
              {title}
            </Typography>

            <Typography
              className="text-center px-[5%]"
              color="black"
              size="md"
              variant="p"
              weight="light"
            >
              {message}
            </Typography>
          </div>

          <div className="flex border-t border-secondary">
            <button
              className={cn(
                'flex-1 rounded-none border-r border-secondary bg-transparent py-[11px] text-center text-[17px] leading-[22px] font-medium duration-200 ease-in-out hover:opacity-70 active:opacity-50',
                cancelButtonColor,
              )}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCancel();
              }}
              type="button"
            >
              {cancelText}
            </button>

            <button
              className={cn(
                'flex-1 rounded-none border-r border-secondary bg-transparent py-[11px] text-center text-[17px] leading-[22px] font-medium duration-200 ease-in-out hover:opacity-70 active:opacity-50',
                confirmButtonColor,
              )}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onConfirm();
              }}
              type="button"
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
