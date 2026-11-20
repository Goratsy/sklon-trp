'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { InstructorReviewData } from '@/entities/instructor/review/instructor-review';

import { InstructorRating, type RatingsDistribution } from '@/entities/instructor/rating';
import { InstructorReview } from '@/entities/instructor/review';
import CheckMark from '@/public/reactSVG/CheckMark';
import { useUser } from '@/shared/auth';
import {
  Accordion,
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

import { mockRatingsDistribution, mockReviews } from './instructor.mock';

interface InstructorProfileDrawerProps {
  children: React.ReactNode;
  /**
   * Имя инструктора
   */
  name?: string;
  /**
   * URL фото инструктора
   */
  photoUrl?: string;
  /**
   * Категория инструктора
   */
  category?: string;
  /**
   * Опыт работы в годах
   */
  experienceYears?: number;
  /**
   * Вид спорта
   */
  sport?: string;
  /**
   * Рейтинг пользователей
   */
  rating?: number;
  /**
   * Описание инструктора
   */
  description?: string;
  /**
   * Список отзывов
   */
  reviews?: InstructorReviewData[];
  /**
   * Распределение рейтингов
   */
  ratingsDistribution?: RatingsDistribution;
}

/**
 * Обработчик открытия доходов
 */
function handleIncome(router: ReturnType<typeof useRouter>): void {
  router.push('/instructor/income');
}

export function InstructorProfileDrawer({
  category = 'Категория А',
  children,
  description = '',
  experienceYears = 8,
  name,
  photoUrl,
  rating = 4.7,
  ratingsDistribution = mockRatingsDistribution,
  reviews = mockReviews,
  sport = 'Сноуборд',
}: InstructorProfileDrawerProps): React.JSX.Element {
  const router = useRouter();
  const user = useUser();

  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  // Получаем данные пользователя
  const instructorName =
    name || (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Иван Иванов');
  // Пока используем мок данные для фотографий
  const instructorPhotoUrl = photoUrl || 'https://cataas.com/cat?width=150&height=150';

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
            {reviews.map((review, index) => (
              <InstructorReview
                className="py-5 px-2 border-b border-secondary first:pt-0 last:pb-0 last:border-none"
                daysAgo={review.daysAgo}
                firstName={review.firstName}
                key={index}
                lastName={review.lastName}
                rating={review.rating}
                text={review.text}
              />
            ))}
          </div>
        </div>
      ),
      title: (
        <span>
          Оценка пользователей
          <div className="absolute right-7 top-1/2 -translate-y-1/2 text-primary font-semibold text-[26px] leading-none">
            {rating}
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
              <Image
                alt={instructorName}
                className="size-[100px] shrink-0 rounded-[15px] object-cover"
                height={100}
                src={instructorPhotoUrl}
                unoptimized
                width={100}
              />
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-[5px]">
                  <Typography color="primary" variant="h2">
                    {instructorName}
                  </Typography>
                  <CheckMark className="inline-block size-[15px]" />
                </div>
                <Typography color="secondary" variant="span" weight="light">
                  {category} · {experienceYears} лет опыта · {sport}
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
