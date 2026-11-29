// Presentation features: welcome screen, deep links, reset, theme, kiosk mode and QR code.
const { test, expect } = require('@playwright/test');
const { trackErrors, open, persona, missionCount } = require('./helpers');

test('welcome screen loads cleanly and leads to every persona', async ({ page }) => {
  const err = trackErrors(page);
  await open(page);
  await expect(page).toHaveTitle('GymCore — Demo interativa');
  await expect(page.locator('#view-inicio')).toBeVisible();
  await expect(missionCount(page)).toHaveText('0/15');
  for (const p of ['admin', 'personal', 'aluno']) {
    await page.locator('#h-home').click();
    await page.locator(`.pc-card[data-enter="${p}"]`).click();
    await expect(page.locator(`#view-${p}`)).toBeVisible();
    await expect(page.locator(`#view-${p} .login-shell`)).toBeHidden(); // lands already signed in
    await expect(page).toHaveURL(new RegExp(`#${p}$`));
  }
  err.expectNone();
});

for (const p of ['admin', 'personal', 'aluno']) {
  test(`deep link #${p} opens the persona signed in`, async ({ page }) => {
    const err = trackErrors(page);
    await open(page, p);
    await expect(page.locator(`#view-${p}`)).toBeVisible();
    await expect(page.locator(`#harness [data-persona="${p}"]`)).toHaveAttribute('aria-pressed', 'true');
    err.expectNone();
  });
}

