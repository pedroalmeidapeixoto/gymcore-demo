/* ==================================================================================
   V5 — PRESENTATION LAYER: welcome screen, persona switching, missions, kiosk mode, theme
   ================================================================================== */
/* Public URL of the demo. When set (or when served from github.io / vercel.app / netlify.app / pages.dev), the welcome screen shows a QR code. */
const PUBLIC_URL='';
const PERSONA_LABEL={admin:'Administrador',personal:'Personal Trainer',aluno:'Aluno'};
let curPersona='inicio';
const visited=new Set();

function closeAllLayers(){
  closePops(); closeAdminNav();
  document.querySelectorAll('.overlay.open').forEach(o=>closeModal(o.id));
  document.querySelectorAll('.drawer-overlay.open').forEach(d=>closeDrawer(d.id));
}
function enterPersona(p,opts={}){
  if(!opts.keepLayers) closeAllLayers();
  curPersona=p;
  document.querySelectorAll('#harness [data-persona]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.persona===p)));
  document.querySelectorAll('.persona-view').forEach(v=>v.classList.toggle('active',v.id==='view-'+p));
  if(p!=='inicio'){
    const c=LOGIN[p], v=$(c.view);
    if(v.classList.contains('logged-out')){ v.classList.remove('logged-out'); c.home(); if(!opts.silent) toast(`Você entrou como ${c.role}, com uma conta de demonstração.`,{type:'info'}); }
    // If the turnstile (admin panel) already checked Marina in today, the check-in mission must not get stuck.
    if(p==='aluno'){ const m=MISSIONS.aluno.find(x=>x.id==='s1'); if(m&&!msDone.has(m.id)&&m.ok()) setTimeout(()=>completeMission('aluno',m),600); }
    if(!visited.has(p)){ visited.add(p); if(visited.size===1) setTimeout(()=>{ toast('Dica: toque em Missões para ver o que testar neste perfil.',{type:'info',icon:'target'}); $('h-missions').classList.add('pulse'); },1400); }
  }
  // Every switch becomes a history entry, so the phone's back button returns to the previous persona
  // instead of leaving the demo. Switches that came from the URL itself do not add a duplicate entry.
  const url=p==='inicio'?location.pathname+location.search:'#'+p;
  if(!opts.fromUrl&&(location.hash.replace('#','')||'inicio')!==p){ try{ history.pushState(null,'',url); }catch(e){} }
  window.scrollTo(0,0); renderMissionViews();
}
document.querySelectorAll('#harness [data-persona]').forEach(b=>b.addEventListener('click',()=>enterPersona(b.dataset.persona)));
document.addEventListener('click',e=>{ const b=e.target.closest('[data-enter]'); if(b) enterPersona(b.dataset.enter); });
$('h-home').addEventListener('click',()=>enterPersona('inicio'));

/* ---- admin sidebar on phones (off-canvas) ---- */
function closeAdminNav(){ $('admin-app').classList.remove('nav-open'); $('sb-toggle').setAttribute('aria-expanded','false'); }
$('sb-toggle').addEventListener('click',()=>{ const o=!$('admin-app').classList.contains('nav-open'); $('admin-app').classList.toggle('nav-open',o); $('sb-toggle').setAttribute('aria-expanded',String(o)); });
$('sb-scrim').addEventListener('click',closeAdminNav);
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if($('kiosk-warn').classList.contains('open')) $('kw-stay').click();
  else if($('admin-app').classList.contains('nav-open')){ closeAdminNav(); $('sb-toggle').focus(); }
});
$('admin-nav').addEventListener('click',e=>{ if(e.target.closest('.sb-item')) closeAdminNav(); });

/* ---- reset ---- */
function askReset(){
  confirmAction({title:'Reiniciar a demonstração?',confirmLabel:'Reiniciar',body:'<p>Os dados voltam ao estado original, as missões são zeradas e você volta para a tela inicial.</p>',onConfirm:resetDemo});
}
function resetDemo(){ location.href=location.pathname+location.search; }
$('h-reset').addEventListener('click',askReset);
$('ms-reset').addEventListener('click',()=>{ closeModal('modal-missions'); askReset(); });

