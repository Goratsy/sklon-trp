import {
  HeatScheduleDay,
  HeatScheduleSlotClickPayload,
} from '@/entities/common/heatSchedule/helpers/schedule.types';

// Генератор временных меток с интервалом 15 минут
export const generateTimeLabels = (
  startHour: number = 9,
  endHour: number = 18,
  intervalMinutes: number = 15,
): string[] => {
  const labels: string[] = [];
  const totalMinutes = (endHour - startHour) * 60;
  const intervals = totalMinutes / intervalMinutes;

  for (let i = 0; i <= intervals; i++) {
    const totalMinutes = startHour * 60 + i * intervalMinutes;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    labels.push(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`);
  }

  return labels;
};

export const heatMapDays: HeatScheduleDay[] = [
  {
    id: 'mon',
    label: 'Пн',
    slots: [
      { id: 'mon-1', span: 1, start: '09:00', status: 'heat-less-20' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'heat-20-40' },
      { id: 'mon-3', span: 1, start: '09:30', status: 'heat-40-60' },
      { id: 'mon-4', span: 1, start: '09:45', status: 'heat-60-80' },
      { id: 'mon-5', span: 1, start: '10:00', status: 'heat-more-80' },
      { id: 'mon-6', span: 1, start: '10:15', status: 'unavailable' },
      { id: 'mon-7', span: 1, start: '10:30', status: 'heat-less-20' },
      { id: 'mon-8', span: 1, start: '10:45', status: 'heat-20-40' },
      { id: 'mon-9', span: 1, start: '11:00', status: 'heat-40-60' },
      { id: 'mon-10', span: 1, start: '11:15', status: 'heat-60-80' },
      { id: 'mon-11', span: 1, start: '11:30', status: 'heat-more-80' },
      { id: 'mon-12', span: 1, start: '11:45', status: 'unavailable' },
      { id: 'mon-13', span: 1, start: '12:00', status: 'heat-less-20' },
      { id: 'mon-14', span: 1, start: '12:15', status: 'heat-20-40' },
    ],
    subLabel: '16.01',
  },
  {
    id: 'tue',
    label: 'Вт',
    slots: [
      { id: 'tue-1', span: 1, start: '09:00', status: 'heat-40-60' },
      { id: 'tue-2', span: 1, start: '09:15', status: 'heat-60-80' },
      { id: 'tue-3', span: 1, start: '09:30', status: 'heat-more-80' },
      { id: 'tue-4', span: 1, start: '09:45', status: 'heat-less-20' },
      { id: 'tue-5', span: 1, start: '10:00', status: 'heat-20-40' },
      { id: 'tue-6', span: 1, start: '10:15', status: 'heat-40-60' },
      { id: 'tue-7', span: 1, start: '10:30', status: 'unavailable' },
      { id: 'tue-8', span: 1, start: '10:45', status: 'unavailable' },
      { id: 'tue-9', span: 1, start: '11:00', status: 'heat-60-80' },
      { id: 'tue-10', span: 1, start: '11:15', status: 'heat-more-80' },
      { id: 'tue-11', span: 1, start: '11:30', status: 'heat-less-20' },
      { id: 'tue-12', span: 1, start: '11:45', status: 'heat-20-40' },
      { id: 'tue-13', span: 1, start: '12:00', status: 'heat-40-60' },
      { id: 'tue-14', span: 1, start: '12:15', status: 'heat-60-80' },
    ],
    subLabel: '17.01',
  },
  {
    id: 'wed',
    label: 'Ср',
    slots: [
      { id: 'wed-1', span: 1, start: '09:00', status: 'heat-more-80' },
      { id: 'wed-2', span: 1, start: '09:15', status: 'heat-more-80' },
      { id: 'wed-3', span: 1, start: '09:30', status: 'heat-more-80' },
      { id: 'wed-4', span: 1, start: '09:45', status: 'heat-60-80' },
      { id: 'wed-5', span: 1, start: '10:00', status: 'unavailable' },
      { id: 'wed-6', span: 1, start: '10:15', status: 'unavailable' },
      { id: 'wed-7', span: 1, start: '10:30', status: 'heat-40-60' },
      { id: 'wed-8', span: 1, start: '10:45', status: 'heat-20-40' },
      { id: 'wed-9', span: 1, start: '11:00', status: 'heat-less-20' },
      { id: 'wed-10', span: 1, start: '11:15', status: 'heat-less-20' },
      { id: 'wed-11', span: 1, start: '11:30', status: 'heat-20-40' },
      { id: 'wed-12', span: 1, start: '11:45', status: 'heat-40-60' },
      { id: 'wed-13', span: 1, start: '12:00', status: 'heat-60-80' },
      { id: 'wed-14', span: 1, start: '12:15', status: 'heat-more-80' },
    ],
    subLabel: '18.01',
  },
  {
    id: 'thu',
    label: 'Чт',
    slots: [
      { id: 'thu-1', span: 1, start: '09:00', status: 'heat-less-20' },
      { id: 'thu-2', span: 1, start: '09:15', status: 'heat-less-20' },
      { id: 'thu-3', span: 1, start: '09:30', status: 'heat-less-20' },
      { id: 'thu-4', span: 1, start: '09:45', status: 'heat-20-40' },
      { id: 'thu-5', span: 1, start: '10:00', status: 'heat-20-40' },
      { id: 'thu-6', span: 1, start: '10:15', status: 'heat-40-60' },
      { id: 'thu-7', span: 1, start: '10:30', status: 'heat-40-60' },
      { id: 'thu-8', span: 1, start: '10:45', status: 'heat-60-80' },
      { id: 'thu-9', span: 1, start: '11:00', status: 'heat-60-80' },
      { id: 'thu-10', span: 1, start: '11:15', status: 'heat-more-80' },
      { id: 'thu-11', span: 1, start: '11:30', status: 'heat-more-80' },
      { id: 'thu-12', span: 1, start: '11:45', status: 'unavailable' },
      { id: 'thu-13', span: 1, start: '12:00', status: 'unavailable' },
      { id: 'thu-14', span: 1, start: '12:15', status: 'heat-less-20' },
    ],
    subLabel: '19.01',
  },
  {
    id: 'fri',
    label: 'Пт',
    slots: [
      { id: 'fri-1', span: 1, start: '09:00', status: 'heat-20-40' },
      { id: 'fri-2', span: 1, start: '09:15', status: 'heat-40-60' },
      { id: 'fri-3', span: 1, start: '09:30', status: 'heat-60-80' },
      { id: 'fri-4', span: 1, start: '09:45', status: 'heat-more-80' },
      { id: 'fri-5', span: 1, start: '10:00', status: 'heat-more-80' },
      { id: 'fri-6', span: 1, start: '10:15', status: 'heat-60-80' },
      { id: 'fri-7', span: 1, start: '10:30', status: 'heat-40-60' },
      { id: 'fri-8', span: 1, start: '10:45', status: 'heat-20-40' },
      { id: 'fri-9', span: 1, start: '11:00', status: 'heat-less-20' },
      { id: 'fri-10', span: 1, start: '11:15', status: 'unavailable' },
      { id: 'fri-11', span: 1, start: '11:30', status: 'unavailable' },
      { id: 'fri-12', span: 1, start: '11:45', status: 'heat-less-20' },
      { id: 'fri-13', span: 1, start: '12:00', status: 'heat-20-40' },
      { id: 'fri-14', span: 1, start: '12:15', status: 'heat-40-60' },
    ],
    subLabel: '20.01',
  },
  {
    id: 'sat',
    label: 'Сб',
    slots: [
      { id: 'sat-1', span: 1, start: '09:00', status: 'unavailable' },
      { id: 'sat-2', span: 1, start: '09:15', status: 'unavailable' },
      { id: 'sat-3', span: 1, start: '09:30', status: 'unavailable' },
      { id: 'sat-4', span: 1, start: '09:45', status: 'heat-less-20' },
      { id: 'sat-5', span: 1, start: '10:00', status: 'heat-20-40' },
      { id: 'sat-6', span: 1, start: '10:15', status: 'heat-40-60' },
      { id: 'sat-7', span: 1, start: '10:30', status: 'heat-60-80' },
      { id: 'sat-8', span: 1, start: '10:45', status: 'heat-more-80' },
      { id: 'sat-9', span: 1, start: '11:00', status: 'heat-more-80' },
      { id: 'sat-10', span: 1, start: '11:15', status: 'heat-60-80' },
      { id: 'sat-11', span: 1, start: '11:30', status: 'heat-40-60' },
      { id: 'sat-12', span: 1, start: '11:45', status: 'heat-20-40' },
      { id: 'sat-13', span: 1, start: '12:00', status: 'heat-less-20' },
      { id: 'sat-14', span: 1, start: '12:15', status: 'unavailable' },
    ],
    subLabel: '21.01',
  },
];

// Функция для обработки клика по слоту тепловой сетки
export const handleHeatMapSlotClick = (payload: HeatScheduleSlotClickPayload) => {
  console.log('Слот тепловой карты кликнут:', payload);
  // Для тепловой карты обычно слоты не кликабельны для бронирования,
  // но могут показывать детальную информацию
  console.log(
    `Статус слота: ${payload.slot.status}, занятость: ${getHeatMapLabel(payload.slot.status)}`,
  );
};

// Вспомогательная функция для получения текстового описания статуса
export const getHeatMapLabel = (status: string): string => {
  const labels: Record<string, string> = {
    'heat-20-40': 'забронировано 20% - 40%',
    'heat-40-60': 'забронировано 40% - 60%',
    'heat-60-80': 'забронировано 60% - 80%',
    'heat-less-20': 'забронировано < 20%',
    'heat-more-80': 'забронировано > 80%',
    unavailable: 'недоступный слот',
  };
  return labels[status] || 'неизвестный статус';
};

export const timeLabels15min = generateTimeLabels(9, 18, 15);
