'use client';

import { ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import CheckMark from '@/public/reactSVG/CheckMark';
import { InstructorRating, type RatingsDistribution } from '@/entities/instructor/rating';
import { InstructorReview } from '@/entities/instructor/review';
import type { InstructorReviewData } from '@/entities/instructor/review/instructor-review';
import { useUser } from '@/shared/auth';
import { cn } from '@/shared/lib/utils';
import { Button, Drawer, DrawerContent, DrawerFooter, DrawerTitle, Typography } from '@/shared/ui';

interface InstructorProfileDrawerProps {
  /**
   * Открыто ли модальное окно
   */
  open: boolean;
  /**
   * Обработчик закрытия модального окна
   */
  onOpenChange: (open: boolean) => void;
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

/**
 * Модальное окно с профилем инструктора
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
// Мок данные для отзывов
const mockReviews: InstructorReviewData[] = [
  {
    daysAgo: 3,
    firstName: 'Татьяна',
    lastName: 'А.',
    rating: 5,
    text: 'Отличный инструктор! Объясняет доступно, помог исправить ошибки в технике. За два занятия прогресс налицо.',
  },
  {
    daysAgo: 5,
    firstName: 'Алексей',
    lastName: 'П.',
    rating: 5,
    text: 'Иван профессионал! Научил карвингу за одно занятие. Отдельное спасибо за терпение и индивидуальный подход.',
  },
  {
    daysAgo: 7,
    firstName: 'Мария',
    lastName: 'С.',
    rating: 4,
    text: 'Хороший инструктор, но цена завышена. Есть более доступные варианты с таким же уровнем.',
  },
  {
    daysAgo: 10,
    firstName: 'Дмитрий',
    lastName: 'К.',
    rating: 5,
    text: 'Лучший инструктор на склоне! 8 лет опыта чувствуются в каждой детали. Рекомендую всем новичкам.',
  },
  {
    daysAgo: 12,
    firstName: 'Ольга',
    lastName: 'В.',
    rating: 4,
    text: 'Хороший специалист, но очень занят. Пришлось ждать записи 2 недели. Качество обучения на уровне.',
  },
];

const mockRatingsDistribution: RatingsDistribution = {
  1: 7,
  2: 8,
  3: 15,
  4: 25,
  5: 45,
};

export function InstructorProfileDrawer({
  category = 'Категория А',
  description = '',
  experienceYears = 8,
  name,
  onOpenChange,
  open,
  photoUrl,
  rating = 4.7,
  reviews = mockReviews,
  ratingsDistribution = mockRatingsDistribution,
  sport = 'Сноуборд',
}: InstructorProfileDrawerProps): React.JSX.Element {
  const router = useRouter();
  const user = useUser();
  const [isDescriptionOpen, setIsDescriptionOpen] = React.useState(false);
  const [isRatingOpen, setIsRatingOpen] = React.useState(false);

  // Получаем данные пользователя
  const instructorName =
    name || (user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Иван Иванов');
  // Пока используем мок данные для фотографий
  const instructorPhotoUrl = photoUrl || 'https://cataas.com/cat?width=150&height=150';

  /**
   * Обработчик открытия настроек
   */
  const handleSettings = (): void => {
    onOpenChange(false);
    router.push('/instructor/settings');
  };

  return (
    <Drawer direction="bottom" onOpenChange={onOpenChange} open={open} preventScrollRestoration>
      <DrawerContent className={cn('max-h-[90vh] md:max-w-2xl md:mx-auto')} shouldDisplayCloser>
        {/* Скрытый заголовок для доступности */}
        <DrawerTitle className="sr-only">Профиль инструктора</DrawerTitle>

        <div className="flex flex-col gap-6 overflow-y-auto px-5 pt-6 pb-6">
          {/* Профиль инструктора */}
          <div className="flex flex-col items-center gap-4">
            <Image
              alt={instructorName}
              className="size-[75px] shrink-0 rounded-[15px] object-cover"
              height={75}
              src={instructorPhotoUrl}
              unoptimized
              width={75}
            />
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-[5px]">
                <Typography color="primary" variant="p" weight="medium">
                  {instructorName}
                </Typography>
                <CheckMark className="inline-block size-[15px]" />
              </div>
              <Typography color="secondary" variant="span" weight="light">
                {category} · {experienceYears} лет опыта · {sport}
              </Typography>
            </div>
          </div>

          {/* Секция Описание */}
          <button
            className="flex items-center justify-between w-full p-4 bg-white rounded-[15px] shadow-xs"
            onClick={() => setIsDescriptionOpen(!isDescriptionOpen)}
            type="button"
          >
            <Typography color="black" variant="p" weight="light">
              Описание
            </Typography>
            <ChevronDown
              className={cn(
                'size-5 text-black transition-transform duration-200',
                isDescriptionOpen && 'rotate-180',
              )}
            />
          </button>
          {isDescriptionOpen && (
            <div className="px-4 pb-4">
              {description ? (
                <Typography color="muted" variant="p" weight="light">
                  {description}
                </Typography>
              ) : (
                <Typography color="muted" variant="p" weight="light">
                  Описание пока не добавлено
                </Typography>
              )}
            </div>
          )}

          {/* Секция Оценка пользователей */}
          <button
            className="flex items-center justify-between w-full p-4 bg-white rounded-[15px] shadow-xs"
            onClick={() => setIsRatingOpen(!isRatingOpen)}
            type="button"
          >
            <Typography color="black" variant="p" weight="light">
              Оценка пользователей
            </Typography>
            <div className="flex items-center gap-2">
              <Typography color="primary" variant="h1" weight="medium">
                {rating}
              </Typography>
              <ChevronDown
                className={cn(
                  'size-5 text-black transition-transform duration-200',
                  isRatingOpen && 'rotate-180',
                )}
              />
            </div>
          </button>
          {isRatingOpen && (
            <div className="px-4 pb-4">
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
            </div>
          )}
        </div>

        {/* Кнопки действий */}
        <div className="w-full px-5 pb-6 pt-0">
          <div className="flex gap-3 w-full">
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
        </div>
      </DrawerContent>
    </Drawer>
  );
}
