import { ScheduleDay } from '@/entities/common/schedule/helpers/schedule.types';
import { Age, InstructorMainInfoResponse } from '@/shared/api';

import { OrderLessonDraft } from '../../order';

export interface UseInstructorParams {
  instructorId?: number;
  enabled?: boolean;
}

export interface UseInstructorResult {
  instructor?: InstructorMainInfoResponse;
  isLoading: boolean;
}

export type LocalState = {
  selectedDayId: string | null;
  selectedSlotId: string | null;
  durationHours: number | null;
  bookedSlotIds: Set<string>;
  resortId: number | null;
  sportId: number | null;
  studentType: Age | null;
  studentCount: number;
};

export type UseApplyInitialBookingToScheduleParams = {
  scheduleDays: ScheduleDay[];
  lesson?: OrderLessonDraft;
};
