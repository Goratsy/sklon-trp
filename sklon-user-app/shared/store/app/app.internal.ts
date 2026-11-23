'use client';

import { useCallback, useEffect, useState } from 'react';

import type { AppStorageState } from './app.types';

import { APP_STORAGE_KEY } from './app.constants';

export function useAppStorageInternal() {
  const [state, setState] = useState<AppStorageState>(() => {
    if (globalThis.window === undefined) return {};
    try {
      const raw = localStorage.getItem(APP_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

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
