import { Suspense } from 'react';

import { SearchInstructors } from '@/features/common/pages';

/**
 * Страница поиска инструктора с фильтром и строкой поиска
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function SearchInstructorsPage() {
  const isDevMode = process.env.NODE_ENV === 'development';

  if (isDevMode) {
    return <SearchInstructors />;
  }

  return (
    <Suspense>
      <SearchInstructors />
    </Suspense>
  );
}
