const fs = require('node:fs');
const path = require('node:path');
const { chromium, expect } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://45.130.171.211/';
const METRICA_COUNTER_ID = Number(process.env.METRICA_COUNTER_ID);
const USERS = Number(process.env.USERS || 100);
const PILOT_USERS = Number(process.env.PILOT_USERS || 0);
const PILOT_SCENARIO = process.env.PILOT_SCENARIO || '';
const PILOT_INDEX_OFFSET = Number(process.env.PILOT_INDEX_OFFSET || 0);
const MODE = process.env.MODE || 'READ_ONLY';
const CONCURRENCY = Number(process.env.CONCURRENCY || 5);
const HEADLESS = process.env.HEADLESS !== 'false';
const ALLOW_TEST_BOOKINGS = process.env.ALLOW_TEST_BOOKINGS === 'true';
const PLAN_ONLY = process.env.PLAN_ONLY === '1';
const RUN_ID = process.env.RUN_ID || `run_${Date.now()}`;
const DEVICE_TYPE = process.env.DEVICE_TYPE || 'desktop';
const GOALS = [
  'search_started',
  'lesson_selected',
  'booking_started',
  'booking_created',
  'lesson_details_viewed',
];
const KNOWN_GOALS = new Set([...GOALS,
  'search_results_viewed', 'search_no_results', 'search_error',
  'booking_submit_attempted', 'booking_validation_error', 'booking_preview_error', 'booking_error',
]);
const full100 = { S01: 10, S02: 20, S03: 20, S04: 20, S05: 10, S06: 10, S07: 10 };
const full50 = { S01: 5, S02: 10, S03: 10, S04: 10, S05: 5, S06: 5, S07: 5 };
const readOnly100 = { S01: 10, S02: 20, S03: 20, S04: 20, S05: 30 };
const readOnly50 = { S01: 5, S02: 10, S03: 10, S04: 10, S05: 15 };
const expected = {
  S01: [],
  S02: GOALS.slice(0, 1),
  S03: GOALS.slice(0, 1),
  S04: GOALS.slice(0, 2),
  S05: GOALS.slice(0, 3),
  S06: GOALS.slice(0, 4),
  S07: GOALS,
};

function requireSafeConfig() {
  if (![50, 100].includes(USERS)) throw new Error('USERS must be 50 or 100');
  if (![0, 1, 5].includes(PILOT_USERS)) throw new Error('PILOT_USERS must be 0, 1 or 5');
  if (
    PILOT_SCENARIO &&
    (PILOT_USERS !== 5 || !['S01', 'S02', 'S03', 'S04', 'S05'].includes(PILOT_SCENARIO))
  )
    throw new Error('PILOT_SCENARIO requires PILOT_USERS=5 and S01–S05');
  if (
    !Number.isSafeInteger(PILOT_INDEX_OFFSET) ||
    PILOT_INDEX_OFFSET < 0 ||
    PILOT_INDEX_OFFSET > 95 ||
    (PILOT_INDEX_OFFSET && !PILOT_SCENARIO)
  )
    throw new Error('PILOT_INDEX_OFFSET requires a focused five-user pilot');
  if (!['READ_ONLY', 'FULL'].includes(MODE)) throw new Error('MODE must be READ_ONLY or FULL');
  if (!['desktop', 'mobile'].includes(DEVICE_TYPE))
    throw new Error('DEVICE_TYPE must be desktop or mobile');
  if (!Number.isSafeInteger(CONCURRENCY) || CONCURRENCY < 1 || CONCURRENCY > 10)
    throw new Error('CONCURRENCY must be 1–10');
  if (
    !PLAN_ONLY &&
    (METRICA_COUNTER_ID !== 114995916 || new URL(BASE_URL).origin !== 'http://45.130.171.211')
  ) {
    throw new Error('Approved METRICA_COUNTER_ID=114995916 and test BASE_URL are required');
  }
  if (!/^https?:$/.test(new URL(BASE_URL).protocol)) throw new Error('Invalid BASE_URL');
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(RUN_ID))
    throw new Error('RUN_ID must contain only letters, digits, _ or -');
}

function makePlan() {
  if (PILOT_SCENARIO) return Array(5).fill(PILOT_SCENARIO);
  if (PILOT_USERS === 1) return ['S01'];
  if (PILOT_USERS === 5) return ['S01', 'S02', 'S03', 'S04', 'S05'];
  return Object.entries(plannedDistribution()).flatMap(([scenario, count]) =>
    Array(count).fill(scenario),
  );
}

