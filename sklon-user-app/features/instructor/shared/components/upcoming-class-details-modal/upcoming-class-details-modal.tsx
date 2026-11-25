'use client';

import * as React from 'react';
import { useState } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/shared/lib/utils';
import { api, type OrderResponse } from '@/shared/api';
import {
  Accordion,
  Avatar,
  Button,
  DevelopmentModal,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  Typography,
} from '@/shared/ui';

import type { UpcomingClass } from '../upcoming-classes-list';

interface ClassSession {
  id: number;
  date: string;
  time: string;
  hours: number;
  meetingPlace: string;
  cost: number;
}

interface UpcomingClassDetailsModalProps {
  /**
   * Открыто ли модальное окно
   */
  open: boolean;
  /**
   * Обработчик закрытия модального окна
   */
  onOpenChange: (open: boolean) => void;
  /**
   * Данные занятия
   */
  classData: UpcomingClass;
  /**
   * Номер заказа
   */
  orderNumber?: string;
  /**
   * Тариф
   */
  tariff: string;
  /**
   * Количество учеников
   */
  studentsCount: number;
  /**
   * Статус занятия
   */
  status?: string;
  /**
   * Список сессий занятия
   */
  sessions?: ClassSession[];
}

/**
 * Модальное окно с детальной информацией о предстоящем занятии
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function UpcomingClassDetailsModal({
  classData,
  onOpenChange,
  open,
  orderNumber,
  sessions = [],
  status,
  studentsCount,
  tariff,
}: UpcomingClassDetailsModalProps): React.JSX.Element {
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [isDevelopmentModalOpen, setIsDevelopmentModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [order, setOrder] = useState<OrderResponse | undefined>(undefined);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Загружаем заказ по orderId для отображения стоимости
  React.useEffect(() => {
    if (!open || classData.orderId == null) {
      setOrder(undefined);
      return;
    }
    const orderId = classData.orderId;
    let cancelled = false;
    const load = async () => {
      const result = await api.orders.getById({ path: { id: orderId } });
      if (cancelled) return;
      setOrder('data' in result && result.data ? result.data : undefined);
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [open, classData.orderId]);

  /**
   * Обработчик открытия чата с учеником
   */
  const handleOpenChat = (): void => {
    setIsDevelopmentModalOpen(true);
  };

  /**
   * Обработчик перехода в поддержку
   */
  const handleSupport = (): void => {
    setIsDevelopmentModalOpen(true);
  };

  /**
   * Обработчик подтверждения отмены занятия
   */
  const handleConfirmCancel = (): void => {
    // TODO: Реализовать отмену занятия
    setIsCancelDialogOpen(false);
    // Можно также закрыть основное модальное окно
    // onOpenChange(false);
  };

  /**
   * Обработчик отмены диалога
   */
  const handleCancelDialog = (): void => {
    setIsCancelDialogOpen(false);
  };

  // Данные с бэка: номер заказа и статус из classData, если не переданы
  const displayOrderNumber = orderNumber ?? (classData.orderId != null ? String(classData.orderId) : '—');
  const displayStatus = status ?? classData.status ?? 'Предстоящее';

  // Сессии: переданные с бэка или одна сессия из данных занятия (classData); стоимость из заказа
  const displaySessions: ClassSession[] =
    sessions.length > 0
      ? sessions
      : [
          {
            cost: order?.price ?? 0,
            date: classData.date,
            hours: classData.durationHours ?? 0,
            id: classData.id,
            meetingPlace: classData.meetingPlace,
            time: classData.time,
          },
        ];

  return (
    <Drawer
      direction="bottom"
      onOpenChange={(newOpen) => {
        // Не закрываем Drawer если открыт диалог подтверждения отмены
        if (!newOpen && isCancelDialogOpen) {
          return;
        }
        onOpenChange(newOpen);
      }}
      open={open}
      preventScrollRestoration
    >
      <DrawerContent
        className={cn('max-h-[90vh] max-w-maximum mx-auto', isCancelDialogOpen && 'pointer-events-none')}
        shouldDisplayCloser
      >
        <DrawerLayout
          contentClassName="px-5 pt-6 pb-0 !max-w-none !mx-0"
          footer={
            <DrawerFooter className="gap-3 border-none pt-0">
              <Button
                className="w-full"
                onClick={handleOpenChat}
                size="default"
                variant="confirm"
              >
                Открыть чат с учеником
              </Button>
              <div className="flex gap-3">
                <Button
                  className="flex-1 text-primary shadow-xs"
                  onClick={handleSupport}
                  size="default"
                  variant="ghost"
                >
                  Поддержка
                </Button>
                <Button
                  className="flex-1 text-black bg-muted cursor-not-allowed pointer-events-none shadow-xs"
                  disabled
                  size="default"
                  variant="ghost"
                >
                  Отменить занятие
                </Button>
              </div>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="grid grid-cols-3 items-start pt-[17px] pb-0 !max-w-none !mx-0 px-5">
              <DrawerTitle className="sr-only">Детали предстоящего занятия</DrawerTitle>
              <Avatar
                alt={classData.studentName}
                className="size-[75px]"
                size={75}
                src={classData.studentPhotoUrl}
              />
              <Typography className="text-center" color="primary" variant="p" weight="medium">
                N° {displayOrderNumber}
              </Typography>
            </DrawerHeader>
          }
        >
          <div className="flex flex-col gap-6 pb-6">

            {/* Информация об ученике */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Typography color="black" variant="span" weight="light">
                  Ученик:
                </Typography>
                <Typography color="black" variant="span" weight="light">
                  {classData.studentName}
                </Typography>
              </div>
              <div className="flex items-center gap-2">
                <Typography color="black" variant="span" weight="light">
                  Тариф:
                </Typography>
                <Typography color="black" variant="span" weight="light">
                  {tariff}
                </Typography>
              </div>
              <div className="flex items-center gap-2">
                <Typography color="black" variant="span" weight="light">
                  Количество учеников:
                </Typography>
                <Typography color="black" variant="span" weight="light">
                  {studentsCount}
                </Typography>
              </div>
              <div className="flex items-center gap-2">
                <Typography color="black" variant="span" weight="light">
                  Статус:
                </Typography>
                <Typography color="black" variant="span" weight="light">
                  {displayStatus}
                </Typography>
              </div>
            </div>

            {/* Список занятий */}
            <div className="flex flex-col gap-2.5">
              <Typography color="black" variant="p" weight="light">
                Занятия:
              </Typography>
              <Accordion
                accordionItems={displaySessions.map((session) => ({
                  content: (
                    <div className="flex flex-col gap-2 pb-4">
                      <div className="flex items-center gap-2">
                        <Typography color="black" variant="span" weight="light">
                          Количество часов:
                        </Typography>
                        <Typography color="black" variant="span" weight="light">
                          {session.hours} часа
                        </Typography>
                      </div>
                      <div className="flex items-start gap-2">
                        <Typography color="black" variant="span" weight="light">
                          Место встречи: {session.meetingPlace}
                        </Typography>
                      </div>
                      <div className="flex items-center gap-2">
                        <Typography color="black" variant="span" weight="light">
                          Дата: {session.date}
                        </Typography>
                      </div>
                      <div className="flex items-center gap-2">
                        <Typography color="black" variant="span" weight="light">
                          Время занятия: {session.time}
                        </Typography>
                      </div>
                      {session.cost > 0 && (
                        <div className="flex items-center gap-2">
                          <Typography color="black" variant="span" weight="light">
                            Стоимость:
                          </Typography>
                          <Typography color="black" variant="span" weight="light">
                            {session.cost.toLocaleString('ru-RU')}₽
                          </Typography>
                        </div>
                      )}
                    </div>
                  ),
                  title: `Занятие ${session.date} в ${session.time.split(' - ')[0]?.trim() || session.time}`,
                }))}
                type="single"
                variant="asCard"
                collapsible
              />
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>

      {/* Модальное окно подтверждения отмены */}
      {isCancelDialogOpen && mounted && (
        <>
          {/* Блокируем overlay Drawer */}
          <style>{`
            [data-vaul-drawer-wrapper] [data-slot="drawer-overlay"] {
              pointer-events: none !important;
            }
          `}</style>
          {createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/50" onClick={handleCancelDialog} />
              {/* Dialog */}
              <div className="relative z-10 w-full max-w-[320px] rounded-2xl bg-white p-6 shadow-xl">
                <Typography
                  className="text-center"
                  color="black"
                  size="title"
                  variant="p"
                  weight="medium"
                >
                  Отменить занятие?
                </Typography>
                <Typography
                  className="mb-2 text-center leading-relaxed"
                  color="black"
                  size="md"
                  variant="p"
                  weight="light"
                >
                  Вы уверены, что хотите отменить это занятие? Бронь будет снята.
                </Typography>
                <div className="-mx-6 -mb-6 flex border-t border-secondary">
                  <button
                    className="flex-1 rounded-none border-r border-secondary bg-transparent py-2 text-center text-[14px] font-light text-destructive hover:opacity-70 active:opacity-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleConfirmCancel();
                    }}
                    type="button"
                  >
                    Отменить
                  </button>
                  <button
                    className="flex-1 rounded-none bg-transparent py-2 text-center text-[14px] font-light text-[#6aa6ff] hover:opacity-70 active:opacity-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCancelDialog();
                    }}
                    type="button"
                  >
                    Не отменять
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )}
        </>
      )}

      {/* Модальное окно о разработке чата - рендерим вне Drawer через Portal */}
      {mounted &&
        isDevelopmentModalOpen &&
        createPortal(
          <DevelopmentModal
            message="Чат находится в разработке. Мы скоро его добавим!"
            onOpenChange={setIsDevelopmentModalOpen}
            open={isDevelopmentModalOpen}
            title="Чат в разработке"
          />,
          document.body,
        )}
    </Drawer>
  );
}
