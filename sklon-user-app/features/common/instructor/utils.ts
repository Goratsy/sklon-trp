import { Clients } from '@/shared/api';

export const ClientTypeMap = {
  Group: 'Групповой',
  Single: 'Индивидуальный',
} as const;

export const getClientTypeLabel = (type: Clients | null | undefined): string => {
  if (!type) return 'Групповой';
  return ClientTypeMap[type];
};