function plannedDistribution() {
  return MODE === 'READ_ONLY'
    ? USERS === 50
      ? readOnly50
      : readOnly100
    : USERS === 50
      ? full50
      : full100;
}

function loadBookingAccounts(plan) {
  const needed = plan.filter((scenario) => scenario === 'S06' || scenario === 'S07').length;
  if (!needed) return [];
  if (!ALLOW_TEST_BOOKINGS) throw new Error('FULL mode requires ALLOW_TEST_BOOKINGS=true');
  if (process.env.ISOLATED_BOOKING_DATA_CONFIRMED !== 'true') {
    throw new Error('ISOLATED_BOOKING_DATA_CONFIRMED=true is required for booking scenarios');
  }
  if (!process.env.TEST_ACCOUNTS_FILE)
    throw new Error('TEST_ACCOUNTS_FILE is required for booking scenarios');
  const accounts = JSON.parse(fs.readFileSync(process.env.TEST_ACCOUNTS_FILE, 'utf8'));
  if (!Array.isArray(accounts) || accounts.length < 25)
    throw new Error('At least 25 separate test accounts are required');
  if (
    new Set(accounts.map((account) => account.id)).size < 25 ||
    new Set(accounts.map((account) => account.storageState)).size < 25
  ) {
    throw new Error('At least 25 unique account IDs and storage states are required');
  }
  const tokens = accounts.map((account, index) => {
    const state = JSON.parse(fs.readFileSync(account.storageState, 'utf8'));
    const origin = state.origins?.find((item) => item.origin === new URL(BASE_URL).origin);
    const values = Object.fromEntries(
      (origin?.localStorage || []).map((item) => [item.name, item.value]),
    );
    if (!values.sklon_access_token || Number(values.sklon_token_expires_at) <= Date.now()) {
      throw new Error(`Test account ${index + 1} has no current access token`);
    }
    return values.sklon_access_token;
  });
  if (new Set(tokens).size < 25) throw new Error('Test accounts share access tokens');
  const selected = accounts.slice(0, needed);
  if (
    new Set(selected.map((account) => account.id)).size !== needed ||
    new Set(selected.map((account) => account.storageState)).size !== needed
  ) {
    throw new Error('Each booking user needs a distinct account and storage state');
  }
  for (const account of selected) {
    if (!account.id || !account.storageState || !fs.existsSync(account.storageState))
      throw new Error('Test account storage state is missing');
  }
  const cookieSets = selected.map((account) =>
    JSON.stringify(JSON.parse(fs.readFileSync(account.storageState, 'utf8')).cookies || []),
  );
  const nonEmptyCookieSets = cookieSets.filter((value) => value !== '[]');
  if (new Set(nonEmptyCookieSets).size !== nonEmptyCookieSets.length)
    throw new Error('Booking accounts must not share the same cookies');
  return selected;
}

class Blocked extends Error {}

function safeText(value) {
  return String(value ?? '')
    .replace(/Bearer\s+\S+/gi, '[redacted]')
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/\+?\d[\d\s()-]{9,}\d/g, '[phone]')
    .replace(/https?:\/\/[^\s]+/g, (url) => {
      try {
        const parsed = new URL(url);
        return parsed.origin + parsed.pathname;
      } catch {
        return '[url]';
      }
    })
    .slice(0, 300);
}

function safePath(value) {
  try {
    return new URL(value).pathname;
  } catch {
    return '/unknown';
  }
}

async function pageSnapshot(page) {
  return page.evaluate(() => ({
    path: location.pathname,
    title: document.title,
    buttons: [...document.querySelectorAll('button')]
      .filter((element) => element.getClientRects().length)
      .slice(0, 25)
      .map((element) => ({
        text: element.textContent?.trim().slice(0, 70) || '',
        disabled: element.disabled,
      })),
    alerts: [...document.querySelectorAll('[role="alert"]')]
      .filter((element) => element.getClientRects().length)
      .slice(0, 5)
      .map((element) => element.textContent?.trim().slice(0, 120) || ''),
    inputs: [...document.querySelectorAll('input')]
      .filter((element) => element.getClientRects().length)
      .slice(0, 12)
      .map((element) => ({
        id: element.id,
        placeholder: element.placeholder,
        disabled: element.disabled,
      })),
  }));
}

