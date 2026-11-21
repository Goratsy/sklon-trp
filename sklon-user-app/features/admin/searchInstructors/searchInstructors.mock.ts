import { InstructorMdCardData } from '@/entities/instructor/card/instructor-md-card';

export const mockInstructors: InstructorMdCardData[] = [
  {
    category: 'Профессионал',
    description:
      'Опыт 15 лет. Сертифицированный инструктор ISIA. Специализируюсь на технике карвинга и фрирайде.',
    experienceInMonths: 180,
    imageUrl: 'https://cataas.com/cat',
    name: 'Александр Петров',
    numberReviews: 127,
    rating: 4.9,
    sports: ['Горные лыжи'],
  },
  {
    category: 'Эксперт',
    description:
      'Учу кататься с нуля и помогаю улучшить технику продвинутым райдерам. Люблю фристайл и фрирайд.',
    experienceInMonths: 96,
    imageUrl: 'https://cataas.com/cat',
    name: 'Мария Сидорова',
    numberReviews: 89,
    rating: 5,
    sports: ['Сноуборд'],
  },
  {
    category: 'Мастер',
    description:
      'Инструктор для детей и взрослых. Индивидуальный подход к каждому ученику. Работаю в горах 10 лет.',
    experienceInMonths: 120,
    imageUrl: 'https://cataas.com/cat',
    name: 'Иван Козлов',
    numberReviews: 203,
    rating: 4.7,
    sports: ['Горные лыжи'],
  },
  {
    category: 'Профессионал',
    description:
      'Эксперт по женскому сноуборду. Помогаю преодолеть страх и освоить трюки на сноуборде.',
    experienceInMonths: 72,
    imageUrl: 'https://cataas.com/cat',
    name: 'Елена Морозова',
    numberReviews: 65,
    rating: 4.8,
    sports: ['Сноуборд'],
  },
  {
    category: 'Эксперт',
    description:
      'Специалист по спортивным дисциплинам. Готовлю к соревнованиям. Опыт работы с детскими группами.',
    experienceInMonths: 84,
    imageUrl: 'https://cataas.com/cat',
    name: 'Дмитрий Волков',
    numberReviews: 42,
    rating: 4.6,
    sports: ['Горные лыжи'],
  },
  {
    category: 'Новичок',
    description:
      'Молодой энергичный инструктор. Обучу основам катания на сноуборде за несколько занятий.',
    experienceInMonths: 24,
    imageUrl: 'https://cataas.com/cat',
    name: 'Анна Новикова',
    numberReviews: 18,
    rating: 4.5,
    sports: ['Сноуборд'],
  },
];

export const mockDates: Date[] = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(2026, 0, 21); // 21 января 2026
  date.setDate(date.getDate() + i);
  return date;
});

export const formatDateToDisplay = (date: Date): string => {
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
  });
};

export const formatDateToFull = (date: Date): string => {
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};
