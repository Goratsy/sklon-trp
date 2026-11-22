import { LessonResponse, LessonSmallInfoResponse } from '@/shared/api';

export type InstructorLgCardData = {
  name: string;
  sport: string;
  category: string;
  rating: number;
  resort: string;
  numberReviews: number;
  date: string;
  time: string;
  location: string;
  imageUrl: string;
  action: () => void;
  id: number;
};

export type WithHomePageDataProps = {
  upcomingCards: LessonResponse[];
  pendingLessons: LessonSmallInfoResponse[];
};

export type ApiResult<T> = { data?: T };

export type HomePageViewProps = {
  upcomingCards: LessonResponse[];
  pendingLessons: LessonSmallInfoResponse[];
};
