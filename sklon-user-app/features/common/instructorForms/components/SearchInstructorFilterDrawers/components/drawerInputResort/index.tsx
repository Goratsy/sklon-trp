'use client';

import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { ResortResponse } from '@/shared/api';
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

type ResortValue = string;
const IS_FIELD_ALWAYS_DISABLED = true; // временная константа, потом убрать

export const DrawerInputResort = ({
  disabledInput,
  resorts,
}: {
  resorts: ResortResponse[];
  disabledInput: boolean;
}) => {
  const { setValue, watch } = useFormContext();

  const formResort = watch('resort') as ResortValue | null;
  const [localResort, setLocalResort] = useState<ResortValue | null>(formResort);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isValueChanged = localResort !== formResort;

  const handleSave = () => {
    if (!isValueChanged) return;
    setValue('resort', localResort, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  const onLocalChange = (resort: ResortValue) => {
    setLocalResort(resort === localResort ? null : resort);
  };

  const handleOpenDrawer = (open: boolean) => {
    if (!open) handleSave();
    setIsDrawerOpen(open);
  };

  return (
    <Drawer onOpenChange={handleOpenDrawer} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointe"
          disabled={disabledInput || IS_FIELD_ALWAYS_DISABLED}
          icon={<MapPin className="size-[17px] translate-x-px" />}
          placeholder="Курорт"
          value={formResort ?? ''}
        />
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          contentClassName="flex flex-col justify-center items-center gap-2.5"
          footer={
            <DrawerFooter>
              <Button disabled={!isValueChanged} onClick={handleSave}>
                Сохранить
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Курорт</DrawerTitle>
            </DrawerHeader>
          }
        >
          {resorts?.map((resort) => (
            <Button
              className={
                localResort === resort.name
                  ? 'bg-button-secondary text-white text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
                  : 'bg-white text-secondary-foreground shadow-sm text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
              }
              key={resort.id}
              onClick={() => onLocalChange(resort.name ?? '')}
              size="lg"
              type="button"
              variant="custom"
            >
              «{resort.name}»
            </Button>
          ))}
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
