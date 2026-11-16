'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useEffect, useState } from 'react';

import { api } from '@/shared/api/client';
import { Button, ErrorMessage, Navbar, Typography } from '@/shared/ui';

import { UpcomingClassesList } from '../../shared/components/upcoming-classes-list';
import { useUpcomingClasses } from '../../shared/hooks';

/**
 * Дашборд открытого инструктора
 * @returns JSX элемент дашборда
 */
export function OpenDashboard(): React.JSX.Element {
  const router = useRouter();
  const { classes, error, isLoading } = useUpcomingClasses();
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  // Получаем количество непрочитанных сообщений
  useEffect(() => {
    const fetchUnreadMessages = async (): Promise<void> => {
      try {
        const result = await api.chats.getUnread();
        if ('data' in result && result.data) {
          // TODO: проверить структуру ответа API
          setUnreadMessagesCount(0);
        }
      } catch {
        // Игнорируем ошибки при загрузке непрочитанных сообщений
      }
    };

    void fetchUnreadMessages();
  }, []);

  const handleEditSchedule = (): void => {
    router.push('/instructor/schedule/edit');
  };

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      {/* Основной контент */}
      <main className="flex-1 px-4 py-6">
        <ErrorMessage message={error} />

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Typography color="secondary" variant="p" weight="light">
              Загрузка...
            </Typography>
          </div>
        ) : (
          <>
            <UpcomingClassesList classes={classes} />
            <div className="mt-6">
              <Button className="w-full" onClick={handleEditSchedule} size="lg" variant="default">
                Редактировать расписание
              </Button>
            </div>
          </>
        )}
      </main>

      {/* Нижний навбар */}
      <Navbar
        numberOfMessages={unreadMessagesCount}
        paths={{
          chat: '/instructor/chat',
          history: '/instructor/history',
          home: '/instructor/dashboard',
          profile: '/instructor/profile',
        }}
      />
    </div>
  );
}
