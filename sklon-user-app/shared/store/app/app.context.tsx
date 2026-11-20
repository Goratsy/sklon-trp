'use client';

import { createContext } from 'react';

import type { AppStorageContextValue } from './app.types';

export const AppStorageContext = createContext<AppStorageContextValue | null>(null);
