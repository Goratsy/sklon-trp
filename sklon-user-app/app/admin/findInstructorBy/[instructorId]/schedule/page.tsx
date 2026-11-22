'use client';

import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';

import { InstructorSchedule } from '@/features/admin/findInstructorBy/schedule';
import { setAdminCurrentInstructorId } from '@/features/common/assignOrder';
import { ProtectedRoute } from '@/shared/store/auth';

interface PageProps {
  params: Promise<{ instructorId: string }>;
}

export default function AdminInstructorScheduleByIdPage({ params }: PageProps) {
  const router = useRouter();
  const { instructorId: rawId } = use(params);

  const instructorId = Number(rawId);

  useEffect(() => {
    if (!Number.isInteger(instructorId) || instructorId <= 0) {
      router.replace('/admin/findInstructorBy');
      return;
    }

    // 👉 ЕДИНСТВЕННОЕ место записи instructorId
    setAdminCurrentInstructorId(instructorId);
  }, [instructorId, router]);

  if (!Number.isInteger(instructorId) || instructorId <= 0) {
    return null;
  }

  return (
    <ProtectedRoute requiredRole={['Admin']}>
      <InstructorSchedule
        instructorId={instructorId}
        instructorType="open"
      />
    </ProtectedRoute>
  );
}