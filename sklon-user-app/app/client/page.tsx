import { Home } from '@/features/client';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Главная страница приложения для клиента
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function HomePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <Home />;
  }

  return (
    <>
      <ProtectedRoute requiredRole={['Client']}>
        <Home />
      </ProtectedRoute>
    </>
  );
}
