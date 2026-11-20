'use client';

import { Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { Schedule } from './components/schedule';

export const AdminHeatSchedule = () => {
  return (
    <section className="relative pt-top max-w-maximum mx-auto no-scrollbar flex flex-col h-screen">
      <div className="relative flex items-center justify-between gap-2 pr-5 overflow-y-hidden shrink-0 mb-[30px]">
        <BackLink />

        <Typography
          className="absolute left-1/2 -translate-x-1/2 text-center"
          color="primary"
          variant="h2"
        >
          Расписание
        </Typography>
      </div>

      <Schedule />
    </section>
  );
};
