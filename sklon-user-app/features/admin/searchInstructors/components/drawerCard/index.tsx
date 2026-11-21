'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FC } from 'react';

import { InstructorMdCard, InstructorMdCardData } from '@/entities';
import CheckMark from '@/public/reactSVG/CheckMark';
import {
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

import { DrawerAccordion } from './components/drawerAccordion';
import { DrawerSchedule } from './components/drawerSchedule';

type DrawerCardProps = {
  data: InstructorMdCardData;
};

export const DrawerCard: FC<DrawerCardProps> = ({ data }) => {
  const router = useRouter();

  const handleSchedule = () => {
    router.push('/admin/schedule?from=schedule');
  };

  return (
    <Drawer>
      <DrawerTrigger
        asChild
        className="cursor-pointer duration-200 ease-in-out hover:opacity-90 active:opacity-60"
      >
        <InstructorMdCard
          category={data.category}
          description={data.description}
          experienceInMonths={data.experienceInMonths}
          imageUrl={data.imageUrl}
          name={data.name}
          numberReviews={data.numberReviews}
          rating={data.rating}
          sports={data.sports}
        />
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          contentClassName="w-full px-0"
          footer={
            <DrawerFooter className="rounded-t-[30px] shadow-sm" onClick={handleSchedule}>
              <Button variant="confirm">Забронировать занятие</Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle className="flex flex-col justify-center items-center">
                <Image
                  alt={data.name}
                  className="block size-[100px] shrink-0 rounded-[15px] object-cover mb-3.5 mt-[30px]"
                  height={75}
                  src={data.imageUrl}
                  width={75}
                />
                <div className="flex items-center gap-[5px] mb-2">
                  <Typography className="text-primary font-nl" variant="p">
                    Иван Иванов
                  </Typography>
                  <CheckMark className="inline-block size-[15px]" />
                </div>
                <Typography color="greyDark" variant="span" weight="light">
                  Категория А * 8 лет опыта * Сноуборд
                </Typography>
              </DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="px-[25px] mb-5">
            <DrawerAccordion data={data} />
          </div>
          <div>
            <DrawerSchedule />
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
