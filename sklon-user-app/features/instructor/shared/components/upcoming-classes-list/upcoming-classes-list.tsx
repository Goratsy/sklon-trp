'use client';

import * as React from 'react';

import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

import { UpcomingClassCard } from '../upcoming-class-card';

export interface UpcomingClass {
  id: number;
  studentName: string;
  studentPhotoUrl: string;
  isVerified?: boolean;
  sport: string;
  studentsCount: number;
  tariff: string;
  resort: string;
  meetingPlace: string;
  date: string;
  time: string;
  chatId?: number;
  /** Номер заказа с бэка (для дровера) */
  orderId?: number;
  /** Статус занятия с бэка */
  status?: string;
  /** Длительность в часах (для отображения в дровере) */
  durationHours?: number;
}

interface UpcomingClassesListProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Список предстоящих занятий
   */
  classes: UpcomingClass[];
}

/**
 * Список предстоящих занятий с горизонтальной прокруткой и индикатором слайдера
 * @param props - Свойства компонента
 * @returns JSX элемент списка предстоящих занятий
 */
export const UpcomingClassesList = React.forwardRef<HTMLDivElement, UpcomingClassesListProps>(
  ({ classes, className, ...props }, ref) => {
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);
    const [currentPage, setCurrentPage] = React.useState(0);
    const isScrollingRef = React.useRef(false);

    // Вычисляем количество страниц (по 2 карточки на страницу)
    const totalPages = Math.ceil(classes.length / 2);

    /**
     * Обработчик прокрутки контейнера
     * Определяет активную страницу на основе видимости рядов карточек
     */
    const handleScroll = (): void => {
      // Игнорируем события прокрутки во время программной прокрутки
      if (isScrollingRef.current) {
        return;
      }

      if (!scrollContainerRef.current) {
        return;
      }

      const container = scrollContainerRef.current;
      const scrollLeft = container.scrollLeft;
      const containerWidth = container.clientWidth;
      const rows = container.querySelectorAll('[data-row]');

      // Находим ряд, который больше всего виден (центр ряда ближе всего к центру контейнера)
      let newPage = 0;
      let minDistance = Infinity;
      const containerCenter = scrollLeft + containerWidth / 2;

      for (const [i, row_] of rows.entries()) {
        const row = row_ as HTMLElement;
        const rowLeft = row.offsetLeft;
        const rowWidth = row.offsetWidth;
        const rowCenter = rowLeft + rowWidth / 2;
        const distance = Math.abs(containerCenter - rowCenter);

        if (distance < minDistance) {
          minDistance = distance;
          newPage = i;
        }
      }

      setCurrentPage(newPage);
    };

    React.useEffect(() => {
      const container = scrollContainerRef.current;
      if (!container) {
        return;
      }

      container.addEventListener('scroll', handleScroll);
      handleScroll();

      return () => {
        container.removeEventListener('scroll', handleScroll);
      };
    }, [classes.length]);

    if (classes.length === 0) {
      return (
        <div
          className={cn('flex flex-1 items-center justify-center text-center px-4', className)}
          ref={ref}
          {...props}
        >
          <Typography className="leading-relaxed" color="secondary" variant="p" weight="light">
            На данный момент у Вас нет
            <br />
            предстоящих занятий.
          </Typography>
        </div>
      );
    }

    return (
      <div className={cn('w-full', className)} ref={ref} {...props}>
        <div className="overflow-x-auto py-2 no-scrollbar px-4" ref={scrollContainerRef}>
          <div className="inline-flex flex-col gap-4" style={{ width: 'max-content' }}>
            {/* Разбиваем карточки на пары для двух рядов */}
            {Array.from({ length: Math.ceil(classes.length / 2) }, (_, rowIndex) => (
              <div className="flex gap-4" data-row key={rowIndex}>
                {classes.slice(rowIndex * 2, rowIndex * 2 + 2).map((classItem, idx) => (
                  <UpcomingClassCard
                    key={Number.isFinite(classItem.id) ? classItem.id : `row-${rowIndex}-${idx}`}
                    {...classItem}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Индикатор слайдера (точки) */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-4">
            {Array.from({ length: totalPages }, (_, index) => {
              const isActive = index === currentPage;
              return (
                <button
                  aria-label={`Перейти на страницу ${index + 1}`}
                  className={cn(
                    'h-2 w-2 rounded-full transition-colors duration-300',
                    isActive ? 'bg-primary' : 'bg-secondary',
                  )}
                  key={index}
                  onClick={() => {
                    if (!scrollContainerRef.current) {
                      return;
                    }
                    const container = scrollContainerRef.current;
                    const rows = container.querySelectorAll('[data-row]');
                    const targetRow = rows[index] as HTMLElement;
                    if (targetRow) {
                      // Обновляем состояние сразу для мгновенной обратной связи
                      setCurrentPage(index);

                      // Устанавливаем флаг программной прокрутки
                      isScrollingRef.current = true;

                      // Для первого элемента прокручиваем к началу
                      // Для остальных прокручиваем на ширину одного столбца (карточка 300px + gap 16px = 316px)
                      // offsetLeft второго ряда уже включает ширину первого ряда, поэтому вычитаем только padding
                      const cardWidth = 300;
                      const gap = 16;
                      const columnWidth = cardWidth + gap; // 316px
                      const targetScrollLeft = index === 0 ? 0 : columnWidth * index;

                      // Используем requestAnimationFrame для более надежной прокрутки
                      requestAnimationFrame(() => {
                        container.scrollTo({
                          behavior: 'smooth',
                          left: targetScrollLeft,
                        });
                      });

                      // Сбрасываем флаг после завершения прокрутки
                      setTimeout(() => {
                        isScrollingRef.current = false;
                        // Убеждаемся, что активная страница правильная
                        setCurrentPage(index);
                      }, 600);
                    }
                  }}
                  type="button"
                />
              );
            })}
          </div>
        )}
      </div>
    );
  },
);

UpcomingClassesList.displayName = 'UpcomingClassesList';
