'use client';

import { ReactNode, useState } from 'react';

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Typography,
} from '@/shared/ui';

interface DevelopmentModalProps {
  children: ReactNode;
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
  children,
  message = 'Чат находится в разработке. Мы скоро его добавим!',

  title = 'Функция в разработке',
}: DevelopmentModalProps): React.JSX.Element | null {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Drawer onOpenChange={handleCancel} open={isDrawerOpen}>
      <DrawerTrigger onClick={() => setIsDrawerOpen(true)}>{children}</DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          footer={
            <DrawerFooter>
              <Button
                className="bg-primary text-white hover:bg-primary/90"
                onClick={handleCancel}
                size="default"
                variant="custom"
              >
                Понятно
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
            </DrawerHeader>
          }
        >
          <Typography
            className="text-center leading-relaxed"
            color="black"
            size="md"
            variant="p"
            weight="light"
          >
            {message}
          </Typography>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
}