async function chooseSearchFilter(page, index, result) {
  const sportInput = page.getByPlaceholder('Вид спорта').first();
  await sportInput.waitFor({ state: 'visible' });
  try {
    await expect.poll(() => result.dictionarySports.length, { timeout: 15000 }).toBeGreaterThan(0);
  } catch {
    throw new Blocked(
      `Sport dictionary unavailable: ${JSON.stringify(result.apiStatuses.filter((entry) => entry.path === '/api/sports'))}`,
    );
  }
  await sportInput.click();
  const drawer = page.locator('[data-slot="drawer-content"]').last();
  await drawer.waitFor({ state: 'visible' });
  const availableNames = result.dictionarySports.filter((name) => name && name !== 'Сохранить');
  const choices = availableNames.map((name) => drawer.getByRole('button', { name, exact: true }));
  try {
    await expect
      .poll(
        async () =>
          (await Promise.all(choices.map((choice) => choice.count()))).filter(Boolean).length,
        { timeout: 15000 },
      )
      .toBeGreaterThan(0);
  } catch {
    throw new Blocked(
      `No sport filter values are available: API returned ${availableNames.join(', ') || 'none'}`,
    );
  }
  const visible = [];
  for (const [position, choice] of choices.entries())
    if (await choice.isVisible().catch(() => false))
      visible.push({ name: availableNames[position], choice });
  if (!visible.length)
    throw new Blocked('Sport dictionary loaded, but no option is visible in the drawer');
  const selected = visible[index % visible.length];
  await selected.choice.click();
  const save = drawer.getByRole('button', { name: 'Сохранить', exact: true });
  await expect(save).toBeEnabled();
  await save.click();
  await expect(sportInput).toHaveValue(selected.name);
  result.selectedParameters.sport = selected.name;
}

async function startSearch(page, index, result) {
  await chooseSearchFilter(page, index, result);
  const search = page.locator('form').first().getByRole('button').last();
  try {
    await expect(search).toBeEnabled({ timeout: 30000 });
  } catch {
    const lastCount = result.apiStatuses
      .filter((entry) => entry.path === '/api/instructors/filterCount')
      .at(-1);
    result.unavailableReason = `search_button_disabled; sport=${result.selectedParameters.sport}; label=${safeText(await search.textContent().catch(() => ''))}; last_filter_count=${JSON.stringify(lastCount || 'pending')}`;
    throw new Blocked(result.unavailableReason);
  }
  await search.click();
  await expect(page).toHaveURL(/\/client\/search\/instructors/, { timeout: 10000 });
  // Today may have no remaining one-hour slots; choose a future date through the UI.
  const date = page.getByRole('button', { name: /^\d{2}\.\d{2}$/ }).nth(2);
  result.selectedParameters.searchDate = await date.textContent();
  await date.click();
}

async function browseInstructors(page, index, compare) {
  const cards = page.locator('section article');
  await cards
    .first()
    .waitFor({ timeout: 10000 })
    .catch(() => {});
  const count = await cards.count();
  if (count < (compare ? 2 : 1)) throw new Blocked(`Only ${count} instructor cards available`);
  if (compare) {
    for (const position of [index % count, (index + 1) % count]) {
      await cards.nth(position).click();
      await page.getByText('Расписание', { exact: true }).first().waitFor();
      await page.locator('[data-slot="drawer-close"]').last().click();
    }
    return;
  }
  await cards.nth(index % count).click();
  await page.getByRole('button', { name: 'Забронировать занятие' }).click();
  await expect(page).toHaveURL(/\/client\/\d+\/schedule/, { timeout: 10000 });
}

async function chooseOption(page, drawer, label, index, result) {
  const row = drawer.getByText(label, { exact: true }).first().locator('..');
  await row.getByRole('combobox').click();
  const options = page.getByRole('option');
  try {
    await expect.poll(() => options.count(), { timeout: 10000 }).toBeGreaterThan(0);
  } catch {
    throw new Blocked(`No option for ${label}; selector opened but options did not appear`);
  }
  const count = await options.count();
  const selected = options.nth(index % count);
  result.selectedParameters[label] = safeText(await selected.textContent());
  await selected.click();
}

