'use client';

import { OrderPage } from '@/features/instructor/pages/schedule/order/order-page';
import { ProtectedRoute } from '@/shared/store/auth';

/**
 * Единая страница заказа инструктора (корзина): без orderId — данные из sessionStorage.
 */
export default function InstructorOrderCartPage() {
  return (
    <ProtectedRoute requiredRole={['Instructor']}>
      <OrderPage />
    </ProtectedRoute>
  );
}