test('editing the #persona in the URL while the page is open switches persona', async ({ page }) => {
  await open(page, 'personal');
  await page.evaluate(() => { location.hash = 'aluno'; });
  await expect(page.locator('#view-aluno')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#view-personal')).toBeVisible();
});

test('browser back goes to the previous persona, then to the welcome screen', async ({ page }) => {
  await open(page);
  await page.locator('.q-btn[data-enter="personal"]').click();
  await persona(page, 'aluno');
  await page.goBack();
  await expect(page.locator('#view-personal')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#view-inicio')).toBeVisible();
});

test('unknown persona in the URL falls back to the welcome screen', async ({ page }) => {
  await open(page, 'qualquercoisa');
  await expect(page.locator('#view-inicio')).toBeVisible();
});

test('logging out shows the login form, and the demo login works', async ({ page }) => {
  await open(page, 'personal');
  await page.locator('#pt-tabs [data-pt="perfil"]').click();
  await page.locator('#pt-page-perfil .btn-danger-ghost').click();
  await expect(page.locator('#login-personal')).toBeVisible();
  await page.fill('#lg-personal-pass', 'errada');
  await page.locator('#lf-personal button[type=submit]').click();
  await expect(page.locator('#lf-personal')).toContainText('incorretos');
  await page.fill('#lg-personal-pass', 'gymcore123');
  await page.locator('#lf-personal button[type=submit]').click();
  await expect(page.locator('#pt-page-inicio')).toBeVisible();
});

test('reset returns to the welcome screen and clears missions', async ({ page }) => {
  await open(page, 'aluno');
  await page.locator('#al-home button', { hasText: 'Registrar check-in' }).click();
  await expect(missionCount(page)).toHaveText('1/15');
  await page.locator('#h-missions').click();
  await page.locator('#ms-reset').click();
  await page.locator('#cf-ok').click();
  await expect(page.locator('#view-inicio')).toBeVisible();
  await expect(missionCount(page)).toHaveText('0/15');
  await expect(page).not.toHaveURL(/#/);
});

test('chosen theme survives a reload', async ({ page }) => {
  await open(page);
  await page.locator('#h-missions').click();
  await page.locator('[data-theme-opt="dark"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('#h-missions').click();
  await page.locator('[data-theme-opt="auto"]').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
});

test('a mission only counts for the persona it was done in', async ({ page }) => {
  await open(page, 'admin');
  await page.evaluate(() => openCheckout('pg2', 'admin'));
  await page.locator('#co-confirm-btn').click();
  await expect(missionCount(page)).toHaveText('1/15');
  await page.locator('#h-missions').click();
  await expect(page.locator('#missions-body')).toContainText('Administrador1 de 6');
  await expect(page.locator('#missions-body')).toContainText('Aluno0 de 5');
});

test('a turnstile check-in does not block the student check-in mission', async ({ page }) => {
  await open(page, 'admin');
  await page.evaluate(() => evalAccess(AL_ID, DB.devices.find(d => d.status === 'Online').nome, 'Facial'));
  await page.locator('#harness [data-persona="aluno"]').click();
  await expect(page.locator('#al-home .checkin-done')).toBeVisible();
  await page.locator('#h-missions').click();
  await expect(page.locator('#missions-body .ms-item.done', { hasText: 'Faça o check-in de hoje' })).toBeVisible();
});

test('paying a monthly charge creates next month\'s, so the student always has a bill to pay', async ({ page }) => {
  await open(page, 'admin');
  const r = await page.evaluate(() => {
    openCheckout('pg2', 'admin'); document.getElementById('co-confirm-btn').click();      // admin pays Marina's Oct 1 charge
    const marina = DB.payments.filter(p => p.alunoId === 's1').map(p => `${p.vencimento}:${p.status}`);
    const fim = { id: 'x', enrollmentId: 'e2', vencimento: '2027-01-31' };                // Jan 31 → Feb 28
    DB.payments.filter(p => p.enrollmentId === 'e2').forEach(p => p.status = 'Pago');
    DB.payments.push({ ...fim, alunoId: 's2', valor: 99.9, status: 'Pago' });
    const n = generateNextMonthlyCharge(byId(DB.enrollments, 'e2'), fim);
    const tri = generateNextMonthlyCharge(byId(DB.enrollments, 'e5'), { vencimento: '2026-10-15' }); // quarterly plan: nothing generated
    return { marina, fev: n && n.vencimento, tri };
  });
  expect(r.marina).toEqual(['2026-09-01:Pago', '2026-10-01:Pago', '2026-11-01:Pendente']);
  expect(r.fev).toBe('2027-02-28');
  expect(r.tri).toBeNull();
  await page.locator('#harness [data-persona="aluno"]').click();
  await page.locator('#al-tabs [data-al="conta"]').click();
  await expect(page.locator('#al-conta button', { hasText: 'Pagar' }).first()).toBeVisible();
});

test('turnstile simulator does not default to the demo student', async ({ page }) => {
  await open(page, 'admin');
  await page.evaluate(() => openSimularAcesso());
  await expect(page.locator('#fm-aluno')).not.toHaveValue('s1');
});

test('kiosk mode warns after 2 idle minutes and resets', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?quiosque#aluno');
  await page.locator('#al-home button', { hasText: 'Registrar check-in' }).click();
  await page.clock.runFor(119_000);
  await expect(page.locator('#kiosk-warn')).not.toHaveClass(/open/);
  await page.clock.runFor(2_000);
  await expect(page.locator('#kiosk-warn')).toHaveClass(/open/);
  await page.locator('#kw-stay').click();                       // "Continuar explorando" cancels
  await expect(page.locator('#kiosk-warn')).not.toHaveClass(/open/);
  await expect(missionCount(page)).toHaveText('1/15');
  await page.clock.runFor(121_000 + 16_000);                    // nobody around: back to the start
  await expect(page.locator('#view-inicio')).toBeVisible();
  await expect(missionCount(page)).toHaveText('0/15');
  await expect(page).toHaveURL(/\?quiosque$/);                  // stays in kiosk mode
});

test('kiosk mode leaves an untouched welcome screen alone', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?quiosque');
  await page.clock.runFor(10 * 60_000);
  await expect(page.locator('#kiosk-warn')).not.toHaveClass(/open/);
});

test('QR code stays hidden on localhost (public URL only)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the QR code is desktop-only');
  await open(page);
  await expect(page.locator('#wl-qr')).toBeHidden();
});
