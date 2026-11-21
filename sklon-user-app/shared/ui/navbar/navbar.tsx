'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FormEvent, forwardRef } from 'react';

import { ProfileDrawer } from '@/entities/common/instructor-profile-drawer';
import ChatIcon from '@/public/reactSVG/Chat';
import HistoryIcon from '@/public/reactSVG/History';
import HomeIcon from '@/public/reactSVG/Home';
import ProfileIcon from '@/public/reactSVG/Profile';
import { cn } from '@/shared/lib/utils';
import { useUser } from '@/shared/store/auth';
import { DevelopmentModal } from '@/shared/ui';

import { normalizedPaths } from './navbar.helpers';
import { NavbarProps, RequiredPaths } from './navbar.types';

export const Navbar = forwardRef<HTMLElement, NavbarProps>(
  (
    { className, numberOfMessages = 0, paths: customPaths, temporaryIsAdmin = false, ...props },
    ref,
  ) => {
    const pathname = usePathname();
    const user = useUser();

    const paths: RequiredPaths = normalizedPaths(customPaths);

    // TODO убрать temporaryIsAdmin и isDevMode как настроется авторизация
    const isDevMode = process.env.NODE_ENV === 'development';
    const isClient = (user?.role === 'Client' || isDevMode) && !temporaryIsAdmin;
    const isAdmin = (user?.role === 'Admin' || isDevMode) && temporaryIsAdmin;
    // История заказов: для клиента и для инструктора (у каждого свой путь из paths)
    const showHistory = isClient || user?.role === 'Instructor';

    return (
      <>
        <nav
          className={cn(
            'fixed bottom-5 left-0 right-0 z-50 px-[25px] max-w-maximum mx-auto',
            className,
          )}
          ref={ref}
          {...props}
        >
          <div className="w-full h-[65px] flex justify-between items-center rounded-[22px] px-[29px] bg-primary">
            <Link
              className={pathname === paths.home ? 'text-orange' : 'text-white'}
              href={paths.home}
            >
              <HomeIcon />
            </Link>

            {showHistory && (
              <Link
                className={pathname === paths.history ? 'text-orange' : 'text-white'}
                href={paths.history}
              >
                <HistoryIcon />
              </Link>
            )}

            {isAdmin && (
              <Link
                className={pathname === paths.search ? 'text-orange' : 'text-white'}
                href={paths.search}
              >
                <Search className="size-8" />
              </Link>
            )}

            {/* Модальное окно о разработке чата */}
            <DevelopmentModal
              message="Чат находится в разработке. Мы скоро его добавим!"
              title="Чат в разработке"
            >
              <Link
                className={cn(
                  pathname === paths.chat ? 'text-orange' : 'text-white',
                  // пока в разработке
                  'relative opacity-50',
                )}
                href={paths.chat}
                onClick={(e: FormEvent) => {
                  e.preventDefault();
                }}
              >
                <ChatIcon />
                {numberOfMessages > 0 && (
                  <div className="absolute top-0 right-0 flex justify-center items-center bg-destructive text-white size-4 text-[10px] font-medium text-center rounded-full translate-x-2 -translate-y-2">
                    {numberOfMessages > 9 ? '9+' : numberOfMessages}
                  </div>
                )}
              </Link>
            </DevelopmentModal>

            <ProfileDrawer>
              <Link
                className={cn(pathname === paths.profile ? 'text-orange' : 'text-white')}
                href={paths.profile}
                onClick={(e: FormEvent) => {
                  e.preventDefault();
                }}
              >
                <ProfileIcon />
              </Link>
            </ProfileDrawer>
          </div>
        </nav>
      </>
    );
  },
);

Navbar.displayName = 'Navbar';
