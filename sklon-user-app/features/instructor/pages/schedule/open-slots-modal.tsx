'use client';

import { Plus, X } from 'lucide-react';
import * as React from 'react';
import { createPortal } from 'react-dom';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

import { instructorApi, scheduleApi } from '@/shared/network/instructor';
import { useAuth } from '@/shared/store/auth';
import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  InstructorSelect,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

import { useResorts } from './use-resorts';

type ModalMode = 'open' | 'close';

interface OpenSlotsModalProps {
  /**
   * Открыто ли модальное окно
   */
  open: boolean;
  /**
   * Обработчик закрытия модального окна
   */
  onOpenChange: (open: boolean) => void;
  /**
   * Выбранные слоты (оранжевые, booked)
   */
  selectedSlots: Array<{
    day: ScheduleDay;
    slotIndex: number;
    timeLabel: string;
  }>;
  /**
   * Временные метки для генерации списка времени
   */
  timeLabels: string[];
  /**
   * Список дней для выбора даты
   */
  days: ScheduleDay[];
  /**
   * Обработчик сохранения (опционально)
   */
  onSave?: (periods: Period[]) => void;
  /**
   * Режим модального окна: открыть или закрыть слоты
   */
  mode?: ModalMode;
  /**
   * Показывать ли выбор инструкторов (только для админа)
   * @default false
   */
  showInstructorSelect?: boolean;
  /**
   * Callback после успешного обновления слотов (для перезагрузки расписания)
   */
  onSlotsUpdated?: () => void;
}

interface Period {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  instructorIds?: string[];
}

