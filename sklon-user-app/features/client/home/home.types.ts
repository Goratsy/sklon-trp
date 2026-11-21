import { LessonSmallInfoResponse } from '@/shared/api';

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

export type InstructorCardVM = {
  id: string | number;
  name: string;
  sport: string;
  category: string;
  date: string;
  time: string;
  rating: number;
  numberReviews: number;
  imageUrl: string;
  location: string;
  resort: string;
  action: () => void;
};

export type WithHomePageDataProps = {
  upcomingCards: InstructorCardVM[];
  pendingLessons: LessonSmallInfoResponse[];
};

export type ApiResult<T> = { data?: T };

export type HomePageViewProps = {
  upcomingCards: InstructorCardVM[];
  pendingLessons: LessonSmallInfoResponse[];
};
