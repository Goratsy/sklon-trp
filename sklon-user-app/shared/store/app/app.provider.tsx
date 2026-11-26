'use client';

import { useEffect } from 'react';

import { useIsAuthenticated } from '@/shared/store/auth/hooks';

import { AppStorageContext } from './app.context';
import { useAppStorageInternal } from './app.internal';
import { useResorts } from './dictionaries';
import { useSports } from './dictionaries';
import { useOrderDraftStorage } from './hooks/use-order-draft-storage';

export function AppStorageProvider({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useIsAuthenticated();

  const { reset, setState, state } = useAppStorageInternal();

  const orderDraftApi = useOrderDraftStorage({
    isAuthenticated,
    setState,
    state,
  });

  const { data: resorts } = useResorts();
  const { data: sports } = useSports();

  // загрузка справочников
  useEffect(() => {
    if (!resorts || !sports) return;

    setState((prev) => ({
      ...prev,
      resorts,
      sports,
    }));
  }, [isAuthenticated, resorts, sports, setState]);

  return (
    <AppStorageContext.Provider
      value={{
        reset,
        setState,
        state,
        ...orderDraftApi,
      }}
    >
      {children}
    </AppStorageContext.Provider>
  );
}
