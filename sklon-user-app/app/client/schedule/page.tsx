import { Suspense } from 'react';

import { ClientSchedule } from '@/features/client';
import { ProtectedRoute } from '@/shared/auth';

/**
 * Страница дешборда (для клиента) для просмотра расписания инстрктора,
 * редактирования и бронирования занятия
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function ClientSchedulePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return (
      <Suspense fallback={<div>Загрузка...</div>}>
        <ClientSchedule />
      </Suspense>
    );
  }

  return (
    <ProtectedRoute requiredRole={['Client', 'WeakClient']}>
      <Suspense fallback={<div>Загрузка...</div>}>
        <ClientSchedule />
      </Suspense>
    </ProtectedRoute>
  );
}
