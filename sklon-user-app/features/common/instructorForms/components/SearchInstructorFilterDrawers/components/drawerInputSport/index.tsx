'use client';

import { Trophy } from 'lucide-react';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { SportResponse } from '@/shared/api';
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

type SportValue = string;

export const DrawerInputSport = ({
  disabledInput,
  sports,
}: {
  sports: SportResponse[];
  disabledInput: boolean;
}) => {
  const { setValue, watch } = useFormContext();

  const formSport = watch('sport') as SportValue | null;
  const [localSport, setLocalSport] = useState<SportValue | null>(formSport);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isValueChanged = localSport !== formSport;

  const handleSave = () => {
    if (!isValueChanged) return;
    setValue('sport', localSport, { shouldValidate: true });
    setIsDrawerOpen(false);
  };

  const onLocalChange = (sport: SportValue) => {
    setLocalSport(sport === localSport ? null : sport);
  };

  const handleOpenDrawer = (open: boolean) => {
    if (!open) handleSave();
    setIsDrawerOpen(open);
  };

  return (
    <Drawer onOpenChange={handleOpenDrawer} open={isDrawerOpen}>
      <DrawerTrigger>
        <Input
          className="cursor-pointer"
          disabled={disabledInput}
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
              <Button disabled={!isValueChanged} onClick={handleSave}>
                Сохранить
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>Вид спорта</DrawerTitle>
            </DrawerHeader>
          }
        >
          {sports.map((sport) => (
            <Button
              className={
                localSport === sport.name
                  ? 'bg-button-secondary text-white text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
                  : 'bg-white text-secondary-foreground shadow-sm text-[14px] font-light w-[33vw] min-w-[150px] max-w-[250px]'
              }
              key={sport.id}
              onClick={() => onLocalChange(sport.name ?? '')}
              size="lg"
              type="button"
              variant="custom"
            >
              {sport.name}
            </Button>
          ))}
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
