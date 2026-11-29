// A fair visitor's journey: starts at the welcome screen and completes all 15 missions using only
// the UI (clicks and typing), on desktop and on a phone.
const { test, expect } = require('@playwright/test');
const { trackErrors, open, adminNav, missionCount } = require('./helpers');

test('visitor completes all 15 missions through the UI', async ({ page }) => {
  const err = trackErrors(page);
  await open(page);

  // ---------- Admin ----------
  await page.locator('.q-btn[data-enter="admin"]').click();
  await expect(page.locator('#page-dashboard')).toBeVisible();
  await expect(page).toHaveURL(/#admin$/);

  const bots = await page.locator('#chat-log .bubble.bot').count();                   // a1 assistant
  await page.locator('#chat-suggest [data-q]').first().click();
  await expect(page.locator('#chat-log .bubble.bot')).toHaveCount(bots + 1);

  await adminNav(page, 'alunos');                                                      // a2 profile
  await page.locator('#tw-alunos tbody .link-btn').first().click();
  await expect(page.locator('#drawer-perfil .drawer')).toBeVisible();
  await page.locator('[data-close-drawer="drawer-perfil"]').click();

  await adminNav(page, 'funil');                                                       // a3 sales funnel
  await page.locator('#kanban button[onclick^="moveLead"]').first().click();

  await adminNav(page, 'pagamentos');                                                  // a4 payment
  await page.locator('#tw-pagamentos tbody button', { hasText: 'Confirmar' }).first().click();
  await page.locator('#co-confirm-btn').click();
  await expect(page.locator('#modal-checkout')).toBeHidden();

  await adminNav(page, 'acesso');                                                      // a5 turnstile
  await page.locator('#page-acesso .head-actions .btn-primary').click();
  await page.locator('#fm-ok').click();
  await expect(page.locator('#access-feed')).toContainText(/Liberado|Bloqueado/);

  await adminNav(page, 'alunos');                                                      // a6 new student
  await page.locator('#page-alunos .head-actions .btn-primary').click();
  await page.fill('#na-nome', 'Beatriz Souza Lima');
  await page.fill('#na-cpf', '529.982.247-25');
  await page.fill('#na-nascimento', '2001-05-10');
  await page.fill('#na-email', 'beatriz.lima@email.com');
  await page.fill('#na-telefone', '(11) 98765-4321');
  await page.locator('#modal-novo-aluno .modal-foot .btn-primary').click();
  await expect(page.locator('#modal-novo-aluno')).toBeHidden();
  await expect(page.locator('#tw-alunos')).toContainText('Beatriz Souza Lima');
  await expect(missionCount(page)).toHaveText('6/15');
  await expect(page.locator('#modal-info')).toContainText('Você dominou a visão de Administrador');

  // ---------- Personal trainer (via the congratulations dialog) ----------
  await page.locator('#modal-info [data-enter="personal"]').click();
  await expect(page.locator('#view-personal')).toBeVisible();
  await page.locator('#pt-tabs [data-pt="alunos"]').click();                           // p1 student file
  await page.locator('#pt-alunos-list button.mcard').first().click();
  await expect(page.locator('#pt-page-perfil-aluno')).toBeVisible();

  await page.locator('#pt-tabs [data-pt="treinos"]').click();                          // p2 AI-suggested workout
  await page.locator('#pt-page-treinos .app-header .btn-primary').click();
  await page.selectOption('#pr-modelo', { index: 1 });
  await page.locator('#pr-ia-btn').click();
  await expect(page.locator('#pr-rows .dyn-row').first()).toBeVisible();
  await page.fill('#pr-nome', 'Treino C — Resistência');
  await page.locator('#modal-nova-prescricao .modal-foot .btn-primary').click();
  await expect(page.locator('#modal-nova-prescricao')).not.toHaveClass(/open/);

  await page.locator('#pt-tabs [data-pt="avaliacoes"]').click();                       // p3 assessment
  await page.locator('#pt-page-avaliacoes .app-header .btn-primary').click();
  await page.fill('#av-peso', '72.4');
  await page.fill('#av-altura', '1.76');
  await page.fill('#av-gordura', '18.5');
  await page.fill('#av-massa', '31.2');
  await expect(page.locator('#av-imc-preview')).toContainText('23');
  await page.locator('#modal-nova-avaliacao .modal-foot .btn-primary').click();
  await expect(page.locator('#modal-nova-avaliacao')).not.toHaveClass(/open/);

  await page.locator('#h-missions').click();                                           // p4 goal (via the "Ir" button)
  await page.locator('#missions-body [data-mgo="personal:p4"]').click();
  await page.locator('#pt-perfil-body button', { hasText: 'Nova meta' }).click();
  await page.fill('#mg-alvo', '20');
  await page.fill('#mg-data', '2027-03-01');
  await page.locator('#modal-nova-meta .modal-foot .btn-primary').click();
  await expect(page.locator('#modal-nova-meta')).not.toHaveClass(/open/);
  await expect(missionCount(page)).toHaveText('10/15');

  // ---------- Student ----------
  await expect(page.locator('#modal-info')).toContainText('Você dominou a visão de Personal Trainer');
  await page.locator('#modal-info [data-enter="aluno"]').click();
  await expect(page.locator('#view-aluno')).toBeVisible();
  await page.locator('#al-home button', { hasText: 'Registrar check-in' }).click();    // s1 check-in
  await expect(page.locator('#al-home .checkin-done')).toBeVisible();

  await page.locator('#al-tabs [data-al="aulas"]').click();                            // s2 class booking
  await page.locator('#al-aulas [data-book]', { hasText: 'Reservar vaga' }).first().click();

  await page.locator('#al-tabs [data-al="evolucao"]').click();                         // s3 progress
  await expect(page.locator('#al-page-evolucao')).toBeVisible();

  await page.locator('#al-tabs [data-al="conta"]').click();                            // s4 payment
  await page.locator('#al-conta button', { hasText: 'Pagar' }).first().click();
  await page.locator('#co-confirm-btn').click();
  await expect(page.locator('#modal-checkout')).not.toHaveClass(/open/);

  await page.locator('#al-page-conta [data-sec="clube"]').click();                     // s5 reward
  await page.locator('#al-conta [data-redeem]:not([disabled])').first().click();
  await page.locator('#cf-ok').click();

  await expect(missionCount(page)).toHaveText('15/15');
  await expect(page.locator('#modal-info')).toContainText('Demo completa!');
  err.expectNone();
});
