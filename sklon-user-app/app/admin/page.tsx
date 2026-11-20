import { Home } from '@/features/admin';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Главная страница приложения для админа
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function HomePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <Home />;
  }

  return (
    <>
      <ProtectedRoute requiredRole={['Admin']}>
        <Home />
      </ProtectedRoute>
    </>
  );
}
