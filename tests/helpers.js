// Shared test helpers.
const { expect } = require('@playwright/test');

/** Collects every uncaught JS error and console.error on the page. */
function trackErrors(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/net::ERR_|Failed to load resource|fonts\.(googleapis|gstatic)/.test(t)) return; // external network (fonts) is not a demo bug
    errors.push(`console.error: ${t}`);
  });
  return {
    errors,
    expectNone: () => expect(errors, errors.join('\n')).toEqual([]),
  };
}

/** Opens the demo from scratch (clean state). */
async function open(page, hash = '') {
  await page.goto('/' + (hash ? '#' + hash : ''));
  await expect(page.locator('#harness')).toBeVisible();
}

/** Switches persona through the top bar. */
async function persona(page, p) {
  await page.locator(`#harness [data-persona="${p}"]`).click();
  await expect(page.locator(`#view-${p}`)).toBeVisible();
}

/** Navigates the admin panel (opens the hamburger menu on phones). */
async function adminNav(page, id) {
  const toggle = page.locator('#sb-toggle');
  if (await toggle.isVisible()) await toggle.click();
  await page.locator(`#admin-nav [data-page="${id}"]`).click();
  await expect(page.locator(`#page-${id}`)).toBeVisible();
}

const missionCount = page => page.locator('#h-mission-count');

module.exports = { trackErrors, open, persona, adminNav, missionCount };
