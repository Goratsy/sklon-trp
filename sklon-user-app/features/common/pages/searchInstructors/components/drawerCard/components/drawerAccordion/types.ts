export interface InstructorRatingsResponse {
  ratingDistribution: Record<1 | 2 | 3 | 4 | 5, number>;
  reviews: Array<{
    firstName: string;
    lastName: string;
    createdAt: string;
    rating: number;
    text: string;
  }>;
}

export type InstructorReviewData = {
  firstName: string;
  lastName: string;
  daysAgo: number;
  rating: number;
  text: string;
};

export interface RatingsDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}
