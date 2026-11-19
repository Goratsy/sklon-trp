'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Role } from '@/shared/api';

/**
 * Главная страница приложения
 */
export default function HomePage() {
  // todo: настроить редирект для нормальный) пока заглушка
  const router = useRouter();
  const role: Role = 'Client';

  useEffect(() => {
    if (role == 'Client') router.push('/client');
    else if (role == 'Admin') router.push('/admin');
    else router.push('/instructor');
  });
}
