import { ExtensiveSearch } from '@/features/admin';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница поиска инструктора с фильтром и строкой поиска
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function ExtensiveSearchPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <ExtensiveSearch />;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <ExtensiveSearch />
    </ProtectedRoute>
  );
}
