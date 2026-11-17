'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import { Button, Typography } from '@/shared/ui';
import { BackLink } from '@/shared/ui/backButton/backButton';

import { DrawerEdit } from './components/drawerEdit';
import { Schedule } from './components/schedule';
import { Tariffs } from './components/tariffs';

const stylePrimaryButton = 'bg-primary text-white text-[13px]';
const styleGhostButton = 'bg-white text-primary text-[13px] border border-secondary';

type PageType = 'schedule' | 'tariffs';

export const ClientSchedule = () => {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get('from');
  const fromPage = (pageParam === 'tariffs' ? 'tariffs' : 'schedule') as PageType;

  const [page, setPage] = useState<PageType>(fromPage);

  return (
    <section className="relative pt-top pb-8 max-w-maximum mx-auto no-scrollbar overflow-y-hidden">
      <div className="relative flex items-center justify-between gap-2 pr-5 overflow-y-hidden">
        <BackLink />

        <Typography
          className="absolute left-1/2 -translate-x-1/2 text-center"
          color="primary"
          variant="h2"
        >
          Расписание
        </Typography>

        <DrawerEdit page={page} />
      </div>

      <div className="pt-2.5 pb-[15px]">
        <div className="flex gap-[5px] px-[78px]">
          <Button
            className={page === 'schedule' ? stylePrimaryButton : styleGhostButton}
            onClick={() => setPage('schedule')}
            size="md"
            variant="custom"
          >
            Расписание
          </Button>
          <Button
            className={page === 'tariffs' ? stylePrimaryButton : styleGhostButton}
            onClick={() => setPage('tariffs')}
            size="md"
            variant="custom"
          >
            Тарифы
          </Button>
        </div>
      </div>

      {page === 'schedule' && <Schedule />}
      {page === 'tariffs' && <Tariffs />}
    </section>
  );
};
