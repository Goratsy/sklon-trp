export interface Lesson {
  id: string;
  title: string;
  description?: string;
  date: string;
  startTime: string;
  endTime: string;
  durationHours: number;
  location: string;
  price: number;
  currency?: string;
  isOnline?: boolean;
  status?: 'upcoming' | 'completed' | 'cancelled';
  maxParticipants?: number;
  currentParticipants?: number;
}
