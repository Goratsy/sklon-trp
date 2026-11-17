import type { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';

// Генератор временных меток с интервалом 15 минут
export const generateTimeLabels = (
  startHour: number = 8,
  endHour: number = 13,
  endMinute: number = 30,
  intervalMinutes: number = 15,
): string[] => {
  const labels: string[] = [];
  const startMinutes = startHour * 60;
  const endMinutes = endHour * 60 + endMinute;

  for (let minutes = startMinutes; minutes <= endMinutes; minutes += intervalMinutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const timeStr = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    labels.push(timeStr);
  }

  return labels;
};

// Форматирование даты в формат "18 Января"
const formatDate = (date: Date): string => {
  const months = [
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
  return `${date.getDate()} ${months[date.getMonth()]}`;
};

// Создание мок-данных для дней расписания инструктора
const createMockDays = (): ScheduleDay[] => {
  const today = new Date();
  const days: ScheduleDay[] = [];

  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const dayLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const dayLabel = dayLabels[date.getDay() === 0 ? 6 : date.getDay() - 1];

    // Создаем слоты для дня с различными статусами
    const slots: ScheduleDay['slots'] = [];
    const timeLabels = generateTimeLabels(8, 21, 0, 15);

    for (const [index, timeLabel] of timeLabels.entries()) {
      let status: 'available' | 'booked' | 'reserved' | 'unavailable' = 'available';

      // Для первых 4 дней задаем разные статусы, остальные - доступны
      if (i < 4) {
        switch (i) {
          case 0: {
            // 8:00 - 11:15 недоступны
            if (index < 13) {
              status = 'unavailable';
            }
            // 11:30 - 12:15 забронированы
            else if (index >= 14 && index < 18) {
              status = 'reserved';
            }
            // 12:30 - 13:15 свободны
            else if (index >= 18 && index < 22) {
              status = 'available';
            }
            // Остальное время доступно
            else {
              status = 'available';
            }

            break;
          }
          case 1: {
            // 8:00 - 8:45 недоступны
            if (index < 4) {
              status = 'unavailable';
            }
            // Остальное время свободно
            else {
              status = 'available';
            }

            break;
          }
          case 2: {
            status = index === timeLabels.length - 1 ? 'unavailable' : 'available';

            break;
          }
          case 3: {
            // 8:00 - 8:45 свободны
            if (index < 4) {
              status = 'available';
            }
            // 9:00 - 9:15 недоступны
            else if (index >= 4 && index < 6) {
              status = 'unavailable';
            }
            // 9:30 - 10:00 свободны и дальше смешанно
            else if (index >= 6 && index < 9) {
              status = 'available';
            } else {
              status = index % 3 === 0 ? 'unavailable' : 'available';
            }

            break;
          }
          // No default
        }
      } else {
        // Для остальных дней все доступно
        status = 'available';
      }

      slots.push({
        id: `day-${i}-slot-${index}`,
        span: 1,
        start: timeLabel,
        status,
      });
    }

    days.push({
      id: `day-${i}`,
      label: dayLabel,
      slots,
      subLabel: formatDate(date),
    });
  }

  return days;
};

// Мок данные для дней расписания инструктора
export const mockInstructorDays = createMockDays();

// Временные метки с интервалом 15 минут (8:00 - 21:00)
export const timeLabels15min = generateTimeLabels(8, 21, 0, 15);

// Функция для обработки клика по слоту (заглушка для демонстрации)
export const handleScheduleSlotClick = () => {
  // Функция используется только для демонстрации структуры данных
};
