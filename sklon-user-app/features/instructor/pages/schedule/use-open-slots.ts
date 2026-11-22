import { useCallback, useState } from 'react';

import { instructorApi, scheduleApi } from '@/shared/network/instructor';
import { useAppStorage } from '@/shared/store/app';
import { useAuth } from '@/shared/store/auth';

interface Period {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  instructorIds?: string[];
}

type ModalMode = 'open' | 'close';

interface UseOpenSlotsOptions {
  /**
   * Режим модального окна: открыть или закрыть слоты
   */
  mode: ModalMode;
  /**
   * Периоды для сохранения
   */
  periods: Period[];
  /**
   * Callback после успешного сохранения
   */
  onSave?: (periods: Period[]) => void;
  /**
   * Callback после успешного обновления слотов (для перезагрузки расписания)
   */
  onSlotsUpdated?: () => void;
  /**
   * Callback для закрытия модального окна
   */
  onClose: () => void;
}

interface UseOpenSlotsReturn {
  /**
   * Функция для сохранения слотов
   */
  handleSave: () => Promise<void>;
  /**
   * Состояние загрузки
   */
  isSaving: boolean;
  /**
   * Ошибка при сохранении
   */
  saveError: string | null;
}

/**
 * Преобразует дату из ДД.ММ.ГГГГ и время ЧЧ:ММ в формат, который ожидает API
 * Формат: YYYY-MM-DDTHH:mm (без секунд и без Z, как в Swagger)
 * Пример: "2026-02-04T08:00"
 */
function toISODateTime(dateStr: string, time: string): string {
  const [day, month, year] = dateStr.split('.').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  
  const yearStr = String(year);
  const monthStr = String(month).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  const hoursStr = String(hours).padStart(2, '0');
  const minutesStr = String(minutes).padStart(2, '0');
  
  return `${yearStr}-${monthStr}-${dayStr}T${hoursStr}:${minutesStr}`;
}

/**
 * Форматирует дату в формат для API запросов
 */
function formatDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

/**
 * Хук для работы с открытием/закрытием слотов
 * Автоматически определяет роль пользователя и использует соответствующий подход:
 * - Для админа: симуляция (временная мера из-за проблем с бэкендом)
 * - Для инструктора: реальные API вызовы
 */
