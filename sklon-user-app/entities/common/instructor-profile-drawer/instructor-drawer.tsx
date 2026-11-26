'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { InstructorMainInfoResponse } from '@/shared/api';

import { InstructorRating } from '@/entities/instructor/rating';
import { InstructorReview } from '@/entities/instructor/review';
import { formatDaysAgo } from '@/features/common/instructor/components/DrawerInstructorProfileCard/components/drawerAccordion/helpers';
import { useInstructorRatings } from '@/features/common/instructor/components/DrawerInstructorProfileCard/components/drawerAccordion/hook';
import CheckMark from '@/public/reactSVG/check-mark';
import { api } from '@/shared/api';
import { useUser } from '@/shared/store/auth';
import {
  Accordion,
  Avatar,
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
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

/** Опыт в месяцах → текст "X лет опыта" или "X мес. опыта" */
function formatExperience(experienceInMonths?: number | null): string {
  if (experienceInMonths == null || experienceInMonths <= 0) return '';
  if (experienceInMonths >= 12) {
    const years = Math.round(experienceInMonths / 12);
    return `${years} ${years === 1 ? 'год' : years < 5 ? 'года' : 'лет'} опыта`;
  }
  return `${experienceInMonths} мес. опыта`;
}

interface InstructorProfileDrawerProps {
  children: React.ReactNode;
  name?: string;
  photoUrl?: string;
  experienceYears?: number;
  sport?: string;
  sports?: string[];
  rating?: number;
  description?: string;
}

/**
 * Обработчик открытия доходов
 */
function handleIncome(router: ReturnType<typeof useRouter>): void {
  router.push('/instructor/income');
}

export function InstructorProfileDrawer({
  children,
  description: descriptionProp,
  experienceYears: experienceYearsProp,
  name: nameProp,
  photoUrl,
  rating: ratingProp,
  sport: sportProp,
  sports: sportsProp,
}: InstructorProfileDrawerProps): React.JSX.Element {
  const router = useRouter();
  const user = useUser();
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [profile, setProfile] = React.useState<InstructorMainInfoResponse | null>(null);
  const [profileLoading, setProfileLoading] = React.useState(false);
  const [profileError, setProfileError] = React.useState<string | null>(null);

  const {
    error: ratingsError,
    isLoading: ratingsLoading,
    ratingsDistribution,
    reviews,
  } = useInstructorRatings(user?.id ?? 0, isDrawerOpen);

  // Загружаем данные инструктора с бэка при открытии дровера
  React.useEffect(() => {
    if (!isDrawerOpen || !user?.id) return;
    let cancelled = false;
    setProfileError(null);
    setProfileLoading(true);
    api.instructors
      .getById({ path: { id: user.id } })
      .then((result) => {
        if (cancelled) return;
        if ('data' in result && result.data) {
          setProfile(result.data as InstructorMainInfoResponse);
        } else {
          setProfileError('Не удалось загрузить профиль');
        }
      })
      .catch(() => {
        if (!cancelled) setProfileError('Не удалось загрузить профиль');
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isDrawerOpen, user?.id]);

  // Данные для отображения: с бэка или из пропсов (приоритет у бэка)
  const name =
    nameProp ||
    (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '') ||
    (profile ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim() : '') ||
    'Иван Иванов';
  const sportsList =
    sportsProp ?? (profile?.sports && profile.sports.length > 0 ? profile.sports : undefined);
  const sportDisplay = sportsList?.length
    ? sportsList.join(' · ')
    : (sportProp ?? 'Вид спорта не указан');
  const experienceYears =
    experienceYearsProp ??
    (profile?.experienceInMonths != null ? Math.round(profile.experienceInMonths / 12) : undefined);
  const experienceDisplay =
    profile?.experienceInMonths != null
      ? formatExperience(profile.experienceInMonths)
      : experienceYears != null
        ? `${experienceYears} ${experienceYears === 1 ? 'год' : experienceYears < 5 ? 'года' : 'лет'} опыта`
        : '';
  const description = descriptionProp ?? profile?.description ?? '';
  const rating = ratingProp ?? profile?.rating?.average ?? undefined;

  const handleSettings = (): void => {
    router.push('/instructor/settings');
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

  const subtitleParts = [experienceDisplay, sportDisplay].filter(Boolean);
  const subtitle = subtitleParts.join(' · ');

  const accordionItems = [
    {
      content: description ? (
        <Typography color="muted" variant="p" weight="light">
          {description}
        </Typography>
      ) : (
        <Typography color="muted" variant="p" weight="light">
          Описание пока не добавлено
        </Typography>
      ),
      title: 'Описание',
    },
    {
      content: (
        <div className="flex flex-col gap-[27px]">
          <InstructorRating ratingsDistribution={ratingsDistribution} />

          <div className="flex flex-col">
            {!ratingsError &&
              !ratingsLoading &&
              reviews.map((review, index) => (
                <InstructorReview
                  className="py-5 px-2 border-b border-secondary first:pt-0 last:pb-0 last:border-none"
                  daysAgo={formatDaysAgo(review.dateOfCreate)}
                  firstName={review.fromUser?.firstName ?? ''}
                  key={review.id ?? index}
                  lastName={review.fromUser?.lastName ?? ''}
                  rating={review.score ?? 0}
                  text={review.notes ?? ''}
                />
              ))}

            {!ratingsError && !ratingsLoading && reviews.length === 0 && (
              <Typography color="muted" variant="p" weight="light">
                На данный момент нет отзывов
              </Typography>
            )}

            {ratingsError && (
              <Typography color="destructive" variant="p" weight="light">
                Ошибка загрузки отзывов
              </Typography>
            )}

            {ratingsLoading && (
              <div className="flex justify-center py-6">
                <SpinnerLogo className="size-7" />
              </div>
            )}
          </div>
        </div>
      ),
      title: (
        <span>
          Оценка пользователей
          <div className="absolute right-7 top-1/2 -translate-y-1/2 text-primary font-semibold text-[26px] leading-none">
            {rating != null && rating > 0 ? rating.toFixed(1) : '0.0'}
          </div>
        </span>
      ),
    },
  ];

  return (
    <Drawer onOpenChange={handleCancel} open={isDrawerOpen}>
      <DrawerTrigger onClick={() => setIsDrawerOpen(true)}>{children}</DrawerTrigger>
      <DrawerContent className="max-w-maximum mx-auto" shouldDisplayCloser>
        <DrawerLayout
          contentClassName="w-full"
          footer={
            <DrawerFooter className="pb-[35px] pt-0">
              <div className="flex gap-3 w-full ">
                <Button
                  className="flex-1"
                  onClick={handleSettings}
                  size="default"
                  variant="confirm"
                >
                  Настройки
                </Button>
                <Button
                  className="flex-1"
                  disabled
                  onClick={() => handleIncome(router)}
                  size="default"
                  variant="confirm"
                >
                  Доходы
                </Button>
              </div>
            </DrawerFooter>
          }
          header={
            <DrawerHeader className="absolute">
              <DrawerTitle className="sr-only">Профиль инструктора</DrawerTitle>
            </DrawerHeader>
          }
        >
          <div className="w-full flex flex-col gap-6">
            {/* Профиль инструктора */}
            <div className="flex flex-col items-center gap-4">
              <Avatar alt={name} className="size-[100px]" size={100} src={photoUrl} />
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-[5px]">
                  <Typography color="primary" variant="h2">
                    {name}
                  </Typography>
                  <CheckMark className="inline-block size-[15px]" />
                </div>
                {profileLoading ? (
                  <Typography color="secondary" variant="span" weight="light">
                    Загрузка...
                  </Typography>
                ) : profileError ? (
                  <Typography color="destructive" variant="span" weight="light">
                    {profileError}
                  </Typography>
                ) : subtitle ? (
                  <Typography color="secondary" variant="span" weight="light">
                    {subtitle}
                  </Typography>
                ) : null}
              </div>
            </div>

            <Accordion
              accordionItems={accordionItems}
              collapsible
              triggerClassName="relative text-[16px]"
              type="single"
              variant="asCard"
            />
          </div>
        </DrawerLayout>
      </DrawerContent>
    </Drawer>
  );
}
