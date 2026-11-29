// Monkey crawler: opens every screen and clicks EVERY visible button, confirming the dialogs that
// show up and sometimes hitting "Desfazer" (undo). Fails if any click throws a JavaScript error —
// the safety net for the fair visitor who clicks on everything.
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

test.skip(({ isMobile }) => isMobile, 'the crawler runs on desktop; phones are covered by the journey and layout specs');

/** Runs inside the page. `targets`: [{label, root, prep}] — prep is code that restores the screen. */
async function crawl(page, targets) {
  return page.evaluate(async (targets) => {
    const errs = [];
    let last = '(start)';
    const onErr = e => errs.push(`${last} → ${e.message || e.reason}`);
    window.addEventListener('error', onErr);
    window.addEventListener('unhandledrejection', onErr);
    const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));
    const deny = b => b.closest('#harness') || /logout|resetDemo/.test(b.getAttribute('onclick') || '') || b.id === 'ms-reset' || b.id === 'kw-stay';
    const visible = b => !!(b.offsetWidth || b.offsetHeight || b.getClientRects().length) && !b.disabled;
    // A button is identified by WHAT it does, not where it sits: every click re-renders the screen and
    // shifts positions, so index-based crawling skipped buttons. Each distinct action is clicked once.
    const sig = b => b.getAttribute('onclick')
      || [...b.attributes].filter(a => a.name.startsWith('data-')).map(a => `${a.name}=${a.value}`).join('&')
      || b.id || `${b.getAttribute('aria-label') || ''}|${b.textContent.trim()}`;
    let clicks = 0, step = 0;
    for (const t of targets) {
      const prep = new Function(t.prep);
      const seen = new Set();
      for (let guard = 0; guard < 250; guard++) {
        try { closeAllLayers(); prep(); } catch (e) { errs.push(`${t.label} (setup) → ${e.message}`); break; }
        await tick();
        const b = [...document.querySelectorAll(`${t.root} button`)].find(x => visible(x) && !deny(x) && !seen.has(sig(x)));
        if (!b) break;
        seen.add(sig(b));
        last = `${t.label} › ${(b.getAttribute('aria-label') || b.textContent || b.className).trim().replace(/\s+/g, ' ').slice(0, 50)}`;
        b.click(); clicks++; step++;
        await tick(5);
        if (document.getElementById('modal-confirm').classList.contains('open')) { last += ' › confirm'; document.getElementById('cf-ok').click(); await tick(5); }
        if (document.getElementById('modal-form').classList.contains('open')) { last += ' › save'; document.getElementById('fm-ok').click(); await tick(5); }
        if (step % 3 === 0) { const u = document.querySelector('#toast-wrap .toast-undo'); if (u) { last += ' › undo'; u.click(); await tick(); } }
      }
    }
    closeAllLayers();
    window.removeEventListener('error', onErr);
    window.removeEventListener('unhandledrejection', onErr);
    return { errs, clicks };
  }, targets);
}

async function run(page, targets, minClicks) {
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  const { errs, clicks } = await crawl(page, targets);
  expect([...errs, ...pageErrors], [...errs, ...pageErrors].join('\n')).toEqual([]);
  expect(clicks).toBeGreaterThan(minClicks);
}

const ADMIN_PAGES = ['dashboard', 'alunos', 'personais', 'vinculos', 'funil', 'aulas', 'acesso', 'retencao', 'planos', 'matriculas',
  'pagamentos', 'caixa', 'comunicacao', 'recompensas', 'exercicios', 'modalidades', 'relatorios', 'rede', 'integracoes', 'historico'];

test('admin: every panel page', async ({ page }) => {
  await open(page, 'admin');
  await run(page, ADMIN_PAGES.map(id => ({ label: `admin/${id}`, root: `#page-${id}`, prep: `enterPersona('admin',{silent:true}); setAdminPage('${id}');` })), 150);
});

test('admin: communication tabs and every report', async ({ page }) => {
  await open(page, 'admin');
  const com = ['comunicados', 'automacoes', 'modelos', 'envios'].map(tab => ({ label: `comunicação/${tab}`, root: '#page-comunicacao', prep: `enterPersona('admin',{silent:true}); setAdminPage('comunicacao'); state.comTab='${tab}'; renderComunicacao();` }));
  const reps = await page.evaluate(() => REPORTS.map(r => r.id));
  const rel = reps.map(id => ({ label: `relatório/${id}`, root: '#rep-view', prep: `enterPersona('admin',{silent:true}); setAdminPage('relatorios'); state.repId='${id}'; renderRelatorios();` }));
  await run(page, [...com, ...rel], 20);
});

