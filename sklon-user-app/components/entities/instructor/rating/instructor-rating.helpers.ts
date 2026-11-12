import { RatingsDistribution } from "./instructor-rating";

export class InstructorRatingHelper {
  // Вычисляем общее количество отзывов
  static getTotalReviews(ratingsDistribution: RatingsDistribution): number {
    return Object.values(ratingsDistribution).reduce(
      (sum, count) => sum + count,
      0,
    );
  }

  // Вычисляем проценты для каждой оценки
  static getPercentage(count: number, totalReviews: number): number {
    if (totalReviews === 0) return 0;
    return (count / totalReviews) * 100;
  }

  // Создаем массив от 5 до 1 звезды
  static ratings = [5, 4, 3, 2, 1] as const;
}
