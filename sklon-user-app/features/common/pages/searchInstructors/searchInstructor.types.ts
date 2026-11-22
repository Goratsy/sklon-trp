// todo: убрать slotend & slotStart -- нигде не используется
export type InstructorFilterMappedResponse = {
  description: string;
  instructorId: number;
  imageURL: string;
  firstName: string;
  lastName: string;
  rating: number;
  reviewsCount: number;
  experienceInMonths: number;
  slotStart?: string;
  slotEnd?: string;
  sports?: string[];
  tariffs?: string[];
};
