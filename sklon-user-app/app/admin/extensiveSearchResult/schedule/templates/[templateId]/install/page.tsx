'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { TemplateInstall } from '@/features/instructor/pages/schedule/templates/template-install';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Контент страницы установки шаблона с обработкой instructorId из query
 */
function TemplateInstallContent() {
  const searchParams = useSearchParams();
  const instructorId = searchParams.get('instructorId');
  const instructorIdNum = instructorId ? Number(instructorId) : undefined;

  return <TemplateInstall instructorId={instructorIdNum} />;
}

/**
 * Страница установки шаблона расписания инструктора (для админа)
 */
export default function TemplateInstallPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return (
      <Suspense fallback={<div>Загрузка...</div>}>
        <TemplateInstallContent />
      </Suspense>
    );
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <Suspense fallback={<div>Загрузка...</div>}>
        <TemplateInstallContent />
      </Suspense>
    </ProtectedRoute>
  );
}
