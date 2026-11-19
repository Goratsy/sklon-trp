import { Home as AdminHome } from '@/features/admin';
import { Home as ClientHome } from '@/features/client';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Главная страница приложения
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function HomePage() {
  const isDevMode = process.env.NODE_ENV === 'development';
  const isClient = false; // Заглушка, заменить на реальную проверку роли пользователя

  if (isDevMode) {
    return isClient ? <ClientHome /> : <AdminHome />;
  }

  return (
    <>
      <ProtectedRoute requiredRole={['Client', 'WeakClient']}>
        <ClientHome />
      </ProtectedRoute>
      <ProtectedRoute requiredRole={['Admin']}>
        <AdminHome />
      </ProtectedRoute>
    </>
  );
}
