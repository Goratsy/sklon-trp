'use client';

import * as React from 'react';
import { useState } from 'react';

import { StudentSmCard } from '@/entities/student/card';
import { cn } from '@/shared/lib/utils';

import type { UpcomingClass } from '../upcoming-classes-list';

import { PastClassDetailsModal } from '../past-class-details-modal';

interface PastClassCardProps extends Omit<
  React.ComponentProps<typeof StudentSmCard>,
  'date' | 'id' | 'imageUrl' | 'isStrongUser' | 'location' | 'name' | 'resort' | 'time'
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
  /**
   * Количество учеников
   */
  studentsCount: number;
  /**
   * Тариф
   */
  tariff: string;
  /**
   * Вид спорта
   */
  sport: string;
  /**
   * Длительность в часах (для дровера)
   */
  durationHours?: number;
  /**
   * Номер заказа с бэка (для дровера)
   */
  orderId?: number;
  /**
   * Статус занятия с бэка (для дровера)
   */
  status?: string;
}

/**
 * Карточка прошедшего занятия для инструктора
 * Использует готовый компонент StudentSmCard с адаптацией данных
 * При клике открывает модальное окно с деталями занятия
 * @param props - Свойства карточки
 * @returns JSX элемент карточки прошедшего занятия
 */
export const PastClassCard = React.forwardRef<HTMLDivElement, PastClassCardProps>(
  (
    {
      chatId: _chatId,
      className,
      date,
      durationHours,
      id,
      isVerified = false,
      meetingPlace,
      orderId,
      resort,
      sport,
      status,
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

    /**
     * Обработчик клика по карточке для открытия модального окна
     */
    const handleCardClick = (): void => {
      setIsModalOpen(true);
    };

    // Формируем данные для модального окна
    const classData: UpcomingClass = {
      chatId: _chatId,
      date,
      durationHours,
      id,
      isVerified,
      meetingPlace,
      orderId,
      resort,
      sport,
      status,
      studentName,
      studentPhotoUrl,
      studentsCount,
      tariff,
      time,
    };

    return (
      <>
        <div
          className={cn('w-full cursor-pointer', className)}
          onClick={handleCardClick}
          ref={ref}
          {...props}
        >
          <StudentSmCard
            date={date}
            imageUrl={studentPhotoUrl}
            isStrongUser={isVerified}
            location={meetingPlace}
            name={studentName}
            resort={resort}
            time={time}
          />
        </div>
        <PastClassDetailsModal
          classData={classData}
          onOpenChange={setIsModalOpen}
          open={isModalOpen}
          orderNumber={orderId != null ? String(orderId) : undefined}
          status={status}
          studentsCount={studentsCount}
          tariff={tariff}
        />
      </>
    );
  },
);

PastClassCard.displayName = 'PastClassCard';
