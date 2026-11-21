'use client';

import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import {
  Button,
  Calendar,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
} from '@/shared/ui';

import { TariffsFormData } from '../../tariffs.types';

type DrawerDateData = Date;

export const DrawerInputDate = () => {
  const { setValue, watch } = useFormContext<TariffsFormData>();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [localDate, setLocalDate] = useState<Date | undefined>(undefined);

  // Получаем сохраненные значения из формы (undefined если нет)
  const formData = watch('date') as DrawerDateData | undefined;

  // Форматирование даты для отображения; возвращаем '' если нет даты
  const formatDisplayDate = (date?: DrawerDateData) => {
    if (!date) return '';

    const formattedDate = date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    return formattedDate;
  };

  const handleSave = () => {
    setValue('date', localDate ?? null, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointer col-span-1"
          icon={<CalendarDays className="size-[17px] translate-x-px" />}
          placeholder="Дата"
          readOnly
          value={formData ? formatDisplayDate(formData!) : ''}
        />
      </DrawerTrigger>

      <DrawerContent
        className="data-[vaul-drawer-direction=bottom]:max-h-[90vh] data-[vaul-drawer-direction=bottom]:mt-12"
        shouldDisplayCloser
      >
        <DrawerLayout
          contentClassName="w-[100vw]"
          footer={
            <DrawerFooter>
              <DrawerClose asChild>
                <Button onClick={handleSave}>Сохранить</Button>
              </DrawerClose>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Дата и время</DrawerTitle>
            </DrawerHeader>
          }
        >
          {/* Календарь */}
          <Calendar
            className="flex justify-center px-[45px]"
            mode="single"
            onChange={(date) => setLocalDate(date !== localDate ? (date as Date) : undefined)}
            value={localDate ?? undefined}
          />
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
