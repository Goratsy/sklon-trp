'use client';

import { useCallback, useEffect, useState } from 'react';

import type { AppStorageContextValue, AppStorageState } from './app.types';

import { APP_STORAGE_KEY } from './app.constants';

// Хук для провайдера
export function useAppStorageInternal(): AppStorageContextValue {
  const [state, setState] = useState<AppStorageState>(() => {
    if (globalThis.window === undefined) return {};
    try {
      const raw = localStorage.getItem(APP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AppStorageState) : {};
    } catch {
      return {};
    }
  });

  // синхронизация с localStorage
  useEffect(() => {
    try {
      localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const reset = useCallback(() => {
    setState({});
    try {
      localStorage.removeItem(APP_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
    reset,
    setState,
    state,
  };
}
