import { AdminSchedule } from '@/features/admin';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница дешборда (для клиента) для просмотра расписания инстрктора,
 * редактирования и бронирования занятия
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