/**
 * Модальное окно для открытия выбранных слотов
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function OpenSlotsModal({
  days,
  mode = 'open',
  onOpenChange,
  onSave,
  onSlotsUpdated,
  open,
  selectedSlots,
  showInstructorSelect = false,
  timeLabels,
}: OpenSlotsModalProps): React.JSX.Element | null {
  const { user } = useAuth();
  const { firstResortId, isLoading: isLoadingResorts } = useResorts();
  
  /**
   * Проверяет, является ли дата прошедшей (раньше сегодня)
   */
  const isDatePast = React.useCallback((dateStr: string): boolean => {
    const [day, month, year] = dateStr.split('.').map(Number);
    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date < today;
  }, []);

  /**
   * Проверяет, является ли дата сегодняшней
   */
  const isDateToday = React.useCallback((dateStr: string): boolean => {
    const [day, month, year] = dateStr.split('.').map(Number);
    const date = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date.getTime() === today.getTime();
  }, []);

  /**
   * Проверяет, является ли время прошедшим для указанной даты
   */
  const isTimePast = React.useCallback((dateStr: string, timeStr: string): boolean => {
    const [day, month, year] = dateStr.split('.').map(Number);
    const [hours, minutes] = timeStr.split(':').map(Number);
    const dateTime = new Date(year, month - 1, day, hours, minutes);
    const now = new Date();
    return dateTime < now;
  }, []);

  /**
   * Сравнивает два времени в формате HH:mm и возвращает большее
   */
  const maxTime = React.useCallback((time1: string, time2: string): string => {
    const [hours1, minutes1] = time1.split(':').map(Number);
    const [hours2, minutes2] = time2.split(':').map(Number);
    const totalMinutes1 = hours1 * 60 + minutes1;
    const totalMinutes2 = hours2 * 60 + minutes2;
    return totalMinutes1 >= totalMinutes2 ? time1 : time2;
  }, []);

  /**
   * Получает первое доступное (не прошедшее) время для указанной даты
   */
  const getFirstAvailableTime = React.useCallback((dateStr: string): string => {
    // Если дата не сегодняшняя, возвращаем первое время из списка
    if (!isDateToday(dateStr)) {
      return timeLabels[0] || '';
    }
    
    // Для сегодняшней даты находим первое не прошедшее время
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // Ищем первое время, которое еще не прошло
    for (const timeLabel of timeLabels) {
      const [hours, minutes] = timeLabel.split(':').map(Number);
      
      // Если время в будущем (больше текущего), возвращаем его
      if (hours > currentHour || (hours === currentHour && minutes > currentMinute)) {
        return timeLabel;
      }
    }
    
    // Если все времена прошли, возвращаем последнее время из списка
    // (хотя это не должно происходить, но на всякий случай)
    return timeLabels.at(-1) || '';
  }, [isDateToday, timeLabels]);

  // Форматируем дату для отображения в формате ДД.ММ.ГГГГ
  const formatDate = React.useCallback((day: ScheduleDay): string => {
    // Парсим дату из subLabel (например "18 Января")
    const dateMatch = day.subLabel?.match(/^(\d+)\s/);
    if (!dateMatch) {
      return '';
    }
    const dayNumber = Number.parseInt(dateMatch[1] || '0', 10);
    const monthNames = [
      'Января',
      'Февраля',
      'Марта',
      'Апреля',
      'Мая',
      'Июня',
      'Июля',
      'Августа',
      'Сентября',
      'Октября',
      'Ноября',
      'Декабря',
    ];
    const monthIndex = monthNames.findIndex((month) => day.subLabel?.includes(month));
    const currentYear = new Date().getFullYear();
    const month = monthIndex !== -1 ? (monthIndex + 1).toString().padStart(2, '0') : '01';
    return `${dayNumber.toString().padStart(2, '0')}.${month}.${currentYear}`;
  }, []);

  // Получаем первую доступную дату по умолчанию
  const getDefaultDate = React.useCallback((): string => {
    return days.length > 0 ? formatDate(days[0]!) : '';
  }, [days, formatDate]);

  // Инициализируем периоды из выбранных слотов (только для режима закрытия)
  const initializePeriods = React.useCallback((): Period[] => {
    // Для режима открытия слотов - возвращаем пустой массив (пользователь сам выбирает промежутки)
    if (mode === 'open') {
      return [];
    }

    // Для режима закрытия - используем выбранные слоты
    if (selectedSlots.length === 0) {
      return [];
    }

    // Группируем выбранные слоты по дням
    const groups = new Map<string, typeof selectedSlots>();
    for (const slot of selectedSlots) {
      const dateKey = slot.day.id;
      if (!groups.has(dateKey)) {
        groups.set(dateKey, []);
      }
      groups.get(dateKey)?.push(slot);
    }

    return [...groups.entries()].map(([dayId, slots], index) => {
      const day = days.find((d) => d.id === dayId);
      // Находим минимальное и максимальное время
      const times = slots.map((s) => s.timeLabel).toSorted();
      const startTime = times[0] || '';
      const endTime = times.at(-1) || '';

      return {
        date: day ? formatDate(day) : getDefaultDate(),
        endTime,
        id: `period-${dayId}-${index}`,
        instructorIds: [],
        startTime,
      };
    });
  }, [selectedSlots, days, formatDate, getDefaultDate, mode]);

  // Состояние для управления периодами
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Инициализируем периоды при открытии модального окна
  React.useEffect(() => {
    if (open) {
      const initialPeriods = initializePeriods();
      setPeriods(initialPeriods);
      setIsConfirmDialogOpen(false);
    }
  }, [open, initializePeriods]);

  // Моковые данные для инструкторов (в реальном приложении должны приходить из API)
  const mockInstructors = React.useMemo(
    () => [
      { id: '1', name: 'Петросян Гор Каренович' },
      { id: '2', name: 'Птицын Савелий Алексеевич' },
      { id: '3', name: 'Солженицын Вячеслав Павлович' },
      { id: '4', name: 'Степанко Ярослав Юрьевич' },
      { id: '5', name: 'Уталиев Абдула Рахимович' },
      { id: '6', name: 'Наумов Степан Николаевич' },
      { id: '7', name: 'Рамазанов Марат Рамзанович' },
      { id: '8', name: 'Редих Макар Алексеевич' },
      { id: '9', name: 'Сиротин Олег Юрьевич' },
      { id: '10', name: 'Трухин Павел Валерьевич' },
    ],
    [],
  );

  /**
   * Обработчик добавления нового периода
   */
  const handleAddPeriod = React.useCallback(() => {
    const defaultDate = getDefaultDate();
    const firstAvailableTime = getFirstAvailableTime(defaultDate);
    const newPeriod: Period = {
      date: defaultDate,
      endTime: firstAvailableTime,
      id: `period-new-${Date.now()}`,
      instructorIds: [],
      startTime: firstAvailableTime,
    };
    setPeriods((prev) => [...prev, newPeriod]);
  }, [getDefaultDate, getFirstAvailableTime]);

  /**
   * Обработчик удаления периода
   */
  const handleRemovePeriod = React.useCallback((periodId: string) => {
    setPeriods((prev) => prev.filter((period) => period.id !== periodId));
  }, []);

  /**
   * Обработчик изменения периода
   */
  const handlePeriodChange = React.useCallback(
    (periodId: string, field: keyof Period, value: string | string[]) => {
      setPeriods((prev) =>
        prev.map((period) => {
          if (period.id !== periodId) {
            return period;
          }
          
          const updatedPeriod = { ...period, [field]: value };
          
          // Если изменилась дата на сегодняшнюю, проверяем и обновляем время
          if (field === 'date' && isDateToday(value as string)) {
            // Проверяем startTime - если оно прошло, заменяем на первое доступное
            if (isTimePast(value as string, updatedPeriod.startTime)) {
              updatedPeriod.startTime = getFirstAvailableTime(value as string);
            }
            
            // Проверяем endTime - если оно прошло, заменяем на первое доступное или startTime
            if (isTimePast(value as string, updatedPeriod.endTime)) {
              const firstAvailable = getFirstAvailableTime(value as string);
              // endTime должен быть >= startTime
              updatedPeriod.endTime = maxTime(firstAvailable, updatedPeriod.startTime);
            }
          }
          
          return updatedPeriod;
        }),
      );
    },
    [isDateToday, isTimePast, getFirstAvailableTime, maxTime],
  );

  const [isSaving, setIsSaving] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);

  /**
   * Преобразует дату из ДД.ММ.ГГГГ и время ЧЧ:ММ в формат, который ожидает API
   * Формат: YYYY-MM-DDTHH:mm (без секунд и без Z, как в Swagger)
   * Пример: "2026-02-04T08:00"
   */
  const toISODateTime = React.useCallback((dateStr: string, time: string): string => {
    const [day, month, year] = dateStr.split('.').map(Number);
    const [hours, minutes] = time.split(':').map(Number);
    
    // Форматируем дату в формате YYYY-MM-DDTHH:mm (как в Swagger)
    const yearStr = String(year);
    const monthStr = String(month).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const hoursStr = String(hours).padStart(2, '0');
    const minutesStr = String(minutes).padStart(2, '0');
    
    return `${yearStr}-${monthStr}-${dayStr}T${hoursStr}:${minutesStr}`;
  }, []);

  const handleSave = React.useCallback(async () => {
    if (periods.length === 0) {
      onOpenChange(false);
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    try {
      if (mode === 'open') {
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

        const result = await scheduleApi.createSlots({ items: slotsToCreate });

        // Логируем ответ (только в development)
        if (process.env.NODE_ENV === 'development') {
          console.log('Ответ от API создания слотов:', result);
          console.log('Статус ответа:', result.response?.status);
        }

        if ('error' in result && result.error) {
          const errorMessage = typeof result.error === 'string' ? result.error : 'Не удалось открыть слоты';
          setSaveError(errorMessage);
          setIsSaving(false);
          return;
        }
        
        // Проверяем статус ответа: 200 или 204 - оба считаются успешными
        const status = result.response?.status;
        if (status === 200 || status === 204) {
          // Успешное создание слотов
          if (process.env.NODE_ENV === 'development') {
            console.log('Слоты успешно созданы, статус:', status);
          }
        } else {
          // Неожиданный статус
          setSaveError(`Неожиданный статус ответа: ${status}`);
          setIsSaving(false);
          return;
        }
      } else {
        // Режим "закрыть слоты" — удаляем слоты через DELETE /api/schedule/{id}
        if (!user?.id) {
          setSaveError('Не авторизован');
          return;
        }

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

        const formatDateTime = (date: Date): string => {
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');
          const seconds = String(date.getSeconds()).padStart(2, '0');
          return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
        };

        const scheduleResult = await instructorApi.getSchedule({
          path: { id: user.id },
          query: {
            scheduleEnd: formatDateTime(endDate),
            scheduleStart: formatDateTime(startDate),
          },
        });

        if ('error' in scheduleResult && scheduleResult.error) {
          const errorMessage = typeof scheduleResult.error === 'string' ? scheduleResult.error : 'Не удалось загрузить расписание';
          setSaveError(errorMessage);
          setIsSaving(false);
          return;
        }

        type ScheduleResult = { items?: Array<{ date?: string; schedule?: Array<{ startDate?: string; endDate?: string; id?: string }> }> };
        const scheduleData = ('data' in scheduleResult 
          ? (scheduleResult as unknown as { data: ScheduleResult }).data 
          : null) as ScheduleResult | null;
        if (!scheduleData) {
          setSaveError('Не удалось загрузить расписание');
          return;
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
          setSaveError('Не найдены слоты для закрытия');
          return;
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
          setSaveError('Не удалось закрыть некоторые слоты');
          setIsSaving(false);
          return;
        }
      }

      // Вызываем колбэки
      if (onSave) {
        onSave(periods);
      }
      if (onSlotsUpdated) {
        onSlotsUpdated();
      }
      onOpenChange(false);
    } catch (error_) {
      const message = error_ instanceof Error ? error_.message : 'Ошибка при сохранении';
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  }, [
    periods,
    mode,
    user?.id,
    firstResortId,
    isLoadingResorts,
    toISODateTime,
    onSave,
    onSlotsUpdated,
    onOpenChange,
  ]);

  /**
   * Обработчик клика на крестик
   */
  const handleCloseClick = React.useCallback(() => {
    setIsConfirmDialogOpen(true);
  }, []);

  /**
   * Обработчик подтверждения выхода
   */
  const handleConfirmExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
    onOpenChange(false);
  }, [onOpenChange]);

  /**
   * Обработчик отмены выхода
   */
  const handleCancelExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
  }, []);

  return (
    <>
      <Drawer direction="bottom" onOpenChange={onOpenChange} open={open}>
        <DrawerContent
          className="max-h-[85vh] md:max-w-maximum md:mx-auto rounded-t-2xl px-5 overflow-y-auto"
          shouldDisplayCloser={false}
        >
          <DrawerTitle className="sr-only">
            {mode === 'open' ? 'Открыть слоты' : 'Закрыть слоты'}
          </DrawerTitle>
          <DrawerClose className="hidden" />
          <div className="flex flex-col gap-4 pt-6 pb-8">
            {/* Заголовок с кнопкой закрытия */}
            <div className="flex items-center justify-center shrink-0 relative mb-6">
              <Typography
                className="text-center"
                color="black"
                size="title"
                variant="p"
                weight="medium"
              >
                {mode === 'open' ? 'Открыть слоты' : 'Закрыть слоты'}
              </Typography>
              <button
                aria-label="Закрыть"
                className="absolute right-0 flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
                onClick={handleCloseClick}
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Список периодов */}
            <div className="flex flex-col gap-4">
              {periods.map((period) => (
                <div className="flex flex-col gap-4" key={period.id}>
                  {/* Поля редактирования периода */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-[14px] font-normal">Дата</Label>
                      <Select
                        onValueChange={(value) => handlePeriodChange(period.id, 'date', value)}
                        value={period.date}
                      >
                        <SelectTrigger className="w-[140px] h-[32px] shadow-sm text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {days.map((day) => {
                            const dateStr = formatDate(day);
                            const isPast = isDatePast(dateStr);
                            return (
                              <SelectItem
                                disabled={isPast}
                                key={day.id}
                                value={dateStr}
                              >
                                {dateStr}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between">
                      <Label className="text-[14px] font-normal">Начало промежутка</Label>
                      <Select
                        onValueChange={(value) => handlePeriodChange(period.id, 'startTime', value)}
                        value={period.startTime}
                      >
                        <SelectTrigger className="w-[100px] h-[32px] shadow-sm text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {timeLabels.map((time) => {
                            const isPast = isDateToday(period.date) && isTimePast(period.date, time);
                            return (
                              <SelectItem
                                disabled={isPast}
                                key={time}
                                value={time}
                              >
                                {time}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between">
                      <Label className="text-[14px] font-normal">Конец промежутка</Label>
                      <Select
                        onValueChange={(value) => handlePeriodChange(period.id, 'endTime', value)}
                        value={period.endTime}
                      >
                        <SelectTrigger className="w-[100px] h-[32px] shadow-sm text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {timeLabels.map((time) => {
                            const isPast = isDateToday(period.date) && isTimePast(period.date, time);
                            return (
                              <SelectItem
                                disabled={isPast}
                                key={time}
                                value={time}
                              >
                                {time}
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Поле выбора инструкторов (только для админа) */}
                    {showInstructorSelect && (
                      <div className="flex items-center justify-between">
                        <Label className="text-[14px] font-normal">Инструкторы</Label>
                        <InstructorSelect
                          instructors={mockInstructors}
                          onSelectionChange={(instructorIds) =>
                            handlePeriodChange(period.id, 'instructorIds', instructorIds)
                          }
                          selectedInstructorIds={period.instructorIds || []}
                        />
                      </div>
                    )}
                  </div>

                  {/* Кнопка удаления */}
                  <div className="pt-2 flex justify-center pb-4 border-b border-secondary">
                    <Button
                      className="w-auto px-8 rounded-lg"
                      onClick={() => handleRemovePeriod(period.id)}
                      size="md"
                      variant="delete"
                    >
                      Удалить
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Кнопка добавления периода */}
            <div className="flex justify-center">
              <Button
                className="bg-button-blue text-white hover:opacity-90 w-auto"
                onClick={handleAddPeriod}
                size="md"
                variant="custom"
              >
                <span>Добавить период</span>
                <Plus className="size-5 ml-1" />
              </Button>
            </div>

            {/* Ошибка сохранения */}
            {saveError && (
              <div className="text-center text-destructive text-sm">{saveError}</div>
            )}

            {/* Кнопка Сохранить */}
            <div className="flex justify-center mt-6 pb-4 px-[25px] max-w-maximum mx-auto w-full">
              <Button
                className="w-full"
                disabled={isSaving}
                onClick={handleSave}
                size="default"
                variant="orange"
              >
                {isSaving ? 'Сохранение...' : 'Сохранить'}
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>

      {/* Модальное окно подтверждения выхода */}
      {isConfirmDialogOpen &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[10001] flex items-center justify-center p-4"
            onClick={handleCancelExit}
            style={{ pointerEvents: 'auto' }}
          >
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/50" style={{ pointerEvents: 'auto' }} />
            {/* Dialog */}
            <div
              className="relative z-10 w-full max-w-[320px] rounded-2xl bg-white p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
              style={{ pointerEvents: 'auto' }}
            >
              <Typography
                className="text-center"
                color="black"
                size="title"
                variant="p"
                weight="medium"
              >
                Выйти без сохранения?
              </Typography>
              <Typography
                className="mb-2 text-center leading-relaxed"
                color="black"
                size="md"
                variant="p"
                weight="light"
              >
                Если вы выйдете сейчас, все внесённые изменения будут потеряны. Продолжить без
                сохранения?
              </Typography>
              <div className="-mx-6 -mb-6 flex border-t border-secondary">
                <button
                  className="flex-1 rounded-none border-r border-secondary bg-transparent py-2 text-center text-[14px] font-light text-destructive hover:opacity-70 active:opacity-50 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleConfirmExit();
                  }}
                  type="button"
                >
                  Выйти
                </button>
                <button
                  className="flex-1 rounded-none bg-transparent py-2 text-center text-[14px] font-light text-[#6aa6ff] hover:opacity-70 active:opacity-50 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    handleCancelExit();
                  }}
                  type="button"
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
