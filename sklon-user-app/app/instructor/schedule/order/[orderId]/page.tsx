'use client';

import { use } from 'react';

import { OrderPage } from '@/features/instructor/pages/schedule/order/order-page';
import { ProtectedRoute } from '@/shared/store/auth';

interface PageProps {
  params: Promise<{ orderId: string }>;
}

/**
 * Единая страница заказа инструктора: с orderId — данные с бэка по заказу.
 */
export default function InstructorOrderByIdPage({ params }: PageProps) {
  const { orderId } = use(params);
  return (
    <ProtectedRoute requiredRole={['Instructor']}>
      <OrderPage orderId={orderId} />
    </ProtectedRoute>
  );
}
