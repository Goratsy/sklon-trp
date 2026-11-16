'use client';

import Image from 'next/image';
import { FC, ReactNode } from 'react';

import { InstructorLgCardData } from '@/entities';
import { cn } from '@/shared/lib/utils';
import {
  Accordion,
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

import { mockLessons } from './mock';
import { formatLessonsForAccordion } from './mockDataFormatter';

// type TariffType = 'Взрослый' | 'Детский' | 'Групповой';
// type StatusType = 'Проведено' | 'Предстоит' | 'Отменено';

// interface LessonDetail {
//   date: string;
//   time: string;
// }

// interface DrawerLgCardProps {
//   lesson: {
//     name: string;
//     tariff: TariffType;
//     studentCount: number;
//     status: StatusType;

//     lessons: LessonDetail[];

//     totalHours: number;
//     meetingPoint: string;
//     meetingDate: string;
//     lessonTime: string;
//     price: number;

//     repeatOrderAction: () => void;
//     supportAction: () => void;
//     rateLessonAction: () => void;
//   };
// }

type DrawerLgCardProps = {
  instructorCard: ReactNode;
  lesson: InstructorLgCardData;
};

export const DrawerLgCards: FC<DrawerLgCardProps> = ({ instructorCard, lesson }) => {
  const accordionItems = formatLessonsForAccordion(mockLessons);

  return (
    <Drawer>
      <DrawerTrigger
        asChild
        className="cursor-pointer duration-200 ease-in-out hover:opacity-90 active:opacity-60"
      >
        {instructorCard}
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          className="py-0"
          contentClassName="w-full px-[25px] py-0"
          footer={
            <DrawerFooter>
              {/* <Button variant="confirm">Повторить заказ</Button>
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
              </div> */}

              {/* <Button variant="confirm">Открыть чат с инструктором</Button>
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
              </div> */}

              {/* <Button variant="confirm">Повторить заказ</Button>
              <Button
                className="w-full h-9 text-primary bg-white shadow-xl text-sm font-medium"
                size="custom"
                variant="custom"
              >
                Поддержка
              </Button> */}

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
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle>№ 00000000</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div>
            <Image
              alt={lesson.name}
              className="block size-[75px] shrink-0 rounded-[15px] object-cover mb-5"
              height={75}
              src={lesson.imageUrl}
              width={75}
            />
            <div className="flex flex-col gap-5">
              <Typography className="leading-none" variant="p" weight="light">
                Инструктор: {lesson.name}
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Тариф: ???
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Количество учеников: ???
              </Typography>

              <Typography
                className={cn(
                  'leading-none',
                  // 'text-destructive'
                )}
                variant="p"
                weight="light"
              >
                Статус: ???
                {/* Ожидает оплаты (осталось 7:32) */}
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Занятия:
              </Typography>

              <div className="pb-2">
                <Accordion
                  accordionItems={accordionItems}
                  collapsible
                  type="single"
                  variant="asCard"
                />
              </div>
            </div>
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};

export default DrawerLgCards;
