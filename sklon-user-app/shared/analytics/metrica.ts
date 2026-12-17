const configuredCounterId = Number(process.env.NEXT_PUBLIC_METRICA_TEST_COUNTER_ID);
export const METRICA_TEST_ORIGIN = process.env.NEXT_PUBLIC_METRICA_TEST_ORIGIN || '';
// The approved counter is enabled only in the explicitly configured test origin.
export const METRICA_COUNTER_ID =
  METRICA_TEST_ORIGIN === 'http://45.130.171.211' &&
  Number.isSafeInteger(configuredCounterId) &&
  configuredCounterId > 0
    ? configuredCounterId
    : 0;

export type Goal =
  | 'search_started'
  | 'lesson_selected'
  | 'booking_started'
  | 'booking_created'
  | 'lesson_details_viewed';

type GoalParams = Partial<{
  resort_id: number;
  instructor_id: number;
  sport: string | number;
  duration_minutes: number;
  participant_type: string;
  participants_count: number;
  booking_id: number;
}>;

type SyntheticParams = Partial<
  Record<'traffic_type' | 'run_id' | 'scenario_id' | 'synthetic_user_id', string>
>;
type MetricaMethod = 'reachGoal' | 'hit' | 'params' | 'getClientID';
type Metrica = (id: number, method: MetricaMethod, ...args: unknown[]) => void;

declare global {
  interface Window {
    ym?: Metrica;
  }
}

const syntheticKeys = ['run_id', 'scenario_id', 'synthetic_user_id'] as const;
let lastHit = '';
const sentBookings = new Set<number>();
const sentActions = new Set<string>();

function getMetrica(): Metrica | undefined {
  if (
    globalThis.window === undefined ||
    globalThis.location.origin !== METRICA_TEST_ORIGIN ||
    METRICA_COUNTER_ID <= 0
  )
    return;
  return globalThis.window.ym;
}

function syntheticParams(): SyntheticParams {
  if (globalThis.window === undefined) return {};
  try {
    const query = new URLSearchParams(globalThis.location.search);
    const current: SyntheticParams = {};
    for (const key of syntheticKeys) {
      const value = query.get(key);
      if (value && /^[a-zA-Z0-9_-]{1,64}$/.test(value)) current[key] = value;
    }
    if (query.get('traffic_type') === 'synthetic' && syntheticKeys.every((key) => current[key])) {
      const result = { traffic_type: 'synthetic', ...current };
      globalThis.sessionStorage.setItem('sklon_synthetic_traffic', JSON.stringify(result));
      return result;
    }
    const saved = JSON.parse(
      globalThis.sessionStorage.getItem('sklon_synthetic_traffic') || '{}',
    ) as SyntheticParams;
    return saved.traffic_type === 'synthetic' && syntheticKeys.every((key) => saved[key])
      ? saved
      : {};
  } catch {
    return {};
  }
}

export function trackGoal(goal: Goal, params: GoalParams = {}): void {
  try {
    const ym = getMetrica();
    if (!ym) return;
    const key = `${goal}:${JSON.stringify(params)}`;
    if (sentActions.has(key)) return;
    sentActions.add(key);
    ym(METRICA_COUNTER_ID, 'reachGoal', goal, { ...params, ...syntheticParams() });
  } catch {
    // Analytics must never interrupt booking.
  }
}

export function trackBookingCreated(bookingId: number, params: GoalParams): void {
  if (!Number.isSafeInteger(bookingId) || bookingId <= 0 || sentBookings.has(bookingId)) return;
  sentBookings.add(bookingId);
  trackGoal('booking_created', { ...params, booking_id: bookingId });
}

export function trackPageView(path: string): void {
  const ym = getMetrica();
  if (!ym || lastHit === path) return;
  lastHit = path;
  try {
    const url = new URL(path, globalThis.location.origin);
    // Keep only the pathname: query strings may contain contact or auth data.
    ym(METRICA_COUNTER_ID, 'hit', url.origin + url.pathname, {
      params: syntheticParams(),
      title: document.title,
    });
  } catch {
    // Ignore analytics failures.
  }
}

export function getMetricaClientId(callback: (id: string) => void): void {
  try {
    getMetrica()?.(METRICA_COUNTER_ID, 'getClientID', callback);
  } catch {
    // The tag may be unavailable.
  }
}
