'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useAuth } from '@/shared/store/auth';

/**
 * Главная страница приложения
 */
export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    // Не делаем редирект пока идет загрузка
    if (isLoading) {
      return;
    }

    // Если пользователь не авторизован, перенаправляем на страницу авторизации
    if (!isAuthenticated || !user) {
      router.push('/login');
      return;
    }

    // Если пользователь авторизован, перенаправляем на главную страницу его роли
    const role = user.role;
    switch (role) {
      case 'Client': {
        router.push('/client');
        break;
      }
      case 'Instructor': {
        router.push('/instructor');
        break;
      }
      case 'Admin':
      case 'Owner': {
        router.push('/admin');
        break;
      }
      default: {
        router.push('/login');
        break;
      }
    }
  }, [isAuthenticated, isLoading, user, router]);
}
