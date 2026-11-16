'use client';

import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import * as React from 'react';

import { Link, Navbar, Typography } from '@/shared/ui';

/**
 * Страница со списком пользовательских соглашений
 * @returns JSX элемент страницы соглашений
 */
export function TermsPage(): React.JSX.Element {
  const router = useRouter();
  const pathname = usePathname();

  // Определяем, используется ли страница в контексте инструктора
  const isInstructorContext = pathname?.startsWith('/instructor') ?? false;

  const agreements = Array.from({ length: 6 }, (_, i) => ({
    href: `/terms/${i + 1}`,
    id: i + 1,
    title: `Пользовательское соглашение №${i + 1}`,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      {/* Кнопка назад и заголовок */}
      <div className="flex items-start justify-center pr-8 pt-8 pb-6">
        <div className="w-full max-w-[400px] flex items-start gap-6">
          <button
            className="flex items-center text-link font-light transition-opacity hover:opacity-70"
            onClick={() => router.back()}
            type="button"
          >
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Назад
          </button>
          <Typography className="flex-1 text-center" color="primary" variant="h2" weight="bold">
            Пользовательские
            <br />
            соглашения
          </Typography>
          <div className="w-[70px]" />
        </div>
      </div>

      {/* Список соглашений */}
      <div className="flex flex-1 flex-col items-center px-4 py-6">
        <div className="w-full max-w-[400px] flex flex-col gap-4">
          {agreements.map((agreement) => (
            <Link className="text-left font-light" href={agreement.href} key={agreement.id}>
              {agreement.title}
            </Link>
          ))}
        </div>
      </div>

      {/* Навбар */}
      <Navbar
        numberOfMessages={0}
        paths={
          isInstructorContext
            ? {
                chat: '/instructor/chat',
                history: '/instructor/history',
                home: '/instructor/dashboard',
                profile: '/instructor/profile',
              }
            : undefined
        }
      />
    </div>
  );
}
