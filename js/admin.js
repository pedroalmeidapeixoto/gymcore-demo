/* ==================================================================================
   ESTADO + NAVEGAÇÃO ADMIN
   ================================================================================== */
const state={periodo:30,alunoFilter:'Todos',alunoQuery:'',matFilter:'Todas',pagFilter:'Todos',exFilter:'Todos',exQuery:'',ptSeg:'presc',ptExQuery:'',currentAluno:null,currentPersonal:null,profTab:'pessoais',ptProfTab:'pessoais',metaCtx:'admin',checkout:null,
  simInad:false,classDay:TODAY_ISO,comTab:'comunicados',repCat:'Todos',repId:null,alConta:'fin',ptAluno:null,agua:3,passos:6420,saudeSync:true,coMethod:'Pix',coRec:false};

function setAdminPage(id){
  document.querySelectorAll('#admin-nav .sb-item').forEach(b=>{ if(b.dataset.page===id) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
  document.querySelectorAll('#admin-content .page').forEach(p=>p.classList.toggle('active',p.id==='page-'+id));
  window.scrollTo({top:0});
}
$('admin-nav').addEventListener('click',e=>{ const b=e.target.closest('.sb-item'); if(b) setAdminPage(b.dataset.page); });

function closePops(){
  $('search-results').hidden=true;
  [['admin-notif-panel','admin-bell-btn'],['user-menu','user-menu-btn']].forEach(([p,b])=>{ $(p).hidden=true; $(b).setAttribute('aria-expanded','false'); });
}
function togglePop(panelId,btnId){ const p=$(panelId); const willOpen=p.hidden; closePops(); p.hidden=!willOpen; $(btnId).setAttribute('aria-expanded',String(willOpen)); }
$('admin-bell-btn').addEventListener('click',e=>{ e.stopPropagation(); togglePop('admin-notif-panel','admin-bell-btn'); });
$('user-menu-btn').addEventListener('click',e=>{ e.stopPropagation(); togglePop('user-menu','user-menu-btn'); });
document.addEventListener('click',e=>{ if(!e.target.closest('.pop-wrap')&&!e.target.closest('.search-wrap')) closePops(); });

/* ==================================================================================
   FILTROS (chips) + BUSCAS
   ================================================================================== */
function chipHtml(group,opts,current,countFn){ return opts.map(o=>`<button data-chipgroup="${group}" data-val="${o}" aria-pressed="${o===current}">${o}<span class="n">${countFn(o)}</span></button>`).join(''); }
function renderChips(){
  const cnt=(arr,fn)=>arr.filter(fn).length;
  $('filter-alunos').innerHTML=chipHtml('alunos',['Todos','Ativos','Inativos'],state.alunoFilter,o=>o==='Todos'?DB.students.length:cnt(DB.students,s=>s.ativo===(o==='Ativos')));
  $('filter-matriculas').innerHTML=chipHtml('matriculas',['Todas','Ativa','Pendente','Expirada','Cancelada'],state.matFilter,o=>o==='Todas'?DB.enrollments.length:cnt(DB.enrollments,e=>e.status===o));
  $('filter-pagamentos').innerHTML=chipHtml('pagamentos',['Todos','Pago','Pendente','Vencido','Cancelado'],state.pagFilter,o=>o==='Todos'?DB.payments.length:cnt(DB.payments,p=>p.status===o));
  $('filter-exercicios').innerHTML=chipHtml('exercicios',['Todos','Ativos','Inativos'],state.exFilter,o=>o==='Todos'?DB.exercises.length:cnt(DB.exercises,x=>x.ativo===(o==='Ativos')));
}
function applyFilter(group,v){
  if(group==='alunos') state.alunoFilter=v; else if(group==='matriculas') state.matFilter=v; else if(group==='pagamentos') state.pagFilter=v; else if(group==='exercicios') state.exFilter=v;
  TBL[group].page=1; renderChips(); renderTable(group);
}
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-chipgroup]'); if(!c) return;
  applyFilter(c.dataset.chipgroup,c.dataset.val);
  const nb=document.querySelector(`[data-chipgroup="${c.dataset.chipgroup}"][data-val="${c.dataset.val}"]`); if(nb) nb.focus();
});
$('aluno-search').addEventListener('input',e=>{ state.alunoQuery=e.target.value; TBL.alunos.page=1; renderTable('alunos'); });
$('exercicio-search').addEventListener('input',e=>{ state.exQuery=e.target.value; TBL.exercicios.page=1; renderTable('exercicios'); });
function clearAlunoFilters(){ state.alunoQuery=''; state.alunoFilter='Todos'; $('aluno-search').value=''; applyFilter('alunos','Todos'); }

