'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

import { InstructorSchedule } from '@/features/admin/findInstructorBy/schedule';
import { ProtectedRoute, useIsClosedInstructor } from '@/shared/store/auth';

/**
 * Компонент для обработки параметров запроса и определения типа инструктора
 */
function InstructorScheduleContent() {
  const isDevMode = process.env.NODE_ENV === 'development';
  const searchParams = useSearchParams();

  // Всегда вызываем хук, чтобы соблюдать правила хуков
  const isClosedInstructor = useIsClosedInstructor();

  // Для тестирования можно использовать query параметр: ?type=closed или ?type=open
  // В продакшене тип определяется из данных пользователя
  const typeParam = searchParams.get('type');
  let instructorType: 'open' | 'closed' = 'open';

  if (typeParam) {
    // Query параметр имеет приоритет для тестирования
    instructorType = typeParam === 'closed' ? 'closed' : 'open';
  } else if (!isDevMode) {
    // Определяем тип из данных пользователя только в продакшене
    instructorType = isClosedInstructor ? 'closed' : 'open';
  }

  if (isDevMode) {
    return <InstructorSchedule instructorType={instructorType} />;
  }

  return (
    <ProtectedRoute requiredRole={['Instructor']}>
      <InstructorSchedule instructorType={instructorType} />
    </ProtectedRoute>
  );
}

/**
 * Страница расписания инструктора
 * TODO: Убрать проверку DEV_MODE перед продакшеном
 */
export default function InstructorSchedulePage() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <InstructorScheduleContent />
    </Suspense>
  );
}
