'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';
import { useEffect, useState } from 'react';

import { api } from '@/shared/api/client';
import { Button, ErrorMessage, Navbar, Typography } from '@/shared/ui';

import { UpcomingClassesList } from '../../shared/components/upcoming-classes-list';
import { useUpcomingClasses } from '../../shared/hooks';

/**
 * Универсальный дашборд инструктора (для открытого и закрытого)
 * Разделение только в редактировании расписания
 * @returns JSX элемент дашборда
 */
export function InstructorDashboard(): React.JSX.Element {
  const router = useRouter();
  const { classes, error, isLoading } = useUpcomingClasses();
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  // Получаем количество непрочитанных сообщений
  // В режиме разработки используем мок значение
  useEffect(() => {
    const fetchUnreadMessages = async (): Promise<void> => {
      try {
        const result = await api.chats.getUnread();
        if ('data' in result && result.data) {
          // TODO: проверить структуру ответа API
          setUnreadMessagesCount(0);
        }
      } catch {
        // В режиме разработки или при ошибке используем мок значение
        setUnreadMessagesCount(2); // Мок значение для тестирования бейджа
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
      <div className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="w-full max-w-[400px] flex flex-col flex-1">
          <ErrorMessage message={error} />

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Typography color="secondary" variant="p" weight="light">
                Загрузка...
              </Typography>
            </div>
          ) : (
            <>
              {/* Заголовок сверху по центру с большим отступом */}
              <div className="text-center mb-6 mt-8">
                <Typography color="primary" variant="h2" weight="medium">
                  Предстоящие занятия
                </Typography>
              </div>

              {/* Карточки в два ряда с горизонтальной прокруткой */}
              <div className="flex-1 flex flex-col overflow-y-auto">
                <UpcomingClassesList classes={classes} />
              </div>

              {/* Кнопка внизу по центру, выше навбара */}
              <div className="mt-2">
                <Button
                  className="w-full"
                  onClick={handleEditSchedule}
                  size="default"
                  variant="default"
                >
                  Редактировать расписание
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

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
