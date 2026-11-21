import { LessonBookingSchedule } from '@/features/common/pages/LessonBookingSchedule';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница (для админа) для просмотра тепловой сетки расписания
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function AdminLessonBookingSchedulePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <LessonBookingSchedule />;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <LessonBookingSchedule />
    </ProtectedRoute>
  );
}
