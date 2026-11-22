'use client';

import { AlertTriangle } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  Typography,
} from '@/shared/ui';

interface ErrorModalProps {
  /**
   * Сообщение об ошибке
   */
  message: string;
  /**
   * Заголовок модального окна
   */
  title?: string;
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
 * Модальное окно для отображения ошибок
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function ErrorModal({
  message,
  onOpenChange,
  open: controlledOpen,
  title = 'Ошибка',
}: ErrorModalProps): React.JSX.Element | null {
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

  const handleClose = () => {
    handleOpenChange(false);
  };

  // Не рендерим Drawer на сервере, чтобы избежать ошибок гидратации
  if (!mounted) {
    return null;
  }

  return (
    <Drawer onOpenChange={handleOpenChange} open={isOpen}>
      <DrawerContent className="max-w-maximum mx-auto" shouldDisplayCloser>
        <DrawerLayout
          footer={
            <DrawerFooter>
              <Button
                className="bg-primary text-white hover:bg-primary/90"
                onClick={handleClose}
                size="default"
                variant="custom"
              >
                Понятно
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" strokeWidth={2.5} />
                {title}
              </DrawerTitle>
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
