import { AdminTemplates } from '@/features/admin/adminSchedule/components/schedule/templates';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница шаблонов расписания админа
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function AdminTemplatesPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <AdminTemplates />;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <AdminTemplates />
    </ProtectedRoute>
  );
}
