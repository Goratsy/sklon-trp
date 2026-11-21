'use client';

import { AdminTemplateInstall } from '@/features/admin/adminSchedule/components/schedule/templates/template-install';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница установки шаблона расписания админа
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function AdminTemplateInstallPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <AdminTemplateInstall />;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <AdminTemplateInstall />
    </ProtectedRoute>
  );
}
