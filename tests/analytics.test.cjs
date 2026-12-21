const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const app = path.join(__dirname, '../sklon-user-app');

function storage() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

function load(file, mocks = {}, globals = {}) {
  const source = fs.readFileSync(path.join(app, file), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const module = { exports: {} };
  const context = {
    module, exports: module.exports,
    require: (id) => {
      if (!(id in mocks)) throw new Error(`Unexpected dependency ${id}`);
      return mocks[id];
    },
    process: { env: { NEXT_PUBLIC_METRICA_TEST_COUNTER_ID: '114995916',
      NEXT_PUBLIC_METRICA_TEST_ORIGIN: 'http://45.130.171.211' } },
    URL, URLSearchParams, Number, JSON, Set, Error, TypeError, AbortController, ...globals,
  };
  vm.runInNewContext(code, context, { filename: file });
  return module.exports;
}

function analytics(search = '') {
  const calls = [];
  const location = { origin: 'http://45.130.171.211', search, pathname: '/client' };
  const sessionStorage = storage();
  const window = { ym: (...args) => calls.push(args) };
  const globals = { window, location, sessionStorage, document: { title: 'SKLON' } };
  const traffic = load('shared/analytics/traffic.ts', {}, globals);
  const metrica = load('shared/analytics/metrica.ts', { './traffic': traffic }, globals);
  return { calls, location, sessionStorage, traffic, metrica, globals };
}

test('ordinary visit has no test marker', () => {
  const a = analytics();
  a.metrica.trackPageView('/client');
  assert.deepEqual(a.calls.map((call) => call[1]), ['hit']);
  assert.equal(a.calls[0][3].params.traffic_type, undefined);
});

test('manual mode is sent as visit params before the first hit and can be disabled', () => {
  const a = analytics('?sklon_test=on');
  a.metrica.trackPageView('/client');
  assert.deepEqual(a.calls.map((call) => call[1]), ['params', 'hit']);
  assert.equal(a.calls[0][2].sklon_traffic_type, 'manual_test');
  a.location.search = '';
  assert.equal(a.traffic.getTestTraffic().type, 'manual_test');
  a.metrica.trackGoal('search_started');
  assert.equal(a.calls.at(-1)[3].traffic_type, 'manual_test');
  a.location.search = '?sklon_test=off';
  assert.equal(a.traffic.getTestTraffic(), null);
  a.location.search = '';
  a.metrica.trackGoal('search_started');
  assert.equal(a.calls.at(-1)[3].traffic_type, undefined);
  assert.equal(a.traffic.getTestTraffic(), null);
  assert.equal(analytics().traffic.getTestTraffic(), null); // independent tab
});

test('legacy synthetic URL marks the visit before hit and survives navigation/refresh', () => {
  const a = analytics('?traffic_type=synthetic&run_id=r1&scenario_id=S02&synthetic_user_id=u_1');
  a.metrica.trackPageView('/client');
  assert.equal(a.calls[0][2].sklon_traffic_type, 'synthetic_test');
  assert.equal(a.calls[0][2].run_id, 'r1');
  a.location.search = '';
  a.metrica.trackPageView('/client/search/instructors');
  a.metrica.trackGoal('search_started');
  assert.equal(a.calls.at(-1)[3].traffic_type, 'synthetic');
  assert.equal(a.calls.at(-1)[3].synthetic_user_id, 'u_1');
  assert.equal(a.traffic.getTestTraffic().type, 'synthetic_test');
  const refreshed = load('shared/analytics/traffic.ts', {}, a.globals);
  assert.equal(refreshed.getTestTraffic().type, 'synthetic_test');
  assert.equal(JSON.parse(a.sessionStorage.getItem('sklon_synthetic_traffic')).traffic_type, 'synthetic');
});

test('repeatable goals count separate attempts while legacy goals remain deduplicated', () => {
  const a = analytics();
  a.metrica.trackGoal('booking_error', { error_category: 'unknown' }, { repeatable: true });
  a.metrica.trackGoal('booking_error', { error_category: 'unknown' }, { repeatable: true });
  a.metrica.trackGoal('search_started');
  a.metrica.trackGoal('search_started');
  assert.deepEqual(a.calls.map((call) => call[2]), ['booking_error', 'booking_error', 'search_started']);
});

function orderHook(file, create) {
  const goals = [];
  const globals = { location: { pathname: '/client/1/schedule' } };
  const helper = load('features/common/pages/LessonBookingSchedule/components/schedule/components/drawerVenue/components/drawerOrder/hooks/order-analytics.ts', {}, globals);
  const mocks = {
    react: { useState: (value) => [value, () => {}], useCallback: (fn) => fn },
    '@/shared/analytics/metrica': {
      trackGoal: (...args) => goals.push(args),
      trackBookingCreated: (...args) => goals.push(['booking_created', ...args]),
    },
    '@/shared/api': { api: { orders: { create, createPreview: create } } },
    './order-analytics': helper,
  };
  const hook = load(file, mocks, globals);
  return { hook, goals };
}

const order = {
  instructorId: 1, resortId: 2,
  lessons: [{ sportId: 3, age: 'GrownUp', clientsCount: 1,
    startDate: '2026-12-25T10:00:00', endDate: '2026-12-25T11:00:00' }],
};
const createFile = 'features/common/pages/LessonBookingSchedule/components/schedule/components/drawerVenue/components/drawerOrder/hooks/use-create-order.ts';
const previewFile = 'features/common/pages/LessonBookingSchedule/components/schedule/components/drawerVenue/components/drawerOrder/hooks/use-preview-order.ts';

test('failed create sends booking_error without booking_created, including on retry', async () => {
  const a = orderHook(createFile, async () => ({ response: { ok: false, status: 409 }, error: {} }));
  await a.hook.useCreateOrder().createOrder(order);
  await a.hook.useCreateOrder().createOrder(order);
  assert.deepEqual(a.goals.map((goal) => goal[0]), ['booking_error', 'booking_error']);
  assert.equal(a.goals[0][1].error_category, 'unavailable');
});

test('successful create emits booking_created only after server id; invalid input emits validation error', async () => {
  const a = orderHook(createFile, async () => ({ response: { ok: true, status: 200 }, data: { id: 42 } }));
  await a.hook.useCreateOrder().createOrder(order);
  assert.deepEqual(a.goals.map((goal) => goal[0]), ['booking_created']);
  assert.equal(a.goals[0][1], 42);
  await assert.rejects(a.hook.useCreateOrder().createOrder({}), /incomplete/);
  assert.equal(a.goals.at(-1)[0], 'booking_validation_error');
  assert.doesNotMatch(JSON.stringify(a.goals), /phone|firstName|lastName/);
});

test('HTTP success without a valid id is an order error, never booking_created', async () => {
  const a = orderHook(createFile, async () => ({ response: { ok: true, status: 200 }, data: {} }));
  await a.hook.useCreateOrder().createOrder(order);
  assert.deepEqual(a.goals.map((goal) => goal[0]), ['booking_error']);
});

test('preview failure emits preview error, not booking_created', async () => {
  const a = orderHook(previewFile, async () => ({ response: { ok: false, status: 503 }, error: {} }));
  await a.hook.usePreviewOrder().createOrderPreview(order);
  assert.deepEqual(a.goals.map((goal) => goal[0]), ['booking_preview_error']);
  assert.equal(a.goals[0][1].error_category, 'server');
});

test('search outcomes and categories contain no query text', () => {
  const a = load('features/common/pages/searchInstructors/search-analytics.ts');
  assert.equal(a.searchOutcomeGoal('results'), 'search_results_viewed');
  assert.equal(a.searchOutcomeGoal('empty'), 'search_no_results');
  assert.equal(a.searchOutcomeGoal('error'), 'search_error');
  assert.equal(a.searchErrorCategory(new Error('HTTP 503')), 'server');
  assert.equal(a.searchErrorCategory(new TypeError('network')), 'network');
});

function searchHarness(request) {
  const states = [];
  const effects = [];
  const goals = [];
  const resorts = [{ id: 2, name: 'resort' }];
  const sports = [{ id: 3, name: 'sport' }];
  let cursor = 0;
  let pending = false;
  let filter = { resort: 'resort', sport: 'sport', instructor: '',
    dateData: { date: new Date('2026-12-25'), duration: 1, startTime: '10:00', endTime: '11:00' },
    students: { type: 'adults', adults: 1, children: 0 } };
  let hook;
  const depsChanged = (a, b) => !a || a.length !== b.length || a.some((value, i) => value !== b[i]);
  function schedule() {
    if (pending) return;
    pending = true;
    queueMicrotask(() => { pending = false; render(); });
  }
  const react = {
    useState(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = initial;
      return [states[i], (value) => {
        const next = typeof value === 'function' ? value(states[i]) : value;
        if (next !== states[i]) { states[i] = next; schedule(); }
      }];
    },
    useRef(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = { current: initial };
      return states[i];
    },
    useMemo(fn, deps) {
      const i = cursor++;
      if (!(i in states) || depsChanged(states[i].deps, deps)) states[i] = { value: fn(), deps };
      return states[i].value;
    },
    useEffect(fn, deps) {
      const i = cursor++;
      if (!(i in states) || depsChanged(states[i].deps, deps)) {
        effects.push(() => {
          states[i]?.cleanup?.();
          states[i] = { deps, cleanup: fn() };
        });
      }
    },
  };
  const searchAnalytics = load('features/common/pages/searchInstructors/search-analytics.ts');
  const mocks = {
    react,
    '@/features/common/instructorForms/helpers': {
      findIdByName: (items, name) => items.find((item) => item.name === name)?.id ?? null,
      buildInstructorFilterBody: () => ({}),
    },
    '@/features/common/instructorForms/query': { normalizeSearchQuery: (value) => value?.trim() || '' },
    '@/shared/analytics/metrica': { trackGoal: (...args) => goals.push(args) },
    '@/shared/api': { api: { instructors: { filter: request, search: request } } },
    '@/shared/store/app': { useAppStorage: () => ({ state: { resorts, sports } }) },
    './search-analytics': searchAnalytics,
  };
  hook = load('features/common/pages/searchInstructors/search-instructor.hooks.ts', mocks);
  const mapToCard = (value) => value;
  function render() {
    cursor = 0;
    hook.useInstructorsByFilter({ filter, mapToCard });
    while (effects.length) effects.shift()();
  }
  const flush = async () => {
    for (let i = 0; i < 5; i++) await new Promise((resolve) => setTimeout(resolve, 0));
  };
  return { render, flush, goals, setFilter: (next) => { filter = { ...filter, ...next }; render(); } };
}

test('search reports successful list, empty list, and server error once per completed search', async () => {
  const replies = [
    { response: { ok: true }, data: { items: [{ item: { id: 5 } }] } },
    { response: { ok: true }, data: { items: [] } },
    { response: { ok: false, status: 503 }, error: {} },
  ];
  const h = searchHarness(async () => replies.shift());
  h.render(); await h.flush();
  h.render(); await h.flush(); // rerender does not resend
  h.setFilter({ dateData: { date: new Date('2026-12-26'), duration: 1 } }); await h.flush();
  h.setFilter({ dateData: { date: new Date('2026-12-27'), duration: 1 } }); await h.flush();
  assert.deepEqual(h.goals.map((goal) => goal[0]),
    ['search_results_viewed', 'search_no_results', 'search_error']);
  assert.equal(h.goals[0][1].displayed_count, 1);
  assert.equal(h.goals[1][1].displayed_count, 0);
  assert.equal(h.goals[2][1].error_category, 'server');
  assert.equal(h.goals[1][1].search_phase, 'repeat');
  assert.doesNotMatch(JSON.stringify(h.goals), /instructor|query|firstName|lastName/);
});

test('superseded search response is ignored', async () => {
  let resolveFirst;
  let count = 0;
  const h = searchHarness(() => {
    count++;
    if (count === 1) return new Promise((resolve) => { resolveFirst = resolve; });
    return Promise.resolve({ response: { ok: true }, data: { items: [] } });
  });
  h.render(); await h.flush();
  h.setFilter({ dateData: { date: new Date('2026-12-26'), duration: 1 } }); await h.flush();
  resolveFirst({ response: { ok: true }, data: { items: [{ item: { id: 5 } }] } });
  await h.flush();
  assert.deepEqual(h.goals.map((goal) => goal[0]), ['search_no_results']);
});

test('name search sends no name in analytics and a later deliberate search is counted', async () => {
  const h = searchHarness(async () => ({ response: { ok: true }, data: { items: [] } }));
  h.setFilter({ instructor: 'Private Person' }); await h.flush();
  h.setFilter({ instructor: 'Private Person', sport: null }); await h.flush();
  assert.deepEqual(h.goals.map((goal) => goal[0]), ['search_no_results', 'search_no_results']);
  assert.doesNotMatch(JSON.stringify(h.goals), /Private Person/);
});
