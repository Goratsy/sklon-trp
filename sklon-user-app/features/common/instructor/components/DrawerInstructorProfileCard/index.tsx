'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FC, useState } from 'react';

import { InstructorMdCard } from '@/entities';
import { formatInstructorExperience } from '@/features/common/instructor/helpers';
import CheckMark from '@/public/reactSVG/CheckMark';
import { useUser } from '@/shared/store/auth';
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

import { InstructorFilterMappedResponse } from '../../../pages/searchInstructors/searchInstructor.types';
import { DrawerAccordion } from './components/drawerAccordion';
import { DrawerSchedule } from './components/drawerSchedule';

type DrawerInstructorProfileCardProps = {
  data: InstructorFilterMappedResponse;
  query?: string;
  redirectUrl?: string;
  isOnlyReadSchedule?: boolean;
};

export const DrawerInstructorProfileCard: FC<DrawerInstructorProfileCardProps> = ({
  data,
  isOnlyReadSchedule = false,
  query = '',
  redirectUrl = '',
}) => {
  const router = useRouter();
  const userData = useUser();

  const [open, setOpen] = useState(false);

  const handleSchedule = () => {
    const role = userData?.role;

    const defaultUrl =
      redirectUrl ||
      (role === 'Admin' || role === 'Owner'
        ? `/admin/${data.instructorId}/schedule`
        : `/client/${data.instructorId}/schedule`);

    if (role === 'Admin') router.push(`${defaultUrl}?${query}`);
    else if (role === 'Client') router.push(`${defaultUrl}?${query}`);
    else router.push(`${defaultUrl}?${query}`);
  };

  return (
    <Drawer onOpenChange={() => setOpen(!open)} open={open}>
      <DrawerTrigger
        asChild
        className="cursor-pointer duration-200 ease-in-out hover:opacity-90 active:opacity-60"
      >
        <InstructorMdCard
          description={data.description}
          experienceInMonths={data.experienceInMonths}
          imageUrl={data.imageURL}
          name={`${data.firstName} ${data.lastName}`}
          numberReviews={data.reviewsCount}
          rating={data.rating}
          sports={data.sports || ['']}
        />
      </DrawerTrigger>

      <DrawerContent shouldDisplayCloser>
        <DrawerLayout
          contentClassName="w-full px-0"
          footer={
            <DrawerFooter className="rounded-t-[30px] shadow-sm" onClick={handleSchedule}>
              <Button variant="confirm">
                {isOnlyReadSchedule ? 'Посмотреть расписание' : 'Забронировать занятие'}
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <DrawerTitle className="flex flex-col justify-center items-center">
                <Image
                  alt={data.lastName}
                  className="block size-[100px] shrink-0 rounded-[15px] object-cover mb-3.5 mt-[30px]"
                  height={75}
                  src={data.imageURL}
                  width={75}
                />
                <div className="flex items-center gap-[5px] mb-2">
                  <Typography className="text-primary font-nl" variant="p">
                    {data.firstName} {data.lastName}
                  </Typography>
                  <CheckMark className="inline-block size-[15px]" />
                </div>
                <Typography color="greyDark" variant="span" weight="light">
                  {data.sports?.at(0) || 'Нет данных'}

                  <span>
                    <Typography color="greyDark" variant="interpunct" />
                    {data.sports?.at(1) || 'Нет данных'}
                  </span>

                  <span>
                    <Typography color="greyDark" variant="interpunct" />
                    {formatInstructorExperience(data.experienceInMonths) || 'Нет данных'}
                  </span>
                </Typography>
              </DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="px-[25px] mb-5">
            <DrawerAccordion
              description={data.description}
              instructorId={data.instructorId}
              rating={data.rating}
              shouldGetRatings={open}
            />
          </div>
          <div>
            <DrawerSchedule
              instructorId={data.instructorId}
              redirect={handleSchedule}
              shouldGetSchedule={open}
            />
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
};
