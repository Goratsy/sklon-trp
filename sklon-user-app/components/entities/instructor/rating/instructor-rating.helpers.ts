import { RatingsDistribution } from "./instructor-rating";

export const InstructorRatingHelper = {
  // Вычисляем проценты для каждой оценки
  getPercentage(count: number, totalReviews: number): number {
    if (totalReviews === 0) return 0;
    return (count / totalReviews) * 100;
  },

  // Вычисляем общее количество отзывов
  getTotalReviews(ratingsDistribution: RatingsDistribution): number {
    return Object.values(ratingsDistribution).reduce(
      (sum, count) => sum + count,
      0
    );
  },

  // Создаем массив от 5 до 1 звезды
  ratings: [5, 4, 3, 2, 1] as const,
};
