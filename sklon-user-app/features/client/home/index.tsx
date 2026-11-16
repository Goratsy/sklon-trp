'use client';

import { Navbar } from '@/shared/ui';

import { HomeCarousel } from './components/carousel';
import { SearchForm } from './components/searchForm';
import { mockInstructorsData } from './home.mock';

export const HomePage = () => {
  return (
    <section className="relative pb-navbar max-w-maximum mx-auto no-scrollbar">
      <SearchForm />
      <HomeCarousel instructors={mockInstructorsData} />
      <Navbar />
    </section>
  );
};
