const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://45.130.171.211/';
const METRICA_COUNTER_ID = Number(process.env.METRICA_COUNTER_ID);
const USERS = Number(process.env.USERS || 100);
const PILOT_USERS = Number(process.env.PILOT_USERS || 0);
const CONCURRENCY = Number(process.env.CONCURRENCY || 5);
const HEADLESS = process.env.HEADLESS !== 'false';
const ALLOW_TEST_BOOKINGS = process.env.ALLOW_TEST_BOOKINGS === 'true';
const PLAN_ONLY = process.env.PLAN_ONLY === '1';
const RUN_ID = process.env.RUN_ID || `run_${Date.now()}`;
const GOALS = ['search_started', 'lesson_selected', 'booking_started', 'booking_created', 'lesson_details_viewed'];
const plan100 = { S01: 10, S02: 20, S03: 20, S04: 20, S05: 10, S06: 10, S07: 10 };
const plan50 = { S01: 5, S02: 10, S03: 10, S04: 10, S05: 5, S06: 5, S07: 5 };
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
  if (!Number.isSafeInteger(CONCURRENCY) || CONCURRENCY < 1 || CONCURRENCY > 10) throw new Error('CONCURRENCY must be 1–10');
  if (!PLAN_ONLY && (!Number.isSafeInteger(METRICA_COUNTER_ID) || METRICA_COUNTER_ID <= 0 || new URL(BASE_URL).origin !== 'http://45.130.171.211')) {
    throw new Error('METRICA_COUNTER_ID and approved test BASE_URL are required');
  }
  if (!/^https?:$/.test(new URL(BASE_URL).protocol)) throw new Error('Invalid BASE_URL');
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(RUN_ID)) throw new Error('RUN_ID must contain only letters, digits, _ or -');
}

function makePlan() {
  if (PILOT_USERS === 1) return ['S01'];
  if (PILOT_USERS === 5) return ['S01', 'S02', 'S03', 'S04', 'S05'];
  return Object.entries(USERS === 50 ? plan50 : plan100).flatMap(([scenario, count]) => Array(count).fill(scenario));
}

function loadBookingAccounts(plan) {
  const needed = plan.filter((scenario) => scenario === 'S06' || scenario === 'S07').length;
  if (!needed || !ALLOW_TEST_BOOKINGS) return [];
  if (process.env.ISOLATED_BOOKING_DATA_CONFIRMED !== 'true') {
    throw new Error('ISOLATED_BOOKING_DATA_CONFIRMED=true is required for booking scenarios');
  }
  if (!process.env.TEST_ACCOUNTS_FILE) throw new Error('TEST_ACCOUNTS_FILE is required for booking scenarios');
  const accounts = JSON.parse(fs.readFileSync(process.env.TEST_ACCOUNTS_FILE, 'utf8'));
  if (!Array.isArray(accounts) || accounts.length < 25) throw new Error('At least 25 separate test accounts are required');
  if (new Set(accounts.map((account) => account.id)).size < 25 || new Set(accounts.map((account) => account.storageState)).size < 25) {
    throw new Error('At least 25 unique account IDs and storage states are required');
  }
  const selected = accounts.slice(0, needed);
  if (new Set(selected.map((account) => account.id)).size !== needed || new Set(selected.map((account) => account.storageState)).size !== needed) {
    throw new Error('Each booking user needs a distinct account and storage state');
  }
  for (const account of selected) {
    if (!account.id || !account.storageState || !fs.existsSync(account.storageState)) throw new Error('Test account storage state is missing');
  }
  const cookieSets = selected.map((account) => JSON.stringify(JSON.parse(fs.readFileSync(account.storageState, 'utf8')).cookies || []));
  const nonEmptyCookieSets = cookieSets.filter((value) => value !== '[]');
  if (new Set(nonEmptyCookieSets).size !== nonEmptyCookieSets.length) throw new Error('Booking accounts must not share the same cookies');
  return selected;
}

class Blocked extends Error {}

async function chooseSearchFilter(page, index) {
  const sportInput = page.getByPlaceholder('Вид спорта').first();
  await sportInput.click();
  const drawer = page.locator('[data-slot="drawer-content"]').last();
  const choices = drawer.getByRole('button').filter({ hasNotText: 'Сохранить' });
  const count = await choices.count();
  if (!count) throw new Blocked('No sport filter values are available');
  await choices.nth(index % count).click();
  await drawer.getByRole('button', { name: 'Сохранить' }).click();
}

