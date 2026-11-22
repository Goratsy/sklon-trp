'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerEdit } from './components/drawerEdit';
import { Schedule } from './components/schedule';
import { useCurrentSchool } from './hooks/use-current-school';
import { useSchoolInstructors } from './hooks/use-school-instructors';

export const AdminSchedule = () => {
  const router = useRouter();
  const [isEditMode, setIsEditMode] = useState(false);
  const page = 'schedule';

  // Предзагрузка школы (и курорта) и списка инструкторов в кэш для страниц шаблонов
  useCurrentSchool();
  useSchoolInstructors();

  const handleBackClick = () => {
    if (isEditMode) {
      setIsEditMode(false);
    } else {
      router.push('/admin');
    }
  };

  return (
    <section className="relative pt-4 pb-8 w-full max-w-maximum mx-auto min-h-screen bg-background">
      <div className="relative flex items-center justify-between gap-2 px-5 pt-4 pb-4">
        <BackLink onClick={handleBackClick} />

        <Typography
          className="absolute left-1/2 -translate-x-1/2 text-center"
          color="primary"
          variant="h2"
        >
          Расписание
        </Typography>

        <DrawerEdit page={page} />
      </div>

      <Schedule onEditModeChange={setIsEditMode} />
    </section>
  );
};
