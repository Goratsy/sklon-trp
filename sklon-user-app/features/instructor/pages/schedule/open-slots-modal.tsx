'use client';

import { Plus, X } from 'lucide-react';
import * as React from 'react';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

import { useSchoolInstructors } from '@/features/admin/adminSchedule/hooks/use-school-instructors';
import { useAuth } from '@/shared/store/auth';
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  ErrorMessage,
  InstructorSelect,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui';
import ConfirmDialog from '@/shared/ui/confirm-dialog';

import { useOpenSlots } from './use-open-slots';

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
  /**
   * Переопределение заголовка дровера (например, «Редактировать слоты» вместо «Закрыть слоты»)
   */
  drawerTitle?: string | null;
  /**
   * ID инструктора (для админа — ID выбранного инструктора; для инструктора не передаётся)
   */
  defaultInstructorId?: number;
  /**
   * ID курорта (передаётся с страницы расписания — используем везде один и тот же курорт)
   */
  resortId?: number | null;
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
  defaultInstructorId,
  drawerTitle,
  mode = 'open',
  onOpenChange,
  onSave,
  onSlotsUpdated,
  open,
  resortId,
  selectedSlots,
  showInstructorSelect = false,
  timeLabels,
}: OpenSlotsModalProps): React.JSX.Element | null {
  useAuth();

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

  /** Проверяет, что время t1 строго раньше t2 (или равно) */
  const isTimeBeforeOrEqual = React.useCallback((t1: string, t2: string): boolean => {
    const [h1, m1] = t1.split(':').map(Number);
    const [h2, m2] = t2.split(':').map(Number);
    return h1 * 60 + m1 <= h2 * 60 + m2;
  }, []);

  /** Возвращает следующее время из списка после переданного; если переданного нет или оно последнее — возвращает переданное */
  const getNextTimeInList = React.useCallback((list: string[], time: string): string => {
    const i = list.indexOf(time);
    if (i === -1 || i >= list.length - 1) return time;
    return list[i + 1] ?? time;
  }, []);

  /**
   * Получает первое доступное (не прошедшее) время для указанной даты
   */
  const getFirstAvailableTime = React.useCallback(
    (dateStr: string): string => {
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
    },
    [isDateToday, timeLabels],
  );

  // Форматируем дату для отображения в формате ДД.ММ.ГГГГ (поддержка common/schedule: day.id = YYYY-MM-DD)
  const formatDate = React.useCallback((day: ScheduleDay): string => {
    const isoMatch = day.id?.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const [, year, month, dayNum] = isoMatch;
      return `${dayNum}.${month}.${year}`;
    }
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

  /**
   * Для режима «Закрыть слоты» возвращает только будущие времена для указанной даты
   * и только те, в которые есть свободные слоты (из selectedSlots).
   * Для админа (showInstructorSelect) в режиме закрытия возвращаем полный список timeLabels,
   * т.к. админ не выбирает слоты на сетке — только дата и время в модалке.
   */
  const getTimeLabelsForCloseMode = React.useCallback(
    (dateStr: string): string[] => {
      if (showInstructorSelect) {
        if (isDatePast(dateStr)) return [];
        if (!isDateToday(dateStr)) return [...timeLabels];
        return timeLabels.filter((time) => !isTimePast(dateStr, time));
      }
      if (isDatePast(dateStr)) return [];
      const timesWithSlots = [
        ...new Set(
          selectedSlots.filter((s) => formatDate(s.day) === dateStr).map((s) => s.timeLabel),
        ),
      ].toSorted();
      if (timesWithSlots.length === 0) return [];
      if (!isDateToday(dateStr)) return timesWithSlots;
      return timesWithSlots.filter((time) => !isTimePast(dateStr, time));
    },
    [
      isDatePast,
      isDateToday,
      isTimePast,
      selectedSlots,
      formatDate,
      showInstructorSelect,
      timeLabels,
    ],
  );

  // Получаем первую доступную дату по умолчанию
  const getDefaultDate = React.useCallback((): string => {
    if (days.length === 0) return '';
    if (mode === 'close' && !showInstructorSelect && selectedSlots.length > 0) {
      // Для инструктора в режиме закрытия — первая дата, на которую есть свободные слоты
      const dateStrSet = new Set(selectedSlots.map((s) => formatDate(s.day)));
      for (const day of days) {
        const dateStr = formatDate(day);
        if (dateStr && !isDatePast(dateStr) && dateStrSet.has(dateStr)) return dateStr;
      }
    }
    return formatDate(days[0]!);
  }, [days, formatDate, mode, selectedSlots, isDatePast, showInstructorSelect]);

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

    return [...groups.entries()]
      .map(([dayId, slots], index): Period | null => {
        const day = days.find((d) => d.id === dayId);
        const dateStr = day ? formatDate(day) : getDefaultDate();
        // Находим минимальное и максимальное время
        const times = slots.map((s) => s.timeLabel).toSorted();
        let startTime = times[0] || '';
        let endTime = times.at(-1) || '';

        // Для сегодняшней даты в режиме закрытия — не показываем прошедшие слоты, подставляем первое доступное время
        if (mode === 'close' && isDateToday(dateStr)) {
          const availableTimes = getTimeLabelsForCloseMode(dateStr);
          if (availableTimes.length === 0) {
            // Все слоты в прошлом или нет свободных слотов — не включаем период в список
            return null;
          }
          if (isTimePast(dateStr, startTime)) {
            startTime = availableTimes[0] ?? getFirstAvailableTime(dateStr);
          }
          if (isTimePast(dateStr, endTime)) {
            endTime = maxTime(availableTimes[0] ?? getFirstAvailableTime(dateStr), startTime);
          }
        }

        return {
          date: dateStr,
          endTime,
          id: `period-${dayId}-${index}`,
          instructorIds: [] as string[],
          startTime,
        };
      })
      .filter((p): p is Period => p != null);
  }, [
    selectedSlots,
    days,
    formatDate,
    getDefaultDate,
    mode,
    isDateToday,
    isTimePast,
    getFirstAvailableTime,
    maxTime,
    getTimeLabelsForCloseMode,
  ]);

  // Состояние для управления периодами
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);

  // Инициализируем периоды при открытии модального окна
  React.useEffect(() => {
    if (open) {
      let initialPeriods = initializePeriods();
      // Для админа в режиме «Закрыть слоты» при пустом списке добавляем один период по умолчанию
      if (
        mode === 'close' &&
        showInstructorSelect &&
        initialPeriods.length === 0 &&
        days.length > 0
      ) {
        const defaultDate = getDefaultDate();
        if (defaultDate && !isDatePast(defaultDate)) {
          const firstTime =
            getTimeLabelsForCloseMode(defaultDate)[0] ?? getFirstAvailableTime(defaultDate);
          initialPeriods = [
            {
              date: defaultDate,
              endTime: firstTime,
              id: `period-default-${Date.now()}`,
              instructorIds: [],
              startTime: firstTime,
            },
          ];
        }
      }
      setPeriods(initialPeriods);
      setIsConfirmDialogOpen(false);
    }
  }, [
    open,
    initializePeriods,
    mode,
    showInstructorSelect,
    days.length,
    getDefaultDate,
    isDatePast,
    getTimeLabelsForCloseMode,
    getFirstAvailableTime,
  ]);

  // Получаем список инструкторов школы
  const { instructors: schoolInstructors } = useSchoolInstructors();

  /**
   * Обработчик добавления нового периода
   */
  const handleAddPeriod = React.useCallback(() => {
    const defaultDate = getDefaultDate();
    const firstTime =
      mode === 'close'
        ? getTimeLabelsForCloseMode(defaultDate)[0]
        : getFirstAvailableTime(defaultDate);
    const newPeriod: Period = {
      date: defaultDate,
      endTime: firstTime ?? getFirstAvailableTime(defaultDate),
      id: `period-new-${Date.now()}`,
      instructorIds: [],
      startTime: firstTime ?? getFirstAvailableTime(defaultDate),
    };
    setPeriods((prev) => [...prev, newPeriod]);
  }, [getDefaultDate, getFirstAvailableTime, getTimeLabelsForCloseMode, mode]);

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

          const updatedPeriod = { ...period, [field]: value } as Period;
          const timeList = mode === 'close' ? getTimeLabelsForCloseMode(period.date) : timeLabels;

          // Если изменилась дата на сегодняшнюю, проверяем и обновляем время
          if (field === 'date' && isDateToday(value as string)) {
            const firstAvailable =
              mode === 'close'
                ? getTimeLabelsForCloseMode(value as string)[0]
                : getFirstAvailableTime(value as string);
            if (isTimePast(value as string, updatedPeriod.startTime)) {
              updatedPeriod.startTime = firstAvailable ?? updatedPeriod.startTime;
            }
            if (isTimePast(value as string, updatedPeriod.endTime)) {
              updatedPeriod.endTime = maxTime(
                firstAvailable ?? getFirstAvailableTime(value as string),
                updatedPeriod.startTime,
              );
            }
          }

          // Время окончания не может быть раньше или равно времени начала
          if (field === 'startTime') {
            const newStart = value as string;
            if (isTimeBeforeOrEqual(updatedPeriod.endTime, newStart)) {
              updatedPeriod.endTime = getNextTimeInList(timeList, newStart);
            }
          }
          if (field === 'endTime') {
            const newEnd = value as string;
            if (isTimeBeforeOrEqual(newEnd, updatedPeriod.startTime)) {
              // Не даём установить конец раньше начала — подставляем следующее после начала
              updatedPeriod.endTime = getNextTimeInList(timeList, updatedPeriod.startTime);
              return updatedPeriod;
            }
          }

          return updatedPeriod;
        }),
      );
    },
    [
      isDateToday,
      isTimePast,
      getFirstAvailableTime,
      maxTime,
      getTimeLabelsForCloseMode,
      mode,
      timeLabels,
      isTimeBeforeOrEqual,
      getNextTimeInList,
    ],
  );

  // Используем хук для работы со слотами (инструктор — свой id, админ — defaultInstructorId)
  const { closeErrorModal, errorMessage, handleSave, isSaving } = useOpenSlots({
    defaultInstructorId,
    mode,
    onClose: () => onOpenChange(false),
    onSave,
    onSlotsUpdated,
    periods,
    resortId,
  });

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
        <DrawerContent className="max-h-[85vh] rounded-t-[30px] overflow-hidden w-full">
          <DrawerLayout
            className="max-h-[85vh] w-full"
            contentClassName="w-full max-w-full mx-0 overflow-y-auto px-5 pb-6"
            footer={
              <DrawerFooter>
                <Button
                  className="w-full max-w-maximum mx-auto"
                  disabled={isSaving}
                  onClick={handleSave}
                  size="default"
                  variant="orange"
                >
                  {isSaving ? 'Сохранение...' : 'Сохранить'}
                </Button>
              </DrawerFooter>
            }
            header={
              <DrawerHeader>
                <div className="relative flex items-center justify-center">
                  <DrawerTitle className="text-center font-medium">
                    {drawerTitle ?? (mode === 'open' ? 'Открыть слоты' : 'Закрыть слоты')}
                  </DrawerTitle>
                  <button
                    aria-label="Закрыть"
                    className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
                    onClick={handleCloseClick}
                    type="button"
                  >
                    <X className="size-5" />
                  </button>
                </div>
              </DrawerHeader>
            }
          >
            <div className="flex flex-col gap-4 pt-2">
              {errorMessage && <ErrorMessage message={errorMessage} onClose={closeErrorModal} />}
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
                            {(mode === 'close' && !showInstructorSelect && selectedSlots.length > 0
                              ? days.filter((day) =>
                                  (() => {
                                    const dateStr = formatDate(day);
                                    if (!dateStr || isDatePast(dateStr)) return false;
                                    return selectedSlots.some((s) => s.day.id === day.id);
                                  })(),
                                )
                              : days
                            ).map((day) => {
                              const dateStr = formatDate(day);
                              if (!dateStr) return null;
                              const isPast = isDatePast(dateStr);
                              return (
                                <SelectItem disabled={isPast} key={day.id} value={dateStr}>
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
                          onValueChange={(value) =>
                            handlePeriodChange(period.id, 'startTime', value)
                          }
                          value={period.startTime}
                        >
                          <SelectTrigger className="w-[100px] h-[32px] shadow-sm text-[14px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(mode === 'close'
                              ? getTimeLabelsForCloseMode(period.date)
                              : timeLabels
                            ).map((time) => {
                              const isPast =
                                isDateToday(period.date) && isTimePast(period.date, time);
                              return (
                                <SelectItem
                                  disabled={mode === 'open' && isPast}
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
                            {(mode === 'close'
                              ? getTimeLabelsForCloseMode(period.date)
                              : timeLabels
                            ).map((time) => {
                              const isPast =
                                isDateToday(period.date) && isTimePast(period.date, time);
                              const isBeforeOrEqualStart = isTimeBeforeOrEqual(
                                time,
                                period.startTime,
                              );
                              return (
                                <SelectItem
                                  disabled={(mode === 'open' && isPast) || isBeforeOrEqualStart}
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
                            instructors={schoolInstructors}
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
            </div>
          </DrawerLayout>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        cancelButtonColor="text-destructive"
        cancelText="Выйти"
        confirmButtonColor="text-button-blue"
        confirmText="Отмена"
        isOpen={isConfirmDialogOpen}
        message="Если вы выйдете сейчас, все внесённые изменения будут потеряны."
        onCancel={handleConfirmExit}
        onConfirm={handleCancelExit}
        title="Выйти без сохранения?"
      />
    </>
  );
}
