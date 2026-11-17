export function toTimeRange(startIso?: string, endIso?: string): string | undefined {
  if (!startIso || !endIso) return undefined;
  const start = new Date(startIso);
  const end = new Date(endIso);

  const hhmm = (d: Date) => d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  return `${hhmm(start)}–${hhmm(end)}`;
}

export function toDateLabel(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: 'long' });
}

export function buildUserPhotoUrl(userId?: number | string): string | undefined {
  if (!userId) return undefined;
  // Используем прокси через Next.js API route вместо прямого обращения к API
  return `/api/users/${userId}/photo`;
}
