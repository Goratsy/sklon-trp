'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';

import { Button, Typography } from '@/shared/ui';

interface ScheduleInstructionModalProps {
  /**
   * Открыто ли модальное окно
   */
  open: boolean;
  /**
   * Обработчик закрытия модального окна
   */
  onOpenChange: (open: boolean) => void;
}

/**
 * Модальное окно с инструкцией по работе с расписанием
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function ScheduleInstructionModal({
  onOpenChange,
  open,
}: ScheduleInstructionModalProps): React.JSX.Element | null {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!open || !mounted) {
    return null;
  }

  const handleClose = () => {
    onOpenChange(false);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
      onClick={handleClose}
      style={{ pointerEvents: 'auto' }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/50" style={{ pointerEvents: 'auto' }} />
      
      {/* Modal Content */}
      <div
        className="relative z-10 w-full max-w-[400px] rounded-2xl bg-white overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        style={{ pointerEvents: 'auto' }}
      >
        {/* Content */}
        <div className="flex flex-col gap-4 p-5 pt-6">
          {/* Header */}
          <Typography
            className="text-center text-xl"
            color="black"
            size="title"
            variant="h3"
            weight="light"
          >
            Инструкция по работе с расписанием
          </Typography>

          {/* Instructions */}
          <div className="flex flex-col text-center gap-3">
            <Typography color="black" size="md" variant="p" weight="light">
              Для того, чтобы открыть новое время в расписании, необходимо нажать на закрытый слот.
              Затем ползунками изменить время на желаемое.
            </Typography>

            <Typography color="black" size="md" variant="p" weight="light">
              Для того, чтобы изменить уже открытое время в расписании, необходимо нажать на
              открытый слот. Затем ползунками изменить время на желаемое.
            </Typography>

            <Typography color="black" size="md" variant="p" weight="light">
              Также доступная возможность добавления шаблонов. Их можно изменить во вкладке
              «шаблоны».
            </Typography>

            <Typography color="black" size="md" variant="p" weight="light">
              Применять шаблоны доступно только в дни, когда отсутствуют брони клиентов.
            </Typography>

            <Typography color="black" size="md" variant="p" weight="light">
              Изменять уже забронированные слоты нельзя!
            </Typography>
          </div>
        </div>

        {/* Footer Button - integrated at bottom */}
        <div className="border-t border-secondary">
          <Button
            className="w-full rounded-none rounded-b-2xl"
            onClick={handleClose}
            size="default"
            variant="confirm"
          >
            Понятно
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
