import { MessageData } from './home.types';

export const mockMessages: MessageData[] = [
  {
    id: 1,
    isInstructor: true,
    message: 'Доброе утро! Жду вас Екатерина Смирнова на занятие в 10:00.',
    name: 'Екатерина Смирнова',
    numberUnreadMessages: 1,
    time: '09:00',
    urlImage: 'https://cataas.com/cat',
  },
  {
    id: 2,
    isInstructor: false,
    message: 'Привет! Здесь был Гор',
    name: 'Алексей Козлов',
    numberUnreadMessages: 4,
    time: '09:05',
    urlImage: 'https://cataas.com/cat',
  },
  {
    id: 3,
    isInstructor: false,
    message: 'Оки :)',
    name: 'Ольга Новикова',
    numberUnreadMessages: 10,
    time: '09:10',
    urlImage: 'https://cataas.com/cat',
  },
];