test('admin: every student profile (all tabs) and every trainer', async ({ page }) => {
  await open(page, 'admin');
  const { alunos, tabs, personais } = await page.evaluate(() => ({ alunos: DB.students.map(s => s.id), tabs: PROFILE_TABS.map(t => t[0]), personais: DB.trainers.map(t => t.id) }));
  const targets = [];
  for (const id of alunos) for (const tab of tabs) targets.push({ label: `perfil ${id}/${tab}`, root: '#drawer-perfil', prep: `enterPersona('admin',{silent:true}); openAlunoDrawer('${id}','${tab}');` });
  for (const id of personais) targets.push({ label: `personal ${id}`, root: '#drawer-personal', prep: `enterPersona('admin',{silent:true}); openPersonalDrawer('${id}');` });
  await run(page, targets, 100);
});

test('admin: create forms opened and submitted empty', async ({ page }) => {
  await open(page, 'admin');
  const forms = ['NovoAluno', 'NovoPersonal', 'NovoVinculo', 'NovoPlano', 'NovaMatricula', 'NovoExercicio', 'NovaModalidade'];
  const ids = { NovoAluno: 'modal-novo-aluno', NovoPersonal: 'modal-novo-personal', NovoVinculo: 'modal-novo-vinculo', NovoPlano: 'modal-novo-plano', NovaMatricula: 'modal-nova-matricula', NovoExercicio: 'modal-novo-exercicio', NovaModalidade: 'modal-nova-modalidade' };
  await run(page, forms.map(f => ({ label: `form ${f}`, root: `#${ids[f]} .modal-foot`, prep: `enterPersona('admin',{silent:true}); open${f}();` })), 10);
});

test('trainer: every screen and every student file', async ({ page }) => {
  await open(page, 'personal');
  const { alunos, tabs } = await page.evaluate(() => ({ alunos: ptStudents().map(s => s.id), tabs: PT_PROFILE_TABS.map(t => t[0]) }));
  const targets = ['inicio', 'alunos', 'avaliacoes', 'perfil'].map(p => ({ label: `personal/${p}`, root: `#pt-page-${p}`, prep: `enterPersona('personal',{silent:true}); ptGoTo('${p}');` }));
  targets.push(...['presc', 'cat'].map(seg => ({ label: `personal/treinos/${seg}`, root: '#pt-page-treinos', prep: `enterPersona('personal',{silent:true}); ptGoTo('treinos'); state.ptSeg='${seg}'; renderPtTreinos();` })));
  for (const id of alunos) for (const tab of tabs) targets.push({ label: `ficha ${id}/${tab}`, root: '#pt-page-perfil-aluno', prep: `enterPersona('personal',{silent:true}); RAW.openPtPerfil('${id}'); state.ptProfTab='${tab}'; renderPtPerfil();` });
  targets.push({ label: 'nova prescrição', root: '#modal-nova-prescricao', prep: `enterPersona('personal',{silent:true}); openNovaPrescricao();` });
  targets.push({ label: 'nova avaliação', root: '#modal-nova-avaliacao', prep: `enterPersona('personal',{silent:true}); openNovaAvaliacao();` });
  await run(page, targets, 80);
});

for (const inad of [false, true]) {
  test(`student: every screen${inad ? ' (overdue scenario)' : ''}`, async ({ page }) => {
    await open(page, 'aluno');
    if (inad) await page.evaluate(() => { const c = document.getElementById('sim-inadimplente'); c.checked = true; c.dispatchEvent(new Event('change')); });
    const targets = ['inicio', 'treinos', 'aulas', 'evolucao'].map(p => ({ label: `aluno/${p}`, root: `#al-page-${p}`, prep: `enterPersona('aluno',{silent:true}); alGoTo('${p}');` }));
    targets.push(...['fin', 'clube', 'perfil'].map(sec => ({ label: `aluno/conta/${sec}`, root: '#al-page-conta', prep: `enterPersona('aluno',{silent:true}); alConta('${sec}');` })));
    await run(page, targets, 30);
  });
}

test('welcome screen and missions panel', async ({ page }) => {
  await open(page);
  await run(page, [
    { label: 'missões', root: '#modal-missions .modal-body', prep: `enterPersona('inicio'); openMissions();` },
  ], 10);
});
