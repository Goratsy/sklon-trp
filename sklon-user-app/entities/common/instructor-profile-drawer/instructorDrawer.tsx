'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import { InstructorRating } from '@/entities/instructor/rating';
import { InstructorReview } from '@/entities/instructor/review';
import CheckMark from '@/public/reactSVG/CheckMark';
import { useUser } from '@/shared/auth';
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

import { useInstructorProfile } from './useInstructorProfile';

interface InstructorProfileDrawerProps {
  children: React.ReactNode;
  /**
   * URL фото инструктора (не загружается с бэка, передаётся как пропс)
   */
  photoUrl?: string;
}

/**
 * Обработчик открытия доходов
 */
function handleIncome(router: ReturnType<typeof useRouter>): void {
  router.push('/instructor/income');
}

export function InstructorProfileDrawer({
  children,
  photoUrl,
}: InstructorProfileDrawerProps): React.JSX.Element {
  const router = useRouter();
  const user = useUser();
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  // Загружаем данные профиля с бэкенда
  const { data: profile, isLoading } = useInstructorProfile(user?.id);

  // Данные из бэка или fallback на данные пользователя
  // Если profile.name === 'Инструктор' (fallback из хука), используем данные из user
  const instructorName = (profile?.name && profile.name !== 'Инструктор')
    ? profile.name
    : (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Загрузка...');
  const category = profile?.category || '—';
  const experienceYears = profile?.experienceYears ?? 0;
  const sport = profile?.sport || '—';
  const rating = profile?.rating ?? 0;
  const description = profile?.description || '';
  const reviews = profile?.reviews || [];
  const ratingsDistribution = profile?.ratingsDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  const handleSettings = (): void => {
    router.push('/instructor/settings');
  };

  const handleCancel = () => {
    setIsDrawerOpen(false);
  };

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
            {reviews.length > 0 ? (
              reviews.map((review, index) => (
                <InstructorReview
                  className="py-5 px-2 border-b border-secondary first:pt-0 last:pb-0 last:border-none"
                  daysAgo={review.daysAgo}
                  firstName={review.firstName}
                  key={index}
                  lastName={review.lastName}
                  rating={review.rating}
                  text={review.text}
                />
              ))
            ) : (
              <Typography color="muted" variant="p" weight="light">
                Отзывов пока нет
              </Typography>
            )}
          </div>
        </div>
      ),
      title: (
        <span>
          Оценка пользователей
          <div className="absolute right-7 top-1/2 -translate-y-1/2 text-primary font-semibold text-[26px] leading-none">
            {rating > 0 ? rating.toFixed(1) : '—'}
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
              <Avatar
                alt={instructorName}
                className="size-[100px]"
                size={100}
                src={photoUrl}
              />
              <div className="flex flex-col items-center gap-2 w-full px-4">
                <div className="flex flex-wrap items-center justify-center gap-[5px] text-center">
                  <Typography className="text-center" color="primary" variant="h2">
                    {instructorName}
                  </Typography>
                  <CheckMark className="inline-block size-[15px] flex-shrink-0" />
                </div>
                <Typography color="secondary" variant="span" weight="light">
                  {isLoading ? 'Загрузка...' : `${category} · ${experienceYears > 0 ? `${experienceYears} лет опыта` : 'Начинающий'} · ${sport}`}
                </Typography>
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
