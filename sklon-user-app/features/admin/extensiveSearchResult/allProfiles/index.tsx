'use client';

import { buildUserPhotoUrl } from '@/features/common/common.utils';
import { DrawerInstructorProfileCard } from '@/features/common/instructor/components/DrawerInstructorProfileCard';
import { useInstructorsExtensiveSearch } from '@/features/common/instructor/hooks';
import { Typography } from '@/shared/ui';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

export function ExtensiveSearchResultProfiles() {
  const { data, isLoading } = useInstructorsExtensiveSearch({
    LessonsPageNumber: 1,
    LessonsPageSize: 10,
  });

  return (
    <div>
      <div className="px-[25px]">
        <Typography className="mb-[15px] text-center" color="foreground" variant="p" weight="light">
          Профили
        </Typography>

        <div className="flex flex-col gap-[15px]">
          {isLoading && (
            <div className="flex justify-center items-center">
              <SpinnerLogo className="size-9" />
            </div>
          )}

          {!isLoading &&
            data?.instructors?.map((profile) => (
              <DrawerInstructorProfileCard
                data={{
                  description: profile.description ?? '',
                  experienceInMonths: profile.experienceInMonths ?? 0,
                  firstName: profile?.firstName ?? '',
                  imageURL: buildUserPhotoUrl(profile?.id) ?? '',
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
                key={profile.id}
                query={`instructorId=${profile?.id ?? 0}`}
                redirectUrl="/admin/extensiveSearchResult/schedule"
              />
            ))}
        </div>
      </div>
    </div>
  );
}
