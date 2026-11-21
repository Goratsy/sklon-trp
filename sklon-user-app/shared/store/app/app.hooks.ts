'use client';

import { useContext } from 'react';

import type { AppStorageContextValue } from './app.types';

import { AppStorageContext } from './app.context';

export function useAppStorage(): AppStorageContextValue {
  const ctx = useContext(AppStorageContext);
  if (!ctx) {
    throw new Error('useAppStorage must be used inside AppStorageProvider');
  }
  return ctx;
}
