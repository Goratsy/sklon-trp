'use client';

import type { TypeAccordion } from '@/shared/ui/';

import { Accordion, Link, Navbar, Typography } from '@/shared/ui';

import { withClientHistoryInstructors } from './clientHistory.container';

const paths = {
  chat: '/chat',
  history: '/client/history',
  home: '/',
  profile: '/profile',
};

type ClientHistoryPageViewProps = {
  accordionData: TypeAccordion | null;
  isInstructors: boolean;
};

export const ClientHistoryView = ({ accordionData, isInstructors }: ClientHistoryPageViewProps) => {
  return (
    <section className="relative pt-top pb-navbar max-w-maximum mx-auto no-scrollbar">
      <Typography className="block text-center leading-none mb-[7px]" color="primary" variant="h2">
        Выберите инструктора
      </Typography>

      {isInstructors ? (
        <div className="w-full">{accordionData ? <Accordion {...accordionData} /> : null}</div>
      ) : (
        <div className="relative top-[30vh]">
          <Typography className="text-center mb-2.5 text-balance" color="greyLight" variant="p">
            На данный момент у Вас нет предстоящих и прошедших занятий.
          </Typography>
          <Link className="block text-sm text-center" href="/">
            Хотите забронировать?
          </Link>
        </div>
      )}

      <Navbar paths={paths} />
    </section>
  );
};

export const ClientHistory = withClientHistoryInstructors(ClientHistoryView);
