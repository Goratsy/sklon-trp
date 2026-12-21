export type OrderErrorCategory = 'network' | 'server' | 'unavailable' | 'unknown';

export function orderErrorCategory(status?: number, error?: unknown): OrderErrorCategory {
  if (status === 409) return 'unavailable';
  if (status && status >= 500) return 'server';
  if (!status || error instanceof TypeError) return 'network';
  return 'unknown';
}

export function isClientBookingPath(): boolean {
  return typeof location !== 'undefined' && location.pathname.startsWith('/client');
}
