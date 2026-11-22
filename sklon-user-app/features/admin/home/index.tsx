'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { DrawerOrder } from '@/features/common/pages/home/components/DrawerSuccessOrder';
import { SearchInstructorForm } from '@/features/common/pages/home/components/SearchInstructorForm';
import { Navbar } from '@/shared/ui';

import { ButtonToSchedule } from './components/buttonToSchedule';
import { MessagesForSupport } from './components/messagesForSupport';

const paths = {
  chat: '/chat',
  home: '/admin',
  profile: '/admin/profile',
  search: '/admin/search',
};

export const HomeView = () => {
  const [isDrawerOrderOpen, setIsDrawerOrderOpen] = useState(false);

  const searchParams = useSearchParams();
  const qs = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams]);

  useEffect(() => {
    const mounting = async () => {
      const from = qs.get('from');
      if (from === 'successOrder') {
        setIsDrawerOrderOpen(true);
      }
    };

    mounting();

    return () => {};
  }, [qs]);

  return (
    <section className="relative pb-[calc(var(--spacing-navbar)+60px)] max-w-maximum mx-auto no-scrollbar">
      <SearchInstructorForm />
      <MessagesForSupport messages={[]} />
      <ButtonToSchedule />
      <Navbar paths={paths} temporaryIsAdmin />

      <DrawerOrder isDrawerOpen={isDrawerOrderOpen} setIsDrawerOpen={setIsDrawerOrderOpen} />
    </section>
  );
};

export const Home = HomeView;
