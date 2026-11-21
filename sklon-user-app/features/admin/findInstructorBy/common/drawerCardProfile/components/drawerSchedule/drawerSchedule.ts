import { ScheduleSlotClickPayload } from '@/entities/common/schedule/helpers/schedule.types';

export const handleScheduleSlotClick = (
  payload: ScheduleSlotClickPayload,
  redirect: () => void,
) => {
  redirect();
};
