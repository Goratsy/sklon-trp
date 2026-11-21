import { ClientHistory } from '@/features/client';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница истории заказов с предстоящими и прошедшими занятиями
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function ClientHistoryPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <ClientHistory />;
  }

  return (
    <ProtectedRoute requiredRole={['Client']}>
      <ClientHistory />
    </ProtectedRoute>
  );
}
