'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { DrawerOrder } from '@/features/common/pages/home/components/DrawerSuccessOrder';
import { SearchInstructorForm } from '@/features/common/pages/home/components/SearchInstructorForm';
import { Navbar } from '@/shared/ui';

import { HomeCarousel } from './components/carousel';
import { DrawerReview } from './components/drawerReview';
import { withHomeData } from './home.container';
import { getLabelDrawerRating } from './home.helpers';
import { HomePageViewProps } from './home.types';

const paths = {
  chat: '/chat',
  history: '/client/history',
  home: '/client',
  profile: '/profile',
};

export const HomeView = ({ pendingLessons, upcomingCards }: HomePageViewProps) => {
  const [isDrawerOrderOpen, setIsDrawerOrderOpen] = useState(false);
  const [isDrawerReviewOpen, setIsDrawerReviewOpen] = useState(false);

  const searchParams = useSearchParams();
  const qs = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams]);

  const onOpenChangeDrawerReview = () => {
    setIsDrawerReviewOpen(false);
  };

  const oldestPendingLesson = pendingLessons[0];
  const isPendingLessons = pendingLessons.length > 0;
  const labelLessonDate = isPendingLessons
    ? getLabelDrawerRating(oldestPendingLesson?.startDate ?? '')
    : '';

  useEffect(() => {
    const mounting = async () => {
      const from = qs.get('from');
      if (from === 'successOrder') {
        setIsDrawerOrderOpen(true);
      }

      if (isPendingLessons) {
        setIsDrawerReviewOpen(true);
      }
    };

    mounting();

    return () => {};
  }, [qs, isPendingLessons]);

  return (
    <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
      <SearchInstructorForm />
      <HomeCarousel futureLessons={upcomingCards} />
      <Navbar paths={paths} />

      <DrawerOrder isDrawerOpen={isDrawerOrderOpen} setIsDrawerOpen={setIsDrawerOrderOpen} />
      <DrawerReview
        isDrawerOpen={isDrawerReviewOpen && !isDrawerOrderOpen}
        lessonDate={labelLessonDate}
        lessonId={oldestPendingLesson ? String(oldestPendingLesson.id) : ''}
        onOpenChange={onOpenChangeDrawerReview}
        setIsDrawerOpen={setIsDrawerReviewOpen}
      />
    </section>
  );
};

export const Home = withHomeData(HomeView);