async function selectLesson(page, index, result) {
  const available = page.locator('button[data-status="available"]:not([disabled])');
  await available
    .first()
    .waitFor({ timeout: 10000 })
    .catch(() => {});
  if (!(await available.count())) throw new Blocked('No available schedule slots');
  const selectedSlot = available.nth(index % (await available.count()));
  result.selectedParameters.slot = safeText(await selectedSlot.textContent());
  await selectedSlot.click();
  const drawer = page.locator('[data-slot="drawer-content"]').last();
  await drawer.getByText('Отредактируйте параметры занятий').waitFor();
  await chooseOption(page, drawer, 'Вид спорта', index, result);
  await chooseOption(page, drawer, 'Дата занятия', index, result);
  await chooseOption(page, drawer, 'Время начала', index, result);
  result.selectedParameters.participantType = index % 2 === 0 ? 'adults' : 'children';
  const participantRow = drawer
    .getByText(index % 2 === 0 ? 'Взрослые' : 'Дети', { exact: true })
    .locator('..')
    .locator('..');
  if ((await participantRow.locator('span.w-4').first().textContent())?.trim() === '0') {
    await participantRow.getByRole('button').last().click();
  }
  const duration = drawer.getByText('Длительность занятия в часах').locator('..');
  // Demo tariffs have 60, 90, 120, 180 and 240 minutes; the UI also offers 5h,
  // which has no tariff and makes /api/orders/preview reject the draft.
  const durations = duration
    .locator('button:not([disabled])')
    .filter({ hasText: /^(?:1|1\.5|2|3|4)$/ });
  if (!(await durations.count()))
    throw new Blocked('No available lesson duration with a configured demo tariff');
  const selectedDuration = durations.nth(index % (await durations.count()));
  result.selectedParameters.duration = safeText(await selectedDuration.textContent());
  await selectedDuration.click();
  const save = drawer.getByRole('button', { name: 'Сохранить занятия' });
  if (!(await save.isEnabled())) throw new Blocked('Selected lesson is not valid');
  await save.click();
}

async function startBooking(page, result) {
  await page.getByRole('button', { name: 'Продолжить', exact: true }).click();
  const venue = page.locator('[data-slot="drawer-content"]').last();
  await venue.waitFor({ state: 'visible' });
  await venue.getByRole('button', { name: 'Не указывать место встречи' }).click();
  const previewResponse = page.waitForResponse(
    (response) => safePath(response.url()) === '/api/orders/preview',
    { timeout: 15000 },
  );
  await venue.getByRole('button', { name: 'Продолжить' }).click();
  let response;
  try {
    response = await previewResponse;
  } catch {
    throw new Blocked(
      'Order preview request did not complete; check client validation and API failures',
    );
  }
  result.selectedParameters.previewStatus = response.status();
  if (!response.ok()) throw new Blocked(`Order preview rejected by API: HTTP ${response.status()}`);
  try {
    await page.getByRole('textbox', { name: /^ФИО/ }).waitFor({ state: 'visible', timeout: 10000 });
  } catch {
    const snapshot = await pageSnapshot(page);
    throw new Blocked(
      `Order preview succeeded but booking form did not open; path=${snapshot.path}; alerts=${snapshot.alerts.map(safeText).join(' | ') || 'none'}`,
    );
  }
}

async function createBooking(page) {
  const button = page.getByRole('button', { name: 'Создать предбронирование' });
  if (!(await button.isVisible()) || !(await button.isEnabled()))
    throw new Blocked('Safe authenticated booking control is unavailable');
  await button.click();
  await expect(page).toHaveURL(/\/client\?from=successOrder/, { timeout: 15000 });
}

async function viewOwnLesson(page) {
  const card = page.locator('article').first();
  await card.waitFor({ timeout: 10000 }).catch(() => {});
  if (!(await card.count())) throw new Blocked('Created lesson is not visible in client home');
  await card.click();
  await page.getByText('Занятия:', { exact: true }).waitFor({ timeout: 10000 });
}

