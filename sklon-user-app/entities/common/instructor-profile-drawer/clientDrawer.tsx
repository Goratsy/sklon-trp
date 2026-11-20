'use client';

import Image from 'next/image';
import * as React from 'react';

import CheckMark from '@/public/reactSVG/CheckMark';
import { useAuth } from '@/shared/auth';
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
  Typography,
} from '@/shared/ui';

interface ClientProfileDrawerProps {
  children: React.ReactNode;
  /**
   * Имя инструктора
   */
  name?: string;
  /**
   * URL фото инструктора
   */
  photoUrl?: string;
  /**
   * Категория инструктора
   */
}

export function ClientProfileDrawer({
  children,
  name,
  photoUrl,
}: ClientProfileDrawerProps): React.JSX.Element {
  const { logout, user } = useAuth();

  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  // Получаем данные пользователя
  const clientName =
    name || (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Иван Иванов');
  // Пока используем мок данные для фотографий
  const clientPhotoUrl = photoUrl || 'https://cataas.com/cat?width=150&height=150';

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const handleLogout = async (): Promise<void> => {
    await logout();
  };

  return (
    <Drawer onOpenChange={handleCancel} open={isDrawerOpen}>
      <DrawerTrigger onClick={() => setIsDrawerOpen(true)}>{children}</DrawerTrigger>
      <DrawerContent className="max-w-maximum mx-auto" shouldDisplayCloser>
        <DrawerLayout
          contentClassName="w-full pb-[100px]"
          footer={
            <DrawerFooter className="pb-[35px] pt-0">
              <div className="flex gap-3 w-full ">
                <Button className="flex-1" size="default" variant="confirm">
                  Редактировать
                </Button>
                <Button className="flex-1" onClick={handleLogout} size="default" variant="delete">
                  Выйти
                </Button>
              </div>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="absolute">
              <DrawerTitle className="sr-only">Профиль клиента</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="w-full flex flex-col gap-6">
            {/* Профиль инструктора */}
            <div className="w-full flex flex-col items-center gap-4">
              <Image
                alt={clientName}
                className="size-[100px] shrink-0 rounded-[15px] object-cover"
                height={100}
                src={clientPhotoUrl}
                unoptimized
                width={100}
              />

              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-[5px]">
                  <Typography color="primary" variant="h2">
                    {clientName}
                  </Typography>
                  <CheckMark className="inline-block size-[15px]" />
                </div>
              </div>

              <div className="w-full">
                <Label className="pl-[15px] pb-[5px]" htmlFor="phone">
                  Номер телефона
                </Label>
                <Input
                  id="phone"
                  readOnly
                  type="tel"
                  value={user?.phoneNumber ?? '+7 (982) 110-56-58'}
                />
              </div>
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
}
