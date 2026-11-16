'use client';

import { ChevronDown, ChevronUp, Copy } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { Button, Checkbox, Label, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

interface Lesson {
  date: string;
  startTime: string;
  duration: string;
  sportType?: string;
  adults?: number;
  children?: number;
}

interface CartLesson extends Lesson {
  id: string;
  isExpanded: boolean;
  cost: number;
  meetingPlace?: string;
  endTime?: string;
}

/**
 * Компонент страницы корзины заказа инструктора
 * @returns JSX элемент корзины
 */
export function InstructorCart(): React.JSX.Element {
  const [lessons, setLessons] = React.useState<CartLesson[]>([]);
  const [agreementPersonalData, setAgreementPersonalData] = React.useState(false);
  const [agreementService, setAgreementService] = React.useState(true);
  const [isLinkCopied, setIsLinkCopied] = React.useState(false);

  // Функция для вычисления времени окончания занятия
  const calculateEndTime = React.useCallback((startTime: string, duration: string): string => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const durationHours = Number.parseFloat(duration);
    const totalMinutes = hours * 60 + minutes + durationHours * 60;
    const endHours = Math.floor(totalMinutes / 60);
    const endMins = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
  }, []);

  // Загружаем данные из sessionStorage при монтировании
  React.useEffect(() => {
    const savedLessons = sessionStorage.getItem('instructor-cart-lessons');
    if (savedLessons) {
      try {
        const parsed: Lesson[] = JSON.parse(savedLessons);
        const cartLessons: CartLesson[] = parsed.map((lesson, index) => ({
          ...lesson,
          cost: Number.parseFloat(lesson.duration) * 2500,
          endTime: calculateEndTime(lesson.startTime, lesson.duration),
          id: `lesson-${index}`,
          isExpanded: index === 0,
          meetingPlace: 'Здание администрации',
        }));
        setLessons(cartLessons);
      } catch {
        // Игнорируем ошибки парсинга
      }
    }
  }, [calculateEndTime]);

  // Подсчет количества учеников
  const totalStudents = React.useMemo(() => {
    return lessons.reduce((sum, lesson) => (lesson.adults || 0) + (lesson.children || 0) + sum, 0);
  }, [lessons]);

  // Определение тарифа (если есть взрослые - взрослый, иначе детский)
  const tariff = React.useMemo(() => {
    return lessons.some((lesson) => (lesson.adults || 0) > 0) ? 'Взрослый' : 'Детский';
  }, [lessons]);

  // Вид спорта (берем из первого занятия или дефолтное значение)
  const sportType = React.useMemo(() => {
    return lessons[0]?.sportType || 'Горные лыжи';
  }, [lessons]);

  // Итоговая сумма
  const totalCost = React.useMemo(() => {
    return lessons.reduce((sum, lesson) => sum + lesson.cost, 0);
  }, [lessons]);

  // Переключение развернутости занятия
  const toggleLessonExpanded = React.useCallback((lessonId: string) => {
    setLessons((prev) =>
      prev.map((lesson) =>
        lesson.id === lessonId ? { ...lesson, isExpanded: !lesson.isExpanded } : lesson,
      ),
    );
  }, []);

  // Удаление занятия
  const handleDeleteLesson = React.useCallback(
    (lessonId: string) => {
      const updatedLessons = lessons.filter((lesson) => lesson.id !== lessonId);
      setLessons(updatedLessons);
      // Обновляем sessionStorage (удаляем технические поля)
      const lessonsToSave = updatedLessons.map((lesson) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { cost: _cost, id: _id, isExpanded: _isExpanded, ...rest } = lesson;
        return rest;
      });
      sessionStorage.setItem('instructor-cart-lessons', JSON.stringify(lessonsToSave));
    },
    [lessons],
  );

  // Копирование ссылки на оплату
  const handleCopyPaymentLink = React.useCallback(async () => {
    // TODO: Получить ссылку на оплату с бэкенда
    const paymentLink = 'https://payment.example.com/...';

    try {
      await navigator.clipboard.writeText(paymentLink);
      setIsLinkCopied(true);
      setTimeout(() => {
        setIsLinkCopied(false);
      }, 3000);
    } catch {
      // Игнорируем ошибку копирования
    }
  }, []);

  // Форматирование даты для отображения
  const formatDateForDisplay = React.useCallback((dateStr: string): string => {
    const [day, month, year] = dateStr.split('.');
    return `${day}.${month}.${year}`;
  }, []);

  // Форматирование времени для отображения (округляем до 15 минут)
  const formatTimeForDisplay = React.useCallback((timeStr: string): string => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    // Округляем минуты до ближайшего кратного 15
    const roundedMinutes = Math.round(minutes / 15) * 15;
    if (roundedMinutes >= 60) {
      return `${(hours + 1).toString().padStart(2, '0')}:00`;
    }
    return `${hours.toString().padStart(2, '0')}:${roundedMinutes.toString().padStart(2, '0')}`;
  }, []);

  // Форматирование часов (склонение)
  const formatHours = React.useCallback((hours: string): string => {
    const num = Number.parseFloat(hours);
    if (num === 1) {
      return 'час';
    }
    if (num < 5) {
      return 'часа';
    }
    return 'часов';
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Белая область контента */}
      <div className="w-full max-w-[400px] mx-auto bg-white min-h-screen">
        {/* Навигация */}
        <div className="relative flex items-center justify-between gap-2 px-5 pt-top pb-2 mb-6 mt-4">
          <BackLink />
          <Typography
            className="absolute left-1/2 -translate-x-1/2 text-center"
            color="primary"
            variant="h2"
          >
            Ваш заказ
          </Typography>
          <Link className="text-link text-sm" href="/instructor/dashboard">
            Главная
          </Link>
        </div>

        {/* Информация о заказе */}
        <div className="px-5 mb-6 space-y-2">
          <Typography className="text-secondary-foreground" variant="p">
            Количество учеников: {totalStudents}
          </Typography>
          <Typography className="text-secondary-foreground" variant="p">
            Тариф: {tariff}
          </Typography>
          <Typography className="text-secondary-foreground" variant="p">
            Вид спорта: {sportType}
          </Typography>
          <Typography className="mt-4 font-medium" variant="p">
            Занятия:
          </Typography>
        </div>

        {/* Список занятий */}
        <div className="px-5 mb-6 space-y-3">
          {lessons.map((lesson) => (
            <div className="bg-secondary/30 rounded-[25px] p-4 shadow-sm" key={lesson.id}>
              {/* Заголовок занятия */}
              <button
                className="w-full flex items-center justify-between text-left"
                onClick={() => toggleLessonExpanded(lesson.id)}
                type="button"
              >
                <Typography className="font-normal" variant="p">
                  Занятие {formatDateForDisplay(lesson.date)} в{' '}
                  {formatTimeForDisplay(lesson.startTime)}
                </Typography>
                {lesson.isExpanded ? (
                  <ChevronUp className="size-5 text-secondary-foreground shrink-0 ml-2" />
                ) : (
                  <ChevronDown className="size-5 text-secondary-foreground shrink-0 ml-2" />
                )}
              </button>

              {/* Детали занятия (показываются при развернутом состоянии) */}
              {lesson.isExpanded && (
                <div className="mt-4 space-y-2">
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Количество часов: {lesson.duration} {formatHours(lesson.duration)}
                    </Typography>
                  </div>
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Место встречи: {lesson.meetingPlace || 'Здание администрации'}
                    </Typography>
                  </div>
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Дата: {formatDateForDisplay(lesson.date)}
                    </Typography>
                  </div>
                  {lesson.endTime && (
                    <div>
                      <Typography
                        className="text-secondary-foreground text-sm block"
                        variant="span"
                      >
                        Время занятия: {formatTimeForDisplay(lesson.startTime)} -{' '}
                        {formatTimeForDisplay(lesson.endTime)}
                      </Typography>
                    </div>
                  )}
                  <div>
                    <Typography className="text-secondary-foreground text-sm block" variant="span">
                      Стоимость: {lesson.cost.toLocaleString('ru-RU')}₽
                    </Typography>
                  </div>
                  <div className="pt-3 flex justify-center mt-2">
                    <Button
                      className="bg-button-delete text-red-600 hover:opacity-80 rounded-lg px-6 text-xs h-[26px] py-0 font-normal w-auto"
                      onClick={() => handleDeleteLesson(lesson.id)}
                      size="xs"
                      variant="ghost"
                    >
                      Удалить
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Итоговая сумма */}
        {lessons.length > 0 && (
          <div className="px-5 mb-6">
            <Typography className="text-lg font-semibold" variant="p">
              Итого: {totalCost.toLocaleString('ru-RU')}₽
            </Typography>
          </div>
        )}

        {/* Чекбоксы согласий */}
        <div className="px-5 mb-24 space-y-3">
          <div className="flex items-start gap-3">
            <Checkbox
              checked={agreementPersonalData}
              className="mt-0.5"
              id="agreementPersonalData"
              onCheckedChange={(checked) => setAgreementPersonalData(Boolean(checked))}
            />
            <Label className="text-sm text-link cursor-pointer" htmlFor="agreementPersonalData">
              Согласие на обработку персональных данных
            </Label>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              checked={agreementService}
              className="mt-0.5"
              id="agreementService"
              onCheckedChange={(checked) => setAgreementService(Boolean(checked))}
            />
            <Label className="text-sm text-link cursor-pointer" htmlFor="agreementService">
              Соглашение с политикой сервиса
            </Label>
          </div>
        </div>

        {/* Кнопка копирования ссылки на оплату или уведомление о копировании */}
        <div className="fixed bottom-0 left-0 right-0 px-5 pb-8 pt-4 bg-white border-t border-secondary">
          <div className="max-w-[400px] mx-auto">
            <Button
              className={`w-full rounded-lg ${
                isLinkCopied
                  ? 'bg-white text-primary border border-primary hover:bg-white'
                  : 'bg-primary text-white hover:bg-primary/90'
              }`}
              onClick={handleCopyPaymentLink}
              size="default"
              variant={isLinkCopied ? 'ghost' : 'confirm'}
            >
              {isLinkCopied ? (
                <Typography className="text-primary" variant="p">
                  Ссылка скопирована в буфер обмена!
                </Typography>
              ) : (
                <>
                  <Copy className="size-5 mr-2" />
                  Скопировать ссылку на оплату
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
