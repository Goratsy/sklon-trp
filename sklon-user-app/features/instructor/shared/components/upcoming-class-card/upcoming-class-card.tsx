'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import { StudentLgCard } from '@/entities/student/card';
import { cn } from '@/shared/lib/utils';

/**
 * Форматирует количество учеников для отображения
 */
const formatStudentsCount = (count: number): string => {
  if (count === 1) {
    return '1 Ученик';
  }
  return `${count} Ученика`;
};

interface UpcomingClassCardProps extends Omit<
  React.ComponentProps<typeof StudentLgCard>,
  'action' | 'category' | 'id' | 'imageUrl' | 'isStrongUser' | 'location' | 'name'
> {
  /**
   * ID занятия
   */
  id: number;
  /**
   * Имя ученика
   */
  studentName: string;
  /**
   * Фото ученика
   */
  studentPhotoUrl: string;
  /**
   * Проверенный пользователь
   */
  isVerified?: boolean;
  /**
   * Вид спорта
   */
  sport: string;
  /**
   * Количество учеников
   */
  studentsCount: number;
  /**
   * Тариф (Детский/Взрослый)
   */
  tariff: string;
  /**
   * Название курорта
   */
  resort: string;
  /**
   * Место встречи
   */
  meetingPlace: string;
  /**
   * Дата занятия (формат: DD.MM.YYYY)
   */
  date: string;
  /**
   * Время занятия (формат: HH:mm - HH:mm)
   */
  time: string;
  /**
   * ID чата для перехода
   */
  chatId?: number;
}

/**
 * Карточка предстоящего занятия для инструктора
 * Использует готовый компонент StudentLgCard с адаптацией данных
 * @param props - Свойства карточки
 * @returns JSX элемент карточки предстоящего занятия
 */
export const UpcomingClassCard = React.forwardRef<HTMLDivElement, UpcomingClassCardProps>(
  (
    {
      chatId,
      className,
      date,
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      id: _id, // Исключаем id из пропсов (не передается в StudentLgCard, где ожидается string, а у нас number)
      isVerified = false,
      meetingPlace,
      resort,
      sport,
      studentName,
      studentPhotoUrl,
      studentsCount,
      tariff,
      time,
      ...props
    },
    ref,
  ) => {
    const router = useRouter();

    // Формируем category из количества учеников и тарифа (тариф на новой строке)
    const category = `${formatStudentsCount(studentsCount)}\n${tariff}`;

    /**
     * Обработчик клика по кнопке перехода в чат
     */
    const handleChatClick = (): void => {
      if (chatId) {
        router.push(`/chat/${chatId}`);
      }
    };

    return (
      <div className={cn('w-[300px]', className)} ref={ref}>
        <StudentLgCard
          action={handleChatClick}
          category={category}
          date={date}
          imageUrl={studentPhotoUrl}
          isStrongUser={isVerified}
          location={meetingPlace}
          name={studentName}
          resort={resort}
          sport={sport}
          time={time}
          {...props}
        />
      </div>
    );
  },
);

UpcomingClassCard.displayName = 'UpcomingClassCard';
