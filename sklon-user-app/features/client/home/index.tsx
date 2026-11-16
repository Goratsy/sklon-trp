'use client';

import { Navbar } from '@/shared/ui';

import { HomeCarousel } from './components/carousel';
import { SearchForm } from './components/searchForm';
import { mockInstructorsData } from './home.mock';

const paths = {
  chat: '/chat',
  history: '/client/history',
  home: '/',
  profile: '/profile',
};

export const HomePage = () => {
  return (
    <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
      <SearchForm />
      <HomeCarousel instructors={mockInstructorsData} />
      <Navbar paths={paths} />
    </section>
  );
};
