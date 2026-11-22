'use client';

import { useEffect, useState } from 'react';

import { cn } from '@/shared/lib/utils';
import { Typography } from '@/shared/ui';

import { formatTime } from './helpers';

interface TimerProps {
  /** Время создания заказа (ISO строка или timestamp) */
  createdAt: string | number;
  /** Время на оплату в минутах (по умолчанию 15 минут) */
  paymentTimeMinutes?: number;
  /** Callback при истечении таймера */
  onTimerExpired?: () => void;
  className?: string;
}

export const Timer: React.FC<TimerProps> = ({
  className,
  createdAt,
  onTimerExpired,
  paymentTimeMinutes = 15,
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const createdTime = new Date(createdAt).getTime();
    const paymentTimeMs = paymentTimeMinutes * 60 * 1000;
    const deadline = createdTime + paymentTimeMs;

    const updateTimer = () => {
      const now = Date.now();
      const remaining = deadline - now;

      if (remaining <= 0) {
        setTimeLeft(0);
        setIsExpired(true);
        if (onTimerExpired) {
          onTimerExpired();
        }
      } else {
        setTimeLeft(remaining);
        setIsExpired(false);
      }
    };

    // Первое обновление
    updateTimer();

    // Обновляем каждую секунду
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [createdAt, paymentTimeMinutes, onTimerExpired]);

  if (isExpired) {
    return (
      <Typography
        className={cn('leading-none text-destructive', className)}
        variant="p"
        weight="light"
      >
        Время на оплату истекло
      </Typography>
    );
  }

  return (
    <Typography
      className={cn('leading-none text-destructive', className)}
      variant="p"
      weight="light"
    >
      (осталось {formatTime(timeLeft)})
    </Typography>
  );
};
