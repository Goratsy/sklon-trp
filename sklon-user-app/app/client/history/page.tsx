import { ClientHistoryPage } from '@/features/client';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница истории заказов с предстоящими и прошедшими занятиями
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function ClientHistory() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <ClientHistoryPage />;
  }

  return (
    <ProtectedRoute requiredRole={['Client', 'WeakClient']}>
      <ClientHistoryPage />
    </ProtectedRoute>
  );
}
