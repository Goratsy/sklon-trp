import { HomePage } from '@/features/client';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Главная страница приложения
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function Home() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <HomePage />;
  }

  return (
    <ProtectedRoute requiredRole={['Client', 'WeakClient']}>
      <HomePage />
    </ProtectedRoute>
  );
}