/* ---- theme ---- */
const THEME_ICON={auto:'moon',light:'sun',dark:'moon'};
function store(k,v){ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
function load(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function isDark(){ const t=document.documentElement.dataset.theme; return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches; }
function applyTheme(t){
  if(t==='light'||t==='dark') document.documentElement.dataset.theme=t; else delete document.documentElement.dataset.theme;
  store('gymcore-theme',t==='auto'?null:t);
  document.querySelectorAll('[data-theme-opt]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeOpt===(t||'auto'))));
  $('h-theme').innerHTML=icon(isDark()?'sun':'moon');
}
$('h-theme').addEventListener('click',()=>applyTheme(isDark()?'light':'dark'));
$('opt-theme').addEventListener('click',e=>{ const b=e.target.closest('[data-theme-opt]'); if(b) applyTheme(b.dataset.themeOpt); });

/* ---- missions: suggested tasks per persona, completed by hooking app functions and audit events ---- */
const RAW={};
const MISSIONS={
  admin:[
    {id:'a1',t:'Pergunte algo ao assistente de IA',d:'No Dashboard, toque numa pergunta sugerida.',go:()=>setAdminPage('dashboard'),fn:'askAssistant',ok:a=>String(a[0]||'').trim()!==''},
    {id:'a2',t:'Abra o perfil consolidado de um aluno',d:'Em Alunos, toque no nome de alguém.',go:()=>setAdminPage('alunos'),fn:'openAlunoDrawer'},
    {id:'a3',t:'Avance um lead no funil de vendas',d:'Mova um card para a próxima etapa.',go:()=>setAdminPage('funil'),fn:'moveLead'},
    {id:'a4',t:'Confirme um pagamento',d:'Escolha uma cobrança pendente e confirme por Pix ou cartão.',go:()=>goPagamentos('Pendente'),ev:'Pagamento confirmado'},
    {id:'a5',t:'Simule uma passagem na catraca',d:'Teste um aluno ativo e um inativo.',go:()=>{ setAdminPage('acesso'); openSimularAcesso(); },fn:'evalAccess'},
    {id:'a6',t:'Cadastre um novo aluno',d:'O formulário valida CPF, e-mail e telefone.',go:()=>{ setAdminPage('alunos'); openNovoAluno(); },ev:'Aluno cadastrado'},
  ],
  personal:[
    {id:'p1',t:'Abra a ficha de um aluno',d:'Veja saúde, treinos, avaliações e metas.',go:()=>ptGoTo('alunos'),fn:'openPtPerfil'},
    {id:'p2',t:'Crie um treino com sugestão de IA',d:'Escolha um objetivo e toque em “Sugerir com IA”.',go:()=>{ ptGoTo('treinos'); openNovaPrescricao(); },ev:'Nova prescrição de treino'},
    {id:'p3',t:'Registre uma avaliação física',d:'O IMC é calculado enquanto você digita.',go:()=>{ ptGoTo('avaliacoes'); openNovaAvaliacao(); },ev:'Avaliação física registrada'},
    {id:'p4',t:'Defina uma meta para um aluno',d:'O progresso vem da última avaliação.',go:()=>{ RAW.openPtPerfil(AL_ID); state.ptProfTab='metas'; renderPtPerfil(); },ev:'Meta cadastrada'},
  ],
  aluno:[
    {id:'s1',t:'Faça o check-in de hoje',d:'Na tela inicial do app.',go:()=>alGoTo('inicio'),fn:'doCheckin',ok:()=>DB.checkins[AL_ID].some(c=>c.d===TODAY_ISO)},
    {id:'s2',t:'Reserve uma aula',d:'Se lotar, você entra na lista de espera.',go:()=>alGoTo('aulas'),ev:'Reserva de aula'},
    {id:'s3',t:'Veja a sua evolução',d:'Peso, gordura e metas ao longo do tempo.',go:()=>alGoTo('evolucao'),fn:'alGoTo',ok:a=>a[0]==='evolucao'},
    {id:'s4',t:'Pague a mensalidade pelo app',d:'Pix ou cartão, com cobrança automática opcional.',go:()=>alConta('fin'),ev:'Pagamento confirmado'},
    {id:'s5',t:'Troque pontos por um prêmio',d:'No Clube, dentro de Conta.',go:()=>alConta('clube'),ev:'Prêmio resgatado'},
  ],
};
const MS_TOTAL=Object.values(MISSIONS).reduce((n,l)=>n+l.length,0);
const msDone=new Set();
const msDoneOf=p=>MISSIONS[p].filter(m=>msDone.has(m.id)).length;

function completeMission(p,m){
  if(msDone.has(m.id)) return;
  msDone.add(m.id); renderMissionViews();
  setTimeout(()=>toast(`Missão cumprida: ${m.t}`,{icon:'trophy'}),350);
  if(msDoneOf(p)===MISSIONS[p].length) setTimeout(()=>showPersonaDone(p),1300);
}
function hookFn(name,cb){
  const orig=window[name]; if(typeof orig!=='function') return; RAW[name]=orig;
  window[name]=function(...a){ const r=orig.apply(this,a); try{ cb(a,r); }catch(e){} return r; };
}
Object.entries(MISSIONS).forEach(([p,list])=>list.filter(m=>m.fn).forEach(m=>hookFn(m.fn,(a)=>{ if(curPersona===p&&(!m.ok||m.ok(a))) completeMission(p,m); })));
hookFn('logEvent',([evento])=>{ const list=MISSIONS[curPersona]; if(!list) return; list.filter(m=>m.ev===evento).forEach(m=>completeMission(curPersona,m)); });

function missionGroupHtml(p,compact){
  const list=MISSIONS[p], n=msDoneOf(p);
  return `<div class="ms-group">
    <div class="ms-head"><b>${compact?'Experimente':PERSONA_LABEL[p]}</b><span class="ms-n">${n} de ${list.length}</span></div>
    <div class="progress-track"><div class="progress-fill${n===list.length?' done':''}" style="width:${Math.round(n/list.length*100)}%"></div></div>
    ${list.map((m,i)=>{ const d=msDone.has(m.id); return `<div class="ms-item${d?' done':''}"><span class="ms-check">${d?icon('check'):i+1}</span><div class="ms-txt"><b>${m.t}</b><span>${m.d}</span></div>${d?'':`<button class="btn btn-secondary btn-sm" data-mgo="${p}:${m.id}" aria-label="Ir para: ${esc(m.t)}">Ir</button>`}</div>`; }).join('')}
  </div>`;
}
function renderMissionViews(){
  const done=msDone.size; $('h-mission-count').textContent=`${done}/${MS_TOTAL}`;
  const order=curPersona==='inicio'?['admin','personal','aluno']:[curPersona,...['admin','personal','aluno'].filter(x=>x!==curPersona)];
  $('missions-body').innerHTML=(curPersona==='inicio'?'<p style="color:var(--ink-muted); margin-bottom:16px;">Escolha uma missão e toque em <b>Ir</b>: a demo leva você até a tela certa.</p>':'')+order.map(p=>missionGroupHtml(p,false)).join('');
  $('aside-personal').innerHTML=missionGroupHtml('personal',true);
  $('aside-aluno').innerHTML=missionGroupHtml('aluno',true);
}
function openMissions(){ $('h-missions').classList.remove('pulse'); renderMissionViews(); openModal('modal-missions'); }
$('h-missions').addEventListener('click',openMissions);
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-mgo]'); if(!b) return;
  const [p,id]=b.dataset.mgo.split(':'); const m=MISSIONS[p].find(x=>x.id===id);
  closeAllLayers(); if(curPersona!==p) enterPersona(p,{silent:true}); m.go();
});
function showPersonaDone(p){
  if(document.querySelector('.overlay.open')) return; // never interrupt an open form
  const next=['admin','personal','aluno'].filter(x=>msDoneOf(x)<MISSIONS[x].length);
  const all=msDone.size===MS_TOTAL;
  openInfo(all?'Demo completa!':'Missões concluídas',`<div class="done-hero"><div class="trophy">${icon('trophy')}</div><h4>${all?'Você explorou o GymCore inteiro.':`Você dominou a visão de ${PERSONA_LABEL[p]}.`}</h4><p>${all?'Obrigado por testar! Ficou alguma dúvida? Pergunte ao autor do projeto.':'Que tal ver o mesmo sistema pelos olhos de outro perfil?'}</p>
    <div class="done-actions">${next.map(x=>`<button class="btn btn-primary btn-block" data-enter="${x}">Explorar como ${PERSONA_LABEL[x]}</button>`).join('')}${all?'<button class="btn btn-secondary btn-block" onclick="resetDemo()">Reiniciar para o próximo visitante</button>':''}</div></div>`);
}

