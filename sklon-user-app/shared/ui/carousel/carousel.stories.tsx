import type { Meta, StoryObj } from '@storybook/nextjs';

import { InstructorLgCard } from '@/entities/instructor/card';

import { Carousel } from './carousel';

const meta: Meta<typeof Carousel> = {
  component: Carousel,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Shared/UI/Carousel',
};

export default meta;
type Story = StoryObj<typeof Carousel>;

// Моковые данные для карточек инструкторов
const instructorsData = [
  {
    action: () => console.log('Перейти в чат с Александром'),
    category: 'Профессионал',
    date: '15 апреля 2024',
    id: 1,
    imageUrl: 'https://cataas.com/cat',
    location: 'Главный подъемник, станция 3',
    name: 'Александр Иванов',
    numberReviews: 127,
    rating: 4.9,
    resort: 'Горный курорт "Роза Хутор"',
    sport: 'Сноуборд',
    time: '10:00 - 12:00',
  },
  {
    action: () => console.log('Перейти в чат с Марией'),
    category: 'Инструктор',
    date: '16 апреля 2024',
    id: 2,
    imageUrl: 'https://cataas.com/cat',
    location: 'Отель "Гранд Кавказ", лобби',
    name: 'Мария Петрова',
    numberReviews: 89,
    rating: 5,
    resort: 'Красная Поляна',
    sport: 'Горные лыжи',
    time: '14:00 - 16:00',
  },
  {
    action: () => console.log('Перейти в чат с Дмитрием'),
    category: 'Эксперт',
    date: '17 апреля 2024',
    id: 3,
    imageUrl: 'https://cataas.com/cat',
    location: 'Кафе "У подножия"',
    name: 'Дмитрий Смирнов',
    numberReviews: 203,
    rating: 4.8,
    resort: 'Эльбрус',
    sport: 'Сноуборд',
    time: '09:00 - 11:00',
  },
  {
    action: () => console.log('Перейти в чат с Екатериной'),
    category: 'Тренер',
    date: '18 апреля 2024',
    id: 4,
    imageUrl: 'https://cataas.com/cat',
    location: 'Прокат оборудования №2',
    name: 'Екатерина Волкова',
    numberReviews: 156,
    rating: 4.7,
    resort: 'Шерегеш',
    sport: 'Горные лыжи',
    time: '11:00 - 13:00',
  },
  {
    action: () => console.log('Перейти в чат с Иваном'),
    category: 'Гид',
    date: '19 апреля 2024',
    id: 5,
    imageUrl: 'https://cataas.com/cat',
    location: 'Инфоцентр курорта',
    name: 'Иван Козлов',
    numberReviews: 98,
    rating: 4.9,
    resort: 'Домбай',
    sport: 'Фрирайд',
    time: '13:00 - 15:00',
  },
  {
    action: () => console.log('Перейти в чат с Ольгой'),
    category: 'Инструктор',
    date: '20 апреля 2024',
    id: 6,
    imageUrl: 'https://cataas.com/cat',
    location: 'Детская площадка',
    name: 'Ольга Николаева',
    numberReviews: 72,
    rating: 4.6,
    resort: 'Красная Поляна',
    sport: 'Сноуборд',
    time: '15:00 - 17:00',
  },
];

// Пример 1: Карусель с карточками инструкторов
export const InstructorsCarousel: Story = {
  render: () => (
    <div className="max-w-[414px]">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Популярные инструкторы</h2>
        <p className="text-sm text-muted-foreground">
          Прокрутите карусель для просмотра доступных инструкторов
        </p>
      </div>

      <Carousel className="w-full">
        {instructorsData.map((instructor) => (
          <InstructorLgCard
            action={instructor.action}
            amountStudents={0}
            className=""
            date={instructor.date}
            imageUrl={instructor.imageUrl}
            key={instructor.id}
            location={instructor.location}
            name={instructor.name}
            numberReviews={instructor.numberReviews}
            rating={instructor.rating}
            resort={instructor.resort}
            sport={instructor.sport}
            tariff=""
            time={instructor.time}
          />
        ))}
      </Carousel>
    </div>
  ),
};
