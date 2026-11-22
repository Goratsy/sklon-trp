'use client';

import { Navbar } from '@/shared/ui';

import { ExtensiveSearchForm } from './components/extensiveSearchForm';

const paths = {
  chat: '/chat',
  home: '/admin',
  profile: '/admin/profile',
  search: '/admin/search',
};

export const ExtensiveSearch = () => {
  return (
    <section className="relative pb-[calc(var(--spacing-navbar)+60px)] max-w-maximum mx-auto no-scrollbar">
      <ExtensiveSearchForm />
      <Navbar paths={paths} temporaryIsAdmin />
    </section>
  );
};
