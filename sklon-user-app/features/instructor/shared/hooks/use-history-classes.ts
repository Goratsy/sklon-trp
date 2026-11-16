'use client';

import { useCallback, useEffect, useState } from 'react';

import type { UpcomingClass } from '../components/upcoming-classes-list';

interface UseHistoryClassesReturn {
  classes: UpcomingClass[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Мок данные для тестирования верстки истории занятий
 */
const MOCK_HISTORY_CLASSES: UpcomingClass[] = [
  {
    chatId: 10,
    date: '15.12.2025',
    id: 10,
    isVerified: true,
    meetingPlace: 'Канатная дорога «Лунная Поляна»',
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Сноуборд',
    studentName: 'Анна Петрова',
    studentPhotoUrl: 'https://cataas.com/cat?width=150&height=150',
    studentsCount: 1,
    tariff: 'Детский тариф',
    time: '10:00 - 12:00',
  },
  {
    chatId: 11,
    date: '14.12.2025',
    id: 11,
    isVerified: false,
    meetingPlace: 'Горная база «Эльбрус»',
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Горные лыжи',
    studentName: 'Иван Сидоров',
    studentPhotoUrl: 'https://cataas.com/cat?width=150&height=150',
    studentsCount: 2,
    tariff: 'Взрослый тариф',
    time: '14:00 - 16:30',
  },
  {
    chatId: 12,
    date: '13.12.2025',
    id: 12,
    isVerified: true,
    meetingPlace: 'Канатная дорога «Лунная Поляна»',
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Фрирайд',
    studentName: 'Ольга Козлова',
    studentPhotoUrl: 'https://cataas.com/cat?width=150&height=150',
    studentsCount: 1,
    tariff: 'Взрослый тариф',
    time: '9:00 - 11:00',
  },
  {
    chatId: 13,
    date: '12.12.2025',
    id: 13,
    isVerified: true,
    meetingPlace: 'Горная база «Эльбрус»',
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Сноуборд',
    studentName: 'Сергей Иванов',
    studentPhotoUrl: 'https://cataas.com/cat?width=150&height=150',
    studentsCount: 1,
    tariff: 'Взрослый тариф',
    time: '11:00 - 13:00',
  },
];

/**
 * Хук для получения истории занятий инструктора (прошедших занятий)
 * @param useMock - Использовать мок данные для тестирования (по умолчанию true)
 * @returns Объект с данными истории занятий, состоянием загрузки и ошибкой
 */
export function useHistoryClasses(useMock = true): UseHistoryClassesReturn {
  const [classes, setClasses] = useState<UpcomingClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      // Используем мок данные для тестирования верстки
      if (useMock) {
        // Имитируем задержку загрузки
        await new Promise((resolve) => {
          setTimeout(resolve, 500);
        });
        setClasses(MOCK_HISTORY_CLASSES);
        setIsLoading(false);
        return;
      }

      // TODO: Добавить API метод для получения истории занятий
      // const result = await api.instructions.getPast();
      // Аналогично useUpcomingClasses, но для прошедших занятий

      setClasses([]);
    } catch (error_) {
      const errorMessage =
        error_ instanceof Error ? error_.message : 'Не удалось загрузить историю занятий';
      setError(errorMessage);
      setClasses([]);
    } finally {
      setIsLoading(false);
    }
  }, [useMock]);

  useEffect(() => {
    void fetchClasses();
  }, [fetchClasses]);

  return {
    classes,
    error,
    isLoading,
    refetch: fetchClasses,
  };
}
