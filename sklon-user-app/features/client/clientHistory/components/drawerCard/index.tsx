'use client';

import Image from 'next/image';
import { FC, ReactNode } from 'react';

import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { LessonResponse } from '@/shared/api';
import { cn } from '@/shared/lib/utils';
import {
  // Accordion,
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

import { getLessonStatusLabel } from './helpers';

// import { formatLessonsForAccordion } from './mockDataFormatter';

type DrawerCardProps = {
  children: ReactNode;
  lesson: LessonResponse;
};

export const DrawerLessonCards: FC<DrawerCardProps> = ({ children, lesson }) => {
  // const accordionItems = formatLessonsForAccordion(mockLessons);

  return (
    <Drawer>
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
                  <div className="flex gap-2.5">
                    <Button
                      className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                      size="custom"
                      variant="custom"
                    >
                      Поддержка
                    </Button>
                    <Button
                      className="w-full h-9 text-white bg-primary text-sm font-medium"
                      size="custom"
                      variant="custom"
                    >
                      Оценить занятие
                    </Button>
                  </div>
                </>
              )}

              {lesson.status === 'Started' && (
                <>
                  <Button variant="confirm">Открыть чат с инструктором</Button>
                  <div className="flex gap-2.5">
                    <Button
                      className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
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
                      Отменить занятие
                    </Button>
                  </div>
                </>
              )}

              {(lesson.status === 'Canceled' || lesson.status === 'WaitingForRating') && (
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

              {lesson.status === 'Created' && (
                <>
                  <Button variant="confirm">Оплатить</Button>
                  <div className="flex gap-2.5">
                    <Button
                      className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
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
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>№ {String(lesson.orderId).slice(0, 12)}</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div>
            <Image
              alt={lesson.instructor?.firstName ?? ''}
              className="block size-[75px] shrink-0 rounded-[15px] object-cover mb-5"
              height={75}
              src={buildUserPhotoUrl(lesson.instructor?.id)}
              width={75}
            />
            <div className="flex flex-col gap-5">
              <Typography className="leading-none" variant="p" weight="light">
                Инструктор: {lesson.instructor?.firstName} {lesson.instructor?.lastName}
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Тариф: {(lesson.tariff?.clients?.length ?? 0) > 1 ? 'Групповой' : 'Одиночный'}
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Количество учеников: {lesson.tariff?.clients?.length}
              </Typography>

              <Typography
                className={cn(
                  'leading-none',
                  // 'text-destructive'
                )}
                variant="p"
                weight="light"
              >
                Статус: {lesson.status && getLessonStatusLabel(lesson.status)}
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Занятия:
              </Typography>
              {/* todo */}
              {/* <div className="pb-2">
                <Accordion
                  accordionItems={accordionItems}
                  collapsible
                  type="single"
                  variant="asCard"
                />
              </div> */}
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
