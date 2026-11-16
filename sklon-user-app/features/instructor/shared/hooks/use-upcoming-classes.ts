'use client';

import { useCallback, useEffect, useState } from 'react';

import { api } from '@/shared/api/client';

import type { UpcomingClass } from '../components/upcoming-classes-list';

interface UseUpcomingClassesReturn {
  classes: UpcomingClass[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Мок данные для тестирования верстки
 */
const MOCK_CLASSES: UpcomingClass[] = [
  {
    chatId: 1,
    date: '21.12.2025',
    id: 1,
    isVerified: true,
    meetingPlace: 'Канатная дорога «Лунная Поляна»',
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Сноуборд',
    studentName: 'Мария Чумакова',
    studentPhotoUrl: 'https://cataas.com/cat?width=150&height=150',
    studentsCount: 1,
    tariff: 'Детский тариф',
    time: '8:00 - 10:30',
  },
  {
    chatId: 2,
    date: '22.12.2025',
    id: 2,
    isVerified: false,
    meetingPlace: 'Канатная дорога «Лунная Поляна»',
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Горные лыжи',
    studentName: 'Евгения Волкова',
    studentPhotoUrl: 'https://cataas.com/cat?width=150&height=150',
    studentsCount: 2,
    tariff: 'Взрослый тариф',
    time: '14:00 - 16:00',
  },
  {
    chatId: 3,
    date: '23.12.2025',
    id: 3,
    isVerified: true,
    meetingPlace: 'Горная база «Эльбрус»',
    resort: 'Горнолыжный курорт «Архыз»',
    sport: 'Фрирайд',
    studentName: 'Дмитрий Смирнов',
    studentPhotoUrl: 'https://cataas.com/cat?width=150&height=150',
    studentsCount: 1,
    tariff: 'Взрослый тариф',
    time: '9:00 - 12:00',
  },
];

/**
 * Хук для получения предстоящих занятий инструктора
 * @param useMock - Использовать мок данные для тестирования (по умолчанию true)
 * @returns Объект с данными предстоящих занятий, состоянием загрузки и ошибкой
 */
export function useUpcomingClasses(useMock = true): UseUpcomingClassesReturn {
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
        // setClasses([]);
        setClasses(MOCK_CLASSES);
        setIsLoading(false);
        return;
      }

      const result = await api.instructions.getFuture();

      if ('error' in result && result.error) {
        let errorMessage = 'Не удалось загрузить предстоящие занятия';

        // Нормализуем ошибку для пользователя
        if (typeof result.error === 'string') {
          const lowerError = result.error.toLowerCase();
          // Проверяем на сетевые ошибки
          if (
            lowerError.includes('network') ||
            lowerError.includes('fetch') ||
            lowerError.includes('cors') ||
            lowerError.includes('сеть')
          ) {
            errorMessage = 'Ошибка сети. Проверьте подключение к интернету';
          }
          // Проверяем на ошибки сервера
          else if (
            lowerError.includes('server') ||
            lowerError.includes('500') ||
            lowerError.includes('сервер')
          ) {
            errorMessage = 'Ошибка сервера. Попробуйте позже';
          } else {
            errorMessage = result.error;
          }
        } else if (result.error && typeof result.error === 'object') {
          const errorObj = result.error as Record<string, unknown>;
          // Извлекаем сообщение из объекта ошибки
          if ('detail' in errorObj && errorObj.detail) {
            errorMessage = String(errorObj.detail);
          } else if ('title' in errorObj && errorObj.title) {
            errorMessage = String(errorObj.title);
          } else if ('message' in errorObj && errorObj.message) {
            errorMessage = String(errorObj.message);
          }
        }

        setError(errorMessage);
        setClasses([]);
        return;
      }

      const data = 'data' in result ? result.data : null;

      if (!data || !Array.isArray(data)) {
        setClasses([]);
        return;
      }

      // Преобразуем данные API в формат компонента
      const transformedClasses: UpcomingClass[] = data.filter(Boolean).map((item) => {
        const studentName = item.instructor
          ? `${item.instructor.firstName || ''} ${item.instructor.lastName || ''}`.trim()
          : 'Неизвестный ученик';

        // Форматируем дату и время
        const startDate = item.startDate ? new Date(item.startDate) : null;
        const endDate = item.endDate ? new Date(item.endDate) : null;

        const formattedDate = startDate
          ? startDate.toLocaleDateString('ru-RU', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })
          : '';

        const formattedTime =
          startDate && endDate
            ? `${startDate.toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })} - ${endDate.toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit',
              })}`
            : '';

        // Определяем тариф
        const tariff = item.instructionType === 'Child' ? 'Детский тариф' : 'Взрослый тариф';

        // TODO: Получить фото ученика, курорт и место встречи из API
        // Пока используем заглушки
        const studentPhotoUrl = item.instructor?.id
          ? `/api/users/${item.instructor.id}/photo`
          : '/placeholder-avatar.png';

        return {
          chatId: item.id, // TODO: получить ID чата из API
          date: formattedDate,
          id: item.id ?? 0,
          isVerified: false, // TODO: получить из API
          meetingPlace: 'Канатная дорога «Лунная Поляна»', // TODO: получить из API
          resort: 'Горнолыжный курорт «Архыз»', // TODO: получить из API
          sport: item.sport || 'Не указано',
          studentName,
          studentPhotoUrl,
          studentsCount: 1, // TODO: получить из API
          tariff,
          time: formattedTime,
        };
      });

      setClasses(transformedClasses);
    } catch (error_) {
      const errorMessage =
        error_ instanceof Error ? error_.message : 'Не удалось загрузить предстоящие занятия';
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
