'use client';

import { X } from 'lucide-react';
import * as React from 'react';
import { createPortal } from 'react-dom';

import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

import {
  Button,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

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
}

interface Period {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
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
  open,
  selectedSlots,
  timeLabels,
}: OpenSlotsModalProps): React.JSX.Element | null {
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

  // Инициализируем периоды из выбранных слотов
  const initializePeriods = React.useCallback((): Period[] => {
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
        startTime,
      };
    });
  }, [selectedSlots, days, formatDate, getDefaultDate]);

  // Состояние для управления периодами
  const [periods, setPeriods] = React.useState<Period[]>([]);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const drawerCloseRef = React.useRef<HTMLButtonElement>(null);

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

  /**
   * Обработчик добавления нового периода
   */
  const handleAddPeriod = React.useCallback(() => {
    const newPeriod: Period = {
      date: getDefaultDate(),
      endTime: timeLabels[0] || '',
      id: `period-new-${Date.now()}`,
      startTime: timeLabels[0] || '',
    };
    setPeriods((prev) => [...prev, newPeriod]);
  }, [getDefaultDate, timeLabels]);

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
    (periodId: string, field: keyof Period, value: string) => {
      setPeriods((prev) =>
        prev.map((period) => (period.id === periodId ? { ...period, [field]: value } : period)),
      );
    },
    [],
  );

  /**
   * Обработчик сохранения
   */
  const handleSave = React.useCallback(() => {
    // TODO: Реализовать отправку данных на бэкенд
    if (onSave) {
      onSave(periods);
    }
    onOpenChange(false);
  }, [periods, onOpenChange, onSave]);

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
          className="h-[80vh] md:max-w-md md:mx-auto pb-20 overflow-y-auto"
          shouldDisplayCloser={false}
        >
          <DrawerTitle className="sr-only">
            {mode === 'open' ? 'Открыть слоты' : 'Закрыть слоты'}
          </DrawerTitle>
          <DrawerClose className="hidden" ref={drawerCloseRef} />
          <div className="flex flex-col gap-4 p-6">
            {/* Заголовок с кнопкой закрытия */}
            <div className="flex items-center justify-between shrink-0">
              <Typography
                className="flex-1 text-center"
                color="black"
                size="title"
                variant="p"
                weight="medium"
              >
                {mode === 'open' ? 'Открыть слоты' : 'Закрыть слоты'}
              </Typography>
              <button
                aria-label="Закрыть"
                className="flex items-center justify-center size-8 text-primary cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
                onClick={handleCloseClick}
                type="button"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Список периодов */}
            <div className="flex flex-col gap-4">
              {periods.map((period) => (
                <div
                  className="flex flex-col gap-4 rounded-lg border border-secondary p-4"
                  key={period.id}
                >
                  {/* Поля редактирования периода */}
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-[14px] font-normal">Дата</Label>
                      <Select
                        onValueChange={(value) => handlePeriodChange(period.id, 'date', value)}
                        value={period.date}
                      >
                        <SelectTrigger className="w-[140px] h-[32px] shadow-none text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {days.map((day) => (
                            <SelectItem key={day.id} value={formatDate(day)}>
                              {formatDate(day)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between">
                      <Label className="text-[14px] font-normal">Начало промежутка</Label>
                      <Select
                        onValueChange={(value) => handlePeriodChange(period.id, 'startTime', value)}
                        value={period.startTime}
                      >
                        <SelectTrigger className="w-[140px] h-[32px] shadow-none text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {timeLabels.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center justify-between">
                      <Label className="text-[14px] font-normal">Конец промежутка</Label>
                      <Select
                        onValueChange={(value) => handlePeriodChange(period.id, 'endTime', value)}
                        value={period.endTime}
                      >
                        <SelectTrigger className="w-[140px] h-[32px] shadow-none text-[14px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {timeLabels.map((time) => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Кнопка удаления */}
                  <button
                    className="w-full text-center text-[14px] font-light text-destructive hover:opacity-70 active:opacity-50 py-2"
                    onClick={() => handleRemovePeriod(period.id)}
                    type="button"
                  >
                    Удалить
                  </button>
                </div>
              ))}
            </div>

            {/* Кнопка добавления периода */}
            <Button
              className="w-full shrink-0 bg-button-primary"
              onClick={handleAddPeriod}
              size="default"
              variant="confirm"
            >
              Добавить период +
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      {/* Кнопка Сохранить под модальным окном */}
      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[400px] z-[100] px-5 pb-5"
            style={{ pointerEvents: 'auto' }}
          >
            <Button
              className="w-full bg-orange text-white hover:bg-orange/90"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                handleSave();
              }}
              size="default"
              type="button"
              variant="custom"
            >
              Сохранить
            </Button>
          </div>,
          document.body,
        )}

      {/* Модальное окно подтверждения выхода */}
      {isConfirmDialogOpen && mounted && (
        <>
          {/* Блокируем overlay Drawer */}
          <style>{`
            [data-vaul-drawer-wrapper] [data-slot="drawer-overlay"] {
              pointer-events: none !important;
            }
          `}</style>
          {createPortal(
            <div
              className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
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
      )}
    </>
  );
}
