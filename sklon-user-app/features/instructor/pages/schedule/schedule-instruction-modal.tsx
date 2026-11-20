'use client';

import * as React from 'react';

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
}: ScheduleInstructionModalProps): React.JSX.Element {
  return (
    <Drawer onOpenChange={onOpenChange} open={open}>
      <DrawerContent className="max-w-maximum mx-auto" shouldDisplayCloser>
        <DrawerLayout
          footer={
            <DrawerFooter>
              <Button
                className="bg-primary text-white hover:bg-primary/90"
                onClick={() => onOpenChange(false)}
                size="default"
                variant="custom"
              >
                Понятно
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Инструкция по работе с расписанием</DrawerTitle>
            </DrawerHeader>
          }
        >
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
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
}
