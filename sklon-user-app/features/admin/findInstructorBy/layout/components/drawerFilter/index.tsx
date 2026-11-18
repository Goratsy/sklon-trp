'use client';

import { Funnel } from 'lucide-react';
import { FC, useState } from 'react';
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
  Label,
} from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerFilterProps } from '../../findInstructorBy.types';
import { DrawerInputDate } from './components/drawerInputDate';
import { DrawerInputResort } from './components/drawerInputResort';
import { DrawerInputSport } from './components/drawerInputSport';
import { DrawerInputStudent } from './components/drawerInputStudent';

export const DrawerFilter: FC<DrawerFilterProps> = ({ updateFilter }) => {
  const { register } = useFormContext();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleSave = () => {
    // TODO сделать
    updateFilter();
    setIsDrawerOpen(false);
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Drawer direction="right" onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger>
        <Funnel
          className="size-5 mx-5 mr-2.5 shrink-0 cursor-pointer duration-200 ease-in-out hover:opacity-70 active:opacity-50"
          color="var(--color-link)"
        />
      </DrawerTrigger>

      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-screen data-[vaul-drawer-direction=right]:w-screen block">
        <DrawerLayout
          className="max-h-screen"
          contentClassName="relative pb-[100px] pt-0 w-full flex flex-col gap-2.5"
          footer={
            <DrawerFooter className="fixed bottom-2 left-1/2 -translate-x-1/2 w-full">
              <Button onClick={handleSave}>Сохранить</Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle className="block font-nl text-[16px] pt-top">Фильтры</DrawerTitle>
              <BackLink onClick={handleCancel} />
            </DrawerHeader>
          }
        >
          <div className="flex flex-col gap-[15px]">
            <div>
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample1">
                ФИО инструктора
              </Label>
              <Input
                {...register('fullNameInstructor')}
                id="sample1"
                placeholder="Введите ФИО инструктора"
              />
            </div>

            <div>
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample2">
                ФИО клиента
              </Label>
              <Input
                {...register('fullNameStudent')}
                id="sample2"
                placeholder="Введите ФИО клиента"
              />
            </div>

            <div>
              <Label className="pl-[15px] pb-[5px]" htmlFor="sample3">
                Номер бронирования
              </Label>
              <Input
                {...register('bookingNumber')}
                id="sample3"
                placeholder="Введите номер бронирования"
              />
            </div>
          </div>

          <DrawerInputDate />
          <DrawerInputResort />
          <div className="flex gap-2.5">
            <DrawerInputSport />
            <DrawerInputStudent />
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
