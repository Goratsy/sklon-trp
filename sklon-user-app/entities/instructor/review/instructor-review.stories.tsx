import type { Meta, StoryObj } from '@storybook/nextjs';

import { InstructorReview } from './';

const meta: Meta<typeof InstructorReview> = {
  argTypes: {
    className: {
      control: 'text',
      description: 'Дополнительные CSS классы',
    },
    daysAgo: {
      control: 'number',
      description: 'Дней назад был оставлен отзыв',
    },
    firstName: {
      control: 'text',
      description: 'Имя инструктора',
    },
    lastName: {
      control: 'text',
      description: 'Фамилия инструктора',
    },
    rating: {
      control: { max: 5, min: 0, step: 1, type: 'range' },
      description: 'Рейтинг (от 0 до 5)',
    },
    text: {
      control: 'text',
      description: 'Текст отзыва',
    },
  },
  component: InstructorReview,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  title: 'Entities/Instructor/InstructorReview',
};


export default meta;
type Story = StoryObj<typeof InstructorReview>;

// Пример 1: Отличный отзыв с высоким рейтингом
export const ExcellentReview: Story = {
  args: {
    daysAgo: 1,
    firstName: 'Анна',
    lastName: 'Иванова',
    rating: 5,
    text: 'Прекрасный инструктор! Очень внимательная, терпеливая и профессиональная. Объясняет всё четко и понятно. После нескольких занятий уже чувствую себя увереннее за рулем. Рекомендую всем, кто хочет научиться водить с нуля или подтянуть навыки.',
  },
  parameters: {
    docs: {
      description: {
        story: 'Пример отзыва с максимальным рейтингом 5 звезд, оставленного вчера.',
      },
    },
  },
};

// Пример 2: Средний отзыв
export const AverageReview: Story = {
  args: {
    daysAgo: 7,
    firstName: 'Дмитрий',
    lastName: 'Петров',
    rating: 3,
    text: 'Нормальный инструктор, но есть недочеты. Иногда торопится, не дает достаточно времени на отработку маневров. В целом научил основам, но для уверенного вождения, возможно, стоит взять дополнительные занятия у другого специалиста.',
  },
  parameters: {
    docs: {
      description: {
        story: 'Пример отзыва со средним рейтингом 3 звезды, оставленного неделю назад.',
      },
    },
  },
};

// Пример 3: Плохой отзыв
export const PoorReview: Story = {
  args: {
    daysAgo: 0,
    firstName: 'Сергей',
    lastName: 'Сидоров',
    rating: 1,
    text: 'Очень разочарован. Постоянно опаздывает, небрежно относится к занятиям. Машина в плохом состоянии, педали работают туго. Не рекомендую этого инструктора, лучше поискать другого.',
  },
  parameters: {
    docs: {
      description: {
        story: 'Пример негативного отзыва с низким рейтингом 1 звезда, оставленного сегодня.',
      },
    },
  },
};

// Пример 4: Длинный отзыв
export const LongReview: Story = {
  args: {
    daysAgo: 30,
    firstName: 'Елена',
    lastName: 'Васильева',
    rating: 4,
    text: 'Хороший инструктор с большим опытом работы. Занималась 2 месяца, за это время освоила все основные навыки вождения в городе. Особенно понравилось, что инструктор уделяет внимание не только технике вождения, но и психологическим аспектам - как справляться со стрессом на дороге, как предвидеть действия других участников движения. Единственный минус - иногда занятия переносились в последний момент, но это мелочи по сравнению с качеством обучения. После сдачи экзамена с первого раза продолжаю ездить уверенно и спокойно. Спасибо за профессионализм!',
  },
  parameters: {
    docs: {
      description: {
        story: 'Пример развернутого отзыва с подробным описанием опыта обучения.',
      },
    },
  },
};

// Пример 4: Длинный отзыв
export const LongDataTest: Story = {
  args: {
    daysAgo: 590,
    firstName: 'Елена',
    lastName: 'Васильева',
    rating: 4,
    text: 'Хороший инструктор с большим опытом работы.',
  },
  parameters: {
    docs: {
      description: {
        story: 'Пример развернутого отзыва с подробным описанием опыта обучения.',
      },
    },
  },
};
