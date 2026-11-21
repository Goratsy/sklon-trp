import type {
  HeatScheduleDay,
  HeatScheduleSlotStatus,
} from '@/entities/common/heatSchedule/helpers/schedule.types';

// Генератор временных меток с интервалом 15 минут (как у инструктора)
export const generateTimeLabels = (
  startHour: number = 8,
  endHour: number = 21,
  endMinute: number = 0,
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

// Создание мок-данных для дней расписания админа с heatmap статусами
const createHeatMapDays = (): HeatScheduleDay[] => {
  const today = new Date();
  const days: HeatScheduleDay[] = [];

  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const dayLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const dayLabel = dayLabels[date.getDay() === 0 ? 6 : date.getDay() - 1];

    // Создаем слоты для дня с heatmap статусами
    const slots: HeatScheduleDay['slots'] = [];
    const timeLabels = generateTimeLabels(8, 21, 0, 15);

    for (const [index, timeLabel] of timeLabels.entries()) {
      let status: HeatScheduleSlotStatus = 'heat-less-20';

      // Для первых 3 дней задаем разные статусы для демонстрации, остальные - смешанно
      if (i < 3) {
        switch (i) {
          case 0: {
            // 18 Января - красный > 80%, оранжевый 60-80%, желтый 40-60%
            if (index < 7) {
              // 8:00 - 9:30 красный
              status = 'heat-more-80';
            } else if (index < 14) {
              // 9:45 - 11:15 оранжевый
              status = 'heat-60-80';
            } else {
              // 11:30 - 13:00 желтый
              status = 'heat-40-60';
            }
            break;
          }
          case 1: {
            // 19 Января - красный > 80%, оранжевый 60-80%, желтый 40-60%
            if (index < 8) {
              // 8:00 - 9:45 красный
              status = 'heat-more-80';
            } else if (index < 15) {
              // 10:00 - 11:30 оранжевый
              status = 'heat-60-80';
            } else {
              // 11:45 - 13:00 желтый
              status = 'heat-40-60';
            }
            break;
          }
          case 2: {
            // 20 Января - желтый, зеленый, светло-зеленый
            if (index < 4) {
              // 8:00 - 9:00 желтый
              status = 'heat-40-60';
            } else if (index < 13) {
              // 9:15 - 11:00 зеленый
              status = 'heat-20-40';
            } else {
              // 11:15 - 13:00 светло-зеленый
              status = 'heat-less-20';
            }
            break;
          }
          // No default
        }
      } else if (i === 3) {
        // 21 Января - желтый, зеленый, светло-зеленый
        if (index < 7) {
          // 8:00 - 9:30 желтый
          status = 'heat-40-60';
        } else if (index < 13) {
          // 9:45 - 11:00 зеленый
          status = 'heat-20-40';
        } else {
          // 11:15 - 13:00 светло-зеленый
          status = 'heat-less-20';
        }
      } else {
        // Для остальных дней - смешанная занятость
        const randomStatus = index % 6;
        switch (randomStatus) {
          case 0: {
            status = 'heat-less-20';
            break;
          }
          case 1: {
            status = 'heat-20-40';
            break;
          }
          case 2: {
            status = 'heat-40-60';
            break;
          }
          case 3: {
            status = 'heat-60-80';
            break;
          }
          case 4: {
            status = 'heat-more-80';
            break;
          }
          case 5: {
            status = 'unavailable';
            break;
          }
          // No default
        }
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

// Мок данные для дней расписания админа с heatmap
export const heatMapDays = createHeatMapDays();

// Временные метки с интервалом 15 минут (8:00 - 21:00) как у инструктора
export const timeLabels15min = generateTimeLabels(8, 21, 0, 15);
