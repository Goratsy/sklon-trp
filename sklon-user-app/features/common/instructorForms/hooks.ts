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

export function useSportNameToId(): (sportName: string) => number {
  const appStorage = useAppStorage();

  return (sportName: string) => {
    for (const sport of appStorage.state.sports ?? []) {
      if (sport.name === sportName) return sport.id ?? 0;
    }

    return 0;
  };
}
