'use client';

import * as React from 'react';

import CheckMark from '@/public/reactSVG/CheckMark';
import { useAuth } from '@/shared/auth';
import {
  Avatar,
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

interface AdminProfileDrawerProps {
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

export function AdminProfileDrawer({
  children,
  name,
  photoUrl,
}: AdminProfileDrawerProps): React.JSX.Element {
  const { logout, user } = useAuth();

  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  // Получаем данные пользователя
  const clientName =
    name || (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Иван Иванов');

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
          contentClassName="w-full"
          footer={
            <DrawerFooter className="pb-[35px] pt-0">
              <Button onClick={handleLogout} size="default" variant="delete">
                Выйти
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="absolute">
              <DrawerTitle className="sr-only">Профиль администратора</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="w-full flex flex-col gap-6">
            {/* Профиль администратора */}
            <div className="w-full flex flex-col items-center gap-4">
              <Avatar
                alt={clientName}
                className="size-[100px]"
                size={100}
                src={photoUrl}
              />

              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-[5px]">
                  <Typography color="primary" variant="h2">
                    {clientName}
                  </Typography>
                  <CheckMark className="inline-block size-[15px]" />
                </div>
              </div>
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
}
