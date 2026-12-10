'use client';

import { useCallback, useEffect, useState } from 'react';

import { api, type LessonResponse } from '@/shared/api';
import { useAuth } from '@/shared/store/auth';

import type { UpcomingClass } from '../components/upcoming-classes-list';

/** Элемент урока с опциональными данными клиента (если приходят с бэка) */
type LessonItemWithClient = LessonResponse & {
  client?: { firstName?: string; lastName?: string };
};

const LESSON_STATUS_LABELS: Record<string, string> = {
  Canceled: 'Отменено',
  Closed: 'Завершено',
  Created: 'Создано',
  Started: 'Началось',
  WaitingForPayment: 'Ожидает оплаты',
  WaitingForRating: 'Ожидает оценки',
  WaitingForStart: 'Предстоящее',
};

/** Ответ API /api/lessons/history */
type LessonsHistoryResponse = {
  items: LessonResponse[];
};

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
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Сноуборд',
    studentName: 'Анна Петрова',
    studentPhotoUrl: '/placeholder-avatar.svg',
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
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Горные лыжи',
    studentName: 'Иван Сидоров',
    studentPhotoUrl: '/placeholder-avatar.svg',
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
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Фрирайд',
    studentName: 'Ольга Козлова',
    studentPhotoUrl: '/placeholder-avatar.svg',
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
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Сноуборд',
    studentName: 'Сергей Иванов',
    studentPhotoUrl: '/placeholder-avatar.svg',
    studentsCount: 1,
    tariff: 'Взрослый тариф',
    time: '11:00 - 13:00',
  },
];

/**
 * Хук для получения истории занятий инструктора (прошедших занятий)
 * @param useMock - Использовать мок данные для тестирования (по умолчанию false — данные с бэка)
 * @returns Объект с данными истории занятий, состоянием загрузки и ошибкой
 */
export function useHistoryClasses(useMock = false): UseHistoryClassesReturn {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [classes, setClasses] = useState<UpcomingClass[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClasses = useCallback(async (): Promise<void> => {
    // Ждём пока авторизация загрузится
    if (isAuthLoading) {
      return;
    }

    // Если не авторизован — не делаем запрос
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
        setClasses(MOCK_HISTORY_CLASSES);
        setIsLoading(false);
        return;
      }

      const result = await api.lessons.getHistory({
        query: { PageNumber: 0, PageSize: 50 },
      });

      if ('error' in result && result.error) {
        let errorMessage = 'Не удалось загрузить историю занятий';
        if (typeof result.error === 'string') {
          errorMessage = result.error;
        } else if (result.error && typeof result.error === 'object') {
          const err = result.error as Record<string, unknown>;
          if (err.detail) errorMessage = String(err.detail);
          else if (err.message) errorMessage = String(err.message);
        }
        setError(errorMessage);
        setClasses([]);
        return;
      }

      const data = 'data' in result ? (result.data as LessonsHistoryResponse | undefined) : null;

      if (!data || !data.items || !Array.isArray(data.items)) {
        setClasses([]);
        return;
      }

      // Преобразуем данные API в формат компонента
      const transformedClasses: UpcomingClass[] = data.items.filter(Boolean).map((item, index) => {
        const rawItem = item as LessonItemWithClient;
        const clientName = rawItem.client
          ? `${rawItem.client.firstName || ''} ${rawItem.client.lastName || ''}`.trim()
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

        // В ответе урока только instructor, фото клиента с бэка нет — показываем заглушку (как везде при отсутствии фото)
        const studentPhotoUrl = '/placeholder-avatar.svg';

        const tariff =
          item.tariff?.clients === 'Group' ? 'Групповой тариф' : 'Индивидуальный тариф';

        const durationHours =
          startDate && endDate
            ? Math.round(((endDate.getTime() - startDate.getTime()) / (60 * 60 * 1000)) * 10) / 10
            : undefined;

        const statusLabel = item.status
          ? (LESSON_STATUS_LABELS[item.status] ?? item.status)
          : undefined;

        const numericId = item.id != null ? Number(item.id) : Number.NaN;
        const safeId = Number.isFinite(numericId) ? numericId : index;

        return {
          chatId: Number.isFinite(numericId) ? numericId : 0,
          date: formattedDate,
          durationHours,
          id: safeId,
          isVerified: item.status === 'Closed' || false,
          meetingPlace: item.resort?.meetingPlace || 'Место встречи не указано',
          orderId: item.orderId,
          resort: item.resort?.name || 'Курорт не указан',
          sport: item.sport?.name || 'Не указано',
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
        error_ instanceof Error ? error_.message : 'Не удалось загрузить историю занятий';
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
