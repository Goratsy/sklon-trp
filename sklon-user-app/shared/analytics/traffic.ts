export type TestTraffic = 'manual_test' | 'synthetic_test';

type TrafficState = {
  type: TestTraffic;
  run_id?: string;
  scenario_id?: string;
  synthetic_user_id?: string;
};

const storageKey = 'sklon_test_traffic';
const legacyKey = 'sklon_synthetic_traffic';
const safeId = /^[a-zA-Z0-9_-]{1,64}$/;

export function getTestTraffic(): TrafficState | null {
  if (globalThis.window === undefined) return null;
  try {
    const query = new URLSearchParams(location.search);
    if (query.get('sklon_test') === 'off') {
      sessionStorage.removeItem(storageKey);
      sessionStorage.removeItem(legacyKey);
      return null;
    }
    if (query.get('sklon_test') === 'on') {
      const state: TrafficState = { type: 'manual_test' };
      sessionStorage.removeItem(legacyKey);
      sessionStorage.setItem(storageKey, JSON.stringify(state));
      return state;
    }
    const run_id = query.get('run_id');
    const scenario_id = query.get('scenario_id');
    const synthetic_user_id = query.get('synthetic_user_id');
    if (
      ['synthetic', 'synthetic_test'].includes(query.get('traffic_type') || '') &&
      run_id &&
      safeId.test(run_id) &&
      scenario_id &&
      safeId.test(scenario_id) &&
      synthetic_user_id &&
      safeId.test(synthetic_user_id)
    ) {
      const state: TrafficState = {
        run_id,
        scenario_id,
        synthetic_user_id,
        type: 'synthetic_test',
      };
      sessionStorage.setItem(storageKey, JSON.stringify(state));
      sessionStorage.setItem(
        legacyKey,
        JSON.stringify({
          run_id,
          scenario_id,
          synthetic_user_id,
          traffic_type: 'synthetic',
        }),
      );
      return state;
    }
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null') as TrafficState | null;
    if (saved?.type === 'manual_test') return { type: 'manual_test' };
    if (
      saved?.type === 'synthetic_test' &&
      [saved.run_id, saved.scenario_id, saved.synthetic_user_id].every(
        (value) => typeof value === 'string' && safeId.test(value),
      )
    )
      return saved;
    // Older synthetic sessions remain marked after a deployment.
    const legacy = JSON.parse(sessionStorage.getItem(legacyKey) || 'null') as Record<
      string,
      string
    > | null;
    if (
      legacy?.traffic_type === 'synthetic' &&
      [legacy.run_id, legacy.scenario_id, legacy.synthetic_user_id].every(
        (value) => typeof value === 'string' && safeId.test(value),
      )
    )
      return {
        run_id: legacy.run_id,
        scenario_id: legacy.scenario_id,
        synthetic_user_id: legacy.synthetic_user_id,
        type: 'synthetic_test',
      };
  } catch {
    // Storage may be unavailable in privacy modes.
  }
  return null;
}

export function clearTestTraffic(): void {
  try {
    sessionStorage.removeItem(storageKey);
    sessionStorage.removeItem(legacyKey);
  } catch {
    // Storage may be unavailable.
  }
}

export function visitTrafficParams(): Record<string, string> {
  const state = getTestTraffic();
  if (!state) return {};
  return {
    sklon_traffic_type: state.type,
    ...(state.type === 'synthetic_test' && state.run_id && state.scenario_id
      ? { run_id: state.run_id, scenario_id: state.scenario_id }
      : {}),
  };
}

export function goalTrafficParams(): Record<string, string> {
  const state = getTestTraffic();
  if (!state) return {};
  if (state.type === 'manual_test') return { traffic_type: 'manual_test' };
  return {
    run_id: state.run_id!,
    scenario_id: state.scenario_id!,
    synthetic_user_id: state.synthetic_user_id!,
    traffic_type: 'synthetic',
  };
}
