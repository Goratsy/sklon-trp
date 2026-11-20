import { Search } from '@/features/admin';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница поиска инструктора с фильтром и строкой поиска
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function SearchPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <Search />;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <Search />
    </ProtectedRoute>
  );
}
