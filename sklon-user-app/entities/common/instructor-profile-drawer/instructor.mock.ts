/**
 * Модальное окно с профилем инструктора
 * @param props - Свойства модального окна
 * @returns JSX элемент модального окна
 */

import { RatingsDistribution } from '@/entities/instructor/rating';
import { InstructorReviewData } from '@/entities/instructor/review/instructor-review';

// Мок данные для отзывов
export const mockReviews: InstructorReviewData[] = [
  {
    daysAgo: 3,
    firstName: 'Татьяна',
    lastName: 'А.',
    rating: 5,
    text: 'Отличный инструктор! Объясняет доступно, помог исправить ошибки в технике. За два занятия прогресс налицо.',
  },
  {
    daysAgo: 5,
    firstName: 'Алексей',
    lastName: 'П.',
    rating: 5,
    text: 'Иван профессионал! Научил карвингу за одно занятие. Отдельное спасибо за терпение и индивидуальный подход.',
  },
  {
    daysAgo: 7,
    firstName: 'Мария',
    lastName: 'С.',
    rating: 4,
    text: 'Хороший инструктор, но цена завышена. Есть более доступные варианты с таким же уровнем.',
  },
  {
    daysAgo: 10,
    firstName: 'Дмитрий',
    lastName: 'К.',
    rating: 5,
    text: 'Лучший инструктор на склоне! 8 лет опыта чувствуются в каждой детали. Рекомендую всем новичкам.',
  },
  {
    daysAgo: 12,
    firstName: 'Ольга',
    lastName: 'В.',
    rating: 4,
    text: 'Хороший специалист, но очень занят. Пришлось ждать записи 2 недели. Качество обучения на уровне.',
  },
];

export const mockRatingsDistribution: RatingsDistribution = {
  1: 7,
  2: 8,
  3: 15,
  4: 25,
  5: 45,
};
