'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import { InstructorSchedule } from '@/features/admin/extensiveSearchResult/schedule/schedule';
import { getAdminCurrentInstructorId, setAdminCurrentInstructorId } from '@/features/common/assignOrder';
import { ProtectedRoute, useIsClosedInstructor } from '@/shared/store/auth';

/** Страница назначения заказа: id из query (?instructorId=) или storage, данные расписания с бэка. */
function InstructorScheduleContent() {
  const searchParams = useSearchParams();
  const isClosedInstructor = useIsClosedInstructor();

  const fromQuery = searchParams.get('instructorId');
  const n = fromQuery != null ? Number(fromQuery) : Number.NaN;
  const validFromQuery = !Number.isNaN(n) && n > 0 ? n : undefined;
  const [instructorId, setInstructorId] = useState<number | undefined>(validFromQuery);

  useEffect(() => {
    const id = validFromQuery ?? getAdminCurrentInstructorId() ?? undefined;
    if (id != null && id > 0) {
      setAdminCurrentInstructorId(id);
      queueMicrotask(() => setInstructorId(id));
    }
  }, [validFromQuery]);

  const typeParam = searchParams.get('type');
  const instructorType = typeParam === 'closed' ? 'closed' : process.env.NODE_ENV === 'development' ? 'open' : isClosedInstructor ? 'closed' : 'open';

  const schedule = <InstructorSchedule instructorId={instructorId} instructorType={instructorType} />;
  if (process.env.NODE_ENV === 'development') return schedule;
  return <ProtectedRoute requiredRole={['Admin']}>{schedule}</ProtectedRoute>;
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
