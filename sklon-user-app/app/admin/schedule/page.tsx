import { AdminSchedule } from '@/features/admin';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница (для админа) для просмотра тепловой сетки расписания
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function ClientSchedulePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <AdminSchedule />;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <AdminSchedule />
    </ProtectedRoute>
  );
}
