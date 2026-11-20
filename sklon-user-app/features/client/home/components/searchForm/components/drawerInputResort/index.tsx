'use client';

import { MapPin } from 'lucide-react';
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

type ResortValue = 'Архыз' | 'Роза Хутор';

export const DrawerInputResort = () => {
  const { setValue, watch } = useFormContext();

  const formResort = watch('resort') as ResortValue | undefined;
  const [localResort, setLocalResort] = useState<ResortValue | undefined>(formResort);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleSave = () => {
    if (!localResort) return;
    setValue('resort', localResort, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  return (
    <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointer"
          icon={<MapPin className="size-[17px] translate-x-px" />}
          placeholder="Курорт"
          readOnly
          value={formResort ?? ''}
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
              <DrawerTitle>Курорт</DrawerTitle>
            </DrawerHeader>
          }
        >
          <Button
            className={
              localResort === 'Архыз'
                ? 'bg-button-secondary text-white text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
                : 'bg-white text-secondary-foreground shadow-sm text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
            }
            onClick={() => setLocalResort('Архыз')}
            size="lg"
            type="button"
            variant="custom"
          >
            «Архыз»
          </Button>

          <Button
            className={
              localResort === 'Роза Хутор'
                ? 'bg-button-secondary text-white text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
                : 'bg-white text-secondary-foreground shadow-sm text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
            }
            onClick={() => setLocalResort('Роза Хутор')}
            size="lg"
            type="button"
            variant="custom"
          >
            «Роза Хутор»
          </Button>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
