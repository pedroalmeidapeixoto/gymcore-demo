/* ==================================================================================
   INIT
   ================================================================================== */
function refreshAll(){
  renderNavCounts(); renderKpis(); renderAttention(); renderRevenue(); renderDonut(); renderTrainerBars(); renderRecentActivity(); renderChips(); renderPagSummary();
  Object.keys(TBL).forEach(renderTable); renderModulesV3(); renderNotifs();
  renderPtHome(); renderPtAlunos(); renderPtTreinos(); renderPtAvaliacoes(); renderPtPerfil();
  renderAlunoHome(); renderAlunoAulas(); renderAlunoTreinos(); renderAlunoEvolucao(); renderAlunoConta();
  if($('drawer-perfil').classList.contains('open')) renderAlunoDrawer();
  if($('drawer-personal').classList.contains('open')) renderPersonalDrawer();
}
hydrateIcons(); initTables(); initTablesV3(); renderLogins(); refreshAll();
applyTheme(load('gymcore-theme')||'auto'); renderMissionViews(); renderQr(); kioskArm();
if(matchMedia('(max-width:760px)').matches) $('admin-global-search').placeholder='Buscar aluno ou personal';
// Persona from the URL (#admin, #personal, #aluno): on load, on manual hash edits and on back/forward.
function routeFromUrl(){ const h=location.hash.replace('#',''); const p=PERSONA_LABEL[h]?h:'inicio'; if(p!==curPersona) enterPersona(p,{silent:true,fromUrl:true}); }
window.addEventListener('hashchange',routeFromUrl);
window.addEventListener('popstate',routeFromUrl);
routeFromUrl();
