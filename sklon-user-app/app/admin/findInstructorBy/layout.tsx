import { ReactNode } from 'react';

import { FindInstructorByLayout as Layout } from '@/features/admin/findInstructorBy';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Шаблон страницы поиска инструктора с фильтром и строкой поиска. Сценарий "Администратор – Поиск занятия или профиля инструктора"
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function FindInstructorByLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <Layout>{children}</Layout>;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}