async function runUser(browser, scenario, index, bookingAccount) {
  const userId = `u_${String(index + 1).padStart(3, '0')}`;
  const viewport =
    DEVICE_TYPE === 'mobile' ? { width: 390, height: 844 } : { width: 1280, height: 720 };
  const result = {
    userId,
    scenario,
    device_type: DEVICE_TYPE,
    viewport,
    expected: expected[scenario],
    observed: [],
    networkGoals: [],
    clientId: null,
    pageview: false,
    pageviewRequests: 0,
    spaPageview: null,
    networkStatus: 'BLOCKED',
    reportStatus: 'PENDING_REPORT',
    status: 'BLOCKED',
    error: null,
    errorCategory: null,
    currentStage: 'initializing',
    lastCompletedStep: null,
    stageDurationsMs: {},
    durationMs: 0,
    selectedParameters: {},
    unavailableReason: null,
    pathAtError: null,
    consoleErrors: [],
    pageErrors: [],
    apiStatuses: [],
    apiFailures: [],
    dictionarySports: [],
    artifacts: {},
    pageSnapshot: null,
  };
  const context = await browser.newContext({
    ...(bookingAccount ? { storageState: bookingAccount.storageState } : {}),
    viewport,
    isMobile: DEVICE_TYPE === 'mobile',
    hasTouch: DEVICE_TYPE === 'mobile',
  });
  const startedAt = Date.now();
  const step = async (name, action) => {
    result.currentStage = name;
    const start = Date.now();
    try {
      const value = await action();
      result.lastCompletedStep = name;
      return value;
    } finally {
      result.stageDurationsMs[name] = Date.now() - start;
    }
  };
  const requests = [];
  let page;
  try {
    if (MODE === 'READ_ONLY')
      await context.tracing.start({ screenshots: true, snapshots: true, sources: false });
    page = await context.newPage();
    page.on('request', (request) => {
      if (request.url().includes('mc.yandex.ru/')) requests.push(request.url());
    });
    page.on('console', (message) => {
      if (message.type() === 'error') result.consoleErrors.push(safeText(message.text()));
    });
    page.on('pageerror', (error) => result.pageErrors.push(safeText(error.message)));
    page.on('requestfailed', (request) => {
      if (safePath(request.url()).startsWith('/api/'))
        result.apiFailures.push({
          method: request.method(),
          path: safePath(request.url()),
          reason: safeText(request.failure()?.errorText),
        });
    });
    page.on('response', (response) => {
      const pathname = safePath(response.url());
      if (!pathname.startsWith('/api/')) return;
      result.apiStatuses.push({
        method: response.request().method(),
        path: pathname,
        status: response.status(),
      });
      if (pathname === '/api/sports' && response.ok()) {
        response
          .json()
          .then((data) => {
            result.dictionarySports = (data.items || []).map((item) => item.name).filter(Boolean);
          })
          .catch(() => {});
      }
    });
    const url = new URL(BASE_URL);
    url.searchParams.set('traffic_type', 'synthetic');
    url.searchParams.set('run_id', RUN_ID);
    url.searchParams.set('scenario_id', scenario);
    url.searchParams.set('synthetic_user_id', userId);
    await step('initial_navigation', async () => {
      await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 15000 });
      await expect(page).toHaveURL(/\/client(?:\?|$)/, { timeout: 10000 });
    });
    const consent = page.getByRole('button', { name: 'Принимаю условия' });
    if (await consent.isVisible().catch(() => false)) await consent.click();
    await page.waitForFunction(
      (id) => !!document.querySelector(`script[src*="metrika/tag.js?id=${id}"]`),
      METRICA_COUNTER_ID,
      { timeout: 10000 },
    );
    const counterIds = await page
      .locator('script[src*="metrika/tag.js"]')
      .evaluateAll((nodes) => nodes.map((node) => new URL(node.src).searchParams.get('id')));
    if (counterIds.length !== 1 || counterIds[0] !== String(METRICA_COUNTER_ID))
      throw new Blocked(`Unexpected counter: ${counterIds.join(',') || 'none'}`);
    result.clientId = await page.evaluate(
      (id) =>
        new Promise((resolve) => {
          if (typeof window.ym !== 'function') return resolve(null);
          window.ym(id, 'getClientID', resolve);
          setTimeout(() => resolve(null), 5000);
        }),
      METRICA_COUNTER_ID,
    );
    for (
      let attempt = 0;
      attempt < 20 && !requests.some((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`));
      attempt++
    ) {
      await page.waitForTimeout(250);
    }
    result.pageview = requests.some((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`));
    if (!result.clientId || !result.pageview)
      throw new Blocked('ClientID or initial pageview not observed');
    await page
      .waitForFunction(
        () => {
          const saved = JSON.parse(sessionStorage.getItem('sklon_synthetic_traffic') || '{}');
          return saved.traffic_type === 'synthetic';
        },
        null,
        { timeout: 5000 },
      )
      .catch(() => {
        throw new Blocked('Deployed frontend does not persist synthetic traffic labels');
      });
    await page.evaluate(() => {
      window.__sklonGoalCalls = [];
      const original = window.ym;
      const wrapped = function (...args) {
        if (args[1] === 'reachGoal')
          window.__sklonGoalCalls.push({ goal: args[2], params: args[3] });
        return original.apply(this, args);
      };
      Object.assign(wrapped, original);
      window.ym = wrapped;
    });
    const watchesBeforeActions = requests.filter((request) =>
      request.includes(`/watch/${METRICA_COUNTER_ID}`),
    ).length;
    if (scenario !== 'S01') await step('search', () => startSearch(page, index, result));
    if (scenario !== 'S01') {
      await page.waitForTimeout(500);
      result.spaPageview =
        requests.filter((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`)).length >
        watchesBeforeActions;
    }
    if (scenario === 'S03')
      await step('compare_instructors', () => browseInstructors(page, index, true));
    if (['S04', 'S05', 'S06', 'S07'].includes(scenario)) {
      await step('open_instructor', () => browseInstructors(page, index, false));
      result.selectedParameters.instructorId =
        Number(page.url().match(/\/client\/(\d+)\/schedule/)?.[1]) || null;
      await step('select_lesson', () => selectLesson(page, index, result));
    }
    if (['S05', 'S06', 'S07'].includes(scenario))
      await step('order_preview', () => startBooking(page, result));
    if (['S06', 'S07'].includes(scenario)) {
      if (!ALLOW_TEST_BOOKINGS || !bookingAccount)
        throw new Blocked('Test booking disabled or distinct test account unavailable');
      await step('create_booking', () => createBooking(page));
    }
    if (scenario === 'S07') await step('view_own_lesson', () => viewOwnLesson(page));
    await page.waitForTimeout(1000);
    result.status = 'PASS';
    result.observed = await page.evaluate(() => window.__sklonGoalCalls || []);
    const calls = result.observed;
    result.observed = calls.map((call) => call.goal);
    result.networkGoals = GOALS.filter((goal) =>
      requests.some((request) => request.includes(goal)),
    );
    result.networkStatus = expected[scenario].every((goal) => result.networkGoals.includes(goal))
      ? 'PASS'
      : 'BLOCKED';
    if (
      calls.some(
        (call) =>
          call.params?.traffic_type !== 'synthetic' ||
          call.params?.run_id !== RUN_ID ||
          call.params?.scenario_id !== scenario ||
          call.params?.synthetic_user_id !== userId,
      )
    ) {
      result.status = 'FAIL';
      result.error = 'Synthetic labels missing or incorrect';
    }
    if (
      calls.some((call) =>
        Object.keys(call.params || {}).some(
          (key) =>
            ![
              'traffic_type',
              'run_id',
              'scenario_id',
              'synthetic_user_id',
              'resort_id',
              'school_id',
              'instructor_id',
              'sport',
              'lesson_type',
              'duration_minutes',
              'participant_type',
              'participants_count',
              'tariff_id',
              'amount',
              'currency',
              'action',
              'booking_id',
              'displayed_count',
              'search_phase',
              'error_category',
            ].includes(key),
        ),
      )
    ) {
      result.status = 'FAIL';
      result.error = 'Unexpected goal parameter';
    }
    if (calls.some((call) => /@|bearer|\b\d{10,}\b/i.test(JSON.stringify(call.params || {})))) {
      result.status = 'FAIL';
      result.error = 'Possible personal data in goal parameters';
    }
    if (
      calls.some(
        (call) =>
          call.goal === 'booking_created' &&
          !(Number.isSafeInteger(call.params?.booking_id) && call.params.booking_id > 0),
      )
    ) {
      result.status = 'FAIL';
      result.error = 'booking_created without valid booking_id';
    }
    if (result.observed.some((goal) => !KNOWN_GOALS.has(goal))) {
      result.status = 'FAIL';
      result.error = 'Unexpected goal, including possible payment goal';
    }
    if (
      GOALS.some(
        (goal) =>
          result.observed.filter((item) => item === goal).length !==
          expected[scenario].filter((item) => item === goal).length,
      )
    ) {
      result.status = 'FAIL';
      result.error = 'Goal calls differ from scenario or contain duplicates';
    }
    if (result.spaPageview === false) {
      result.status = 'BLOCKED';
      result.error = 'SPA pageview network request not observed';
    }
    if (result.status === 'PASS' && result.networkStatus !== 'PASS') {
      result.status = 'BLOCKED';
      result.error = 'Goal network request could not be verified';
    }
  } catch (error) {
    result.error = safeText(error.message);
    result.status = error instanceof Blocked ? 'BLOCKED' : 'FAIL';
    result.errorCategory = result.error.includes('preview')
      ? 'order_preview'
      : result.error.includes('Sport') || result.error.includes('sport')
        ? 'sport_dictionary'
        : result.error.includes('search_button')
          ? 'search_readiness'
          : result.error.includes('account') || result.error.includes('booking disabled')
            ? 'test_accounts'
            : 'ui_or_network';
    if (page) {
      result.pathAtError = safePath(page.url());
      const snapshot = await pageSnapshot(page).catch(() => null);
      if (snapshot) {
        result.pageSnapshot = {
          path: snapshot.path,
          title: safeText(snapshot.title),
          buttons: snapshot.buttons.map((button) => ({
            text: safeText(button.text),
            disabled: button.disabled,
          })),
          alerts: snapshot.alerts.map(safeText),
          inputs: snapshot.inputs.map((input) => ({
            id: safeText(input.id),
            placeholder: safeText(input.placeholder),
            disabled: input.disabled,
          })),
        };
      }
      const artifactDir = path.join(__dirname, '..', 'results', RUN_ID);
      fs.mkdirSync(artifactDir, { recursive: true });
      const screenshot = path.join(artifactDir, `${userId}.png`);
      await page
        .screenshot({
          path: screenshot,
          mask: [
            page.locator(
              MODE === 'FULL' ? 'input, textarea, [data-slot="drawer-content"]' : 'input, textarea',
            ),
          ],
          animations: 'disabled',
          timeout: 5000,
        })
        .then(() => {
          result.artifacts.screenshot = screenshot;
        })
        .catch((cause) => {
          result.artifacts.screenshotError = safeText(cause.message);
        });
    }
  } finally {
    if (page) {
      const calls = await page.evaluate(() => window.__sklonGoalCalls || []).catch(() => []);
      result.observed = calls.map((call) => call.goal);
      result.networkGoals = GOALS.filter((goal) =>
        requests.some((request) => request.includes(goal)),
      );
      result.networkStatus = expected[scenario].every((goal) => result.networkGoals.includes(goal))
        ? 'PASS'
        : 'BLOCKED';
      if (result.status !== 'PASS' && !result.artifacts.screenshot) {
        result.pathAtError = safePath(page.url());
        if (!result.pageSnapshot) {
          const snapshot = await pageSnapshot(page).catch(() => null);
          if (snapshot)
            result.pageSnapshot = {
              path: snapshot.path,
              title: safeText(snapshot.title),
              buttons: snapshot.buttons.map((button) => ({
                text: safeText(button.text),
                disabled: button.disabled,
              })),
              alerts: snapshot.alerts.map(safeText),
              inputs: snapshot.inputs.map((input) => ({
                id: safeText(input.id),
                placeholder: safeText(input.placeholder),
                disabled: input.disabled,
              })),
            };
        }
        const artifactDir = path.join(__dirname, '..', 'results', RUN_ID);
        fs.mkdirSync(artifactDir, { recursive: true });
        const screenshot = path.join(artifactDir, `${userId}.png`);
        await page
          .screenshot({
            path: screenshot,
            mask: [
              page.locator(
                MODE === 'FULL'
                  ? 'input, textarea, [data-slot="drawer-content"]'
                  : 'input, textarea',
              ),
            ],
            animations: 'disabled',
            timeout: 5000,
          })
          .then(() => {
            result.artifacts.screenshot = screenshot;
          })
          .catch((cause) => {
            result.artifacts.screenshotError = safeText(cause.message);
          });
      }
    }
    result.pageviewRequests = requests.filter((request) =>
      request.includes(`/watch/${METRICA_COUNTER_ID}`),
    ).length;
    if (MODE === 'READ_ONLY') {
      if (result.status !== 'PASS') {
        const artifactDir = path.join(__dirname, '..', 'results', RUN_ID);
        fs.mkdirSync(artifactDir, { recursive: true });
        const trace = path.join(artifactDir, `${userId}.zip`);
        await context.tracing
          .stop({ path: trace })
          .then(() => {
            result.artifacts.trace = trace;
          })
          .catch(() => {});
      } else await context.tracing.stop().catch(() => {});
    }
    result.durationMs = Date.now() - startedAt;
    await context.close();
  }
  return result;
}

async function main() {
  requireSafeConfig();
  const runStartedAt = Date.now();
  const plan = makePlan();
  if (PLAN_ONLY) {
    console.log(
      JSON.stringify(
        {
          mode: MODE,
          users: plan.length,
          scenarios: plan.reduce((out, scenario) => {
            out[scenario] = (out[scenario] || 0) + 1;
            return out;
          }, {}),
          expectedUniqueGoalUsers: Object.fromEntries(
            GOALS.map((goal) => [
              goal,
              plan.filter((scenario) => expected[scenario].includes(goal)).length,
            ]),
          ),
        },
        null,
        2,
      ),
    );
    return;
  }
  const accounts = loadBookingAccounts(plan);
  let bookingIndex = 0;
  const tasks = plan.map((scenario, index) => ({
    scenario,
    index: index + PILOT_INDEX_OFFSET,
    account: scenario === 'S06' || scenario === 'S07' ? accounts[bookingIndex++] : undefined,
  }));
  const browser = await chromium.launch({
    headless: HEADLESS,
    executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE || undefined,
  });
  try {
    const results = [];
    // The first planned user validates the deployed counter; no extra preflight visit is generated.
    results.push(await runUser(browser, tasks[0].scenario, tasks[0].index, tasks[0].account));
    const preflightFailed =
      !results[0].clientId || !results[0].pageview || results[0].status !== 'PASS';
    let cursor = 1;
    await Promise.all(
      Array.from(
        { length: preflightFailed ? 0 : Math.min(CONCURRENCY, tasks.length - 1) },
        async () => {
          while (cursor < tasks.length) {
            const task = tasks[cursor++];
            results.push(await runUser(browser, task.scenario, task.index, task.account));
          }
        },
      ),
    );
    results.sort((a, b) => a.userId.localeCompare(b.userId));
    const ids = results.map((result) => result.clientId).filter(Boolean);
    const duplicateClientIds = ids.length !== new Set(ids).size;
    const summary = {
      runId: RUN_ID,
      baseUrl: BASE_URL,
      counterId: METRICA_COUNTER_ID,
      mode: MODE,
      planned: plan.reduce((out, scenario) => {
        out[scenario] = (out[scenario] || 0) + 1;
        return out;
      }, {}),
      targetDistribution: plannedDistribution(),
      executed: results.length,
      durationMs: Date.now() - runStartedAt,
      uniqueClientIds: new Set(ids).size,
      duplicateClientIds,
      uniqueGoalUsers: Object.fromEntries(
        GOALS.map((goal) => [
          goal,
          results.filter((result) => result.observed.includes(goal)).length,
        ]),
      ),
      goalCalls: Object.fromEntries(
        GOALS.map((goal) => [
          goal,
          results.reduce(
            (total, result) => total + result.observed.filter((item) => item === goal).length,
            0,
          ),
        ]),
      ),
      pageviewRequests: results.reduce((total, result) => total + result.pageviewRequests, 0),
      visitsInMetricaReports: 'PENDING_REPORT',
      errorReasons: results.reduce((out, result) => {
        if (result.status !== 'PASS') {
          const reason = result.errorCategory || result.error || 'unknown';
          out[reason] = (out[reason] || 0) + 1;
        }
        return out;
      }, {}),
      scenarioStatuses: results.reduce((out, result) => {
        out[result.scenario] ||= {};
        out[result.scenario][result.status] = (out[result.scenario][result.status] || 0) + 1;
        return out;
      }, {}),
      results,
    };
    const outputDir = path.join(__dirname, '..', 'results');
    fs.mkdirSync(outputDir, { recursive: true });
    const output = path.join(outputDir, `${RUN_ID}.json`);
    fs.writeFileSync(output, JSON.stringify(summary, null, 2));
    console.log(
      JSON.stringify(
        {
          output,
          executed: summary.executed,
          uniqueClientIds: summary.uniqueClientIds,
          duplicateClientIds,
          uniqueGoalUsers: summary.uniqueGoalUsers,
          statuses: results.reduce((out, result) => {
            out[result.status] = (out[result.status] || 0) + 1;
            return out;
          }, {}),
        },
        null,
        2,
      ),
    );
    if (duplicateClientIds || results.some((result) => result.status !== 'PASS'))
      process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
