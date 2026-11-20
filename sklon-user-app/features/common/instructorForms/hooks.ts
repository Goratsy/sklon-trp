import { useAppStorage } from '@/shared/store/app';

// Вспомогательные функции для преобразования
export function useResortNameToId(resortName: string): number | null {
  const appStorage = useAppStorage();

  for (const resort of appStorage.state.resorts || []) {
    if (resort.name === resortName) {
      return resort.id ?? null;
    }
  }

  return null;
}

export function useSportNameToId(sportName: string): number | null {
  const appStorage = useAppStorage();

  for (const sport of appStorage.state.sports || []) {
    if (sport.name === sportName) {
      return sport.id ?? null;
    }
  }

  return null;
}
