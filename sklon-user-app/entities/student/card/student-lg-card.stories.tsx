import type { Meta, StoryObj } from '@storybook/nextjs';

import { StudentLgCard } from './';

const meta: Meta<typeof StudentLgCard> = {
  argTypes: {
    action: { action: 'clicked' },
    isStrongUser: { control: 'boolean' },
  },
  component: StudentLgCard,
  tags: ['autodocs'],
  title: 'Entities/StudentCard/Large',
};

export default meta;
type Story = StoryObj<typeof StudentLgCard>;

// 1. Проверенный ученик
export const VerifiedStudent: Story = {
  args: {
    action: () => console.log('Чат с Александром'),
    category: 'Начинающий',
    date: '15.12.2025',
    imageUrl: 'https://cataas.com/cat',
    isStrongUser: true,
    location: 'Станция «Вершина», кафе «Эдельвейс»',
    name: 'Александр Иванов',
    resort: 'Горнолыжный курорт «Солнечная долина»',
    sport: 'Горные лыжи',
    time: '10:00 - 12:00',
  },
};

// 2. Новый ученик (без проверки)
export const NewStudent: Story = {
  args: {
    action: () => console.log('Чат с Марией'),
    category: 'Средний уровень',
    date: 'Завтра',
    imageUrl: 'https://cataas.com/cat',
    isStrongUser: false,
    location: 'Отель «Гранд», лобби',
    name: 'Мария Петрова',
    resort: 'Красная Поляна',
    sport: 'Сноуборд',
    time: '11:00 - 13:00',
  },
};

// 3. Группа учеников
export const StudentGroup: Story = {
  render: () => {
    const students = [
      {
        category: 'Продвинутый',
        date: '20-25 декабря 2024',
        id: '1',
        imageUrl: 'https://cataas.com/cat',
        isStrongUser: true,
        location: 'Горная база «Эльбрус»',
        name: 'Дмитрий Смирнов',
        resort: 'Домбай',
        sport: 'Фрирайд',
        time: '09:00 - 16:00',
      },
      {
        category: 'Профессионал',
        date: '18 декабря',
        id: '2',
        imageUrl: 'https://cataas.com/cat',
        isStrongUser: false,
        location: 'База отдыха «Тайга»',
        name: 'Екатерина Волкова',
        resort: 'Шерегеш',
        sport: 'Горные лыжи',
        time: '14:00 - 16:00',
      },
      {
        category: 'Начинающий',
        date: '22 декабря',
        id: '3',
        imageUrl: 'https://cataas.com/cat',
        isStrongUser: true,
        location: 'Детский склон, инструкторская',
        name: 'Иван Сидоров',
        resort: 'Солнечная долина',
        sport: 'Сноуборд',
        time: '10:00 - 12:00',
      },
    ];

    return (
      <div className="space-y-6">
        <h3 className="text-xl font-bold">Мои ученики на этой неделе</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <StudentLgCard
              key={student.id}
              {...student}
              action={() => console.log(`Открыть чат с ${student.name}`)}
            />
          ))}
        </div>
      </div>
    );
  },
};

// 4. Разные виды спорта
export const DifferentSports: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <StudentLgCard
          action={() => console.log('Чат с Ольгой')}
          category="Инструктор"
          date="Сегодня"
          imageUrl="https://cataas.com/cat"
          isStrongUser={true}
          location="Склоны для продвинутых"
          name="Ольга Николаева"
          resort="Солнечная долина"
          sport="Горные лыжи"
          time="14:00 - 16:00"
        />
        <StudentLgCard
          action={() => console.log('Чат с Сергеем')}
          category="Фрирайдер"
          date="Завтра"
          imageUrl="https://cataas.com/cat"
          isStrongUser={true}
          location='Парк "Экстрим"'
          name="Сергей Кузнецов"
          resort="Роза Хутор"
          sport="Сноуборд"
          time="11:00 - 13:00"
        />
      </div>
    </div>
  ),
};
