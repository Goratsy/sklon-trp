'use client';

import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Input,
} from '@/shared/ui';

type SportValue = 'Сноуборд' | 'Горные лыжи';

export const DrawerInputSport = () => {
  const { setValue, watch } = useFormContext();

  const formSport = watch('sport') as SportValue | undefined;
  const [localSport, setLocalSport] = useState<SportValue | undefined>(formSport);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleSave = () => {
    if (!localSport) return;
    setValue('sport', localSport, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointer"
          icon={<Trophy className="size-[17px] translate-x-px" />}
          placeholder="Вид спорта"
          readOnly
          value={formSport ?? ''}
        />
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          contentClassName="flex flex-col justify-center items-center gap-2.5"
          footer={
            <DrawerFooter>
              <Button onClick={handleSave}>Сохранить</Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Вид спорта</DrawerTitle>
            </DrawerHeader>
          }
        >
          <Button
            className={
              localSport === 'Сноуборд'
                ? 'bg-button-secondary text-white text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
                : 'bg-white text-secondary-foreground shadow-sm text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
            }
            onClick={() => setLocalSport('Сноуборд')}
            size="lg"
            type="button"
            variant="custom"
          >
            Сноуборд
          </Button>

          <Button
            className={
              localSport === 'Горные лыжи'
                ? 'bg-button-secondary text-white text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
                : 'bg-white text-secondary-foreground shadow-sm text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
            }
            onClick={() => setLocalSport('Горные лыжи')}
            size="lg"
            type="button"
            variant="custom"
          >
            Горные лыжи
          </Button>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
