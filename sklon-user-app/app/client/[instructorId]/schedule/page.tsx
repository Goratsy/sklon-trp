import { LessonBookingSchedule } from '@/features/common/pages/LessonBookingSchedule';
import { ProtectedRoute } from '@/shared/store/auth';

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
    <ProtectedRoute requiredRole={['Client']}>
      <LessonBookingSchedule />
    </ProtectedRoute>
  );
}
