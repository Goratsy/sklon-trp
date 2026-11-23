'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { InstructorTemplates } from '@/features/instructor/pages/schedule/templates';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Контент страницы шаблонов с обработкой instructorId из query
 */
function InstructorTemplatesContent() {
  const searchParams = useSearchParams();
  const instructorId = searchParams.get('instructorId');
  const instructorIdNum = instructorId ? Number(instructorId) : undefined;

  return <InstructorTemplates instructorId={instructorIdNum} />;
}

/**
 * Страница шаблонов расписания инструктора (для админа)
 */
export default function InstructorTemplatesPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return (
      <Suspense fallback={<div>Загрузка...</div>}>
        <InstructorTemplatesContent />
      </Suspense>
    );
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <Suspense fallback={<div>Загрузка...</div>}>
        <InstructorTemplatesContent />
      </Suspense>
    </ProtectedRoute>
  );
}
