import { AdminHeatSchedule } from '@/features/admin/heatSchedule';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница с тепловой сетки расписания
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function HeatSchedulePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <AdminHeatSchedule />;
  }

  return (
    <>
      <ProtectedRoute requiredRole={['Admin']}>
        <AdminHeatSchedule />
      </ProtectedRoute>
    </>
  );
}
