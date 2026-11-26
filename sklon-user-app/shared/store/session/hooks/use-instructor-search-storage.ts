import { useCallback } from 'react';

import { ExtensiveSearchFormData, SearchFormData } from '@/features/common/instructorForms/types';

const STORAGE_KEY = 'instructor-search-storage';

type StorageShape = {
  instructorSearch?: SearchFormData;
  instructorExtensiveSearch?: ExtensiveSearchFormData;
};

function readStorage(): StorageShape {
  if (typeof globalThis.window === undefined) return {};

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeStorage(data: StorageShape) {
  if (typeof globalThis.window === undefined) return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useInstructorSearchStorage() {
  const getInstructorSearch = useCallback((): SearchFormData | undefined => {
    return readStorage().instructorSearch;
  }, []);

  const setInstructorSearch = useCallback((data: SearchFormData) => {
    const current = readStorage();
    writeStorage({
      ...current,
      instructorSearch: data,
    });
  }, []);

  const clearInstructorSearch = useCallback(() => {
    const current = readStorage();
    delete current.instructorSearch;
    writeStorage(current);
  }, []);

  const getInstructorExtensiveSearch = useCallback((): ExtensiveSearchFormData | undefined => {
    return readStorage().instructorExtensiveSearch;
  }, []);

  const setInstructorExtensiveSearch = useCallback((data: ExtensiveSearchFormData) => {
    const current = readStorage();
    writeStorage({
      ...current,
      instructorExtensiveSearch: data,
    });
  }, []);

  const clearInstructorExtensiveSearch = useCallback(() => {
    const current = readStorage();
    delete current.instructorExtensiveSearch;
    writeStorage(current);
  }, []);

  const clearAllInstructorSearch = useCallback(() => {
    if (typeof globalThis.window === undefined) return;
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    clearAllInstructorSearch,
    clearInstructorExtensiveSearch,
    clearInstructorSearch,

    getInstructorExtensiveSearch,
    getInstructorSearch,
    setInstructorExtensiveSearch,

    setInstructorSearch,
  };
}
