'use client';

import { InstructorCart } from '@/features/admin/extensiveSearchResult/schedule/cart';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Страница корзины заказа инструктора
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function InstructorCartPage() {
  // Временный обход авторизации для тестирования верстки
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    // В режиме разработки показываем корзину без проверки авторизации
    return <InstructorCart />;
  }

  return (
    <ProtectedRoute requiredRole={['Instructor']}>
      <InstructorCart />
    </ProtectedRoute>
  );
}
