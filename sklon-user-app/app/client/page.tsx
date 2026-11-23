import { Suspense } from 'react';

import { Home } from '@/features/client';

/**
 * Главная страница приложения для клиента
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function HomePage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <Home />;
  }

  return (
    <Suspense>
      <Home />
    </Suspense>
  );
}
