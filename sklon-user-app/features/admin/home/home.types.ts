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
};

export type ApiResult<T> = { data?: T };

export type HomePageViewProps = {
  upcomingCards: InstructorCardVM[];
};

export type MessageData = {
  id: number;
  message: string;
  time: string;
  name: string;
  numberUnreadMessages: number;
  isInstructor: boolean;
  urlImage: string;
};
