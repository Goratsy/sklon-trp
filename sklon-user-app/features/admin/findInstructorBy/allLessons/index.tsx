'use client';

import { InstructorLgCard } from '@/entities';
import { Typography } from '@/shared/ui';

import { DrawerCardLesson } from '../common/drawerCardLesson';

export function FindInstructorByLessons() {
  return (
    <div>
      <div className="px-[25px]">
        <Typography className="mb-[15px] text-center" color="foreground" variant="p" weight="light">
          Занятия
        </Typography>

        <div className="flex flex-col gap-[15px]">
          {/* здесь должен быть map */}
          <DrawerCardLesson>
            <InstructorLgCard
              action={() => {}}
              category="Эксперт"
              date="20-25 декабря 2024"
              imageUrl="https://cataas.com/cat"
              location="Горная база «Эльбрус»"
              name="Дмитрий Смирнов"
              numberReviews={254}
              rating={5}
              resort="Домбай"
              shouldHideButton
              sport="Фрирайд"
              studentName="Мария Горова"
              time="09:00 - 16:00"
            />
          </DrawerCardLesson>

          <DrawerCardLesson>
            <InstructorLgCard
              action={() => {}}
              category="Эксперт"
              date="20-25 декабря 2024"
              imageUrl="https://cataas.com/cat"
              location="Горная база «Эльбрус»"
              name="Дмитрий Смирнов"
              numberReviews={254}
              rating={5}
              resort="Домбай"
              shouldHideButton
              sport="Фрирайд"
              studentName="Мария Горова"
              time="09:00 - 16:00"
            />
          </DrawerCardLesson>

          <DrawerCardLesson>
            <InstructorLgCard
              action={() => {}}
              category="Эксперт"
              date="20-25 декабря 2024"
              imageUrl="https://cataas.com/cat"
              location="Горная база «Эльбрус»"
              name="Дмитрий Смирнов"
              numberReviews={254}
              rating={5}
              resort="Домбай"
              shouldHideButton
              sport="Фрирайд"
              studentName="Мария Горова"
              time="09:00 - 16:00"
            />
          </DrawerCardLesson>
        </div>
      </div>
    </div>
  );
}
