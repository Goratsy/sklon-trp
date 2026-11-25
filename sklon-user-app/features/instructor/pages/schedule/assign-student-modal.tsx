'use client';

import { ChevronUp, Minus, Plus as PlusIcon, Trash2, X } from 'lucide-react';
import * as React from 'react';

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
import ConfirmDialog from '@/shared/ui/confirm-dialog';

import { timeLabels15min } from './mock';

// Моковые виды спорта, если не переданы виды спорта инструктора
const MOCK_SPORTS = [
  { id: 1, name: 'Горные лыжи' },
  { id: 2, name: 'Сноуборд' },
  { id: 3, name: 'Беговые лыжи' },
  { id: 4, name: 'Сноуборд-фристайл' },
];

const MAX_LESSONS = 5;

export type InstructorSportOption = { id: number; name: string };

interface AssignStudentModalProps {
  /** Виды спорта этого инструктора (id + name). Если передан и не пустой — в селекте только они. */
  instructorSports?: InstructorSportOption[];
  /** Получить доступные времена начала занятия для выбранной даты (формат DD.MM.YYYY) */
  getAvailableTimes?: (date: string) => string[];
  /** Получить доступные длительности (в часах) для выбранных даты и времени. Массив строк, например ['1', '1.5', '2'] */
  getAvailableDurations?: (date: string, time: string) => string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lessonNumber?: number;
  onSave?: (data: LessonData) => void;
  onAddLesson?: (lessonNumber: number) => void;
  onSaveAll?: (lessons: LessonData[]) => void;
  /** Режим редактирования: начальные данные занятия (при открытии форма подставляется) */
  initialLesson?: LessonData | null;
  /** При сохранении в режиме редактирования (initialLesson задан) */
  onUpdateLesson?: (data: LessonData) => void;
}

export interface LessonData {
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
  getAvailableDurations,
  getAvailableTimes,
  initialLesson,
  instructorSports,
  lessonNumber = 1,
  onAddLesson,
  onOpenChange,
  onSave,
  onSaveAll,
  onUpdateLesson,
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

  // Если дровер закрыли (по бэку, свайпу, клику по оверлею и т.п.) — гарантированно прячем окно "Выйти без сохранения?"
  React.useEffect(() => {
    if (!open && isConfirmDialogOpen) {
      setIsConfirmDialogOpen(false);
    }
  }, [open, isConfirmDialogOpen]);

  const handleCloseClick = React.useCallback(() => {
    setIsConfirmDialogOpen(true);
  }, []);

