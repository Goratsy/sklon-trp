'use client';

import { ReactNode, useEffect, useState } from 'react';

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
  children?: ReactNode;
  /**
   * Заголовок модального окна
   */
  title?: string;
  /**
   * Текст сообщения
   */
  message?: string;
  /**
   * Контролируемое состояние открытия модального окна
   */
  open?: boolean;
  /**
   * Обработчик изменения состояния открытия
   */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Модальное окно для отображения сообщения о том, что функционал в разработке
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function DevelopmentModal({
  children,
  message = 'Чат находится в разработке. Мы скоро его добавим!',
  onOpenChange,
  open: controlledOpen,
  title = 'Функция в разработке',
}: DevelopmentModalProps): React.JSX.Element | null {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Предотвращаем ошибки гидратации, рендерим только на клиенте
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Используем контролируемое состояние, если оно предоставлено, иначе используем внутреннее
  const isOpen = controlledOpen !== undefined ? controlledOpen : isDrawerOpen;

  const handleOpenChange = (open: boolean) => {
    if (onOpenChange) {
      onOpenChange(open);
    } else {
      setIsDrawerOpen(open);
    }
  };

  const handleCancel = () => {
    handleOpenChange(false);
  };

  // Не рендерим Drawer на сервере, чтобы избежать ошибок гидратации
  if (!mounted) {
    return children ? <>{children}</> : null;
  }

  return (
    <Drawer onOpenChange={handleOpenChange} open={isOpen}>
      {children && <DrawerTrigger onClick={() => handleOpenChange(true)}>{children}</DrawerTrigger>}

      <DrawerContent className="max-w-maximum mx-auto" shouldDisplayCloser>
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
