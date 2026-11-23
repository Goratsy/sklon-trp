'use client';

import { useSearchParams } from 'next/navigation';
import { use } from 'react';

import { OrderPage } from '@/features/instructor/pages/schedule/order/order-page';

interface PageProps {
  params: Promise<{ orderId: string }>;
}

/**
 * Страница заказа для админа (назначение ученика).
 * Редирект сюда после создания заказа на странице расписания.
 */
export default function AdminOrderByIdPage({ params }: PageProps) {
  const { orderId } = use(params);
  const searchParams = useSearchParams();
  const instructorId = searchParams.get('instructorId') ?? undefined;

  return (
    <OrderPage
      instructorId={instructorId ? Number(instructorId) : undefined}
      orderId={orderId}
    />
  );
}
