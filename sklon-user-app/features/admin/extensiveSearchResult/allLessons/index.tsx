'use client';

import { InstructorLgCard } from '@/entities';
import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { DrawerLessonCard } from '@/features/common/instructor/components/DrawerLessonCard';
import { useInstructorsExtensiveSearch } from '@/features/common/instructor/hooks';
import { formatDateToFull, formatTimeRangeFromISO } from '@/features/common/instructorForms/utils';
import { Typography } from '@/shared/ui';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

export function ExtensiveSearchResultLessons() {
  const { data, isLoading } = useInstructorsExtensiveSearch({
    LessonsPageNumber: 1,
    LessonsPageSize: 10,
  });

  return (
    <div>
      <div className="px-[25px]">
        <Typography className="mb-[15px] text-center" color="foreground" variant="p" weight="light">
          Занятия
        </Typography>

        <div className="flex flex-col gap-[15px]">
          {isLoading && (
            <div className="flex justify-center items-center">
              <SpinnerLogo className="size-9" />
            </div>
          )}

          {!isLoading &&
            data?.lessons?.map((lesson) => (
              <DrawerLessonCard key={lesson.id} lesson={lesson} shouldShowClientName>
                <InstructorLgCard
                  action={() => {}}
                  amountStudents={lesson.clientsCount ?? 0}
                  date={formatDateToFull(lesson.startDate ?? '')}
                  imageUrl={buildUserPhotoUrl(lesson.instructor?.id) ?? ''}
                  location={lesson.resort?.meetingPlace ?? ''}
                  name={`${lesson.instructor?.firstName} ${lesson.instructor?.lastName}`}
                  numberReviews={lesson.instructor?.rating?.count ?? 0}
                  rating={lesson.instructor?.rating?.average ?? 0}
                  resort={lesson.resort?.name ?? ''}
                  sport={lesson.sport?.name ?? ''}
                  studentName={`${lesson.client?.firstName} ${lesson.client?.lastName}`}
                  tariff={lesson.tariff?.clients ?? ''}
                  time={formatTimeRangeFromISO(lesson.startDate ?? '', lesson.endDate ?? '')}
                />
              </DrawerLessonCard>
            ))}
        </div>
      </div>
    </div>
  );
}
