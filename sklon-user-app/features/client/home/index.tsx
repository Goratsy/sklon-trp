'use client';

import { useState } from 'react';

import { Navbar } from '@/shared/ui';

import { HomeCarousel } from './components/carousel';
import { DrawerOrder } from './components/drawerOrder';
import { DrawerReview } from './components/drawerReview';
import { SearchForm } from './components/searchForm';
import { withHomeData } from './home.container';
import { HomePageViewProps } from './home.types';

const paths = {
  chat: '/chat',
  history: '/client/history',
  home: '/client',
  profile: '/profile',
};

export const HomeView = ({ upcomingCards }: HomePageViewProps) => {
  const [isDrawerOrderOpen, setIsDrawerOrderOpen] = useState(false);
  const [isDrawerReviewOpen, setIsDrawerReviewOpen] = useState(false);

  return (
    <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
      <SearchForm />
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
