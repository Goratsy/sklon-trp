'use client';

import { Timer } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { DURATIONS } from '@/features/common/instructorForms/constants';
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
  Typography,
} from '@/shared/ui';

type DrawerDurationData = number;

export const DrawerDuration = () => {
  const { setValue, watch } = useFormContext();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [localDuration, setLocalDuration] = useState<number | undefined>(undefined);

  // Получаем сохраненные значения из формы (undefined если нет)
  const formData = watch('duration') as DrawerDurationData | undefined;

  // Форматирование даты для отображения; возвращаем '' если нет даты
  const formatDisplayDate = (duration?: DrawerDurationData) => {
    if (!duration) return '';
    if (duration === 1) return `${duration} час`;
    if (duration === 2 || duration === 3 || duration === 4) return `${duration} часа`;
    if (duration === 5 || duration === 6) return `${duration} часов`;

    return `${duration} часа`;
  };

  const handleSave = () => {
    if (!localDuration) {
      setIsDrawerOpen(false);
      return;
    }

    setValue('duration', localDuration, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  const handleDurationSelect = (duration: number) => {
    setLocalDuration(duration);
  };

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointer col-span-1"
          icon={<Timer className="size-[17px] translate-x-px" />}
          placeholder="Длительность"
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
          {/* Выбор длительности */}
          <div className="px-[66px]">
            <Typography
              className="mb-[15px] mt-4 text-center"
              color="grey"
              variant="p"
              weight="light"
            >
              Длительность занятия в часах
            </Typography>

            <div className="grid grid-cols-3 gap-2.5">
              {DURATIONS.map((value) => (
                <Button
                  className={`${value === localDuration ? 'bg-button-tertiary text-white' : 'bg-white text-secondary-foreground shadow-sm'}`}
                  key={value}
                  onClick={() => handleDurationSelect(value)}
                  size="md"
                  type="button"
                  variant="custom"
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