$('admin-global-search').addEventListener('input',e=>{
  const q=e.target.value.trim().toLowerCase(); const qd=q.replace(/\D/g,''); const box=$('search-results');
  if(!q){ box.hidden=true; return; }
  const al=DB.students.filter(s=>s.nome.toLowerCase().includes(q)||s.email.toLowerCase().includes(q)||(qd&&s.cpf.includes(qd))).slice(0,5);
  const pe=DB.trainers.filter(t=>t.nome.toLowerCase().includes(q)||t.cref.toLowerCase().includes(q)||t.especialidades.join(' ').toLowerCase().includes(q)).slice(0,5);
  let h='';
  if(al.length) h+=`<div class="sr-group">Alunos</div>`+al.map(s=>`<button data-sr="a:${s.id}"><span class="avatar-sm">${initials(s.nome)}</span><span><span class="sr-name">${esc(s.nome)}</span><br><span class="sr-sub mono">${maskCpf(s.cpf)}</span></span></button>`).join('');
  if(pe.length) h+=`<div class="sr-group">Personal Trainers</div>`+pe.map(t=>`<button data-sr="p:${t.id}"><span class="avatar-sm">${initials(t.nome)}</span><span><span class="sr-name">${esc(t.nome)}</span><br><span class="sr-sub mono">CREF ${esc(t.cref)}</span></span></button>`).join('');
  if(!h) h=`<div class="empty-state" style="padding:20px 12px;"><b>Nada encontrado para “${esc(e.target.value.trim())}”</b><span>Busque por nome, e-mail, CPF ou CREF.</span></div>`;
  box.innerHTML=h; box.hidden=false;
});
$('search-results').addEventListener('click',e=>{
  const b=e.target.closest('[data-sr]'); if(!b) return; const [t,id]=b.dataset.sr.split(':');
  $('search-results').hidden=true; $('admin-global-search').value='';
  if(t==='a') openAlunoDrawer(id); else openPersonalDrawer(id);
});

/* ==================================================================================
   DASHBOARD
   ================================================================================== */
function renderNavCounts(){
  $('nav-count-alunos').textContent=DB.students.filter(s=>s.ativo).length;
  $('nav-count-personais').textContent=DB.trainers.filter(t=>t.ativo).length;
  const n=DB.payments.filter(p=>p.status==='Pendente'||p.status==='Vencido').length;
  const c=$('nav-count-pag'); c.textContent=n; c.classList.toggle('warn',DB.payments.some(p=>p.status==='Vencido'));
  const r=DB.students.filter(s=>s.ativo&&riskOf(s.id)==='Alto'&&currentEnrollment(s.id)&&currentEnrollment(s.id).status==='Ativa').length; const rc=$('nav-count-ret'); rc.textContent=r; rc.classList.toggle('warn',r>0); rc.hidden=r===0;
}

