const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('../synthetic/node_modules/playwright');

const app = path.join(__dirname, '../sklon-user-app');
const port = 43991;
const base = `http://127.0.0.1:${port}`;

async function waitForServer(process) {
  for (let i = 0; i < 80; i++) {
    if (process.exitCode !== null) throw new Error('Local Next server exited');
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch { /* server is starting */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Local Next server did not start');
}

test('manual mode is visible, persists within the tab, switches off, and is absent in an independent tab',
  { timeout: 60000 }, async () => {
    const server = spawn(process.execPath,
      [path.join(app, '../node_modules/next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(port)],
      { cwd: app, stdio: 'ignore' });
    let browser;
    try {
      await waitForServer(server);
      browser = await chromium.launch({ headless: true });
      const context = await browser.newContext();
      await context.route('**/*', (route) => {
        const url = new URL(route.request().url());
        if (url.origin === base) return route.continue();
        return route.abort(); // no requests to the active site, API, or Metrica
      });
      const page = await context.newPage();
      await page.goto(`${base}/client?sklon_test=on`);
      await page.getByText('Ручной тестовый режим включён').waitFor();
      assert.equal(await page.evaluate(() => JSON.parse(sessionStorage.getItem('sklon_test_traffic')).type), 'manual_test');
      await page.reload();
      await page.getByText('Ручной тестовый режим включён').waitFor();
      await page.goto(`${base}/client/search/instructors`);
      await page.getByText('Ручной тестовый режим включён').waitFor();
      const newTab = await context.newPage();
      await newTab.goto(`${base}/client`);
      assert.equal(await newTab.getByText('Ручной тестовый режим включён').count(), 0);
      await page.getByRole('button', { name: 'Выключить' }).click();
      await page.waitForFunction(() => sessionStorage.getItem('sklon_test_traffic') === null);
      assert.equal(await page.getByText('Ручной тестовый режим включён').count(), 0);
      await context.close();
    } finally {
      await browser?.close();
      server.kill('SIGTERM');
    }
  });
