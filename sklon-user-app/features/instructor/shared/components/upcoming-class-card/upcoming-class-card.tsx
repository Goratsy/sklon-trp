'use client';

import * as React from 'react';
import { useState } from 'react';

import { StudentLgCard } from '@/entities/student/card';
import { cn } from '@/shared/lib/utils';

import type { UpcomingClass } from '../upcoming-classes-list';

import { UpcomingClassDetailsModal } from '../upcoming-class-details-modal';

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
      id,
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
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Формируем category из количества учеников и тарифа (тариф на новой строке)
    const category = `${formatStudentsCount(studentsCount)}\n${tariff}`;

    /**
     * Обработчик клика по карточке для открытия модального окна
     */
    const handleCardClick = (): void => {
      setIsModalOpen(true);
    };

    /**
     * Обработчик клика по кнопке перехода в чат (внутри карточки)
     */
    const handleChatClick = (): void => {
      if (chatId) {
        // TODO: Реализовать переход в чат или открыть модальное окно
        setIsModalOpen(true);
      }
    };

    // Формируем данные для модального окна
    const classData: UpcomingClass = {
      chatId,
      date,
      id,
      isVerified,
      meetingPlace,
      resort,
      sport,
      studentName,
      studentPhotoUrl,
      studentsCount,
      tariff,
      time,
    };

    return (
      <>
        <div
          className={cn('w-[300px] cursor-pointer', className)}
          onClick={handleCardClick}
          ref={ref}
          {...props}
        >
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
          />
        </div>
        <UpcomingClassDetailsModal
          classData={classData}
          onOpenChange={setIsModalOpen}
          open={isModalOpen}
          studentsCount={studentsCount}
          tariff={tariff}
        />
      </>
    );
  },
);

UpcomingClassCard.displayName = 'UpcomingClassCard';
