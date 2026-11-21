import { TIME } from './constants';

export type TimeValue = (typeof TIME)[number];

type DrawerDateData = {
  date: Date | null;
  startTime: TimeValue | null;
  endTime: TimeValue | null;
  duration: number | null;
};

export type SearchFormData = {
  instructor: string | null;
  dateData: DrawerDateData;
  resort: string;
  sport: string | null;
  students: {
    type: 'adults' | 'children' | 'none';
    adults: number;
    children: number;
  };
};

export type MapToCardArg = {
  instructorId: number;
  firstName: string;
  lastName: string;
  description: string;
  rating: number;
  reviewsCount: number;
  experienceInMonths: number;
  slotStart?: string;
  slotEnd?: string;
  sports?: string[];
  tariffs?: string[];
};