function renderKpis(){
  const t=(k,label,val,ic,tone)=>`<button class="kpi kpi-link t-${tone}" data-kpi="${k}"><div class="kpi-top"><div class="kpi-icon">${icon(ic)}</div><span class="go">${icon('arrowR')}</span></div><div class="kpi-val">${val}</div><div class="kpi-label">${label}</div></button>`;
  const atraso=DB.payments.filter(p=>p.status==='Vencido').length;
  const aval=DB.assessments.filter(a=>daysBetween(a.data,TODAY_ISO)<=state.periodo).length;
  $('kpi-grid').innerHTML=
    t('alunos','Alunos ativos',DB.students.filter(s=>s.ativo).length,'users','violet')+
    t('personais','Personais ativos',DB.trainers.filter(x=>x.ativo).length,'user','ink')+
    t('matriculas','Matrículas ativas',DB.enrollments.filter(e=>e.status==='Ativa').length,'doc','lime')+
    t('pendentes','Pagamentos pendentes',DB.payments.filter(p=>p.status==='Pendente').length,'clock','amber')+
    t('atraso','Pagamentos em atraso',atraso,'alert',atraso>0?'heat':'amber')+
    `<div class="kpi"><div class="kpi-top"><div class="kpi-icon">${icon('trend')}</div></div><div class="kpi-val">${aval}</div><div class="kpi-label">Avaliações no período</div><div class="seg" role="group" aria-label="Período das avaliações">${[7,30,90].map(d=>`<button data-periodo="${d}" aria-pressed="${d===state.periodo}">${d} dias</button>`).join('')}</div></div>`;
}
$('kpi-grid').addEventListener('click',e=>{
  const p=e.target.closest('[data-periodo]'); if(p){ state.periodo=Number(p.dataset.periodo); renderKpis(); const nb=document.querySelector(`[data-periodo="${state.periodo}"]`); if(nb) nb.focus(); return; }
  const k=e.target.closest('[data-kpi]'); if(!k) return;
  ({alunos:()=>goAlunos('Ativos'),personais:()=>setAdminPage('personais'),matriculas:()=>goMatriculas('Ativa'),pendentes:()=>goPagamentos('Pendente'),atraso:()=>goPagamentos('Vencido')})[k.dataset.kpi]();
});
function goAlunos(f){ state.alunoFilter=f; TBL.alunos.page=1; renderChips(); renderTable('alunos'); setAdminPage('alunos'); }
function goMatriculas(f){ state.matFilter=f; TBL.matriculas.page=1; renderChips(); renderTable('matriculas'); setAdminPage('matriculas'); }
function goPagamentos(f){ state.pagFilter=f; TBL.pagamentos.page=1; renderChips(); renderTable('pagamentos'); setAdminPage('pagamentos'); }

function renderAttention(){
  const items=[]; const venc=DB.payments.filter(p=>p.status==='Vencido').length; const pend=DB.enrollments.filter(e=>e.status==='Pendente').length;
  if(venc) items.push({tone:'danger',ic:'alert',text:`${venc} ${plural(venc,'pagamento em atraso','pagamentos em atraso')}. O aluno fica como inadimplente até a quitação.`,label:'Ver pagamentos',go:()=>goPagamentos('Vencido')});
  if(pend) items.push({tone:'warning',ic:'clock',text:`${pend} ${plural(pend,'matrícula aguardando','matrículas aguardando')} o primeiro pagamento para ficar ativa.`,label:'Ver matrículas',go:()=>goMatriculas('Pendente')});
  window._attn=items;
  $('attention-strip').innerHTML=items.map((i,n)=>`<div class="attn-row ${i.tone}">${icon(i.ic)}<span class="attn-text">${i.text}</span><button data-attn="${n}">${i.label}</button></div>`).join('');
}
$('attention-strip').addEventListener('click',e=>{ const b=e.target.closest('[data-attn]'); if(b) window._attn[Number(b.dataset.attn)].go(); });

