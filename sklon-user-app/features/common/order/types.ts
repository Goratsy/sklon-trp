import { Age } from '@/shared/api';

export interface OrderLessonDraft {
  sportId?: number;
  age?: Age;
  clientsCount?: number;
  clientsNames?: string[];
  startDate?: string;
  endDate?: string;
}

export interface OrderDraftFormValues {
  instructorId: number;
  resortId?: number;
  meetingPlaceId?: number | 'none';
  meetingPlaceName?: string;
  lessons: OrderLessonDraft[];
}
