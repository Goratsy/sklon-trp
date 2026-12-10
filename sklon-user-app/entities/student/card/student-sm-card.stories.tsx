import type { Meta, StoryObj } from '@storybook/nextjs';

import { StudentSmCard } from './';

const meta: Meta<typeof StudentSmCard> = {
  argTypes: {
    isStrongUser: { control: 'boolean' },
  },
  component: StudentSmCard,
  tags: ['autodocs'],
  title: 'Entities/StudentCard/Small',
};

export default meta;
type Story = StoryObj<typeof StudentSmCard>;

// 1. Базовый студент
export const Default: Story = {
  args: {
    date: '15 декабря 2024',
    imageUrl: 'https://cataas.com/cat',
    isStrongUser: true,
    location: 'Станция «Вершина»',
    name: 'Александр Иванов',
    resort: 'Горнолыжный курорт «Солнечная долина»',
    time: '10:00 - 12:00',
  },
};

// 2. Студент без проверки
export const NotVerified: Story = {
  args: {
    date: 'Завтра',
    imageUrl: 'https://cataas.com/cat',
    isStrongUser: false,
    location: 'Отель «Гранд»',
    name: 'Мария Петрова',
    resort: 'Красная Поляна',
    time: '11:00 - 13:00',
  },
};

// 3. Группа студентов (карусель)
export const StudentGroup: Story = {
  render: () => {
    const students = [
      {
        date: '20 декабря',
        id: '1',
        imageUrl: 'https://cataas.com/cat',
        isStrongUser: true,
        location: 'Горная база',
        name: 'Дмитрий Смирнов',
        resort: 'Домбай',
        time: '09:00 - 16:00',
      },
      {
        date: '18 декабря',
        id: '2',
        imageUrl: 'https://cataas.com/cat',
        isStrongUser: false,
        location: 'База «Тайга»',
        name: 'Екатерина Волкова',
        resort: 'Шерегеш',
        time: '14:00 - 16:00',
      },
      {
        date: '22 декабря',
        id: '3',
        imageUrl: 'https://cataas.com/cat',
        isStrongUser: true,
        location: 'Подъемник №3',
        name: 'Иван Сидоров',
        resort: 'Солнечная долина',
        time: '10:00 - 12:00',
      },
    ];

    return (
      <div className="flex flex-col gap-4">
        <h3 className="text-lg font-medium">Мои ученики</h3>
        <div className="flex flex-col gap-3">
          {students.map((student) => (
            <StudentSmCard key={student.id} {...student} />
          ))}
        </div>
      </div>
    );
  },
};

// 4. С разными состояниями
export const DifferentStates: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <StudentSmCard
          date="Сегодня"
          imageUrl="https://cataas.com/cat"
          isStrongUser={true}
          location="Склоны"
          name="Ольга Николаева"
          resort="Солнечная долина"
          time="14:00"
        />
        <StudentSmCard
          date="Завтра"
          imageUrl="https://cataas.com/cat"
          isStrongUser={false}
          location="Отель"
          name="Сергей Кузнецов"
          resort="Роза Хутор"
          time="11:00"
        />
      </div>
    </div>
  ),
};