function renderRevenue(){
  const W=520,H=224,padL=38,padB=30,padT=24,padR=8,max=20000,n=REVENUE_DEMO.length,slot=(W-padL-padR)/n,bw=slot*0.56;
  let g='',b='';
  for(let i=0;i<=4;i++){ const v=i*5000,y=padT+(H-padT-padB)*(1-v/max); g+=`<line x1="${padL}" y1="${y}" x2="${W-padR}" y2="${y}" stroke="var(--border)" stroke-width="1"/><text x="${padL-7}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--ink-faint)" font-family="var(--font-mono)">${v/1000}k</text>`; }
  REVENUE_DEMO.forEach((m,i)=>{
    const h=m.v/max*(H-padT-padB),x=padL+i*slot+(slot-bw)/2,y=H-padB-h,cur=i===n-1;
    b+=`<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="5" fill="${cur?'var(--accent)':'var(--brand)'}" ${cur?'stroke="var(--brand)" stroke-width="2" stroke-dasharray="5 4"':''}/>`+
       `<text x="${x+bw/2}" y="${y-7}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--ink-muted)" font-family="var(--font-mono)">${nf(m.v/1000)}k</text>`+
       `<text x="${x+bw/2}" y="${H-10}" text-anchor="middle" font-size="12" fill="var(--ink-muted)" font-family="var(--font-body)">${m.m}</text>`;
  });
  $('chart-revenue').innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Receita mensal em milhares de reais, de abril a setembro. Setembro é parcial." style="width:100%;height:auto;">${g}${b}</svg><div class="chart-legend"><div class="lg-item"><span class="dot" style="background:var(--brand)"></span>Mês fechado</div><div class="lg-item"><span class="dot" style="background:var(--accent);border:2px dashed var(--brand)"></span>Mês em andamento (parcial)</div></div>`;
}
function renderDonut(){
  const st=['Ativa','Pendente','Expirada','Cancelada']; const col={Ativa:'var(--success-vivid)',Pendente:'var(--warning-vivid)',Expirada:'var(--neutral-vivid)',Cancelada:'var(--danger-vivid)'};
  const counts=st.map(s=>DB.enrollments.filter(e=>e.status===s).length); const total=counts.reduce((a,b)=>a+b,0)||1;
  const R=52,C=2*Math.PI*R; let off=0,segs='';
  st.forEach((s,i)=>{ const len=counts[i]/total*C; segs+=`<circle cx="70" cy="70" r="${R}" fill="none" stroke="${col[s]}" stroke-width="20" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`; off+=len; });
  $('chart-donut').innerHTML=`<div style="display:flex; align-items:center; gap:24px; flex-wrap:wrap;"><svg viewBox="0 0 140 140" role="img" aria-label="Matrículas por status: ${st.map((s,i)=>counts[i]+' '+s).join(', ')}" style="width:150px;height:150px;flex:none;">${segs}<text x="70" y="68" text-anchor="middle" font-family="var(--font-display)" font-weight="800" font-size="24" fill="var(--ink)">${DB.enrollments.length}</text><text x="70" y="84" text-anchor="middle" font-size="11" fill="var(--ink-muted)" font-family="var(--font-body)">matrículas</text></svg><div class="chart-legend" style="flex-direction:column; gap:9px; margin:0;">${st.map((s,i)=>`<div class="lg-item"><span class="dot" style="background:${col[s]}"></span>${s} · <b>${counts[i]}</b></div>`).join('')}</div></div>`;
}
function renderTrainerBars(){
  const data=DB.trainers.filter(t=>t.ativo).map(t=>({t,n:activeBondsByTrainer(t.id).length})); const max=Math.max(1,...data.map(d=>d.n));
  $('chart-trainer-bars').innerHTML=data.map(d=>`<button class="bl-row" onclick="openPersonalDrawer('${d.t.id}')" aria-label="${esc(d.t.nome)}: ${d.n} ${plural(d.n,'aluno','alunos')}. Abrir detalhe"><span class="bl-name">${esc(shortName(d.t.nome))}</span><span class="bl-track"><span class="bl-fill" style="display:block;width:${(d.n/max*100).toFixed(0)}%"></span></span><span class="bl-val">${d.n}</span></button>`).join('');
}
function renderRecentActivity(){
  $('dash-recent-activity').innerHTML=DB.audit.slice(0,5).map(a=>`<div class="list-row"><div class="avatar-sm" style="background:var(--surface-2);color:var(--ink-muted);">${initials(a.responsavel)}</div><div style="flex:1; min-width:0;"><div class="lr-name" style="font-size:14px;">${esc(a.evento)}</div><div class="lr-sub">${esc(a.desc)}</div></div><div class="lr-sub mono" style="white-space:nowrap;">${fmtDate(a.data.split(' ')[0]).slice(0,5)}</div></div>`).join('');
}

