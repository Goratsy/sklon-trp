'use client';

import { ChevronUp, Minus, Plus as PlusIcon, Trash2, X } from 'lucide-react';
import * as React from 'react';
import { createPortal } from 'react-dom';

import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerLayout,
  DrawerTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Typography,
} from '@/shared/ui';

import { timeLabels15min } from './mock';

// Моковые виды спорта, если не переданы виды спорта инструктора
const MOCK_SPORTS = [
  { id: 1, name: 'Горные лыжи' },
  { id: 2, name: 'Сноуборд' },
  { id: 3, name: 'Беговые лыжи' },
  { id: 4, name: 'Сноуборд-фристайл' },
];

export type InstructorSportOption = { id: number; name: string };

interface AssignStudentModalProps {
  /** Виды спорта этого инструктора (id + name). Если передан и не пустой — в селекте только они. */
  instructorSports?: InstructorSportOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lessonNumber?: number;
  onSave?: (data: LessonData) => void;
  onAddLesson?: (lessonNumber: number) => void;
  onSaveAll?: (lessons: LessonData[]) => void;
}

interface LessonData {
  sportId: number;
  sportType: string;
  date: string;
  startTime: string;
  adults: number;
  children: number;
  duration: string;
}

/**
 * Модальное окно для назначения ученика
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */
export function AssignStudentModal({
  instructorSports,
  lessonNumber = 1,
  onAddLesson,
  onOpenChange,
  onSave,
  onSaveAll,
  open,
}: AssignStudentModalProps): React.JSX.Element | null {
  const sportsList =
    instructorSports != null && instructorSports.length > 0 ? instructorSports : MOCK_SPORTS;
  const [sportId, setSportId] = React.useState<number>(sportsList[0]!.id);
  const [sportType, setSportType] = React.useState(sportsList[0]!.name);
  const [date, setDate] = React.useState('');
  const [startTime, setStartTime] = React.useState('00:00');
  const [adults, setAdults] = React.useState(1);
  const [children, setChildren] = React.useState(0);
  const [duration, setDuration] = React.useState('2');
  const [isExpanded, setIsExpanded] = React.useState(true);
  const [savedLessons, setSavedLessons] = React.useState<
    Array<LessonData & { number: number; isExpanded: boolean }>
  >([]);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  // Получаем сегодняшнюю дату в формате DD.MM.YYYY
  const getTodayDate = React.useCallback(() => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    return `${day}.${month}.${year}`;
  }, []);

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
   * Получает первое доступное (не прошедшее) время для указанной даты
   */
  const getFirstAvailableTime = React.useCallback((dateStr: string): string => {
    // Если дата не сегодняшняя, возвращаем первое время из списка
    if (!isDateToday(dateStr)) {
      return timeLabels15min[0] || '00:00';
    }
    
    // Для сегодняшней даты находим первое не прошедшее время
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // Ищем первое время, которое еще не прошло
    for (const timeLabel of timeLabels15min) {
      const [hours, minutes] = timeLabel.split(':').map(Number);
      
      // Если время в будущем (больше текущего), возвращаем его
      if (hours > currentHour || (hours === currentHour && minutes > currentMinute)) {
        return timeLabel;
      }
    }
    
    // Если все времена прошли, возвращаем последнее время из списка
    return timeLabels15min.at(-1) || '00:00';
  }, [isDateToday]);

  // Генерируем список дат на ближайшие 60 дней
  const dateOptions = React.useMemo(() => {
    const dates: string[] = [];
    const today = new Date();
    for (let i = 0; i < 60; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      dates.push(`${day}.${month}.${year}`);
    }
    return dates;
  }, []);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Сброс вида спорта, если текущий не входит в список инструктора (например, после загрузки instructorSports)
  React.useEffect(() => {
    const found = sportsList.some((s) => s.id === sportId);
    if (!found && sportsList[0]) {
      setSportId(sportsList[0].id);
      setSportType(sportsList[0].name);
    }
  }, [sportsList, sportId]);

  // Устанавливаем сегодняшнюю дату по умолчанию при открытии или изменении номера занятия
  React.useEffect(() => {
    if (open) {
      if (!date) {
        const todayDate = getTodayDate();
        setDate(todayDate);
        // Устанавливаем первое доступное время для сегодняшней даты
        setStartTime(getFirstAvailableTime(todayDate));
      }
      // Сбрасываем значения при изменении номера занятия (новое занятие)
      if (sportsList[0]) {
        setSportId(sportsList[0].id);
        setSportType(sportsList[0].name);
      }
      if (!date) {
        setAdults(1);
        setChildren(0);
        setDuration('2');
      }
      setIsExpanded(true);
    }
  }, [open, lessonNumber, date, getTodayDate, getFirstAvailableTime, sportsList]);

  // Обработчик изменения даты с автоматической проверкой времени
  const handleDateChange = React.useCallback((newDate: string) => {
    setDate(newDate);
    
    // Если дата изменилась на сегодняшнюю и текущее время уже прошло, обновляем его
    if (isDateToday(newDate) && isTimePast(newDate, startTime)) {
      setStartTime(getFirstAvailableTime(newDate));
    }
  }, [startTime, isDateToday, isTimePast, getFirstAvailableTime]);

  const handleSave = React.useCallback(() => {
    if (!sportId) {
      return;
    }
    // Сохраняем текущее занятие в список, если его еще нет
    const currentData: LessonData = {
      adults,
      children,
      date,
      duration,
      sportId,
      sportType,
      startTime,
    };

    // Добавляем текущее занятие в список, если его еще нет
    const existingIndex = savedLessons.findIndex((l) => l.number === lessonNumber);
    const updatedLessons = [...savedLessons];
    if (existingIndex !== -1) {
      updatedLessons[existingIndex] = { ...currentData, isExpanded: false, number: lessonNumber };
    } else {
      updatedLessons.push({ ...currentData, isExpanded: false, number: lessonNumber });
    }

    // Отправляем все сохраненные занятия (включая текущую форму). Не вызываем onSave — иначе родитель добавит то же занятие ещё раз и получится дубликат.
    const allLessons = updatedLessons.map((l) => ({
      adults: l.adults,
      children: l.children,
      date: l.date,
      duration: l.duration,
      sportId: l.sportId,
      sportType: l.sportType,
      startTime: l.startTime,
    }));

    onSaveAll?.(allLessons);
    onOpenChange(false);
  }, [
    adults,
    children,
    date,
    duration,
    lessonNumber,
    onOpenChange,
    onSaveAll,
    savedLessons,
    sportId,
    sportType,
    startTime,
  ]);

  const handleDelete = React.useCallback(
    (lessonNum: number) => {
      setSavedLessons((prev) => prev.filter((l) => l.number !== lessonNum));
      if (lessonNum === lessonNumber && savedLessons.length === 0) {
        onOpenChange(false);
      }
    },
    [lessonNumber, savedLessons.length, onOpenChange],
  );

  const toggleLessonExpanded = React.useCallback((lessonNum: number) => {
    setSavedLessons((prev) =>
      prev.map((l) => (l.number === lessonNum ? { ...l, isExpanded: !l.isExpanded } : l)),
    );
  }, []);

  const incrementAdults = React.useCallback(() => {
    setAdults((prev) => prev + 1);
  }, []);

  const decrementAdults = React.useCallback(() => {
    setAdults((prev) => Math.max(0, prev - 1));
  }, []);

  const incrementChildren = React.useCallback(() => {
    setChildren((prev) => prev + 1);
  }, []);

  const decrementChildren = React.useCallback(() => {
    setChildren((prev) => Math.max(0, prev - 1));
  }, []);

  if (!open) {
    return null;
  }

  // Длительность занятия
  const durations = ['1.5', '2', '3', '4', '5', '6'];

  return (
    <Drawer direction="bottom" onOpenChange={onOpenChange} open={open}>
      <DrawerContent className="max-h-[85vh] md:max-w-maximum md:mx-auto rounded-t-[30px] overflow-hidden">
        <DrawerLayout
          className="max-h-[85vh]"
          contentClassName="overflow-y-auto px-5 pb-6"
          footer={
            <DrawerFooter>
              <Button
                className="w-full max-w-maximum mx-auto"
                onClick={handleSave}
                size="default"
                variant="orange"
              >
                Сохранить
              </Button>
            </DrawerFooter>
          }
          header={
            <DrawerHeader>
              <div className="relative flex items-center justify-center">
                <DrawerTitle className="text-center font-medium">Назначить ученика</DrawerTitle>
                <button
                  aria-label="Закрыть"
                  className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center size-8 text-link cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
                  onClick={() => setIsConfirmDialogOpen(true)}
                  type="button"
                >
                  <X className="size-5" />
                </button>
              </div>
            </DrawerHeader>
          }
        >
        <div className="flex flex-col pt-2">
          {/* Список сохраненных занятий */}
          {savedLessons
            .toSorted((a, b) => a.number - b.number)
            .map((lesson) => (
              <div className="mb-4 pb-4 border-b border-secondary pt-4" key={lesson.number}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                    <Typography className="font-medium" variant="h3">
                      Занятие №{lesson.number}
                    </Typography>
                    <button
                      className="text-destructive cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
                      onClick={() => handleDelete(lesson.number)}
                      type="button"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <button
                    className="text-secondary-foreground cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0 ml-2"
                    onClick={() => toggleLessonExpanded(lesson.number)}
                    type="button"
                  >
                    <ChevronUp
                      className={`size-4 transition-transform ${lesson.isExpanded ? '' : 'rotate-180'}`}
                    />
                  </button>
                </div>
                {lesson.isExpanded && (
                  <div className="flex flex-col gap-2 text-sm text-secondary-foreground">
                    <div>Вид спорта: {lesson.sportType}</div>
                    <div>Дата: {lesson.date}</div>
                    <div>Время: {lesson.startTime}</div>
                    <div>
                      Взрослые: {lesson.adults}, Дети: {lesson.children}
                    </div>
                    <div>Длительность: {lesson.duration} ч</div>
                  </div>
                )}
              </div>
            ))}

          {/* Текущее занятие */}
          <div className="relative mb-6 pt-4 shrink-0 pb-3">
            <div className="flex items-start justify-between relative pb-3">
              <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                <Typography className="font-medium" variant="h3">
                  Занятие №{lessonNumber}
                </Typography>
                <button
                  className="text-destructive cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
                  onClick={() => handleDelete(lessonNumber)}
                  type="button"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <button
                className="text-secondary-foreground cursor-pointer duration-200 hover:opacity-70 active:opacity-50 shrink-0"
                onClick={() => setIsExpanded(!isExpanded)}
                type="button"
              >
                <ChevronUp
                  className={`size-4 transition-transform ${isExpanded ? '' : 'rotate-180'}`}
                />
              </button>
            </div>
          </div>

          {isExpanded && (
            <div className="flex flex-col gap-6 pb-6">
              {/* Вид спорта */}
              <div className="flex justify-between items-center">
                <Label>Вид спорта</Label>
                <Select
                  onValueChange={(value) => {
                    const selectedSport = sportsList.find((s) => s.id.toString() === value);
                    if (selectedSport) {
                      setSportId(selectedSport.id);
                      setSportType(selectedSport.name);
                    }
                  }}
                  value={sportId.toString()}
                >
                  <SelectTrigger className="w-[140px] h-8 text-[13px]">
                    <SelectValue placeholder="Выберите вид спорта" />
                  </SelectTrigger>
                  <SelectContent>
                    {sportsList.map((sport) => (
                      <SelectItem key={sport.id} value={sport.id.toString()}>
                        {sport.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Дата занятия */}
              <div className="flex justify-between items-center">
                <Label>Дата занятия</Label>
                <Select onValueChange={handleDateChange} value={date}>
                  <SelectTrigger className="w-[140px] h-8 text-[13px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {dateOptions.map((d) => {
                      const isPast = isDatePast(d);
                      return (
                        <SelectItem disabled={isPast} key={d} value={d}>
                          {d}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Время начала занятия */}
              <div className="flex justify-between items-center">
                <Label>Время начала занятия</Label>
                <Select onValueChange={setStartTime} value={startTime}>
                  <SelectTrigger className="w-[140px] h-8 text-[13px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timeLabels15min.map((time) => {
                      const isPast = isDateToday(date) && isTimePast(date, time);
                      return (
                        <SelectItem disabled={isPast} key={time} value={time}>
                          {time}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Ученики */}
              <div className="flex flex-col gap-4">
                <Typography className="font-medium">Ученики</Typography>

                {/* Взрослые */}
                <div className="flex flex-col">
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col gap-0.5">
                      <Typography className="pl-4" variant="p">
                        Взрослые
                      </Typography>
                      <Typography className="text-[12px] text-secondary pl-4">
                        старше 16 лет
                      </Typography>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
                        onClick={decrementAdults}
                        type="button"
                      >
                        <Minus className="size-4" />
                      </button>
                      <Typography className="w-8 text-center ">{adults}</Typography>
                      <button
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
                        onClick={incrementAdults}
                        type="button"
                      >
                        <PlusIcon className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Дети */}
                <div className="flex flex-col">
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col gap-0.5">
                      <Typography className="pl-4" variant="p">
                        Дети
                      </Typography>
                      <Typography className="text-[12px] text-secondary pl-4">
                        от 3-х до 16-ти лет
                      </Typography>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
                        onClick={decrementChildren}
                        type="button"
                      >
                        <Minus className="size-4" />
                      </button>
                      <Typography className="w-8 text-center font-medium">{children}</Typography>
                      <button
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50"
                        onClick={incrementChildren}
                        type="button"
                      >
                        <PlusIcon className="size-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Длительность занятия в часах */}
              <div className="flex flex-col gap-3">
                <Typography className="text-center" variant="h3">
                  Длительность занятия в часах
                </Typography>
                <div className="grid grid-cols-3 gap-2 max-w-[280px] mx-auto pb-4">
                  {durations.map((d) => {
                    const isDisabled = d === '5' || d === '6';
                    return (
                      <button
                        className={`h-10 py-2 px-6 rounded-lg shadow-md transition-colors font-semibold
                        ${
                          isDisabled
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-50'
                            : duration === d
                              ? 'bg-orange text-white border-orange'
                              : 'bg-white border-secondary text-secondary-foreground hover:opacity-70'
                        }`}
                        disabled={isDisabled}
                        key={d}
                        onClick={() => !isDisabled && setDuration(d)}
                        type="button"
                      >
                        <span className="">{d}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Кнопка Добавить занятие */}
              <div className="flex justify-center pt-6">
                <Button
                  className="bg-button-blue text-white hover:opacity-90 w-auto"
                  onClick={() => {
                    // Сохраняем текущее занятие
                    if (!sportId) {
                      return;
                    }
                    const data: LessonData = {
                      adults,
                      children,
                      date,
                      duration,
                      sportId,
                      sportType,
                      startTime,
                    };
                    onSave?.(data);
                    // Добавляем в список сохраненных занятий (свернутое)
                    setSavedLessons((prev) => {
                      const existingIndex = prev.findIndex((l) => l.number === lessonNumber);
                      const lessonData = { ...data, isExpanded: false, number: lessonNumber };
                      if (existingIndex !== -1) {
                        // Обновляем существующее занятие
                        const updated = [...prev];
                        updated[existingIndex] = lessonData;
                        return updated;
                      }
                      // Добавляем новое занятие
                      return [...prev, lessonData];
                    });
                    // Сбрасываем форму для нового занятия
                    setSportId(sportsList[0]!.id);
                    setSportType(sportsList[0]!.name);
                    setDate(getTodayDate());
                    setStartTime('00:00');
                    setAdults(1);
                    setChildren(0);
                    setDuration('2');
                    setIsExpanded(true);
                    // Добавляем новое занятие со следующим номером
                    onAddLesson?.(lessonNumber + 1);
                  }}
                  size="md"
                  variant="custom"
                >
                  <span>Добавить занятие</span>
                  <PlusIcon className="size-5 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
        </DrawerLayout>
      </DrawerContent>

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
              onClick={() => setIsConfirmDialogOpen(false)}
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
                      setIsConfirmDialogOpen(false);
                      onOpenChange(false);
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
                      setIsConfirmDialogOpen(false);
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
    </Drawer>
  );
}