async function startSearch(page, index) {
  await chooseSearchFilter(page, index);
  const search = page.locator('form').first().getByRole('button').last();
  if (!(await search.isEnabled())) throw new Blocked('Search button is unavailable');
  await search.click();
  await page.waitForURL(/\/client\/search\/instructors/, { timeout: 10000 });
  // Today may have no remaining one-hour slots; choose a future date through the UI.
  await page.getByRole('button', { name: /^\d{2}\.\d{2}$/ }).nth(2).click();
}

async function browseInstructors(page, index, compare) {
  const cards = page.locator('section article');
  await cards.first().waitFor({ timeout: 10000 }).catch(() => {});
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
  await page.waitForURL(/\/client\/\d+\/schedule/, { timeout: 10000 });
}

async function chooseOption(page, drawer, label, index) {
  const row = drawer.getByText(label, { exact: true }).first().locator('..');
  await row.getByRole('combobox').click();
  const options = page.getByRole('option');
  const count = await options.count();
  if (!count) throw new Blocked(`No option for ${label}`);
  await options.nth(index % count).click();
}

async function selectLesson(page, index) {
  const available = page.locator('button[data-status="available"]:not([disabled])');
  await available.first().waitFor({ timeout: 10000 }).catch(() => {});
  if (!(await available.count())) throw new Blocked('No available schedule slots');
  await available.nth(index % await available.count()).click();
  const drawer = page.locator('[data-slot="drawer-content"]').last();
  await drawer.getByText('Отредактируйте параметры занятий').waitFor();
  await chooseOption(page, drawer, 'Вид спорта', index);
  await chooseOption(page, drawer, 'Дата занятия', index);
  await chooseOption(page, drawer, 'Время начала', index);
  const participantRow = drawer.getByText(index % 2 === 0 ? 'Взрослые' : 'Дети', { exact: true }).locator('..').locator('..');
  if ((await participantRow.locator('span.w-4').first().textContent())?.trim() === '0') {
    await participantRow.getByRole('button').last().click();
  }
  const duration = drawer.getByText('Длительность занятия в часах').locator('..');
  const durations = duration.locator('button:not([disabled])');
  if (!(await durations.count())) throw new Blocked('No available lesson duration');
  await durations.nth(index % await durations.count()).click();
  const save = drawer.getByRole('button', { name: 'Сохранить занятия' });
  if (!(await save.isEnabled())) throw new Blocked('Selected lesson is not valid');
  await save.click();
}

async function startBooking(page) {
  await page.getByRole('button', { name: 'Продолжить', exact: true }).click();
  const venue = page.locator('[data-slot="drawer-content"]').last();
  await venue.getByRole('button', { name: 'Не указывать место встречи' }).click();
  await venue.getByRole('button', { name: 'Продолжить' }).click();
  await page.getByPlaceholder(/Введите ФИО/).waitFor({ timeout: 10000 });
}

