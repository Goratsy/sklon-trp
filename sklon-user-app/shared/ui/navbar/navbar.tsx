import Link from 'next/link';
import * as React from 'react';

import ChatIcon from '@/public/icons/chat.svg';
import HistoryIcon from '@/public/icons/history.svg';
import HomeIcon from '@/public/icons/home.svg';
import ProfileIcon from '@/public/icons/profile.svg';
import { cn } from '@/shared/lib/utils';

type NavbarProps = React.HTMLAttributes<HTMLElement> & {
  numberOfMessages: number;
};

const Navbar = React.forwardRef<HTMLElement, NavbarProps>(
  ({ className, numberOfMessages, ...props }, ref) => {
    return (
      <nav
        className={cn('fixed bottom-5 left-0 right-0 z-50 px-[25px]', className)}
        ref={ref}
        {...props}
      >
        <div className="w-full h-[65px] flex justify-between items-center rounded-[22px] px-[29px] bg-primary">
          {/* TODO: разобраться с перекрашиваением иконок */}
          <Link className="inline-block" href="/">
            <HomeIcon />
          </Link>
          <Link className="inline-block" href="/history">
            <HistoryIcon />
          </Link>
          <Link className="inline-block relative" href="/chat">
            <ChatIcon />
            {numberOfMessages > 0 && (
              <div className="absolute top-0 right-0 flex justify-center items-center bg-destructive text-white size-4 text-[10px] font-medium text-center rounded-full translate-x-2 -translate-y-2">
                {numberOfMessages > 9 ? '9+' : numberOfMessages}
              </div>
            )}
          </Link>
          <Link className="inline-block" href="/profile">
            <ProfileIcon />
          </Link>
        </div>
      </nav>
    );
  },
);

Navbar.displayName = 'Navbar';

export { Navbar };
