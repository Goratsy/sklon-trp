'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HTMLAttributes, ReactNode } from 'react';

import { cn } from '@/shared/lib/utils';

interface BackLinkProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  href?: string;
  fallbackHref?: string;
  asLink?: boolean;
  onClick?: () => void;
}

export const BackLink = ({
  children = 'Назад',
  className,
  fallbackHref = '/',
  href,
  onClick,
  ...props
}: BackLinkProps) => {
  const router = useRouter();

  if (href) {
    return (
      <Link
        className={cn(
          'text-link flex items-center cursor-pointer duration-200 hover:opacity-70 active:opacity-50',
          className,
        )}
        href={href}
        {...props}
      >
        <ChevronLeft className="size-7" />
        <div className="-translate-x-0.5 text-sm">{children}</div>
      </Link>
    );
  }

  return (
    <button
      className={cn(
        'text-link flex items-center cursor-pointer duration-200 hover:opacity-70 active:opacity-50',
        className,
      )}
      onClick={() => {
        if (onClick) {
          onClick();
          return;
        }

        if (globalThis.history.length > 1) {
          router.back();
        } else {
          router.push(fallbackHref);
        }
      }}
      {...props}
    >
      <ChevronLeft className="size-7" />
      <div className="-translate-x-0.5 text-sm">{children}</div>
    </button>
  );
};
