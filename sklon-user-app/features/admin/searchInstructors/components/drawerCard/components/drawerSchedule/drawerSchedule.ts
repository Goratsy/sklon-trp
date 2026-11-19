import { ScheduleSlotClickPayload } from '@/entities/common/schedule/helpers/schedule.types';

export const handleScheduleSlotClick = (
  payload: ScheduleSlotClickPayload,
  redirect: () => void,
) => {
  //   console.log('Слот расписания кликнут:', payload);
  // Здесь может быть логика бронирования
  //   if (payload.slot.status === 'available') {
  //     console.log(`Бронируем слот ${payload.slot.id} на ${payload.day.label} ${payload.slot.start}`);
  //   }
  redirect();
};
