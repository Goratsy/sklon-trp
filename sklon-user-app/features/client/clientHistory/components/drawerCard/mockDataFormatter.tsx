import { ReactNode } from 'react';

import { Lesson } from './types';

export const formatLessonsForAccordion = (
  lessons: Lesson[],
): { title: string; content: ReactNode }[] => {
  return lessons.map((lesson) => ({
    content: getAccordionContent(lesson),
    title: getAccordionTitle(lesson),
  }));
};

const getAccordionTitle = (lesson: Lesson): string => {
  const onlineIndicator = lesson.isOnline ? '🌐 ' : '';
  const participants = lesson.maxParticipants
    ? ` (${lesson.currentParticipants || 0}/${lesson.maxParticipants})`
    : '';

  return `${onlineIndicator}${lesson.title} - ${lesson.date} ${lesson.startTime}${participants}`;
};

const getAccordionContent = (lesson: Lesson): ReactNode => {
  return (
    <div className="space-y-3 p-2">
      {lesson.description && <p className="text-gray-600">{lesson.description}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <h4 className="font-semibold text-gray-700 mb-1">Детали занятия:</h4>
          <ul className="space-y-1 text-sm">
            <li className="flex justify-between">
              <span className="text-gray-600">Дата:</span>
              <span className="font-medium">{lesson.date}</span>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-600">Время:</span>
              <span className="font-medium">
                {lesson.startTime} – {lesson.endTime}
              </span>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-600">Длительность:</span>
              <span className="font-medium">{lesson.durationHours} часа</span>
            </li>
            <li className="flex justify-between">
              <span className="text-gray-600">Место:</span>
              <span className="font-medium">{lesson.location}</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold text-gray-700 mb-1">Информация:</h4>
          <ul className="space-y-1 text-sm">
            <li className="flex justify-between">
              <span className="text-gray-600">Стоимость:</span>
              <span className="font-medium">
                {lesson.price.toLocaleString('ru-RU')} {lesson.currency}
              </span>
            </li>
            {lesson.status && (
              <li className="flex justify-between">
                <span className="text-gray-600">Статус:</span>
                <span
                  className={`font-medium px-2 py-0.5 rounded text-xs ${
                    lesson.status === 'upcoming'
                      ? 'bg-green-100 text-green-800'
                      : lesson.status === 'completed'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {lesson.status === 'upcoming'
                    ? 'Предстоящее'
                    : lesson.status === 'completed'
                      ? 'Завершено'
                      : 'Отменено'}
                </span>
              </li>
            )}
            {lesson.isOnline !== undefined && (
              <li className="flex justify-between">
                <span className="text-gray-600">Формат:</span>
                <span className="font-medium">{lesson.isOnline ? 'Онлайн' : 'Оффлайн'}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};
