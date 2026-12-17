// Run with PLAYWRIGHT_MODULE pointing to an installed Playwright package if needed.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const baseUrl = process.env.BASE_URL || 'http://45.130.171.211/';
const expectedId = Number(process.env.METRICA_COUNTER_ID);
const readOnly = process.env.READ_ONLY_AUDIT === '1';

if (!readOnly && (!Number.isSafeInteger(expectedId) || expectedId <= 0 || new URL(baseUrl).origin !== 'http://45.130.171.211')) {
  throw new Error('Set METRICA_COUNTER_ID and use the approved test origin');
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE || undefined,
    headless: true,
  });
  try {
    const results = [];
    for (let index = 1; index <= (readOnly ? 1 : 2); index++) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const requests = [];
      page.on('request', (request) => {
        if (request.url().includes('mc.yandex.ru')) {
          const url = new URL(request.url());
          requests.push({ host: url.host, path: url.pathname, counter: url.searchParams.get('id') });
        }
      });
      let error = null;
      let clientId = null;
      try {
        await page.goto(new URL('/?_ym_debug=2', baseUrl).href, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await page.waitForTimeout(3000);
        const counters = await page.evaluate(() => {
          const scripts = [...document.scripts].map((script) => script.src);
          return scripts.filter((src) => src.includes('mc.yandex.ru/metrika/tag.js'));
        });
        const actualIds = counters.map((src) => new URL(src).searchParams.get('id'));
        if (!readOnly && !actualIds.includes(String(expectedId))) {
          throw new Error(`Expected test counter ${expectedId}; found ${actualIds.join(',') || 'none'}`);
        }
        clientId = await page.evaluate((id) => new Promise((resolve) => {
          if (typeof window.ym !== 'function' || !id) return resolve(null);
          window.ym(id, 'getClientID', resolve);
          setTimeout(() => resolve(null), 5000);
        }), readOnly ? Number(actualIds[0]) : expectedId);
        const pageviewObserved = requests.some((request) => request.path.startsWith(`/watch/${actualIds[0]}`));
        const status = actualIds.length === 1 && pageviewObserved && clientId ? 'PASS' : 'FAIL';
        results.push({ context: index, status, counterIds: actualIds, clientId, pageviewObserved, requests });
      } catch (cause) {
        error = cause.message;
        results.push({ context: index, status: 'BLOCKED', error, clientId, requests });
      } finally {
        await context.close();
      }
      if (error) break;
    }
    if (results.length === 2 && results[0].clientId && results[0].clientId === results[1].clientId) {
      results[1].status = 'FAIL';
      results[1].error = 'Independent contexts returned the same ClientID';
    }
    console.log(JSON.stringify(results, null, 2));
    if (results.some((result) => result.status !== 'PASS')) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
