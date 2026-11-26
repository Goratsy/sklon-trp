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
   * При режиме «открыть»: если задано, сначала закрываем эти периоды, затем открываем текущие (редактирование открытых слотов)
   */
  initialPeriodsToClose?: Period[];
  /**
   * Callback для закрытия модального окна
   */
  onClose: () => void;
  /**
   * ID инструктора по умолчанию (используется если в периодах не указаны инструкторы)
   * Полезно для страниц, где модалка используется для конкретного инструктора
   */
  defaultInstructorId?: number;
  /**
   * ID курорта (если передан — используем его, не ждём загрузки справочника курортов)
   */
  resortId?: number | null;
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
 * Преобразует дату из ДД.ММ.ГГГГ и время ЧЧ:ММ в формат как в Swagger: YYYY-MM-DDTHH:mm (локальное время, без секунд и Z)
 * Пример: "2026-03-06T08:00"
 */
function toLocalDateTime(dateStr: string, time: string): string {
  const [day, month, year] = dateStr.split('.').map(Number);
  const [hours, minutes] = time.split(':').map(Number);
  const y = year;
  const M = String(month).padStart(2, '0');
  const D = String(day).padStart(2, '0');
  const h = String(hours).padStart(2, '0');
  const m = String(minutes).padStart(2, '0');
  return `${y}-${M}-${D}T${h}:${m}`;
}

/**
 * Хук для работы с открытием/закрытием слотов
 * Использует новый единый API endpoint для управления расписанием
 */
export function useOpenSlots({
  defaultInstructorId,
  initialPeriodsToClose,
  mode,
  onClose,
  onSave,
  onSlotsUpdated,
  periods,
  resortId: resortIdProp,
}: UseOpenSlotsOptions): UseOpenSlotsReturn {
  const { user } = useAuth();
  const { state: appStorage } = useAppStorage();
  const { isLoading: isLoadingAdminSchool, resortId: adminResortId } = useCurrentSchool();

  // Курорт: приоритет у переданного resortId, иначе админ — из школы, инструктор — из appStorage
  const resortId =
    resortIdProp ??
    (user?.role === 'Admin' ? adminResortId : (appStorage.resorts?.[0]?.id ?? null));
  const isLoadingResorts =
    resortId != null
      ? false
      : user?.role === 'Admin'
        ? isLoadingAdminSchool
        : appStorage.resorts === undefined;
  const isAdmin = user?.role === 'Admin';

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);

  /**
   * Сохраняет слоты используя новый единый API endpoint
   */
  const handleSaveSlots = useCallback(async () => {
    if (isLoadingResorts) {
      throw new Error(
        'Данные курорта загружаются. Подождите несколько секунд и нажмите «Сохранить» снова.',
      );
    }
    if (!user?.id) {
      throw new Error('Не авторизован');
    }
    if (!resortId || resortId <= 0) {
      throw new Error('Не удалось получить курорт. Обновите страницу или попробуйте позже.');
    }

    // Убеждаемся, что resortId - число
    const numericResortId = typeof resortId === 'number' ? resortId : Number(resortId);
    if (Number.isNaN(numericResortId) || numericResortId <= 0) {
      throw new Error('Неверный ID курорта');
    }

    // Определяем instructorsIds
    // Для админа: из periods (выбор в модалке) + defaultInstructorId (страница конкретного инструктора); всегда отправляем ID инструктора, когда он передан
    // Для инструктора: свой user.id или defaultInstructorId
    let instructorsIds: number[];

    if (isAdmin) {
      const allInstructorIds = new Set<number>();

      for (const period of periods) {
        if (period.instructorIds && period.instructorIds.length > 0) {
          for (const id of period.instructorIds) {
            const numId = Number(id);
            if (!Number.isNaN(numId) && numId > 0) {
              allInstructorIds.add(numId);
            }
          }
        }
      }

      // У админа на странице расписания инструктора всегда подставляем ID инструктора (и для открытия, и для закрытия слотов)
      if (defaultInstructorId != null && defaultInstructorId > 0) {
        allInstructorIds.add(defaultInstructorId);
      }

      if (allInstructorIds.size > 0) {
        instructorsIds = [...allInstructorIds];
      } else {
        throw new Error('Выберите хотя бы одного инструктора');
      }
    } else {
      instructorsIds = defaultInstructorId ? [defaultInstructorId] : [user.id];
    }

    // Преобразуем периоды в слоты для API (формат как в Swagger: YYYY-MM-DDTHH:mm)
    const slotsToOpen = periods.map((period) => {
      const startDate = toLocalDateTime(period.date, period.startTime);
      const endDate = toLocalDateTime(period.date, period.endTime);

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

    // Режим редактирования: закрываем старые открытые слоты, открываем текущие периоды
    const slotsToClose =
      mode === 'open' && initialPeriodsToClose != null && initialPeriodsToClose.length > 0
        ? initialPeriodsToClose.map((period) => {
            const startDate = toLocalDateTime(period.date, period.startTime);
            const endDate = toLocalDateTime(period.date, period.endTime);
            return {
              endDate,
              resortId: numericResortId,
              startDate,
            };
          })
        : [];

    // Формируем запрос согласно новому API
    const requestBody = {
      instructorsIds,
      toClose: mode === 'close' ? slotsToOpen : slotsToClose,
      toOpen: mode === 'open' ? slotsToOpen : [],
    };

    // Вызываем новый единый API endpoint
    const result = await scheduleApi.updateSchedule(requestBody);

    if ('error' in result && result.error) {
      const errorMessage =
        typeof result.error === 'string'
          ? result.error
          : `Не удалось ${mode === 'open' ? 'открыть' : 'закрыть'} слоты`;
      throw new Error(errorMessage);
    }

    // Проверяем статус ответа: 200 считается успешным
    const status = result.response?.status;
    if (status !== 200) {
      throw new Error(`Неожиданный статус ответа: ${status}`);
    }
  }, [
    periods,
    initialPeriodsToClose,
    user?.id,
    resortId,
    isLoadingResorts,
    mode,
    defaultInstructorId,
    isAdmin,
  ]);

  /**
   * Основная функция сохранения
   */
  const handleSave = useCallback(async () => {
    const isEditMode =
      mode === 'open' && initialPeriodsToClose != null && initialPeriodsToClose.length > 0;
    if (periods.length === 0 && !isEditMode) {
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
  }, [periods, handleSaveSlots, onSave, onSlotsUpdated, onClose, mode, initialPeriodsToClose]);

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
