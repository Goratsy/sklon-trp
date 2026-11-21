'use client';

import { use } from 'react';

import { OrderPage } from '@/features/instructor/pages/schedule/order/order-page';
import { ProtectedRoute } from '@/shared/store/auth';

interface PageProps {
  params: Promise<{ orderId: string }>;
}

/**
 * Страница просмотра заказа инструктора
 */
export default function InstructorOrderPage({ params }: PageProps) {
  const { orderId } = use(params);
  return (
    <ProtectedRoute requiredRole={['Instructor']}>
      <OrderPage orderId={orderId} />
    </ProtectedRoute>
  );
}
