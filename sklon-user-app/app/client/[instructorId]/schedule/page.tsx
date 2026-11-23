import { Suspense } from 'react';

import { LessonBookingSchedule } from '@/features/common/pages/LessonBookingSchedule';

/**
 * Страница дешборда (для клиента) для просмотра расписания инстрктора,
 * редактирования и бронирования занятия
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function ClientLessonBookingSchedulePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <LessonBookingSchedule />;
  }

  return (
    <Suspense>
      <LessonBookingSchedule />
    </Suspense>
  );
}
