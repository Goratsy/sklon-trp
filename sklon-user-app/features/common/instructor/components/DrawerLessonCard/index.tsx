'use client';

import { FC, ReactNode, useState } from 'react';

import { DrawerReview } from '@/features/client/home/components/drawerReview';
import { getLabelDrawerRating } from '@/features/client/home/home.helpers';
import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { trackGoal } from '@/shared/analytics/metrica';
import { LessonResponse } from '@/shared/api';
import { cn } from '@/shared/lib/utils';
import {
  Accordion,
  Avatar,
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  DrawerTrigger,
  Timer,
  Typography,
} from '@/shared/ui';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

import { getClientTypeLabel } from '../../utils';
import { getLessonStatusLabel } from './helpers';
import { formatOrderForAccordion } from './helpers';
import { useGetOrderById } from './hooks';

type DrawerCardProps = {
  children: ReactNode;
  lesson: LessonResponse;
  shouldShowClientName?: boolean;
};

export const DrawerLessonCard: FC<DrawerCardProps> = ({
  children,
  lesson,
  shouldShowClientName = false,
}) => {
  const [open, setOpen] = useState(false);
  const [isDrawerReviewOpen, setIsDrawerReviewOpen] = useState(false);

  const { isLoading, order } = useGetOrderById(lesson.orderId ?? 0, open);

  // Используем хелпер для форматирования заказа
  const accordionItems = formatOrderForAccordion(order);

  // Получаем дату создания (можно использовать createdDate из заказа или урока)
  const createdDate = `${order?.payment?.expiresAt}`;

  const clientName = `${lesson.client?.firstName} ${lesson.client?.lastName}`;

  // Оставить оценку
  const labelLessonDate = getLabelDrawerRating(lesson.startDate ?? '');

  const onOpenChangeDrawerReview = () => {
    setIsDrawerReviewOpen(false);
  };

  const handleOpenReview = () => {
    setIsDrawerReviewOpen(!isDrawerReviewOpen && open);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen && globalThis.location.pathname.startsWith('/client') && lesson.orderId) {
      trackGoal('lesson_details_viewed', { booking_id: lesson.orderId });
    }
  };

  return (
    <Drawer onOpenChange={handleOpenChange} open={open}>
      <DrawerTrigger
        asChild
        className="cursor-pointer duration-200 ease-in-out hover:opacity-90 active:opacity-60"
      >
        {children}
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          className="py-0"
          contentClassName="w-full px-[25px] py-0 -translate-y-10"
          footer={
            <DrawerFooter>
              {lesson.status === 'Closed' && (
                <>
                  <Button variant="confirm">Повторить заказ</Button>
                  <Button
                    className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                    disabled
                    size="custom"
                    variant="custom"
                  >
                    Поддержка
                  </Button>
                </>
              )}

              {lesson.status === 'WaitingForRating' && (
                <>
                  <Button onClick={handleOpenReview} variant="confirm">
                    Оценить занятие
                  </Button>
                  <DrawerReview
                    isDrawerOpen={isDrawerReviewOpen && open}
                    lessonDate={labelLessonDate}
                    lessonId={lesson.id ?? ''}
                    onOpenChange={onOpenChangeDrawerReview}
                    setIsDrawerOpen={setIsDrawerReviewOpen}
                    shouldCancelReview={false}
                  />

                  <Button
                    className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                    disabled
                    size="custom"
                    variant="custom"
                  >
                    Поддержка
                  </Button>
                </>
              )}

              {lesson.status === 'Started' && (
                <>
                  <Button disabled variant="confirm">
                    Открыть чат с инструктором
                  </Button>
                  <Button
                    className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                    disabled
                    size="custom"
                    variant="custom"
                  >
                    Поддержка
                  </Button>
                </>
              )}

              {lesson.status === 'WaitingForStart' && (
                <>
                  <div className="flex gap-2.5">
                    <Button
                      className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                      disabled
                      size="custom"
                      variant="custom"
                    >
                      Поддержка
                    </Button>
                    <Button
                      className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                      disabled
                      size="custom"
                      variant="custom"
                    >
                      Отменить заказ
                    </Button>
                  </div>
                </>
              )}

              {lesson.status === 'Created' && (
                <>
                  <Button variant="confirm">Оплатить</Button>
                  <div className="flex gap-2.5">
                    <Button
                      className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                      disabled
                      size="custom"
                      variant="custom"
                    >
                      Поддержка
                    </Button>
                    <Button
                      className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                      size="custom"
                      variant="custom"
                    >
                      Отменить
                    </Button>
                  </div>
                </>
              )}

              {lesson.status === 'Canceled' && (
                <>
                  <Button variant="confirm">Повторить заказ</Button>
                  <Button
                    className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                    size="custom"
                    variant="custom"
                  >
                    Поддержка
                  </Button>
                </>
              )}
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>№ {String(lesson.orderId).slice(0, 12)}</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div>
            <Avatar
              alt={lesson.instructor?.firstName ?? lesson.instructor?.lastName ?? 'Инструктор'}
              className="mb-5 size-[75px] shrink-0"
              height={75}
              size={75}
              src={buildUserPhotoUrl(lesson.instructor?.id)}
              width={75}
            />
            <div className="flex flex-col gap-5">
              <Typography className="leading-none" variant="p" weight="light">
                Инструктор: {lesson.instructor?.firstName} {lesson.instructor?.lastName}
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Тариф: {getClientTypeLabel(lesson.tariff?.clients)}
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Количество учеников: {lesson.clientsCount}
              </Typography>

              {shouldShowClientName && (
                <Typography className="leading-none" variant="p" weight="light">
                  Ученик: {clientName}
                </Typography>
              )}

              {/* Обновленный блок статуса с таймером */}
              <div className="flex gap-1">
                <Typography
                  className={cn(
                    'leading-none',
                    lesson.status === 'Canceled' ? 'text-destructive' : '',
                    lesson.status === 'Created' ? 'text-destructive' : '',
                  )}
                  variant="p"
                  weight="light"
                >
                  Статус: {lesson.status && getLessonStatusLabel(lesson.status)}
                </Typography>

                {/* Таймер оплаты только для статуса Created */}
                {!isLoading && lesson.status === 'Created' && (
                  <Timer
                    createdAt={createdDate}
                    onTimerExpired={() => {}}
                    paymentTimeMinutes={15}
                  />
                )}
              </div>

              <Typography className="leading-none" variant="p" weight="light">
                Занятия:
              </Typography>

              {/* Используем сформатированные accordion items */}
              <div className="pb-2">
                {!isLoading && accordionItems.length > 0 && (
                  <Accordion
                    accordionItems={accordionItems}
                    collapsible
                    type="single"
                    variant="asCard"
                  />
                )}

                {!isLoading && accordionItems.length === 0 && (
                  <Typography color="secondary" variant="p" weight="light">
                    Нет информации о занятиях
                  </Typography>
                )}

                {isLoading && (
                  <div className="flex justify-center items-center">
                    <SpinnerLogo className="size-10" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