/* ==================================================================================
   TABELAS (definições)
   ================================================================================== */
const ACT='<span class="sr-only">Ações</span>';
function initTables(){
  defTable('alunos',{
    defaultSort:{key:'nome',dir:'asc'},
    getRows:()=>{ const q=state.alunoQuery.trim().toLowerCase(), qd=q.replace(/\D/g,''); return DB.students.filter(s=>(state.alunoFilter==='Todos'||s.ativo===(state.alunoFilter==='Ativos'))&&(!q||s.nome.toLowerCase().includes(q)||s.email.toLowerCase().includes(q)||(qd&&s.cpf.includes(qd)))); },
    empty:{icon:'search',title:'Nenhum aluno encontrado',text:'Tente outro nome, e-mail ou CPF, ou remova os filtros.',cta:`<button class="btn btn-secondary btn-sm" onclick="clearAlunoFilters()">Limpar busca e filtros</button>`},
    cols:[
      {key:'nome',label:'Aluno',sort:s=>s.nome,render:s=>`<div class="name-cell"><div class="avatar-sm">${initials(s.nome)}</div><div><button class="link-btn" onclick="openAlunoDrawer('${s.id}')">${esc(s.nome)}</button><div class="cell-sub">${esc(s.email)}</div></div></div>`},
      {key:'cpf',label:'CPF',render:s=>`<span class="mono">${maskCpf(s.cpf)}</span>`},
      {key:'mat',label:'Matrícula',sort:s=>(currentEnrollment(s.id)||{}).status||'',render:s=>{ const e=currentEnrollment(s.id); return e?badge('matricula',e.status):'<span class="cell-sub">Sem matrícula</span>'; }},
      {key:'fin',label:'Financeiro',sort:s=>financialStatus(s.id),render:s=>badge('financeiro',financialStatus(s.id))},
      {key:'pers',label:'Personal(is)',render:s=>{ const n=activeBondsOf(s.id).map(b=>firstName(byId(DB.trainers,b.trainerId).nome)); return n.length?esc(n.join(', ')):'<span class="cell-sub">Nenhum</span>'; }},
      {key:'conta',label:'Conta',sort:s=>s.ativo?'0':'1',render:s=>badge('conta',s.ativo?'Ativo':'Inativo')},
      {key:'acoes',label:ACT,cls:'actions-cell',render:s=>`<button class="btn btn-secondary btn-sm" onclick="openAlunoDrawer('${s.id}')">Ver perfil</button>`},
    ]});
  defTable('personais',{
    defaultSort:{key:'status',dir:'asc'},
    getRows:()=>DB.trainers,
    empty:{icon:'user',title:'Nenhum personal cadastrado'},
    cols:[
      {key:'nome',label:'Personal trainer',sort:t=>t.nome,render:t=>`<div class="name-cell"><div class="avatar-sm">${initials(t.nome)}</div><button class="link-btn" onclick="openPersonalDrawer('${t.id}')">${esc(t.nome)}</button></div>`},
      {key:'cref',label:'CREF',render:t=>`<span class="mono">${esc(t.cref)}</span>`},
      {key:'esp',label:'Especialidades',render:t=>t.especialidades.map(e=>`<span class="chip" style="margin-right:4px;">${esc(e)}</span>`).join('')},
      {key:'n',label:'Alunos atuais',sort:t=>activeBondsByTrainer(t.id).length,render:t=>`<b class="mono">${activeBondsByTrainer(t.id).length}</b>`},
      {key:'status',label:'Status',sort:t=>t.ativo?'0':'1',render:t=>badge('conta',t.ativo?'Ativo':'Inativo')},
      {key:'acoes',label:ACT,cls:'actions-cell',render:t=>`<button class="btn btn-secondary btn-sm" onclick="openPersonalDrawer('${t.id}')">Ver detalhe</button>`},
    ]});
  defTable('vinculos',{
    defaultSort:{key:'status',dir:'asc'},
    getRows:()=>DB.bonds,
    empty:{icon:'link',title:'Nenhum vínculo cadastrado',text:'Atribua um personal trainer a um aluno para começar.'},
    cols:[
      {key:'aluno',label:'Aluno',sort:b=>byId(DB.students,b.alunoId).nome,render:b=>esc(byId(DB.students,b.alunoId).nome)},
      {key:'personal',label:'Personal trainer',sort:b=>byId(DB.trainers,b.trainerId).nome,render:b=>esc(byId(DB.trainers,b.trainerId).nome)},
      {key:'mod',label:'Modalidade',sort:b=>b.modalidade,render:b=>`<span class="chip">${esc(b.modalidade)}</span>`},
      {key:'ini',label:'Início',sort:b=>b.inicio,render:b=>`<span class="mono">${fmtDate(b.inicio)}</span>`},
      {key:'fim',label:'Encerramento',sort:b=>b.fim||'9999',render:b=>`<span class="mono">${b.fim?fmtDate(b.fim):'—'}</span>`},
      {key:'status',label:'Status',sort:b=>b.fim?'1':'0',render:b=>badge('vinculo',b.fim?'Encerrado':'Ativo')},
      {key:'acoes',label:ACT,cls:'actions-cell',render:b=>b.fim?'':`<button class="btn btn-danger-ghost btn-sm" onclick="askEncerrarVinculo('${b.id}')">Encerrar</button>`},
    ]});
  defTable('planos',{
    defaultSort:{key:'status',dir:'asc'},
    getRows:()=>DB.plans,
    empty:{icon:'tag',title:'Nenhum plano cadastrado'},
    cols:[
      {key:'nome',label:'Plano',sort:p=>p.nome,render:p=>`<div class="cell-name">${esc(p.nome)}</div><div class="cell-sub">Histórico: ${p.historico.map(h=>fmtBRL(h.valor)+' desde '+fmtDate(h.data)).join(' → ')}</div>`},
      {key:'dur',label:'Duração',sort:p=>p.duracaoDias,render:p=>`${p.duracaoDias} dias`},
      {key:'valor',label:'Valor atual',sort:p=>p.valor,render:p=>`<span class="mono">${fmtBRL(p.valor)}</span>`},
      {key:'ativas',label:'Matrículas ativas',sort:p=>DB.enrollments.filter(e=>e.planoId===p.id&&e.status==='Ativa').length,render:p=>`<b class="mono">${DB.enrollments.filter(e=>e.planoId===p.id&&e.status==='Ativa').length}</b>`},
      {key:'status',label:'Status',sort:p=>p.ativo?'0':'1',render:p=>badge('conta',p.ativo?'Ativo':'Inativo')},
      {key:'acoes',label:ACT,cls:'actions-cell',render:p=>`${p.ativo?`<button class="btn btn-ghost btn-sm" onclick="copyText('https://vendas.gymcore.app/${p.id}','Link de venda copiado.')" aria-label="Copiar link de venda do plano ${esc(p.nome)}">${icon('link')}Link de venda</button>`:''}<button class="btn btn-ghost btn-sm" onclick="togglePlano('${p.id}')">${p.ativo?'Desativar':'Reativar'}</button>`},
    ]});
  defTable('matriculas',{
    defaultSort:{key:'ini',dir:'desc'},
    getRows:()=>DB.enrollments.filter(e=>state.matFilter==='Todas'||e.status===state.matFilter),
    empty:{icon:'doc',title:'Nenhuma matrícula neste status',text:'Escolha outro filtro para ver as demais.'},
    cols:[
      {key:'aluno',label:'Aluno',sort:e=>byId(DB.students,e.alunoId).nome,render:e=>`<button class="link-btn" onclick="openAlunoDrawer('${e.alunoId}','matricula')">${esc(byId(DB.students,e.alunoId).nome)}</button>`},
      {key:'plano',label:'Plano',sort:e=>byId(DB.plans,e.planoId).nome,render:e=>esc(byId(DB.plans,e.planoId).nome)},
      {key:'valor',label:'Valor contratado',sort:e=>e.valorContratado,render:e=>`<span class="mono">${fmtBRL(e.valorContratado)}</span>`},
      {key:'ini',label:'Início',sort:e=>e.inicio,render:e=>`<span class="mono">${fmtDate(e.inicio)}</span>`},
      {key:'status',label:'Status',sort:e=>e.status,render:e=>badge('matricula',e.status)},
      {key:'contrato',label:'Contrato',sort:e=>e.contrato,render:e=>badge('contrato',e.contrato)},
      {key:'acoes',label:ACT,cls:'actions-cell',render:e=>e.contrato==='Aguardando assinatura'?`<button class="btn btn-ghost btn-sm" onclick="reenviarContrato('${e.id}')">${icon('send')}Reenviar</button>`:''},
    ]});
  defTable('pagamentos',{
    defaultSort:{key:'venc',dir:'desc'},
    getRows:()=>DB.payments.filter(p=>state.pagFilter==='Todos'||p.status===state.pagFilter),
    empty:{icon:'card',title:'Nenhum pagamento neste status',text:'Escolha outro filtro para ver os demais.'},
    cols:[
      {key:'aluno',label:'Aluno',sort:p=>byId(DB.students,p.alunoId).nome,render:p=>esc(byId(DB.students,p.alunoId).nome)},
      {key:'plano',label:'Plano',sort:p=>byId(DB.plans,byId(DB.enrollments,p.enrollmentId).planoId).nome,render:p=>esc(byId(DB.plans,byId(DB.enrollments,p.enrollmentId).planoId).nome)},
      {key:'valor',label:'Valor',sort:p=>p.valor,render:p=>`<span class="mono">${fmtBRL(p.valor)}</span>`},
      {key:'venc',label:'Vencimento',sort:p=>p.vencimento,render:p=>`<span class="mono">${fmtDate(p.vencimento)}</span>`},
      {key:'metodo',label:'Forma',sort:p=>p.metodo||'',render:p=>p.metodo?`<span class="chip">${esc(p.metodo)}</span>`:'<span class="cell-sub">—</span>'},
      {key:'status',label:'Status',sort:p=>p.status,render:p=>badge('pagamento',p.status)},
      {key:'acoes',label:ACT,cls:'actions-cell',render:p=>(p.status==='Pendente'||p.status==='Vencido')?`<button class="btn btn-ghost btn-sm" onclick="copyText('https://pay.gymcore.app/p/${p.id}','Link de pagamento copiado.')" aria-label="Copiar link de pagamento">${icon('link')}Link</button><button class="btn btn-secondary btn-sm" onclick="openCheckout('${p.id}','admin')">${icon('check')}Confirmar</button>`:''},
    ]});
  defTable('exercicios',{
    defaultSort:{key:'nome',dir:'asc'},
    getRows:()=>{ const q=state.exQuery.trim().toLowerCase(); return DB.exercises.filter(x=>(state.exFilter==='Todos'||x.ativo===(state.exFilter==='Ativos'))&&(!q||x.nome.toLowerCase().includes(q)||x.grupo.toLowerCase().includes(q))); },
    empty:{icon:'list',title:'Nenhum exercício encontrado',text:'Busque pelo nome ou grupo muscular.'},
    cols:[
      {key:'nome',label:'Exercício',sort:x=>x.nome,render:x=>`<div class="cell-name">${esc(x.nome)}</div><div class="cell-sub">${esc(x.desc)}</div>`},
      {key:'grupo',label:'Grupo muscular',sort:x=>x.grupo,render:x=>`<span class="chip">${esc(x.grupo)}</span>`},
      {key:'uso',label:'Em treinos',sort:x=>DB.workouts.filter(w=>w.itens.some(i=>i.exId===x.id)).length,render:x=>`<span class="mono">${DB.workouts.filter(w=>w.itens.some(i=>i.exId===x.id)).length}</span>`},
      {key:'status',label:'Status',sort:x=>x.ativo?'0':'1',render:x=>badge('conta',x.ativo?'Ativo':'Inativo')},
      {key:'acoes',label:ACT,cls:'actions-cell',render:x=>`<button class="btn btn-ghost btn-sm" onclick="toggleExercicio('${x.id}')">${x.ativo?'Inativar':'Reativar'}</button>`},
    ]});
  defTable('modalidades',{
    defaultSort:{key:'nome',dir:'asc'},
    getRows:()=>DB.modalidades,
    empty:{icon:'grid',title:'Nenhuma modalidade cadastrada'},
    cols:[
      {key:'nome',label:'Modalidade',sort:m=>m.nome,render:m=>`<span class="cell-name">${esc(m.nome)}</span>`},
      {key:'vin',label:'Vínculos ativos',sort:m=>DB.bonds.filter(b=>b.modalidade===m.nome&&!b.fim).length,render:m=>`<b class="mono">${DB.bonds.filter(b=>b.modalidade===m.nome&&!b.fim).length}</b>`},
      {key:'status',label:'Status',sort:m=>m.ativo?'0':'1',render:m=>badge('conta',m.ativo?'Ativo':'Inativo')},
      {key:'acoes',label:ACT,cls:'actions-cell',render:m=>`<button class="btn btn-ghost btn-sm" onclick="toggleModalidade('${m.id}')">${m.ativo?'Inativar':'Reativar'}</button>`},
    ]});
  defTable('historico',{
    pageSize:10, defaultSort:{key:'data',dir:'desc'},
    getRows:()=>DB.audit,
    empty:{icon:'shield',title:'Nenhum evento registrado'},
    cols:[
      {key:'data',label:'Data e hora',sort:a=>a.data,render:a=>`<span class="mono">${fmtDate(a.data.split(' ')[0])} ${a.data.split(' ')[1]}</span>`},
      {key:'evento',label:'Evento',sort:a=>a.evento,render:a=>`<b>${esc(a.evento)}</b>`},
      {key:'resp',label:'Responsável',sort:a=>a.responsavel,render:a=>esc(a.responsavel)},
      {key:'desc',label:'Descrição',render:a=>esc(a.desc)},
    ]});
}
function renderPagSummary(){
  const sum=st=>{ const a=DB.payments.filter(p=>p.status===st); return {n:a.length,t:a.reduce((s,p)=>s+p.valor,0)}; };
  const tile=(st,label,tone,ic,alert)=>{ const s=sum(st); const tt=tone==='danger'?(s.n?'heat':'amber'):tone==='warning'?'amber':'lime'; return `<button class="kpi kpi-link t-${tt}" data-pagfilter="${st}"><div class="kpi-top"><div class="kpi-icon">${icon(ic)}</div><span class="go">${icon('arrowR')}</span></div><div class="kpi-val mono">${fmtBRL(s.t)}</div><div class="kpi-label">${label} · ${s.n} ${plural(s.n,'cobrança','cobranças')}</div></button>`; };
  $('pag-summary').innerHTML=tile('Pendente','A receber','warning','clock')+tile('Vencido','Em atraso','danger','alert',true)+tile('Pago','Recebido','success','check');
}
$('pag-summary').addEventListener('click',e=>{ const b=e.target.closest('[data-pagfilter]'); if(b) applyFilter('pagamentos',b.dataset.pagfilter); });