async function createBooking(page) {
  const button = page.getByRole('button', { name: 'Создать предбронирование' });
  if (!(await button.isVisible()) || !(await button.isEnabled())) throw new Blocked('Safe authenticated booking control is unavailable');
  await button.click();
  await page.waitForURL(/\/client\?from=successOrder/, { timeout: 15000 });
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
  const result = { userId, scenario, expected: expected[scenario], observed: [], networkGoals: [], clientId: null, pageview: false, pageviewRequests: 0, spaPageview: null, networkStatus: 'BLOCKED', reportStatus: 'PENDING_REPORT', status: 'BLOCKED', error: null };
  const context = await browser.newContext(bookingAccount ? { storageState: bookingAccount.storageState } : {});
  const requests = [];
  let page;
  try {
    page = await context.newPage();
    page.on('request', (request) => { if (request.url().includes('mc.yandex.ru/')) requests.push(request.url()); });
    const url = new URL(BASE_URL);
    url.searchParams.set('traffic_type', 'synthetic');
    url.searchParams.set('run_id', RUN_ID);
    url.searchParams.set('scenario_id', scenario);
    url.searchParams.set('synthetic_user_id', userId);
    await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForURL(/\/client/, { timeout: 10000 });
    const consent = page.getByRole('button', { name: 'Принимаю условия' });
    if (await consent.isVisible().catch(() => false)) await consent.click();
    await page.waitForFunction((id) => !!document.querySelector(`script[src*="metrika/tag.js?id=${id}"]`), METRICA_COUNTER_ID, { timeout: 10000 });
    const counterIds = await page.locator('script[src*="metrika/tag.js"]').evaluateAll((nodes) => nodes.map((node) => new URL(node.src).searchParams.get('id')));
    if (counterIds.length !== 1 || counterIds[0] !== String(METRICA_COUNTER_ID)) throw new Blocked(`Unexpected counter: ${counterIds.join(',') || 'none'}`);
    result.clientId = await page.evaluate((id) => new Promise((resolve) => {
      if (typeof window.ym !== 'function') return resolve(null);
      window.ym(id, 'getClientID', resolve);
      setTimeout(() => resolve(null), 5000);
    }), METRICA_COUNTER_ID);
    for (let attempt = 0; attempt < 20 && !requests.some((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`)); attempt++) {
      await page.waitForTimeout(250);
    }
    result.pageview = requests.some((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`));
    if (!result.clientId || !result.pageview) throw new Blocked('ClientID or initial pageview not observed');
    await page.waitForFunction(() => {
      const saved = JSON.parse(sessionStorage.getItem('sklon_synthetic_traffic') || '{}');
      return saved.traffic_type === 'synthetic';
    }, null, { timeout: 5000 }).catch(() => { throw new Blocked('Deployed frontend does not persist synthetic traffic labels'); });
    await page.evaluate(() => {
      window.__sklonGoalCalls = [];
      const original = window.ym;
      const wrapped = function (...args) {
        if (args[1] === 'reachGoal') window.__sklonGoalCalls.push({ goal: args[2], params: args[3] });
        return original.apply(this, args);
      };
      Object.assign(wrapped, original);
      window.ym = wrapped;
    });
    const watchesBeforeActions = requests.filter((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`)).length;
    if (scenario !== 'S01') await startSearch(page, index);
    if (scenario !== 'S01') {
      await page.waitForTimeout(500);
      result.spaPageview = requests.filter((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`)).length > watchesBeforeActions;
    }
    if (scenario === 'S03') await browseInstructors(page, index, true);
    if (['S04', 'S05', 'S06', 'S07'].includes(scenario)) {
      await browseInstructors(page, index, false);
      await selectLesson(page, index);
    }
    if (['S05', 'S06', 'S07'].includes(scenario)) await startBooking(page);
    if (['S06', 'S07'].includes(scenario)) {
      if (!ALLOW_TEST_BOOKINGS || !bookingAccount) throw new Blocked('Test booking disabled or distinct test account unavailable');
      await createBooking(page);
    }
    if (scenario === 'S07') await viewOwnLesson(page);
    await page.waitForTimeout(1000);
    result.status = 'PASS';
    result.observed = await page.evaluate(() => window.__sklonGoalCalls || []);
    const calls = result.observed;
    result.observed = calls.map((call) => call.goal);
    result.networkGoals = GOALS.filter((goal) => requests.some((request) => request.includes(goal)));
    result.networkStatus = expected[scenario].every((goal) => result.networkGoals.includes(goal)) ? 'PASS' : 'BLOCKED';
    if (calls.some((call) => call.params?.traffic_type !== 'synthetic' || call.params?.run_id !== RUN_ID || call.params?.scenario_id !== scenario || call.params?.synthetic_user_id !== userId)) {
      result.status = 'FAIL'; result.error = 'Synthetic labels missing or incorrect';
    }
    if (calls.some((call) => Object.keys(call.params || {}).some((key) => !['traffic_type','run_id','scenario_id','synthetic_user_id','resort_id','school_id','instructor_id','sport','lesson_type','duration_minutes','participant_type','participants_count','tariff_id','amount','currency','action','booking_id'].includes(key)))) {
      result.status = 'FAIL'; result.error = 'Unexpected goal parameter';
    }
    if (calls.some((call) => /@|bearer|\b\d{10,}\b/i.test(JSON.stringify(call.params || {})))) {
      result.status = 'FAIL'; result.error = 'Possible personal data in goal parameters';
    }
    if (calls.some((call) => call.goal === 'booking_created' && !(Number.isSafeInteger(call.params?.booking_id) && call.params.booking_id > 0))) {
      result.status = 'FAIL'; result.error = 'booking_created without valid booking_id';
    }
    if (result.observed.some((goal) => !GOALS.includes(goal))) {
      result.status = 'FAIL'; result.error = 'Unexpected goal, including possible payment goal';
    }
    if (GOALS.some((goal) => result.observed.filter((item) => item === goal).length !== expected[scenario].filter((item) => item === goal).length)) {
      result.status = 'FAIL'; result.error = 'Goal calls differ from scenario or contain duplicates';
    }
    if (result.spaPageview === false) {
      result.status = 'BLOCKED'; result.error = 'SPA pageview network request not observed';
    }
    if (result.status === 'PASS' && result.networkStatus !== 'PASS') {
      result.status = 'BLOCKED'; result.error = 'Goal network request could not be verified';
    }
  } catch (error) {
    result.error = error.message;
    result.status = error instanceof Blocked ? 'BLOCKED' : 'FAIL';
  } finally {
    if (page) {
      const calls = await page.evaluate(() => window.__sklonGoalCalls || []).catch(() => []);
      result.observed = calls.map((call) => call.goal);
      result.networkGoals = GOALS.filter((goal) => requests.some((request) => request.includes(goal)));
      result.networkStatus = expected[scenario].every((goal) => result.networkGoals.includes(goal)) ? 'PASS' : 'BLOCKED';
    }
    result.pageviewRequests = requests.filter((request) => request.includes(`/watch/${METRICA_COUNTER_ID}`)).length;
    await context.close();
  }
  return result;
}

