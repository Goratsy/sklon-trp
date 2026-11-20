import { ScheduleDay, ScheduleSlot } from '@/entities/common/schedule/helpers/schedule.types';

export const getAvailableSlotsByDay = (days: ScheduleDay[], dayId?: string): ScheduleSlot[] => {
  if (!dayId) return [];

  const day = days.find((d) => d.id === dayId);
  if (!day) return [];

  return day.slots.filter(
    (slot): slot is ScheduleSlot => Boolean(slot) && slot?.status === 'available',
  );
};

export const applyBookedSlotToSchedule = (days: ScheduleDay[], slotId: string): ScheduleDay[] =>
  days.map((day) => ({
    ...day,
    slots: day.slots.map((slot) =>
      slot && slot.id === slotId ? { ...slot, status: 'booked' } : slot,
    ),
  }));
