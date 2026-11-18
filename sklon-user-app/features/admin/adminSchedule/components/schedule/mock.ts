import {
  ScheduleDay,
  ScheduleSlotClickPayload,
} from '@/entities/common/schedule/helpers/schedule.types';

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

// Мок данные для дней недели
export const mockDays: ScheduleDay[] = [
  {
    id: 'mon',
    label: 'Пн',
    slots: [
      { id: 'mon-1', span: 1, start: '09:00', status: 'available' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-4', span: 1, start: '09:45', status: 'available' },
      { id: 'mon-5', span: 1, start: '10:00', status: 'reserved' },
      { id: 'mon-6', span: 1, start: '10:15', status: 'available' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-8', span: 1, start: '10:45', status: 'available' },
      { id: 'mon-9', span: 1, start: '11:00', status: 'available' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-11', span: 1, start: '11:30', status: 'booked' },
      { id: 'mon-12', span: 1, start: '11:45', status: 'available' },
      { id: 'mon-13', span: 1, start: '12:00', status: 'unavailable' },
      { id: 'mon-14', span: 1, start: '12:15', status: 'unavailable' },
    ],
    subLabel: '16.01',
  },
  {
    id: 'tue',
    label: 'Вт',
    slots: [
      { id: 'tue-1', span: 1, start: '09:00', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'tue-5', span: 1, start: '10:00', status: 'available' },
      { id: 'tue-6', span: 1, start: '10:15', status: 'unavailable' },
      { id: 'tue-7', span: 1, start: '10:30', status: 'available' },
      { id: 'tue-8', span: 1, start: '10:45', status: 'reserved' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'tue-10', span: 1, start: '11:15', status: 'available' },
      { id: 'tue-11', span: 1, start: '11:30', status: 'available' },
      { id: 'tue-12', span: 1, start: '11:45', status: 'available' },
      { id: 'tue-13', span: 1, start: '12:00', status: 'available' },
      { id: 'tue-14', span: 1, start: '12:15', status: 'available' },
    ],
    subLabel: '17.01',
  },
  {
    id: 'wed',
    label: 'Ср',
    slots: [
      { id: 'wed-1', span: 1, start: '09:00', status: 'available' },
      { id: 'wed-2', span: 1, start: '09:15', status: 'available' },
      { id: 'wed-3', span: 1, start: '09:30', status: 'available' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'wed-5', span: 1, start: '10:00', status: 'unavailable' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'wed-8', span: 1, start: '10:45', status: 'available' },
      { id: 'wed-9', span: 1, start: '11:00', status: 'available' },
      { id: 'wed-10', span: 1, start: '11:15', status: 'booked' },
      { id: 'wed-11', span: 1, start: '11:30', status: 'available' },
      { id: 'wed-12', span: 1, start: '11:45', status: 'available' },
      { id: 'wed-13', span: 1, start: '12:00', status: 'available' },
      { id: 'wed-14', span: 1, start: '12:15', status: 'available' },
      null,
      null,
    ],
    subLabel: '18.01',
  },
  {
    id: 'thu',
    label: 'Чт',
    slots: [
      { id: 'thu-1', span: 1, start: '09:00', status: 'unavailable' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'unavailable' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'unavailable' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'unavailable' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'unavailable' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'thu-9', span: 1, start: '11:00', status: 'available' },
      { id: 'thu-10', span: 1, start: '11:15', status: 'available' },
      { id: 'thu-11', span: 1, start: '11:30', status: 'available' },
      { id: 'thu-12', span: 1, start: '11:45', status: 'available' },
      { id: 'thu-13', span: 1, start: '12:00', status: 'available' },
      { id: 'thu-14', span: 1, start: '12:15', status: 'available' },
      { id: 'thu-15', span: 1, start: '12:30', status: 'available' },
      { id: 'thu-16', span: 1, start: '12:45', status: 'available' },
      { id: 'thu-17', span: 1, start: '13:00', status: 'available' },
      { id: 'thu-18', span: 1, start: '13:15', status: 'available' },
    ],
    subLabel: '19.01',
  },
  {
    id: 'fri',
    label: 'Пт',
    slots: [
      { id: 'fri-1', span: 1, start: '09:00', status: 'available' },
      { id: 'fri-2', span: 1, start: '09:15', status: 'available' },
      { id: 'fri-3', span: 1, start: '09:30', status: 'available' },
      { id: 'fri-4', span: 1, start: '09:45', status: 'available' },
      { id: 'fri-5', span: 1, start: '10:00', status: 'available' },
      { id: 'fri-6', span: 1, start: '10:15', status: 'available' },
      { id: 'fri-7', span: 1, start: '10:30', status: 'available' },
      { id: 'fri-8', span: 1, start: '10:45', status: 'available' },
      { id: 'fri-9', span: 1, start: '11:00', status: 'available' },
      { id: 'fri-10', span: 1, start: '11:15', status: 'available' },
      { id: 'fri-11', span: 1, start: '11:30', status: 'available' },
      { id: 'fri-12', span: 1, start: '11:45', status: 'available' },
      { id: 'fri-13', span: 1, start: '12:00', status: 'available' },
      { id: 'fri-14', span: 1, start: '12:15', status: 'available' },
    ],
    subLabel: '20.01',
  },
  {
    id: 'sat',
    label: 'Сб',
    slots: [
      { id: 'sat-1', span: 1, start: '09:00', status: 'unavailable' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'sat-5', span: 1, start: '10:00', status: 'booked' },
      { id: 'mon-2', span: 1, start: '09:15', status: 'booked' },
      { id: 'sat-7', span: 1, start: '10:30', status: 'available' },
      { id: 'sat-8', span: 1, start: '10:45', status: 'available' },
      { id: 'sat-9', span: 1, start: '11:00', status: 'available' },
      { id: 'sat-10', span: 1, start: '11:15', status: 'available' },
      { id: 'sat-11', span: 1, start: '11:30', status: 'available' },
      { id: 'sat-12', span: 1, start: '11:45', status: 'available' },
      { id: 'sat-13', span: 1, start: '12:00', status: 'available' },
      { id: 'sat-14', span: 1, start: '12:15', status: 'available' },
    ],
    subLabel: '21.01',
  },
];

// Временные метки с интервалом 15 минут (9:00 - 12:15)
export const timeLabels15min = generateTimeLabels(9, 18, 15);

// Функция для обработки клика по слоту
export const handleScheduleSlotClick = (payload: ScheduleSlotClickPayload) => {
  console.log('Слот расписания кликнут:', payload);
  // Здесь может быть логика бронирования
  if (payload.slot.status === 'available') {
    console.log(`Бронируем слот ${payload.slot.id} на ${payload.day.label} ${payload.slot.start}`);
  }
};
