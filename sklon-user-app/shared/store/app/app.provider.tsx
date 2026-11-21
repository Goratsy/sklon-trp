'use client';

import { useEffect } from 'react';

import { useIsAuthenticated } from '@/shared/store/auth/hooks';

import { AppStorageContext } from './app.context';
import { useAppStorageInternal } from './app.internal';
import { useResorts } from './dictionaries/';
import { useSports } from './dictionaries/';

export function AppStorageProvider({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useIsAuthenticated();

  const { reset, setState, state } = useAppStorageInternal();

  // используем хуки для загрузки справочников
  const { data: resorts } = useResorts();
  const { data: sports } = useSports();

  // загружаем справочники в состояние
  useEffect(() => {
    if (!isAuthenticated) return;
    if (!resorts || !sports) return;

    setState({
      resorts,
      sports,
    });
  }, [isAuthenticated, resorts, sports, setState]);

  return (
    <AppStorageContext.Provider value={{ reset, setState, state }}>
      {children}
    </AppStorageContext.Provider>
  );
}
