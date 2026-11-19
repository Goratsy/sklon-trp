'use client';

import { InstructorTemplates } from '@/features/admin/findInstructorBy/schedule/templates';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница шаблонов расписания инструктора
 */
export default function InstructorTemplatesPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <InstructorTemplates />;
  }

  return (
    <ProtectedRoute requiredRole={['Instructor']}>
      <InstructorTemplates />
    </ProtectedRoute>
  );
}
