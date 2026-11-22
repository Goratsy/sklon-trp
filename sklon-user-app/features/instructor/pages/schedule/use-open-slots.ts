import { useCallback, useState } from 'react';

import { useCurrentSchool } from '@/features/admin/adminSchedule/hooks/use-current-school';
import { scheduleApi } from '@/shared/network/instructor';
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
  /**
   * ID инструктора по умолчанию (используется если в периодах не указаны инструкторы)
   * Полезно для страниц, где модалка используется для конкретного инструктора
   */
  defaultInstructorId?: number;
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
  /**
   * Сообщение об ошибке для модального окна
   */
  errorMessage: string | null;
  /**
   * Открыта ли модалка с ошибкой
   */
  isErrorModalOpen: boolean;
  /**
   * Закрыть модалку с ошибкой
   */
  closeErrorModal: () => void;
}

/**
 * Преобразует дату из ДД.ММ.ГГГГ и время ЧЧ:ММ в ISO формат с миллисекундами и Z
 * Формат: YYYY-MM-DDTHH:mm:ss.SSSZ (как в Swagger)
 * Пример: "2026-02-16T11:48:01.505Z"
 */
function toISODateTime(dateStr: string, time: string): string {
  const [day, month, year] = dateStr.split('.').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  
  const date = new Date(Date.UTC(year, month - 1, day, hours, minutes, 0, 0));
  
  // Форматируем в ISO строку с Z
  return date.toISOString();
}

/**
 * Хук для работы с открытием/закрытием слотов
 * Использует новый единый API endpoint для управления расписанием
 */
export function useOpenSlots({
  defaultInstructorId,
  mode,
  onClose,
  onSave,
  onSlotsUpdated,
  periods,
}: UseOpenSlotsOptions): UseOpenSlotsReturn {
  const { user } = useAuth();
  const { state: appStorage } = useAppStorage();
  const { resortId: adminResortId, isLoading: isLoadingAdminSchool } = useCurrentSchool();
  
  // Для админа используем курорт из текущей школы, для инструктора — первый курорт из списка
  const isAdmin = user?.role === 'Admin';
  const resortId = isAdmin ? adminResortId : (appStorage.resorts?.[0]?.id ?? null);
  const isLoadingResorts = isAdmin ? isLoadingAdminSchool : (appStorage.resorts === undefined);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);

  /**
   * Сохраняет слоты используя новый единый API endpoint
   */
  const handleSaveSlots = useCallback(async () => {
    if (isLoadingResorts) {
      throw new Error('Загрузка курортов...');
    }
    if (!user?.id) {
      throw new Error('Не авторизован');
    }
    if (!resortId || resortId <= 0) {
      throw new Error('Не удалось получить курорт');
    }
    
    // Убеждаемся, что resortId - число
    const numericResortId = typeof resortId === 'number' ? resortId : Number(resortId);
    if (Number.isNaN(numericResortId) || numericResortId <= 0) {
      throw new Error('Неверный ID курорта');
    }

    // Определяем instructorsIds
    // Для админа: только из periods или defaultInstructorId (никогда не подставляем user.id — слоты создаются только для инструкторов)
    // Для инструктора: всегда его собственный ID или defaultInstructorId
    let instructorsIds: number[];
    
    if (isAdmin) {
      // Для админа собираем все уникальные instructorIds из periods
      const allInstructorIds = new Set<number>();
      
      for (const period of periods) {
        if (period.instructorIds && period.instructorIds.length > 0) {
          // Преобразуем строковые ID в числа
          period.instructorIds.forEach((id) => {
            const numId = Number(id);
            if (!Number.isNaN(numId) && numId > 0) {
              allInstructorIds.add(numId);
            }
          });
        }
      }
      
      if (allInstructorIds.size > 0) {
        instructorsIds = Array.from(allInstructorIds);
      } else if (defaultInstructorId) {
        instructorsIds = [defaultInstructorId];
      } else {
        throw new Error('Выберите хотя бы одного инструктора');
      }
    } else {
      instructorsIds = defaultInstructorId ? [defaultInstructorId] : [user.id];
    }

    // Преобразуем периоды в слоты для API
    const slots = periods.map((period) => {
      const startDate = toISODateTime(period.date, period.startTime);
      const endDate = toISODateTime(period.date, period.endTime);
      
      // Проверяем, что дата не в прошлом
      const startDateObj = new Date(startDate);
      const now = new Date();
      if (startDateObj < now && mode === 'open') {
        throw new Error(`Дата ${period.date} ${period.startTime} не может быть в прошлом`);
      }
      
      return {
        endDate,
        resortId: numericResortId,
        startDate,
      };
    });

    // Формируем запрос согласно новому API
    const requestBody = {
      instructorsIds,
      toClose: mode === 'close' ? slots : [],
      toOpen: mode === 'open' ? slots : [],
    };

    // Вызываем новый единый API endpoint
    const result = await scheduleApi.updateSchedule(requestBody);

    if ('error' in result && result.error) {
      const errorMessage = typeof result.error === 'string' ? result.error : `Не удалось ${mode === 'open' ? 'открыть' : 'закрыть'} слоты`;
      throw new Error(errorMessage);
    }
    
    // Проверяем статус ответа: 200 считается успешным
    const status = result.response?.status;
    if (status !== 200) {
      throw new Error(`Неожиданный статус ответа: ${status}`);
    }
  }, [periods, user?.id, resortId, isLoadingResorts, isAdmin, mode, defaultInstructorId]);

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
    setErrorMessage(null);
    setIsErrorModalOpen(false);

    try {
      await handleSaveSlots();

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
      setErrorMessage(message);
      setIsErrorModalOpen(true);
    } finally {
      setIsSaving(false);
    }
  }, [periods, handleSaveSlots, onSave, onSlotsUpdated, onClose, mode, isAdmin]);

  const closeErrorModal = useCallback(() => {
    setIsErrorModalOpen(false);
    setErrorMessage(null);
    setSaveError(null);
  }, []);

  return {
    closeErrorModal,
    errorMessage,
    handleSave,
    isErrorModalOpen,
    isSaving,
    saveError,
  };
}