async function main() {
  requireSafeConfig();
  const plan = makePlan();
  if (PLAN_ONLY) {
    console.log(JSON.stringify({ users: plan.length, scenarios: plan.reduce((out, scenario) => { out[scenario] = (out[scenario] || 0) + 1; return out; }, {}), expectedUniqueGoalUsers: Object.fromEntries(GOALS.map((goal) => [goal, plan.filter((scenario) => expected[scenario].includes(goal)).length])) }, null, 2));
    return;
  }
  const accounts = loadBookingAccounts(plan);
  let bookingIndex = 0;
  const tasks = plan.map((scenario, index) => ({ scenario, index, account: scenario === 'S06' || scenario === 'S07' ? accounts[bookingIndex++] : undefined }));
  const browser = await chromium.launch({ headless: HEADLESS, executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE || undefined });
  try {
    const results = [];
    // The first planned user validates the deployed counter; no extra preflight visit is generated.
    results.push(await runUser(browser, tasks[0].scenario, tasks[0].index, tasks[0].account));
    const preflightFailed = !results[0].clientId || !results[0].pageview || results[0].status !== 'PASS';
    let cursor = 1;
    await Promise.all(Array.from({ length: preflightFailed ? 0 : Math.min(CONCURRENCY, tasks.length - 1) }, async () => {
      while (cursor < tasks.length) {
        const task = tasks[cursor++];
        results.push(await runUser(browser, task.scenario, task.index, task.account));
      }
    }));
    results.sort((a, b) => a.userId.localeCompare(b.userId));
    const ids = results.map((result) => result.clientId).filter(Boolean);
    const duplicateClientIds = ids.length !== new Set(ids).size;
    const summary = {
      runId: RUN_ID,
      baseUrl: BASE_URL,
      counterId: METRICA_COUNTER_ID,
      planned: Object.fromEntries(Object.entries(USERS === 50 ? plan50 : plan100)),
      executed: results.length,
      uniqueClientIds: new Set(ids).size,
      duplicateClientIds,
      uniqueGoalUsers: Object.fromEntries(GOALS.map((goal) => [goal, results.filter((result) => result.observed.includes(goal)).length])),
      goalCalls: Object.fromEntries(GOALS.map((goal) => [goal, results.reduce((total, result) => total + result.observed.filter((item) => item === goal).length, 0)])),
      pageviewRequests: results.reduce((total, result) => total + result.pageviewRequests, 0),
      visitsInMetricaReports: 'PENDING_REPORT',
      results,
    };
    const outputDir = path.join(__dirname, '..', 'results');
    fs.mkdirSync(outputDir, { recursive: true });
    const output = path.join(outputDir, `${RUN_ID}.json`);
    fs.writeFileSync(output, JSON.stringify(summary, null, 2));
    console.log(JSON.stringify({ output, executed: summary.executed, uniqueClientIds: summary.uniqueClientIds, duplicateClientIds, uniqueGoalUsers: summary.uniqueGoalUsers, statuses: results.reduce((out, result) => { out[result.status] = (out[result.status] || 0) + 1; return out; }, {}) }, null, 2));
    if (duplicateClientIds || results.some((result) => result.status !== 'PASS')) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
