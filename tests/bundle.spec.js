// The offline single-file build must work when opened straight from disk (file://).
const { test, expect } = require('@playwright/test');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { trackErrors, missionCount } = require('./helpers');

const file = path.join(__dirname, '..', 'dist', 'gymcore-demo.html');

test.beforeAll(() => { execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'bundle.mjs')]); });

test('offline bundle opens from disk and works', async ({ page }) => {
  const err = trackErrors(page);
  await page.goto(pathToFileURL(file).href);
  await expect(page.locator('#view-inicio')).toBeVisible();
  await page.locator('.q-btn[data-enter="aluno"]').click();
  await page.locator('#al-home button', { hasText: 'Registrar check-in' }).click();
  await expect(missionCount(page)).toHaveText('1/15');
  await page.locator('#harness [data-persona="admin"]').click();
  await expect(page.locator('#page-dashboard')).toBeVisible();
  err.expectNone();
});
