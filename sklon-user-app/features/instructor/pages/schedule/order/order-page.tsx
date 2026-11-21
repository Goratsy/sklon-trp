'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

import type { OrderResponse } from '@/shared/api';

import { Button, ErrorMessage, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

interface OrderPageProps {
  orderId: string;
}

/**
 * Страница просмотра заказа инструктора (по ID заказа с API)
 */
export function OrderPage({ orderId }: OrderPageProps): React.JSX.Element {
  const router = useRouter();
  const [order] = React.useState<OrderResponse | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error] = React.useState<string | null>(null);

  React.useEffect(() => {
    // TODO: Реализовать получение заказа по ID, когда будет готов API endpoint
    // Пока просто показываем успешное создание заказа
    setIsLoading(false);
  }, [orderId]);

  if (isLoading) {
    return (
      <section className="flex flex-col gap-6 px-5 py-6">
        <BackLink href="/instructor/schedule" />
        <Typography variant="h1">Загрузка заказа...</Typography>
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex flex-col gap-6 px-5 py-6">
        <BackLink href="/instructor/schedule" />
        <ErrorMessage message={error} />
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6 px-5 py-6">
      <BackLink href="/instructor/schedule" />
      <Typography variant="h1">Заказ успешно создан</Typography>
      <div className="flex flex-col gap-4">
        <Typography variant="p">
          Заказ №{orderId} успешно создан и добавлен в ваше расписание.
        </Typography>
        {order?.price && (
          <Typography variant="p">Сумма заказа: {order.price} ₽</Typography>
        )}
        {order?.status && (
          <Typography variant="p">Статус: {order.status}</Typography>
        )}
      </div>
      <div className="flex gap-4">
        <Button onClick={() => router.push('/instructor/schedule')} variant="confirm">
          Вернуться к расписанию
        </Button>
      </div>
    </section>
  );
}
