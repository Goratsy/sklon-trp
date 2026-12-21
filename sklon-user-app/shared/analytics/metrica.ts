import { goalTrafficParams, visitTrafficParams } from './traffic';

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
  | 'lesson_details_viewed'
  | 'search_results_viewed'
  | 'search_no_results'
  | 'search_error'
  | 'booking_submit_attempted'
  | 'booking_validation_error'
  | 'booking_preview_error'
  | 'booking_error';

type GoalParams = Partial<{
  resort_id: number;
  instructor_id: number;
  sport: string | number;
  duration_minutes: number;
  participant_type: string;
  participants_count: number;
  booking_id: number;
  displayed_count: number;
  search_phase: 'initial' | 'repeat';
  error_category: 'network' | 'server' | 'unavailable' | 'unknown' | 'required_field';
}>;
type MetricaMethod = 'reachGoal' | 'hit' | 'params' | 'getClientID';
type Metrica = (id: number, method: MetricaMethod, ...args: unknown[]) => void;

declare global {
  interface Window {
    ym?: Metrica;
  }
}

let lastHit = '';
let lastVisitParams = '';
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

function sendVisitParams(ym: Metrica): void {
  const params = visitTrafficParams();
  const key = JSON.stringify(params);
  if (Object.keys(params).length === 0 || key === lastVisitParams) return;
  ym(METRICA_COUNTER_ID, 'params', params);
  lastVisitParams = key;
}

export function trackGoal(
  goal: Goal,
  params: GoalParams = {},
  options: { repeatable?: boolean } = {},
): void {
  try {
    const ym = getMetrica();
    if (!ym) return;
    const key = `${goal}:${JSON.stringify(params)}:${JSON.stringify(goalTrafficParams())}`;
    if (!options.repeatable && sentActions.has(key)) return;
    sendVisitParams(ym);
    ym(METRICA_COUNTER_ID, 'reachGoal', goal, { ...params, ...goalTrafficParams() });
    if (!options.repeatable) sentActions.add(key);
  } catch {
    // Analytics must never interrupt booking.
  }
}

export function trackBookingCreated(bookingId: number, params: GoalParams): void {
  if (
    !Number.isSafeInteger(bookingId) ||
    bookingId <= 0 ||
    sentBookings.has(bookingId) ||
    !getMetrica()
  )
    return;
  sentBookings.add(bookingId);
  trackGoal('booking_created', { ...params, booking_id: bookingId });
}

export function trackPageView(path: string): void {
  const ym = getMetrica();
  if (!ym || lastHit === path) return;
  try {
    sendVisitParams(ym);
    const url = new URL(path, globalThis.location.origin);
    // Keep only the pathname: query strings may contain contact or auth data.
    ym(METRICA_COUNTER_ID, 'hit', url.origin + url.pathname, {
      params: goalTrafficParams(),
      title: document.title,
    });
    lastHit = path;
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
