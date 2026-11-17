'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';

import { api } from '@/shared/api/client';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/shadcn';
import { ErrorMessage, Navbar, Typography } from '@/shared/ui';

import { HistoryClassesList } from '../../shared/components';
import { useHistoryClasses, useUpcomingClasses } from '../../shared/hooks';

/**
 * Страница истории занятий инструктора
 * Показывает предстоящие и прошедшие занятия с отдельными дропдаунами
 * @returns JSX элемент страницы истории занятий
 */
export function InstructorHistory(): React.JSX.Element {
  const {
    classes: upcomingClasses,
    error: upcomingError,
    isLoading: upcomingLoading,
  } = useUpcomingClasses();
  const { classes: pastClasses, error: pastError, isLoading: pastLoading } = useHistoryClasses();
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

  const isLoading = upcomingLoading || pastLoading;
  const hasError = upcomingError || pastError || null;

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      {/* Основной контент */}
      <div className="flex flex-1 flex-col items-center justify-center p-4">
        <div className="w-full max-w-[400px] flex flex-col flex-1 min-h-0">
          <ErrorMessage message={hasError} />

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Typography color="secondary" variant="p" weight="light">
                Загрузка...
              </Typography>
            </div>
          ) : (
            <>
              {/* Заголовок сверху по центру */}
              <div className="text-center mb-6 pt-top">
                <Typography color="primary" variant="h2" weight="medium">
                  История занятий
                </Typography>
              </div>

              {/* Аккордеон с предстоящими и прошедшими занятиями */}
              <div className="mb-6 flex-1 flex flex-col overflow-y-auto min-h-0">
                {upcomingClasses.length > 0 || pastClasses.length > 0 ? (
                  <Accordion
                    className="w-full"
                    defaultValue={upcomingClasses.length > 0 ? ['upcoming'] : undefined}
                    type="multiple"
                  >
                    {/* Предстоящие занятия */}
                    {upcomingClasses.length > 0 && (
                      <AccordionItem className="border-none" value="upcoming">
                        <AccordionTrigger className="py-3 px-0 hover:no-underline justify-center gap-2">
                          <Typography className="text-center" variant="p" weight="light">
                            Предстоящие занятия
                          </Typography>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 pb-6 px-4 overflow-visible">
                          <HistoryClassesList classes={upcomingClasses} type="upcoming" />
                        </AccordionContent>
                      </AccordionItem>
                    )}

                    {/* Прошедшие занятия */}
                    {pastClasses.length > 0 && (
                      <AccordionItem className="border-none" value="past">
                        <AccordionTrigger className="py-3 px-0 hover:no-underline justify-center gap-2">
                          <Typography className="text-center" variant="p" weight="light">
                            Прошедшие занятия
                          </Typography>
                        </AccordionTrigger>
                        <AccordionContent className="pt-4 pb-6 px-4 overflow-visible">
                          <HistoryClassesList classes={pastClasses} type="past" />
                        </AccordionContent>
                      </AccordionItem>
                    )}
                  </Accordion>
                ) : (
                  /* Пустое состояние */
                  <div className="flex flex-1 items-center justify-center text-center px-4 py-12">
                    <Typography
                      className="leading-relaxed"
                      color="secondary"
                      variant="p"
                      weight="light"
                    >
                      На данный момент у Вас нет занятий.
                    </Typography>
                  </div>
                )}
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
