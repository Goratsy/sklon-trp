import { SearchInstructors } from '@/features/client';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница поиска инструктора с фильтром и строкой поиска
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function SearchInstructorsPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <SearchInstructors />;
  }

  return (
    <ProtectedRoute requiredRole={['Client', 'WeakClient']}>
      <SearchInstructors />
    </ProtectedRoute>
  );
}
