'use client';

import Image from 'next/image';
// import { useRouter } from 'next/navigation';
import { FC, ReactNode } from 'react';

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

type DrawerCardProps = {
  children: ReactNode;
};

export const DrawerCardLesson: FC<DrawerCardProps> = ({ children }) => {
  // const router = useRouter();

  // const handleSchedule = () => {
  //   router.push('/admin/schedule?from=schedule');
  // };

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
          contentClassName="w-full px-[25px] py-0 -translate-y-[15px]"
          footer={
            <DrawerFooter>
              <Button variant="confirm">Посмотреть отзыв</Button>
              {/* <Button variant="confirm">Отменить занятие</Button> */}
              <div className="flex gap-2.5">
                <Button
                  className="w-full h-9 text-secondary bg-white shadow-xl text-sm font-medium"
                  size="custom"
                  variant="custom"
                >
                  Чат с клиентом
                </Button>
                <Button
                  className="w-full h-9 text-secondary bg-white shadow-xl text-sm font-medium"
                  size="custom"
                  variant="custom"
                >
                  Чат с инструктором
                </Button>
              </div>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle></DrawerTitle>
            </DrawerHeader>
          }
        >
          <div>
            <Image
              alt="stm"
              className="block size-[75px] shrink-0 rounded-[15px] object-cover mb-5"
              height={75}
              src="https://cataas.com/cat"
              width={75}
            />
            <div className="flex flex-col gap-5">
              <Typography className="leading-none" variant="p" weight="light">
                Инструктор: ???
                {/* {lesson.name} */}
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
              </Typography>

              <Typography className="leading-none" variant="p" weight="light">
                Занятия:
              </Typography>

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