/* ---- QR code (only when a public URL is known) ---- */
function publicUrl(){
  if(PUBLIC_URL) return PUBLIC_URL;
  if(/^https?:$/.test(location.protocol)&&/github\.io$|vercel\.app$|netlify\.app$|pages\.dev$/.test(location.hostname)) return location.origin+location.pathname;
  return '';
}
function renderQr(){
  const url=publicUrl(); if(!url) return;
  const sc=document.createElement('script'); sc.src='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
  sc.onload=()=>{ try{ const q=qrcode(0,'M'); q.addData(url); q.make(); $('wl-qr-box').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true}); $('wl-qr-url').textContent=url.replace(/^https?:\/\//,''); $('wl-qr').classList.add('on'); }catch(e){} };
  document.head.appendChild(sc);
}

/* ---- kiosk mode (booth computer): reset after inactivity ---- */
const KIOSK_IDLE=120, KIOSK_COUNT=15;
let kiosk=new URLSearchParams(location.search).has('quiosque')||load('gymcore-kiosk')==='1';
let idleT=null, countT=null;
function kioskArm(){
  clearTimeout(idleT); if(!kiosk) return;
  idleT=setTimeout(()=>{
    if(curPersona==='inicio'&&msDone.size===0) return kioskArm();
    let n=KIOSK_COUNT; $('kw-count').textContent=n; $('kiosk-warn').classList.add('open'); $('kw-stay').focus();
    countT=setInterval(()=>{ n--; $('kw-count').textContent=n; if(n<=0){ clearInterval(countT); resetDemo(); } },1000);
  },KIOSK_IDLE*1000);
}
function kioskActivity(){ if(!kiosk) return; if($('kiosk-warn').classList.contains('open')) return; kioskArm(); }
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>document.addEventListener(ev,kioskActivity,{passive:true}));
$('kw-stay').addEventListener('click',()=>{ clearInterval(countT); $('kiosk-warn').classList.remove('open'); kioskArm(); });
$('opt-kiosk').checked=kiosk;
$('opt-kiosk').addEventListener('change',e=>{ kiosk=e.target.checked; store('gymcore-kiosk',kiosk?'1':null); kioskArm(); toast(kiosk?'Modo quiosque ligado: após 2 minutos sem uso, a demo reinicia.':'Modo quiosque desligado.',{type:'info'}); });
