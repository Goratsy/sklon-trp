'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as React from 'react';
import { useState } from 'react';

import { InstructorProfileDrawer } from '@/features/instructor/shared/components';
import ChatIcon from '@/public/reactSVG/Chat';
import HistoryIcon from '@/public/reactSVG/History';
import HomeIcon from '@/public/reactSVG/Home';
import ProfileIcon from '@/public/reactSVG/Profile';
import { cn } from '@/shared/lib/utils';
import { DevelopmentModal } from '@/shared/ui';

interface Paths {
  home: string;
  history: string;
  chat: string;
  profile: string;
}

const defaultPaths: Paths = {
  chat: '/chat',
  history: '/history',
  home: '/',
  profile: '/profile',
};

type NavbarProps = React.HTMLAttributes<HTMLElement> & {
  numberOfMessages?: number;
  paths?: Paths;
};

const Navbar = React.forwardRef<HTMLElement, NavbarProps>(
  ({ className, numberOfMessages = 0, paths = defaultPaths, ...props }, ref) => {
    const pathname = usePathname();
    const [isDevelopmentModalOpen, setIsDevelopmentModalOpen] = useState(false);
    const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);

    // const handleChatClick = (e: React.MouseEvent<HTMLAnchorElement>): void => {
    //   e.preventDefault();
    //   setIsDevelopmentModalOpen(true);
    // };

    const handleProfileClick = (e: React.MouseEvent<HTMLAnchorElement>): void => {
      e.preventDefault();
      setIsProfileDrawerOpen(true);
    };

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
          <div className="w-full max-w-maximum h-[65px] flex justify-between items-center rounded-[22px] px-[29px] bg-primary">
            {/* TODO: разобраться с перекрашиваением иконок */}
            <Link
              className={pathname === paths.home ? 'text-orange' : 'text-white'}
              href={paths.home}
            >
              <HomeIcon />
            </Link>
            <Link
              className={pathname === paths.history ? 'text-orange' : 'text-white'}
              href={paths.history}
            >
              <HistoryIcon />
            </Link>
            <Link
              className={cn(pathname === paths.chat ? 'text-orange' : 'text-white', 'relative')}
              href={paths.chat}
              // onClick={handleChatClick}
            >
              <ChatIcon />
              {numberOfMessages > 0 && (
                <div className="absolute top-0 right-0 flex justify-center items-center bg-destructive text-white size-4 text-[10px] font-medium text-center rounded-full translate-x-2 -translate-y-2">
                  {numberOfMessages > 9 ? '9+' : numberOfMessages}
                </div>
              )}
            </Link>
            <Link
              className={cn(
                isProfileDrawerOpen || pathname === paths.profile ? 'text-orange' : 'text-white',
              )}
              href={paths.profile}
              onClick={handleProfileClick}
            >
              <ProfileIcon />
            </Link>
          </div>
        </nav>

        {/* Модальное окно о разработке чата */}
        <DevelopmentModal
          message="Чат находится в разработке. Мы скоро его добавим!"
          onOpenChange={setIsDevelopmentModalOpen}
          open={isDevelopmentModalOpen}
          title="Чат в разработке"
        />

        {/* Drawer профиля инструктора */}
        <InstructorProfileDrawer onOpenChange={setIsProfileDrawerOpen} open={isProfileDrawerOpen} />
      </>
    );
  },
);

Navbar.displayName = 'Navbar';

export { Navbar };
