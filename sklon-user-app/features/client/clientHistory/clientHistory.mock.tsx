import { ReactNode } from 'react';

import { InstructorLgCard, InstructorLgCardData, InstructorSmCard } from '@/entities';
import { TypeAccordion } from '@/shared/ui/';

import { DrawerCards } from './components/drawerCard';

const mockPastLessons = [
  {
    className: 'mb-3 last:mb-0',
    date: '21.01.2026',
    imageUrl: 'https://cataas.com/cat',
    location: 'Склон №3',
    name: 'Александр Петров',
    resort: 'Архыз',
    time: '10:00-12:00',
  },
  {
    className: 'mb-3 last:mb-0',
    date: '15.01.2026',
    imageUrl: 'https://cataas.com/cat',
    location: 'Склон №1',
    name: 'Мария Сидорова',
    resort: 'Роза Хутор',
    time: '14:00-16:00',
  },
  {
    className: 'mb-3 last:mb-0',
    date: '10.01.2026',
    imageUrl: 'https://cataas.com/cat',
    location: 'Склон №2',
    name: 'Иван Козлов',
    resort: 'Архыз',
    time: '11:00-13:00',
  },
];

const mockUpcomingLessons = [
  {
    action: () => console.log('Отменить занятие с Еленой Морозовой'),
    category: 'Профессионал',
    date: '28.01.2026',
    imageUrl: 'https://cataas.com/cat',
    location: 'Склон №4',
    name: 'Елена Морозова',
    numberReviews: 65,
    rating: 4.8,
    resort: 'Роза Хутор',
    sport: 'Сноуборд',
    time: '12:00-14:00',
  },
  {
    action: () => console.log('Перенести занятие с Дмитрием Волковым'),
    category: 'Эксперт',
    date: '01.02.2026',
    imageUrl: 'https://cataas.com/cat',
    location: 'Склон №5',
    name: 'Дмитрий Волков',
    numberReviews: 42,
    rating: 4.6,
    resort: 'Архыз',
    sport: 'Горные лыжи',
    time: '15:00-17:00',
  },
];

// Компоненты для отображения карт
const PastLessonsList: ReactNode = (
  <div className="flex flex-col gap-2.5 px-[25px]">
    {mockPastLessons.map((lesson, index) => (
      <DrawerCards
        instructorCard={
          <InstructorSmCard
            date={lesson.date}
            imageUrl={lesson.imageUrl}
            key={index}
            location={lesson.location}
            name={lesson.name}
            resort={lesson.resort}
            time={lesson.time}
          />
        }
        key={index}
        // todo
        lesson={lesson as unknown as InstructorLgCardData}
      />
    ))}
  </div>
);

const UpcomingLessonsList: ReactNode = (
  <div className="flex flex-col gap-2.5 px-[25px]">
    {mockUpcomingLessons.map((lesson, index) => (
      <DrawerCards
        instructorCard={
          <InstructorLgCard
            action={() => {}}
            category={lesson.category}
            date={lesson.date}
            imageUrl={lesson.imageUrl}
            key={index}
            location={lesson.location}
            name={lesson.name}
            numberReviews={lesson.numberReviews}
            rating={lesson.rating}
            resort={lesson.resort}
            sport={lesson.sport}
            time={lesson.time}
          />
        }
        key={index}
        lesson={lesson}
      />
    ))}
  </div>
);

export const mockAccordionData: TypeAccordion = {
  accordionItems: [
    {
      content: UpcomingLessonsList,
      title: 'Предстоящие занятия',
    },
    {
      content: PastLessonsList,
      title: 'Прошедшие занятия',
    },
  ],
  collapsible: true,
  defaultValue: 'item-0',
  type: 'single',
  variant: 'default',
};
