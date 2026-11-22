import { LessonStatus } from '@/shared/api';
import { OrderResponse } from '@/shared/api';
import { Typography } from '@/shared/ui';

export const getLessonStatusLabel = (status: LessonStatus): string => {
  const statusLabels: Record<LessonStatus, string> = {
    Canceled: 'Отменено',
    Closed: 'Завершено',
    Created: 'Ожидает оплаты',
    Started: 'Занятие началось',
    WaitingForRating: 'Проведено',
    WaitingForStart: 'Актуально',
  };

  return statusLabels[status] || status;
};

// Отображение аккордиона с занятиями

export const formatOrderForAccordion = (order?: OrderResponse) => {
  if (!order || !order.instructions?.length) {
    return [];
  }

  const accordionItems = [];

  // Проходим по всем инструктажам в заказе
  for (const instruction of order.instructions) {
    // Проходим по всем занятиям в каждом инструктаже
    for (const lesson of instruction.lessons || []) {
      if (!lesson.startDate || !lesson.endDate) continue;

      const startDate = new Date(lesson.startDate);
      const endDate = new Date(lesson.endDate);

      // Форматируем дату
      const orderDate = startDate.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
      });

      // Форматируем время начала и окончания
      const orderStartDate = startDate.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const orderEndDate = endDate.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      });

      // Вычисляем продолжительность в часах
      const durationMs = endDate.getTime() - startDate.getTime();
      const orderDuration = Math.round(durationMs / (1000 * 60 * 60));

      // Получаем место встречи
      const meetingPlaceName = instruction.resort?.meetingPlace || 'Не указано';

      // Получаем стоимость (если есть у инструктажа, иначе из заказа)
      const price = instruction.price || order.price || 0;

      accordionItems.push({
        content: (
          <div className="flex flex-col justify-center items-center gap-4">
            <div className="w-full">
              <div className="flex flex-col gap-1.5 py-5 border-b border-secondary first:pt-0 last:pb-0 last:border-none">
                <Typography color="foreground" variant="p" weight="light">
                  Количество часов: {orderDuration}{' '}
                  {orderDuration === 1
                    ? 'час'
                    : orderDuration > 1 && orderDuration < 5
                      ? 'часа'
                      : 'часов'}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Место встречи: {meetingPlaceName}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Дата: {orderDate}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Время занятия: {orderStartDate} – {orderEndDate}
                </Typography>
                <Typography color="foreground" variant="p" weight="light">
                  Стоимость: {price.toLocaleString('ru-RU')}₽
                </Typography>
              </div>
            </div>
          </div>
        ),
        key: lesson.id || `${instruction.id}-${lesson.startDate}`,
        title: `Занятие ${orderDate} в ${orderStartDate}`,
      });
    }
  }

  return accordionItems;
};