  const handleConfirmExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
    onOpenChange(false);
  }, [onOpenChange]);

  const handleCancelExit = React.useCallback(() => {
    setIsConfirmDialogOpen(false);
  }, []);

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

  /** Проверка: есть ли на дату свободные слоты в будущем */
  const hasFutureSlotsOnDate = React.useCallback(
    (d: string) => {
      if (isDatePast(d)) return false;
      const baseTimes = getAvailableTimes ? getAvailableTimes(d) : timeLabels15min;
      const futureTimes = baseTimes.filter(
        (time) => !(isDateToday(d) && isTimePast(d, time)),
      );
      return futureTimes.length > 0;
    },
    [getAvailableTimes, isDatePast, isDateToday, isTimePast],
  );

  /** Первое доступное время для даты (уже в будущем для сегодня) */
  const getFirstFutureTimeForDate = React.useCallback(
    (dateStr: string): string => {
      if (!getAvailableTimes) return getFirstAvailableTime(dateStr);
      const baseTimes = getAvailableTimes(dateStr);
      const first = baseTimes.find(
        (time) => !(isDateToday(dateStr) && isTimePast(dateStr, time)),
      );
      return first ?? getFirstAvailableTime(dateStr);
    },
    [getAvailableTimes, isDateToday, isTimePast, getFirstAvailableTime],
  );

  /** Ближайшая дата с свободными слотами и первое время. excludeDates — даты уже занятые другими занятиями (для доп. занятия). */
  const getFirstAvailableDateAndTime = React.useCallback(
    (excludeDates: string[] = []): { date: string; startTime: string } => {
      const excludeSet = new Set(excludeDates);
      const todayDate = getTodayDate();
      const firstWithSlots = dateOptions.find(
        (d) => !excludeSet.has(d) && hasFutureSlotsOnDate(d),
      );
      if (firstWithSlots) {
        return {
          date: firstWithSlots,
          startTime: getFirstFutureTimeForDate(firstWithSlots),
        };
      }
      return { date: todayDate, startTime: getFirstAvailableTime(todayDate) };
    },
    [
      dateOptions,
      getTodayDate,
      hasFutureSlotsOnDate,
      getFirstFutureTimeForDate,
      getFirstAvailableTime,
    ],
  );

  // Сброс вида спорта, если текущий не входит в список инструктора (например, после загрузки instructorSports)
  React.useEffect(() => {
    const found = sportsList.some((s) => s.id === sportId);
    if (!found && sportsList[0]) {
      setSportId(sportsList[0].id);
      setSportType(sportsList[0].name);
    }
  }, [sportsList, sportId]);

  // Устанавливаем сегодняшнюю дату по умолчанию при открытии; если передан initialLesson — подставляем его (режим редактирования)
  React.useEffect(() => {
    if (open) {
      if (initialLesson) {
        setDate(initialLesson.date);
        setStartTime(initialLesson.startTime);
        setDuration(initialLesson.duration);
        setSportId(initialLesson.sportId);
        setSportType(initialLesson.sportType);
        setAdults(initialLesson.adults);
        setChildren(initialLesson.children);
      } else if (!date) {
        const { date: initialDate, startTime: initialTime } = getFirstAvailableDateAndTime();
        setDate(initialDate);
        setStartTime(initialTime);
      }
      if (!initialLesson && sportsList[0]) {
        setSportId(sportsList[0].id);
        setSportType(sportsList[0].name);
      }
      if (!initialLesson && !date) {
        setAdults(1);
        setChildren(0);
        setDuration('2');
      }
      setIsExpanded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- date omitted on purpose: do not reset when user changes date
  }, [
    open,
    lessonNumber,
    sportsList,
    getFirstAvailableDateAndTime,
    initialLesson,
  ]);

  // Обработчик изменения даты с автоматической подстановкой первого доступного времени
  const handleDateChange = React.useCallback(
    (newDate: string) => {
      setDate(newDate);
      setStartTime(getFirstFutureTimeForDate(newDate));
    },
    [getFirstFutureTimeForDate],
  );

  const handleSave = React.useCallback(() => {
    if (!sportId) {
      return;
    }
    const currentData: LessonData = {
      adults,
      children,
      date,
      duration,
      sportId,
      sportType,
      startTime,
    };

    // Режим редактирования: обновляем одно занятие
    if (initialLesson != null && onUpdateLesson) {
      onUpdateLesson(currentData);
      onOpenChange(false);
      return;
    }

    // Добавляем текущее занятие в список, если его еще нет
    const existingIndex = savedLessons.findIndex((l) => l.number === lessonNumber);
    const updatedLessons = [...savedLessons];
    if (existingIndex !== -1) {
      updatedLessons[existingIndex] = { ...currentData, isExpanded: false, number: lessonNumber };
    } else {
      updatedLessons.push({ ...currentData, isExpanded: false, number: lessonNumber });
    }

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
    initialLesson,
    lessonNumber,
    onOpenChange,
    onSaveAll,
    onUpdateLesson,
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
    setAdults((prev) => {
      // нельзя добавлять взрослых, если уже выбраны дети
      if (children > 0) {
        return prev;
      }

      // максимум два взрослых
      if (prev >= 2) {
        return prev;
      }

      return prev + 1;
    });
  }, [children]);

  const decrementAdults = React.useCallback(() => {
    setAdults((prev) => Math.max(0, prev - 1));
  }, []);

  const incrementChildren = React.useCallback(() => {
    setChildren((prev) => {
      // нельзя добавлять детей, если уже выбраны взрослые
      if (adults > 0) {
        return prev;
      }

      // максимум два ребёнка
      if (prev >= 2) {
        return prev;
      }

      return prev + 1;
    });
  }, [adults]);

  const decrementChildren = React.useCallback(() => {
    setChildren((prev) => Math.max(0, prev - 1));
  }, []);

  // Длительность занятия (константа до любого return)
  const durations: string[] = React.useMemo(() => ['1', '1.5', '2', '3', '4', '5'], []);

  // Время, которое реально можно выбрать для текущей даты (без прошедших слотов для сегодняшнего дня)
  // В режиме редактирования или если текущее startTime не в списке — добавляем его (без дублей), иначе Select не отобразит выбранное значение
  const availableTimesForCurrentDate = React.useMemo(() => {
    const baseTimes = getAvailableTimes ? getAvailableTimes(date) : timeLabels15min;
    const filtered = baseTimes.filter((time) => !(isDateToday(date) && isTimePast(date, time)));
    const needInitial = initialLesson?.startTime && !filtered.includes(initialLesson.startTime);
    const needCurrent = startTime && !filtered.includes(startTime);
    const extra = new Set<string>();
    if (needInitial) extra.add(initialLesson!.startTime);
    if (needCurrent) extra.add(startTime);
    if (extra.size === 0) return filtered;
    const merged = [...filtered, ...extra].toSorted((a, b) => {
      const [ah, am] = a.split(':').map(Number);
      const [bh, bm] = b.split(':').map(Number);
      return ah * 60 + am - (bh * 60 + bm);
    });
    return merged;
  }, [date, getAvailableTimes, isDateToday, isTimePast, initialLesson, startTime]);

  // Доступные длительности для текущих даты и времени
  // В режиме редактирования слоты занятия заняты, getAvailableDurations возвращает [] — показываем полный список длительностей, чтобы длительность отображалась и кнопка «Сохранить» работала
  const availableDurationsForCurrentSelection = React.useMemo(() => {
    const fromApi = getAvailableDurations ? getAvailableDurations(date, startTime) : durations;
    if (initialLesson) return durations;
    if (fromApi.length === 0) return durations;
    const needCurrent = duration && !fromApi.includes(duration);
    if (!needCurrent) return fromApi;
    const merged = new Set(fromApi);
    merged.add(duration);
    return [...merged].toSorted((a, b) => Number.parseFloat(a) - Number.parseFloat(b));
  }, [date, startTime, getAvailableDurations, durations, initialLesson, duration]);

  // Авто-выбор длительности: если текущая не в списке или доступна только одна — выбираем её
  React.useEffect(() => {
    if (availableDurationsForCurrentSelection.length === 0) return;
    const isCurrentValid = availableDurationsForCurrentSelection.includes(duration);
    if (!isCurrentValid || availableDurationsForCurrentSelection.length === 1) {
      setDuration(availableDurationsForCurrentSelection[0] ?? '1');
    }
  }, [availableDurationsForCurrentSelection, duration]);

  // Форма заполнена: дата, время, длительность (из доступных), спорт, минимум один ученик
  const canSave = Boolean(
    date &&
      startTime &&
      sportId &&
      (adults > 0 || children > 0) &&
      availableDurationsForCurrentSelection.includes(duration),
  );

  const totalLessonsCount = React.useMemo(
    () => Math.max(savedLessons.length, lessonNumber),
    [savedLessons.length, lessonNumber],
  );

  const canAddMoreLessons = totalLessonsCount < MAX_LESSONS;

  const lessonNumbers = React.useMemo(() => {
    const numbers = new Set<number>();
    for (const lesson of savedLessons) {
      numbers.add(lesson.number);
    }
    numbers.add(lessonNumber);
    return [...numbers].toSorted((a, b) => a - b);
  }, [savedLessons, lessonNumber]);

  const handleSwitchLesson = React.useCallback(
    (targetLessonNumber: number) => {
      if (targetLessonNumber === lessonNumber) return;

      // Сначала сохраняем текущее состояние занятия в локальный список, чтобы оно не терялось
      const currentData: LessonData = {
        adults,
        children,
        date,
        duration,
        sportId,
        sportType,
        startTime,
      };

      const updatedLessons = [...savedLessons];
      const currentIndex = updatedLessons.findIndex((l) => l.number === lessonNumber);
      if (currentIndex !== -1) {
        updatedLessons[currentIndex] = {
          ...currentData,
          isExpanded: false,
          number: lessonNumber,
        };
      } else {
        updatedLessons.push({ ...currentData, isExpanded: false, number: lessonNumber });
      }

      setSavedLessons(updatedLessons);

      // Затем переключаемся на целевое занятие
      const target = updatedLessons.find((l) => l.number === targetLessonNumber);
      if (!target) {
        onAddLesson?.(targetLessonNumber);
        return;
      }

      setSportId(target.sportId);
      setSportType(target.sportType);
      setDate(target.date);
      setStartTime(target.startTime);
      setAdults(target.adults);
      setChildren(target.children);
      setDuration(target.duration);
      setIsExpanded(true);
      onAddLesson?.(targetLessonNumber);
    },
    [
      adults,
      children,
      date,
      duration,
      lessonNumber,
      onAddLesson,
      savedLessons,
      sportId,
      sportType,
      startTime,
    ],
  );

  if (!open) {
    return null;
  }

  return (
    <>
      <Drawer direction="bottom" onOpenChange={onOpenChange} open={open}>
        <DrawerContent>
          <DrawerLayout
            contentClassName="w-full"
          footer={
            <DrawerFooter>
              <Button
                className="w-full max-w-maximum mx-auto"
                disabled={!canSave}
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
                  onClick={handleCloseClick}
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
          <div className="relative mb-4 pt-4 shrink-0 pb-3">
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
            <div className="flex flex-col gap-6 pb-4">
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
                      const hasSlots = hasFutureSlotsOnDate(d);
                      return (
                        <SelectItem disabled={isPast || !hasSlots} key={d} value={d}>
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
                    {availableTimesForCurrentDate.map((time) => {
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
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50 disabled:opacity-40 disabled:cursor-default"
                        disabled={adults === 0}
                        onClick={decrementAdults}
                        type="button"
                      >
                        <Minus className="size-4" />
                      </button>
                      <Typography className="w-8 text-center ">{adults}</Typography>
                      <button
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50 disabled:opacity-40 disabled:cursor-default"
                        disabled={children > 0 || adults >= 2}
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
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50 disabled:opacity-40 disabled:cursor-default"
                        disabled={children === 0}
                        onClick={decrementChildren}
                        type="button"
                      >
                        <Minus className="size-4" />
                      </button>
                      <Typography className="w-8 text-center font-medium">{children}</Typography>
                      <button
                        className="flex items-center justify-center size-8 rounded-lg border border-secondary cursor-pointer duration-200 hover:opacity-70 active:opacity-50 disabled:opacity-40 disabled:cursor-default"
                        disabled={adults > 0 || children >= 2}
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
              <div className="px-[66px]">
                <Typography
                  className="mb-4 text-center"
                  color="grey"
                  variant="p"
                  weight="light"
                >
                  Длительность занятия в часах
                </Typography>
                <div className="grid grid-cols-3 gap-2.5">
                  {durations.map((d) => {
                    const isDisabled = d === '5' || !availableDurationsForCurrentSelection.includes(d);
                    return (
                      <button
                        className={`h-10 py-2 px-6 rounded-lg font-semibold shadow-sm transition-colors
                        ${
                          isDisabled
                            ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed opacity-50'
                            : duration === d
                              ? 'bg-button-tertiary text-white'
                              : 'bg-white text-secondary-foreground shadow-sm'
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
            </div>
          )}

          {/* Навигация по номерам занятий + кнопка добавления */}
          <div className="mt-4 pt-4 border-t border-secondary flex items-center justify-between gap-2 ml-[5px] mr-[5px]">
            {lessonNumbers.length > 1 &&
              lessonNumbers.map((num) => (
                <Button
                  className="aspect-square"
                  key={num}
                  onClick={() => handleSwitchLesson(num)}
                  size="md"
                  variant={lessonNumber === num ? 'blue' : 'lightBlue'}
                >
                  {num}
                </Button>
              ))}

            {canAddMoreLessons && (
              <Button
                className="flex items-center gap-1.5"
                onClick={() => {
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
                  setSavedLessons((prev) => {
                    const existingIndex = prev.findIndex((l) => l.number === lessonNumber);
                    const lessonData = { ...data, isExpanded: false, number: lessonNumber };
                    if (existingIndex !== -1) {
                      const updated = [...prev];
                      updated[existingIndex] = lessonData;
                      return updated;
                    }
                    return [...prev, lessonData];
                  });
                  const usedDates = [date, ...savedLessons.map((l) => l.date)];
                  const { date: nextDate, startTime: nextStartTime } =
                    getFirstAvailableDateAndTime(usedDates);
                  setSportId(sportsList[0]!.id);
                  setSportType(sportsList[0]!.name);
                  setDate(nextDate);
                  setStartTime(nextStartTime);
                  setAdults(1);
                  setChildren(0);
                  setDuration('2');
                  setIsExpanded(true);
                  const maxNumber =
                    lessonNumbers.length > 0
                      ? Math.max(...lessonNumbers)
                      : lessonNumber;
                  const nextLessonNumber = maxNumber + 1;
                  onAddLesson?.(nextLessonNumber);
                }}
                size="md"
                variant="blue"
              >
                {totalLessonsCount < 3 && 'Добавить занятие'}
                <PlusIcon className="size-5 ml-1" />
              </Button>
            )}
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
