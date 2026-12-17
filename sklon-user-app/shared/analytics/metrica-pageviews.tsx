'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { trackPageView } from './metrica';

export function MetricaPageviews() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) trackPageView(pathname);
  }, [pathname]);
  return null;
}
