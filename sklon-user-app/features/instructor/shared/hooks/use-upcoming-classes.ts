'use client';

import { useCallback, useEffect, useState } from 'react';

import { api } from '@/shared/api';
import { useAuth } from '@/shared/store/auth';

import type { UpcomingClass } from '../components/upcoming-classes-list';

const LESSON_STATUS_LABELS: Record<string, string> = {
  Canceled: 'Отменено',
  Closed: 'Завершено',
  Created: 'Создано',
  Started: 'Началось',
  WaitingForPayment: 'Ожидает оплаты',
  WaitingForRating: 'Ожидает оценки',
  WaitingForStart: 'Предстоящее',
};

/** Ответ API /api/lessons/future — sport может быть объектом { id, name } или строкой */
type LessonsFutureResponse = {
  items: Array<{
    id?: string;
    orderId?: number;
    instructor?: {
      id?: string;
      firstName?: string;
      lastName?: string;
    };
    /** Клиент/ученик (если приходит с бэка) */
    client?: {
      firstName?: string;
      lastName?: string;
    };
    startDate?: string;
    endDate?: string;
    status?: string;
    resort?: {
      name?: string;
      meetingPlace?: string;
    };
    sport?: { id?: number; name?: string } | string;
    instructionType?: string;
  }>;
};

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
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Сноуборд',
    studentName: 'Мария Чумакова',
    studentPhotoUrl: '/placeholder-avatar.svg',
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
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Горные лыжи',
    studentName: 'Евгения Волкова',
    studentPhotoUrl: '/placeholder-avatar.svg',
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
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Фрирайд',
    studentName: 'Дмитрий Смирнов',
    studentPhotoUrl: '/placeholder-avatar.svg',
    studentsCount: 1,
    tariff: 'Взрослый тариф',
    time: '9:00 - 12:00',
  },
];

/**
 * Хук для получения предстоящих занятий инструктора
 * @param useMock - Использовать мок данные для тестирования (по умолчанию false — данные с бэка)
 * @returns Объект с данными предстоящих занятий, состоянием загрузки и ошибкой
 */
export function useUpcomingClasses(useMock = false): UseUpcomingClassesReturn {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [classes, setClasses] = useState<UpcomingClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async (): Promise<void> => {
    // Ждём пока авторизация загрузится
    if (isAuthLoading) {
      return;
    }

    // Если не авторизован — не делаем запрос (покажем пустой список)
    if (!isAuthenticated && !useMock) {
      setClasses([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      if (useMock) {
        await new Promise((resolve) => {
          setTimeout(resolve, 500);
        });
        setClasses(MOCK_CLASSES);
        setIsLoading(false);
        return;
      }

      const result = await api.lessons.getFuture();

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

      const data = 'data' in result ? (result.data as LessonsFutureResponse | undefined) : null;

      // Если нет данных или пустой массив — просто показываем пустой список (не ошибку)
      if (!data || !data.items || !Array.isArray(data.items)) {
        setClasses([]);
        return;
      }

      // Преобразуем данные API в формат компонента
      const transformedClasses: UpcomingClass[] = data.items.filter(Boolean).map((item, index) => {
        const clientName = item.client
          ? `${item.client.firstName || ''} ${item.client.lastName || ''}`.trim()
          : '';
        const studentName = clientName || 'Свой ученик';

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

        const tariff = item.instructionType === 'Child' ? 'Детский тариф' : 'Взрослый тариф';

        const durationHours =
          startDate && endDate
            ? Math.round(((endDate.getTime() - startDate.getTime()) / (60 * 60 * 1000)) * 10) / 10
            : undefined;

        const statusLabel = item.status
          ? (LESSON_STATUS_LABELS[item.status] ?? item.status)
          : undefined;

        // В ответе урока только instructor, фото клиента с бэка нет — показываем заглушку (как везде при отсутствии фото)
        const studentPhotoUrl = '/placeholder-avatar.svg';

        const numericId = item.id != null ? Number(item.id) : Number.NaN;
        const safeId = Number.isFinite(numericId) ? numericId : index;

        return {
          chatId: Number.isFinite(numericId) ? numericId : 0,
          date: formattedDate,
          durationHours,
          id: safeId,
          isVerified: item.status === 'WaitingForStart' || item.status === 'Started',
          meetingPlace: item.resort?.meetingPlace || 'Место встречи не указано',
          orderId: item.orderId,
          resort: item.resort?.name || 'Курорт не указан',
          sport:
            item.sport && typeof item.sport === 'object'
              ? ((item.sport as { name?: string }).name ?? 'Не указано')
              : typeof item.sport === 'string'
                ? item.sport
                : 'Не указано',
          status: statusLabel,
          studentName,
          studentPhotoUrl,
          studentsCount: 1,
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
  }, [useMock, isAuthLoading, isAuthenticated]);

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
