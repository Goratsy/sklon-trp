import { type FC, type HTMLAttributes } from 'react';

import { InstructorLgCard } from '@/entities';
import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { DrawerLessonCard } from '@/features/common/instructor/components/DrawerLessonCard';
import { extractTimeValue, formatDateToFull } from '@/features/common/instructorForms/utils';
import { LessonResponse } from '@/shared/api';
import { Carousel, Typography } from '@/shared/ui';

type HomeCarouselProps = HTMLAttributes<HTMLDivElement> & { futureLessons: LessonResponse[] };

export const HomeCarousel: FC<HomeCarouselProps> = ({ futureLessons, ...props }) => {
  return (
    <div {...props}>
      <Typography className="text-center leading-none" color="primary" variant="h2">
        Предстоящие занятия
      </Typography>

      {futureLessons.length > 0 ? (
        <Carousel
          className="w-full"
          classNameSlide="min-w-[290px] last:pr-4 py-0"
          classNameSlideContainer="pr-4 mb-0 py-5"
        >
          {futureLessons.map((lesson) => (
            <DrawerLessonCard key={lesson.id} lesson={lesson}>
              <InstructorLgCard
                action={() => {}}
                amountStudents={lesson.clientsCount ?? 0}
                date={formatDateToFull(lesson.startDate ?? '')}
                imageUrl={buildUserPhotoUrl(lesson.id)}
                location={lesson.resort?.meetingPlace ?? ''}
                name={
                  [lesson.instructor?.firstName, lesson.instructor?.lastName]
                    .filter(Boolean)
                    .join(' ') || 'Инструктор'
                }
                numberReviews={lesson.instructor?.rating?.count ?? 0}
                rating={lesson.instructor?.rating?.average ?? 0}
                resort={lesson.resort?.name ?? ''}
                sport={lesson.sport?.name ?? ''}
                tariff={lesson.tariff?.clients ?? ''}
                time={extractTimeValue(lesson.startDate ?? '') ?? ''}
              />
            </DrawerLessonCard>
          ))}
        </Carousel>
      ) : (
        <Typography className="mt-[15vh] text-center" color="greyLight" variant="p">
          На данный момент у Вас
          <br /> нет предстоящих занятий.
        </Typography>
      )}
    </div>
  );
};
