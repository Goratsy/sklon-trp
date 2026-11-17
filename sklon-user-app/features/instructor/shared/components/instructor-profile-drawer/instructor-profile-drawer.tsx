'use client';

import { ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import CheckMark from '@/public/reactSVG/CheckMark';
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
}

/**
 * Обработчик открытия доходов
 */
function handleIncome(): void {
  // TODO: Реализовать переход в доходы
  console.log('Открыть доходы');
}

/**
 * Модальное окно с профилем инструктора
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function InstructorProfileDrawer({
  category = 'Категория А',
  description = '',
  experienceYears = 8,
  name,
  onOpenChange,
  open,
  photoUrl,
  rating = 4.7,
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
                'size-5 text-secondary transition-transform duration-200',
                isDescriptionOpen && 'rotate-180',
              )}
            />
          </button>
          {isDescriptionOpen && description && (
            <div className="px-4 pb-4">
              <Typography color="muted" variant="p" weight="light">
                {description}
              </Typography>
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
              <Typography color="primary" variant="p" weight="medium">
                {rating}
              </Typography>
              <ChevronDown
                className={cn(
                  'size-5 text-secondary transition-transform duration-200',
                  isRatingOpen && 'rotate-180',
                )}
              />
            </div>
          </button>
          {isRatingOpen && (
            <div className="px-4 pb-4">
              <Typography color="muted" variant="p" weight="light">
                Детальная информация о рейтинге
              </Typography>
            </div>
          )}
        </div>

        {/* Кнопки действий */}
        <DrawerFooter className="gap-3 border-none pt-0">
          <div className="flex gap-3">
            <Button
              className="flex-1 bg-primary text-white hover:bg-primary/90"
              onClick={handleSettings}
              size="default"
              variant="custom"
            >
              Настройки
            </Button>
            <Button
              className="flex-1 bg-primary text-white hover:bg-primary/90"
              onClick={handleIncome}
              size="default"
              variant="custom"
            >
              Доходы
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
