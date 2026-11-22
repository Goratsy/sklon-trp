export const IS_DEV_MODE = process.env.NODE_ENV === 'development';

export function buildUserPhotoUrl(userId?: number | string): string | undefined {
  if (!userId) return undefined;
  // Используем наш Next.js route handler для проксирования запроса
  return `/api/users/${userId}/photo`;
}

export function isResponseStatusSuccess(status: number) {
  return status >= 200 && status <= 299;
}
