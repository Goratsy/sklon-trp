'use client';

import { Navbar } from '@/shared/ui';

import { SearchForm } from './components/searchForm';

const paths = {
  chat: '/chat',
  home: '/admin',
  profile: '/admin/profile',
  search: '/admin/search',
};

export const Search = () => {
  return (
    <section className="relative pb-[calc(var(--spacing-navbar)+60px)] max-w-maximum mx-auto no-scrollbar">
      <SearchForm />
      <Navbar paths={paths} temporaryIsAdmin />
    </section>
  );
};
