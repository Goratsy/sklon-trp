'use client';

import { ComponentProps, FC, useState } from 'react';
import { Drawer as DrawerPrimitive } from 'vaul';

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
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerOrder } from './components/drawerOrder';

type DrawerVenueProps = ComponentProps<typeof DrawerPrimitive.Root> & {};

export const DrawerVenue: FC<DrawerVenueProps> = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Drawer direction="right" onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
      <DrawerTrigger asChild>
        <Button variant="confirm">Продолжить</Button>
      </DrawerTrigger>

      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-screen data-[vaul-drawer-direction=right]:w-screen block">
        <DrawerLayout
          className="max-h-screen"
          contentClassName="relative pb-[100px] pt-0 w-full flex flex-col gap-2.5"
          footer={
            <DrawerFooter className="fixed bottom-2 gap-0 left-1/2 -translate-x-1/2 w-full">
              <Typography className="text-center" color="destructive" variant="p">
                *Место встречи можно будет изменить
              </Typography>
              <div className="flex gap-2.5 mt-5">
                <Button variant="ghost">Карта курорта</Button>
                <DrawerOrder />
              </div>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="pb-8 px-0 pt-0">
              <div className="relative mt-top">
                <DrawerTitle className="relative block font-nl text-[16px]">
                  Место встречи
                </DrawerTitle>
                <BackLink className="absolute left-0 -top-0.5" onClick={handleCancel} />
              </div>
            </DrawerHeader>
          }
        >
          <div className="flex flex-col gap-2.5">
            <Button variant="default">Здание администрации</Button>
            <Button variant="ghost">Канатная дорога «Лунная»</Button>
            <Button variant="ghost">Канатная дорога «Млечный путь»</Button>
            <Button variant="ghost">Канатная дорога «Северный склон»</Button>
            <Button variant="ghost">Договорюсь с инструктором позже</Button>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
