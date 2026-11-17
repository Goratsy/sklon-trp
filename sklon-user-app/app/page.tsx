import { Home } from '@/features/client';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Главная страница приложения
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function HomePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <Home />;
  }

  return (
    <ProtectedRoute requiredRole={['Client', 'WeakClient']}>
      <Home />
    </ProtectedRoute>
  );
}
