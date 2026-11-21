'use client';

import { Dispatch, FC, FormEvent, SetStateAction } from 'react';

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  Link,
  Typography,
} from '@/shared/ui';

type DrawerOrderProps = {
  setIsDrawerOpen: Dispatch<SetStateAction<boolean>>;
  isDrawerOpen: boolean;
};

export const DrawerOrder: FC<DrawerOrderProps> = ({ isDrawerOpen, setIsDrawerOpen }) => {
  const onOpenChange = () => {
    setIsDrawerOpen(false);
  };

  return (
    <Drawer onOpenChange={onOpenChange} open={isDrawerOpen}>
      <DrawerContent>
        <DrawerLayout
          contentClassName="flex flex-col gap-[25px] pb-2.5 pt-0 text-center"
          footer={
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="confirm">Забронировать еще</Button>
              </DrawerClose>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle className="text-black font-medium">
                Занятие успешно забронировано!
              </DrawerTitle>
            </DrawerHeader>
          }
        >
          <Typography className="text-balance px-4" variant="p" weight="light">
            Повторно ознакомиться с составом заказа вы можете на странице истории заказов и на
            главном экране приложения. Также Вы можете связаться с инструктором, чтобы обговорить
            детали заказа
          </Typography>

          <Link
            className="opacity-50"
            href=""
            onClick={(e: FormEvent) => {
              e.preventDefault();
            }}
          >
            Связаться с инструктором
          </Link>

          <Typography variant="p" weight="light">
            Хотите забронировать еще?
          </Typography>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
