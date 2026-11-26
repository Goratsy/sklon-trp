'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { InstructorTemplates } from '@/features/instructor/pages/schedule/templates';
import { ProtectedRoute } from '@/shared/store/auth';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

/**
 * Контент страницы шаблонов с обработкой instructorId из query
 */
function InstructorTemplatesContent() {
  const searchParams = useSearchParams();
  const instructorId = searchParams.get('instructorId');
  const instructorIdNum = instructorId ? Number(instructorId) : undefined;

  return <InstructorTemplates instructorId={instructorIdNum} />;
}

const TemplatesLoadingFallback = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center">
    <SpinnerLogo className="size-9" />
  </div>
);

/**
 * Страница шаблонов расписания инструктора (для админа)
 */
export default function InstructorTemplatesPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return (
      <Suspense fallback={<TemplatesLoadingFallback />}>
        <InstructorTemplatesContent />
      </Suspense>
    );
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <Suspense fallback={<TemplatesLoadingFallback />}>
        <InstructorTemplatesContent />
      </Suspense>
    </ProtectedRoute>
  );
}
