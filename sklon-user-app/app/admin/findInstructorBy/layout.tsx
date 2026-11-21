import { ReactNode } from 'react';

import { ProtectedRoute } from '@/shared/store/auth';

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
    return children;
  }

  return <ProtectedRoute requiredRole={['Admin']}>{children}</ProtectedRoute>;
}
