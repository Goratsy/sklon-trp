'use client';

import { TemplateInstall } from '@/features/admin/extensiveSearchResult/schedule/templates/template-install';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница установки шаблона расписания инструктора
 */
export default function TemplateInstallPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <TemplateInstall />;
  }

  return (
    <ProtectedRoute requiredRole={['Instructor']}>
      <TemplateInstall />
    </ProtectedRoute>
  );
}