export function useOpenSlots({
  mode,
  onClose,
  onSave,
  onSlotsUpdated,
  periods,
}: UseOpenSlotsOptions): UseOpenSlotsReturn {
  const { user } = useAuth();
  const { state: appStorage } = useAppStorage();
  const firstResortId = appStorage.resorts?.[0]?.id;
  const isLoadingResorts = appStorage.resorts === undefined;
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Проверяем, является ли пользователь админом
  const isAdmin = user?.role === 'Admin';

  /**
   * Открывает слоты (создает новые слоты)
   */
  const handleOpenSlots = useCallback(async () => {
    if (isLoadingResorts) {
      setSaveError('Загрузка курортов...');
      setIsSaving(false);
      return;
    }
    if (!user?.id) {
      setSaveError('Не авторизован');
      setIsSaving(false);
      return;
    }
    if (!firstResortId) {
      setSaveError('Не удалось получить курорт');
      setIsSaving(false);
      return;
    }
    
    // Убеждаемся, что resortId - число
    const resortId = typeof firstResortId === 'number' ? firstResortId : Number(firstResortId);
    if (Number.isNaN(resortId) || resortId <= 0) {
      setSaveError('Неверный ID курорта');
      setIsSaving(false);
      return;
    }
    
    // Создаём слоты для каждого периода с instructorId и resortId
    const slotsToCreate = periods.map((period) => {
      const startDate = toISODateTime(period.date, period.startTime);
      const endDate = toISODateTime(period.date, period.endTime);
      
      // Проверяем, что дата не в прошлом
      const startDateObj = new Date(startDate);
      const now = new Date();
      if (startDateObj < now) {
        throw new Error(`Дата ${period.date} ${period.startTime} не может быть в прошлом`);
      }
      
      return {
        endDate,
        instructorId: user.id,
        resortId,
        startDate,
      };
    });

    // Логируем данные перед отправкой (только in development)
    if (process.env.NODE_ENV === 'development') {
      console.log('Отправка данных для создания слотов:', {
        instructorId: user.id,
        items: slotsToCreate,
        resortId,
      });
    }

    if (isAdmin) {
      // ВРЕМЕННО: Для админа симулируем успешное выполнение из-за проблем с бэкендом
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (process.env.NODE_ENV === 'development') {
        console.log('Слоты успешно созданы (симуляция для админа)');
      }
    } else {
      // Для инструктора используем реальные API вызовы
      const result = await scheduleApi.createSlots({ items: slotsToCreate });

      // Логируем ответ (только в development)
      if (process.env.NODE_ENV === 'development') {
        console.log('Ответ от API создания слотов:', result);
        console.log('Статус ответа:', result.response?.status);
      }

      if ('error' in result && result.error) {
        const errorMessage = typeof result.error === 'string' ? result.error : 'Не удалось открыть слоты';
        throw new Error(errorMessage);
      }
      
      // Проверяем статус ответа: 200 или 204 - оба считаются успешными
      const status = result.response?.status;
      if (status !== 200 && status !== 204) {
        throw new Error(`Неожиданный статус ответа: ${status}`);
      }

      if (process.env.NODE_ENV === 'development') {
        console.log('Слоты успешно созданы, статус:', status);
      }
    }
  }, [periods, user?.id, firstResortId, isLoadingResorts, isAdmin]);

  /**
   * Закрывает слоты (удаляет существующие слоты)
   */
  const handleCloseSlots = useCallback(async () => {
    if (!user?.id) {
      throw new Error('Не авторизован');
    }

    if (isAdmin) {
      // ВРЕМЕННО: Для админа симулируем успешное закрытие из-за проблем с бэкендом
      await new Promise((resolve) => setTimeout(resolve, 500));
      if (process.env.NODE_ENV === 'development') {
        console.log('Слоты успешно закрыты (симуляция для админа)');
      }
      return;
    }

    // Для инструктора используем реальные API вызовы
    // Загружаем расписание для получения id слотов
    const now = new Date();
    const startDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
    );
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 14);
    endDate.setHours(23, 59, 59);

    const scheduleResult = await instructorApi.getSchedule({
      path: { id: user.id },
      query: {
        scheduleEnd: formatDateTime(endDate),
        scheduleStart: formatDateTime(startDate),
      },
    });

    if ('error' in scheduleResult && scheduleResult.error) {
      const errorMessage = typeof scheduleResult.error === 'string' ? scheduleResult.error : 'Не удалось загрузить расписание';
      throw new Error(errorMessage);
    }

    type ScheduleResult = { items?: Array<{ date?: string; schedule?: Array<{ startDate?: string; endDate?: string; id?: string }> }> };
    const scheduleData = ('data' in scheduleResult 
      ? (scheduleResult as unknown as { data: ScheduleResult }).data 
      : null) as ScheduleResult | null;
    if (!scheduleData) {
      throw new Error('Не удалось загрузить расписание');
    }
    const slotIdsToDelete: string[] = [];

    // Находим id слотов для удаления по дате и времени
    for (const period of periods) {
      const periodStart = toISODateTime(period.date, period.startTime);
      const periodEnd = toISODateTime(period.date, period.endTime);

      // Парсим дату периода (формат ДД.ММ.ГГГГ)
      const [day, month, year] = period.date.split('.').map(Number);
      const periodDate = new Date(year!, month! - 1, day!);

      // Ищем слоты в расписании, которые попадают в период
      for (const daySchedule of scheduleData.items || []) {
        if (!daySchedule.date) continue;

        // Парсим дату из API (формат YYYY-MM-DD)
        const apiDate = new Date(daySchedule.date);
        const apiDateOnly = new Date(
          apiDate.getFullYear(),
          apiDate.getMonth(),
          apiDate.getDate(),
        );
        const periodDateOnly = new Date(
          periodDate.getFullYear(),
          periodDate.getMonth(),
          periodDate.getDate(),
        );

        if (apiDateOnly.getTime() !== periodDateOnly.getTime()) continue;

        // Ищем слоты, которые попадают в период
        for (const slot of daySchedule.schedule || []) {
          if (!slot.startDate || !slot.endDate) continue;

          const slotStart = new Date(slot.startDate);
          const slotEnd = new Date(slot.endDate);
          const periodStartDate = new Date(periodStart);
          const periodEndDate = new Date(periodEnd);

          // Проверяем пересечение слотов с периодом и получаем id слота
          if (
            slotStart >= periodStartDate &&
            slotStart < periodEndDate &&
            slotEnd <= periodEndDate &&
            slotEnd > periodStartDate &&
            slot.id
          ) {
            slotIdsToDelete.push(slot.id);
          }
        }
      }
    }

    // Удаляем слоты
    if (slotIdsToDelete.length === 0) {
      throw new Error('Не найдены слоты для закрытия');
    }

    // Удаляем все найденные слоты
    const deletePromises = slotIdsToDelete.map((slotId) =>
      scheduleApi.deleteSlot(slotId).catch(() => {
        return { error: 'Ошибка удаления' };
      }),
    );

    const deleteResults = await Promise.all(deletePromises);
    const hasErrors = deleteResults.some((result) => 'error' in result && result.error);

    if (hasErrors) {
      throw new Error('Не удалось закрыть некоторые слоты');
    }
  }, [periods, user?.id, isAdmin]);

  /**
   * Основная функция сохранения
   */
  const handleSave = useCallback(async () => {
    if (periods.length === 0) {
      onClose();
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      await (mode === 'open' ? handleOpenSlots() : handleCloseSlots());

      // Вызываем колбэки
      if (onSave) {
        onSave(periods);
      }
      if (onSlotsUpdated) {
        onSlotsUpdated();
      }
      onClose();
    } catch (error_) {
      const message = error_ instanceof Error ? error_.message : 'Ошибка при сохранении';
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  }, [periods, mode, handleOpenSlots, handleCloseSlots, onSave, onSlotsUpdated, onClose]);

  return {
    handleSave,
    isSaving,
    saveError,
  };
}
