import { LessonStatus } from '@/shared/api';

export const getLessonStatusLabel = (status: LessonStatus): string => {
  const statusLabels: Record<LessonStatus, string> = {
    Canceled: 'Отменен',
    Closed: 'Завершен',
    Created: 'Создан',
    Started: 'В процессе',
    WaitingForRating: 'Ожидает оценки',
    WaitingForStart: 'Ожидание начала',
  };

  return statusLabels[status] || status;
};
