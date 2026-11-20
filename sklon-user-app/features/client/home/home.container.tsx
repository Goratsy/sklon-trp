import * as React from 'react';
import { useMemo } from 'react';

import type { WithHomePageDataProps } from './home.types';

import { useUpcomingLessons } from './home.hooks';

export function withHomeData<TProps extends object>(
  Component: React.ComponentType<TProps & WithHomePageDataProps>,
) {
  return function HomeContainer(props: TProps) {
    const { upcomingCards } = useUpcomingLessons();

    const value = useMemo(() => ({ upcomingCards }), [upcomingCards]);

    return <Component {...props} {...value} />;
  };
}
