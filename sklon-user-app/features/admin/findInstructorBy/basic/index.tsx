'use client';

import { InstructorLgCard, InstructorMdCard } from '@/entities';
import { Link, Typography } from '@/shared/ui';

import { DrawerCardLesson } from '../common/drawerCardLesson';
import { DrawerCardProfile } from '../common/drawerCardProfile';

export const FindInstructorByBasic = () => {
  return (
    <div>
      <div className="px-[25px]">
        <Typography className="mb-[15px] text-center" color="foreground" variant="p" weight="light">
          Профили
        </Typography>

        <DrawerCardProfile>
          <InstructorMdCard
            category="А"
            description="loren ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
            experienceInMonths={60}
            imageUrl="https://cataas.com/cat"
            name="Иван Иванов"
            numberReviews={25}
            rating={4.8}
            sports={['Сноуборд']}
          />
        </DrawerCardProfile>

        <Link className="block my-5 text-center" href="/admin/findInstructorBy/allProfiles">
          Посмотреть все
        </Link>
      </div>

      <div className="w-full px-[25px]">
        <div className="w-full h-px bg-secondary rounded-full" />
      </div>

      <div className="px-[25px] mt-5">
        <Typography className="mb-[15px] text-center" color="foreground" variant="p" weight="light">
          Занятия
        </Typography>

        <DrawerCardLesson>
          <InstructorLgCard
            action={() => {}}
            amountStudents={0}
            date="20-25 декабря 2024"
            imageUrl="https://cataas.com/cat"
            location="Горная база «Эльбрус»"
            name="Дмитрий Смирнов"
            numberReviews={254}
            rating={5}
            resort="Домбай"
            sport="Фрирайд"
            studentName="Мария Горова"
            tariff="kdal"
            time="09:00 - 16:00"
          />
        </DrawerCardLesson>

        <Link className="block mt-5 text-center" href="/admin/findInstructorBy/allLessons">
          Посмотреть все
        </Link>
      </div>
    </div>
  );
};
