'use client';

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
  return (
    <section className="relative pb-[calc(var(--spacing-navbar)+60px)] max-w-maximum mx-auto no-scrollbar">
      <SearchInstructorForm />
      <MessagesForSupport messages={[]} />
      <ButtonToSchedule />
      <Navbar paths={paths} temporaryIsAdmin />
    </section>
  );
};

export const Home = HomeView;
