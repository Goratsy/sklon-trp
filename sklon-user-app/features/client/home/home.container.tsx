import * as React from 'react';
import { useMemo } from 'react';

import { useIsAuthenticated } from '@/shared/auth';

import type { WithHomePageDataProps } from './home.types';

import { usePendingLessonsRating, useUpcomingLessons } from './home.hooks';

export function withHomeData<TProps extends object>(
  Component: React.ComponentType<TProps & WithHomePageDataProps>,
) {
  return function HomeContainer(props: TProps) {
    const isAuth = useIsAuthenticated();
    const { upcomingCards } = useUpcomingLessons(isAuth);
    const { pendingLessons } = usePendingLessonsRating(isAuth);

    const value = useMemo(
      () => ({ pendingLessons, upcomingCards }),
      [upcomingCards, pendingLessons],
    );

    return <Component {...props} {...value} />;
  };
}
