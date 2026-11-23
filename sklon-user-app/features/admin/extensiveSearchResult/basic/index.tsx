'use client';

import { InstructorLgCard } from '@/entities';
import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { DrawerInstructorProfileCard } from '@/features/common/instructor/components/DrawerInstructorProfileCard';
import { DrawerLessonCard } from '@/features/common/instructor/components/DrawerLessonCard';
import { useInstructorsExtensiveSearch } from '@/features/common/instructor/hooks';
import { formatDateToFull, formatTimeRangeFromISO } from '@/features/common/instructorForms/utils';
import { Link, Typography } from '@/shared/ui';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinnerLogo';

export const ExtensiveSearchResultBasic = () => {
  const { data, isLoading } = useInstructorsExtensiveSearch({});
  const lesson = data?.lessons ? data?.lessons[0] : null;
  const profile = data?.instructors ? data.instructors[0] : null;

  if (!lesson && !profile)
    return (
      <Typography className="text-center" color="greyLight" variant="p">
        Пожалуйста, упростите фильтры!
      </Typography>
    );

  return (
    <div>
      <div className="px-[25px]">
        <Typography className="mb-[15px] text-center" color="foreground" variant="p" weight="light">
          Профили
        </Typography>

        {isLoading && (
          <div className="flex justify-center items-center">
            <SpinnerLogo className="size-16" />
          </div>
        )}

        {!isLoading && profile && (
          <DrawerInstructorProfileCard
            data={{
              description: profile.description ?? '',
              experienceInMonths: profile.experienceInMonths ?? 0,
              firstName: profile?.firstName ?? '',
              imageURL: profile?.id ? buildUserPhotoUrl(profile.id) : '',
              instructorId: profile?.id ?? 0,
              lastName: profile.lastName ?? '',
              rating: profile.rating?.average ?? 0,
              reviewsCount: profile.rating?.count ?? 0,
              slotEnd: '',
              slotStart: '',
              sports: profile.sports,
              tariffs: profile.tariffs,
            }}
            isOnlyReadSchedule
            query={`instructorId=${profile?.id ?? 0}`}
            redirectUrl="/admin/extensiveSearchResult/schedule"
          />
        )}

        <Link className="block my-5 text-center" href="/admin/extensiveSearchResult/allProfiles">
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

        {isLoading && (
          <div className="flex justify-center items-center">
            <SpinnerLogo className="size-16" />
          </div>
        )}

        {/* todo category */}
        {!isLoading && lesson && (
          <DrawerLessonCard lesson={lesson}>
            <InstructorLgCard
              action={() => {}}
              amountStudents={lesson.clientsCount ?? 0}
              date={formatDateToFull(lesson.startDate ?? '')}
              imageUrl={lesson.instructor?.id ? buildUserPhotoUrl(lesson.instructor.id) : ''}
              location={lesson.resort?.meetingPlace ?? ''}
              name={`${lesson.instructor?.firstName} ${lesson.instructor?.lastName}`}
              numberReviews={lesson.instructor?.rating?.count ?? 0}
              rating={lesson.instructor?.rating?.average ?? 0}
              resort={lesson.resort?.name ?? ''}
              sport={lesson.sport?.name ?? ''}
              studentName={lesson.tariff?.clients}
              tariff={lesson.tariff?.clients ?? ''}
              time={formatTimeRangeFromISO(lesson.startDate ?? '', lesson.endDate ?? '')}
            />
          </DrawerLessonCard>
        )}

        <Link className="block mt-5 text-center" href="/admin/extensiveSearchResult/allLessons">
          Посмотреть все
        </Link>
      </div>
    </div>
  );
};
