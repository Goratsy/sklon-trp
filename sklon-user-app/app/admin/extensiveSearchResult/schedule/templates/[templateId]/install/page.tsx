'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { TemplateInstall } from '@/features/instructor/pages/schedule/templates/template-install';
import { ProtectedRoute } from '@/shared/store/auth';
import { SpinnerLogo } from '@/shared/ui/spinnerLogo/spinner-logo';

/**
 * Контент страницы установки шаблона с обработкой instructorId из query
 */
function TemplateInstallContent() {
  const searchParams = useSearchParams();
  const instructorId = searchParams.get('instructorId');
  const instructorIdNum = instructorId ? Number(instructorId) : undefined;

  return <TemplateInstall instructorId={instructorIdNum} />;
}

const TemplatesLoadingFallback = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center">
    <SpinnerLogo className="size-9" />
  </div>
);

/**
 * Страница установки шаблона расписания инструктора (для админа)
 */
export default function TemplateInstallPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return (
      <Suspense fallback={<TemplatesLoadingFallback />}>
        <TemplateInstallContent />
      </Suspense>
    );
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <Suspense fallback={<TemplatesLoadingFallback />}>
        <TemplateInstallContent />
      </Suspense>
    </ProtectedRoute>
  );
}
