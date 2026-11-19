'use client';

import { Navbar } from '@/shared/ui';

import { HomeCarousel } from './components/carousel';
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
  return (
    <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
      <SearchForm />
      <HomeCarousel instructors={upcomingCards} />
      <Navbar paths={paths} />
    </section>
  );
};

export const Home = withHomeData(HomeView);
