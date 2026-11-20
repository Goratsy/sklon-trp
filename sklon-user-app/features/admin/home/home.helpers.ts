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
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return undefined;
  return `${base}/api/users/${userId}/photo`;
}
