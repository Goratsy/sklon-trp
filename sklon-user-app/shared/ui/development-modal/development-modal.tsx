'use client';

import * as React from 'react';

import { Button, Drawer, DrawerContent, DrawerTitle, Typography } from '@/shared/ui';

interface DevelopmentModalProps {
  /**
   * Открыто ли модальное окно
   */
  open: boolean;
  /**
   * Обработчик закрытия модального окна
   */
  onOpenChange: (open: boolean) => void;
  /**
   * Заголовок модального окна
   */
  title?: string;
  /**
   * Текст сообщения
   */
  message?: string;
}

/**
 * Модальное окно для отображения сообщения о том, что функционал в разработке
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function DevelopmentModal({
  message = 'Чат находится в разработке. Мы скоро его добавим!',
  onOpenChange,
  open,
  title = 'Функция в разработке',
}: DevelopmentModalProps): React.JSX.Element | null {
  if (!open) {
    return null;
  }

  return (
    <Drawer direction="bottom" onOpenChange={onOpenChange} open={open}>
      <DrawerContent className="max-h-[50vh] md:max-w-md md:mx-auto" shouldDisplayCloser>
        <DrawerTitle className="sr-only">{title}</DrawerTitle>
        <div className="flex flex-col gap-6 p-6">
          <Typography
            className="text-center"
            color="black"
            size="title"
            variant="p"
            weight="medium"
          >
            {title}
          </Typography>
          <Typography
            className="text-center leading-relaxed"
            color="black"
            size="md"
            variant="p"
            weight="light"
          >
            {message}
          </Typography>
          <Button
            className="bg-primary text-white hover:bg-primary/90"
            onClick={() => onOpenChange(false)}
            size="default"
            variant="custom"
          >
            Понятно
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
