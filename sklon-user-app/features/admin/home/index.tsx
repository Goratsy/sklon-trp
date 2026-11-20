'use client';

import { Navbar } from '@/shared/ui';

import { ButtonToSchedule } from './components/buttonToSchedule';
import { MessagesForSupport } from './components/messagesForSupport';
import { SearchForm } from './components/searchForm';
import { mockMessages } from './home.mock';

const paths = {
  chat: '/chat',
  home: '/admin',
  profile: '/admin/profile',
  search: '/admin/search',
};

export const HomeView = () => {
  return (
    <section className="relative pb-[calc(var(--spacing-navbar)+60px)] max-w-maximum mx-auto no-scrollbar">
      <SearchForm />
      <MessagesForSupport messages={mockMessages} />
      <ButtonToSchedule />
      <Navbar paths={paths} temporaryIsAdmin />
    </section>
  );
};

export const Home = HomeView;
