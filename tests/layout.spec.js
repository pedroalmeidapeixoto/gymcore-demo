// Layout: nothing overflows the viewport, the top bar never overlaps itself, and real phones get the
// app full-screen (without the fake device frame).
const { test, expect } = require('@playwright/test');
const { trackErrors, open, persona } = require('./helpers');

const overflow = page => page.evaluate(() => {
  const w = document.documentElement.clientWidth;
  const offenders = [...document.querySelectorAll('body *')]
    .filter(el => { const r = el.getBoundingClientRect(); return r.width && getComputedStyle(el).position !== 'fixed' && r.right > w + 1 && !el.closest('.table-wrap,.kanban,.tab-strip,.seg,.day-tabs,.filter-chips,.drawer-overlay,.overlay,.sb-nav,#admin-sidebar,#toast-wrap'); })
    .slice(0, 5).map(el => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${[...el.classList].join('.')}`);
  return { scroll: document.documentElement.scrollWidth - w, offenders };
});

for (const view of ['inicio', 'admin', 'personal', 'aluno']) {
  test(`no horizontal scroll: ${view}`, async ({ page }) => {
    const err = trackErrors(page);
    await open(page, view === 'inicio' ? '' : view);
    const o = await overflow(page);
    expect(o.scroll, `overflowing elements: ${o.offenders.join(', ')}`).toBeLessThanOrEqual(0);
    err.expectNone();
  });
}

test('top bar: persona switch never overlaps the buttons, at several widths', async ({ page }) => {
  for (const width of [320, 360, 375, 414, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page, 'admin');
    const box = await page.evaluate(() => {
      const r = s => document.querySelector(s).getBoundingClientRect();
      return { sw: r('.h-switch').right, sl: r('.h-switch').left, brand: r('.h-brand').right, act: r('.h-actions').left, end: r('.h-actions').right, w: innerWidth };
    });
    expect(box.sw, `width ${width}`).toBeLessThanOrEqual(box.act);
    expect(box.brand, `width ${width}`).toBeLessThanOrEqual(box.sl);
    expect(box.end, `width ${width}`).toBeLessThanOrEqual(box.w);
  }
});

test.describe('phone', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone only');

  test('trainer and student apps fill the whole screen', async ({ page }) => {
    for (const p of ['personal', 'aluno']) {
      await open(page, p);
      const s = await page.evaluate(id => { const ph = document.querySelector(`#phone-${id}`); const cs = getComputedStyle(ph); return { w: ph.getBoundingClientRect().width, vw: innerWidth, border: cs.borderTopWidth, notch: getComputedStyle(ph.querySelector('.phone-notch')).display }; }, p);
      expect(s.w).toBe(s.vw);
      expect(s.border).toBe('0px');
      expect(s.notch).toBe('none');
      await expect(page.locator(`#${p === 'personal' ? 'pt' : 'al'}-tabs`)).toBeInViewport();
    }
  });

  test('admin menu opens, navigates and closes', async ({ page }) => {
    await open(page, 'admin');
    await expect(page.locator('#admin-sidebar')).not.toBeInViewport();
    await page.locator('#sb-toggle').click();
    await expect(page.locator('#admin-sidebar')).toBeInViewport();
    await page.locator('#admin-nav [data-page="planos"]').click();
    await expect(page.locator('#page-planos')).toBeVisible();
    await expect(page.locator('#admin-sidebar')).not.toBeInViewport();
    await page.locator('#sb-toggle').click();
    const vw = page.viewportSize().width;
    await page.locator('#sb-scrim').click({ position: { x: vw - 12, y: 300 } }); // tap outside the menu
    await expect(page.locator('#admin-sidebar')).not.toBeInViewport();
    await page.locator('#sb-toggle').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#admin-sidebar')).not.toBeInViewport();
  });

  test('switching persona closes the admin menu', async ({ page }) => {
    await open(page, 'admin');
    await page.locator('#sb-toggle').click();
    await persona(page, 'aluno');
    await persona(page, 'admin');
    await expect(page.locator('#admin-sidebar')).not.toBeInViewport();
  });
});

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  test('mission side panel shows next to the phone', async ({ page }) => {
    await open(page, 'aluno');
    await expect(page.locator('#aside-aluno')).toBeVisible();
    await expect(page.locator('#aside-aluno .ms-item')).toHaveCount(5);
    const ph = await page.locator('#phone-aluno').boundingBox();
    expect(ph.y + ph.height).toBeLessThanOrEqual(800 + 1); // the phone fits a laptop screen
  });
});
