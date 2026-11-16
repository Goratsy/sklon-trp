import { SearchInstructorsPage } from '@/features/client';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница поиска инструктора с фильтром и строкой поиска
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function SearchInstructors() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <SearchInstructorsPage />;
  }

  return (
    <ProtectedRoute requiredRole={['Client', 'WeakClient']}>
      <SearchInstructorsPage />
    </ProtectedRoute>
  );
}
