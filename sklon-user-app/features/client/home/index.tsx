'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { SearchInstructorForm } from '@/features/common/instructorForms/components/SearchInstructorForm';
import { Navbar } from '@/shared/ui';

import { HomeCarousel } from './components/carousel';
import { DrawerOrder } from './components/drawerOrder';
import { DrawerReview } from './components/drawerReview';
import { withHomeData } from './home.container';
import { HomePageViewProps } from './home.types';

const paths = {
  chat: '/chat',
  history: '/client/history',
  home: '/client',
  profile: '/profile',
};

export const HomeView = ({ upcomingCards }: HomePageViewProps) => {
  const searchParams = useSearchParams();
  const qs = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams]);

  const [isDrawerOrderOpen, setIsDrawerOrderOpen] = useState(false);
  const [isDrawerReviewOpen, setIsDrawerReviewOpen] = useState(false);

  useEffect(() => {
    const from = qs.get('from');
    if (from === 'successOrder') {
      queueMicrotask(() => setIsDrawerOrderOpen(true));
    }
  }, [qs]);

  return (
    <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
      <SearchInstructorForm />
      <HomeCarousel instructors={upcomingCards} />
      <Navbar paths={paths} />

      <DrawerOrder isDrawerOpen={isDrawerOrderOpen} setIsDrawerOpen={setIsDrawerOrderOpen} />
      <DrawerReview
        isDrawerOpen={isDrawerReviewOpen}
        lessonDate="22.01.2026 в 9:00"
        setIsDrawerOpen={setIsDrawerReviewOpen}
      />
    </section>
  );
};

export const Home = withHomeData(HomeView);
