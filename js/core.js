/* ==================================================================================
   HELPERS
   ================================================================================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const byId=(arr,id)=>arr.find(x=>x.id===id);
const fmtBRL=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const nf=(n,d=1)=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:d});
const fmtDate=iso=>{ if(!iso) return '—'; const [y,m,d]=iso.split('-'); return `${d}/${m}/${y}`; };
function maskCpf(cpf){ const d=cpf.replace(/\D/g,'').padEnd(11,'0'); return `${d.slice(0,3)}.•••.•••-${d.slice(9,11)}`; }
function formatCpfRaw(v){ const d=v.replace(/\D/g,'').slice(0,11); if(d.length>9) return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6,9)}-${d.slice(9)}`; if(d.length>6) return `${d.slice(0,3)}.${d.slice(3,6)}.${d.slice(6)}`; if(d.length>3) return `${d.slice(0,3)}.${d.slice(3)}`; return d; }
function formatPhoneRaw(v){ const d=v.replace(/\D/g,'').slice(0,11); if(d.length>10) return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`; if(d.length>6) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`; if(d.length>2) return `(${d.slice(0,2)}) ${d.slice(2)}`; return d; }
const initials=nome=>nome.split(' ').filter(w=>w.length>1).slice(0,2).map(w=>w[0]).join('').toUpperCase();
function age(iso){ const b=new Date(iso+'T12:00:00'); let a=TODAY.getFullYear()-b.getFullYear(); const m=TODAY.getMonth()-b.getMonth(); if(m<0||(m===0&&TODAY.getDate()<b.getDate())) a--; return a; }
const daysBetween=(a,b)=>Math.round((new Date(b)-new Date(a))/86400000);
const imc=(peso,altura)=>peso/(altura*altura);
const imcLabel=v=>v<18.5?'Abaixo do peso':v<25?'Peso normal':v<30?'Sobrepeso':'Obesidade';
const firstName=n=>n.split(' ')[0];
const shortName=n=>n.split(' ').slice(0,2).join(' ');
const plural=(n,s,p)=>n===1?s:p;

const BADGE_MAP={
  matricula:{Ativa:'success',Pendente:'warning',Expirada:'neutral',Cancelada:'danger'},
  pagamento:{Pago:'success',Pendente:'warning',Vencido:'danger',Cancelado:'neutral'},
  financeiro:{'Em dia':'success',Pendente:'warning',Inadimplente:'danger'},
  vinculo:{Ativo:'success',Encerrado:'neutral'},
  treino:{Ativo:'brand',Encerrado:'neutral'},
  conta:{Ativo:'success',Inativo:'neutral'},
  meta:{'Concluída':'success','Em andamento':'brand','Prazo encerrado':'warning'},
  contrato:{'Assinado':'success','Aguardando assinatura':'warning'},
  risco:{Alto:'danger',Médio:'warning',Baixo:'success'},
  acesso:{Liberado:'success',Bloqueado:'danger'},
  dispositivo:{Online:'success',Offline:'danger'},
  estoque:{OK:'success',Baixo:'warning',Zerado:'danger'},
  aula:{Aberta:'success','Lista de espera':'warning',Lotada:'danger'},
  envio:{Enviado:'success'},
  integracao:{Conectado:'success',Desconectado:'neutral'},
};
const BADGE_ICON={success:'check',warning:'clock',danger:'alert',neutral:'minus',brand:'dot'};
function badge(tipo,status,label){ const k=(BADGE_MAP[tipo]||{})[status]||'neutral'; return `<span class="badge badge-${k}">${icon(BADGE_ICON[k])}${esc(label||status)}</span>`; }

/* ---- consultas de domínio ---- */
const activeBondsOf=alunoId=>DB.bonds.filter(b=>b.alunoId===alunoId&&!b.fim);
const activeBondsByTrainer=tid=>DB.bonds.filter(b=>b.trainerId===tid&&!b.fim);
function currentEnrollment(alunoId){ return DB.enrollments.find(e=>e.alunoId===alunoId&&e.status==='Ativa')||DB.enrollments.filter(e=>e.alunoId===alunoId).sort((a,b)=>b.inicio.localeCompare(a.inicio))[0]; }
const paymentsOf=alunoId=>DB.payments.filter(p=>p.alunoId===alunoId).sort((a,b)=>b.vencimento.localeCompare(a.vencimento));
function financialStatus(alunoId){ if(state.simInad&&alunoId===AL_ID) return 'Inadimplente'; const ps=paymentsOf(alunoId); if(ps.some(p=>p.status==='Vencido')) return 'Inadimplente'; if(ps.some(p=>p.status==='Pendente')) return 'Pendente'; return 'Em dia'; }
const assessmentsOf=alunoId=>DB.assessments.filter(a=>a.alunoId===alunoId).sort((a,b)=>a.data.localeCompare(b.data));
function workoutLines(filterFn){ const l={}; DB.workouts.filter(filterFn).forEach(w=>(l[w.linhaId]=l[w.linhaId]||[]).push(w)); return Object.values(l).map(vs=>vs.sort((a,b)=>b.versao-a.versao)); }
const workoutLinesOf=alunoId=>workoutLines(w=>w.alunoId===alunoId);
const workoutLinesOfTrainer=tid=>workoutLines(w=>w.trainerId===tid);
function ptStudents(){ const seen=new Set(); const out=[]; activeBondsByTrainer(PT_ID).forEach(b=>{ if(!seen.has(b.alunoId)){ seen.add(b.alunoId); const s=byId(DB.students,b.alunoId); if(s&&s.ativo) out.push(s); } }); return out; }
function goalInfo(g){
  const list=assessmentsOf(g.alunoId); const m=METRICAS[g.metrica];
  const atual=list.length?m.get(list[list.length-1]):g.inicial;
  const total=g.alvo-g.inicial; let pct=total===0?100:Math.round(((atual-g.inicial)/total)*100); pct=Math.max(0,Math.min(100,pct));
  const status=pct>=100?'Concluída':(g.dataAlvo<TODAY_ISO?'Prazo encerrado':'Em andamento');
  return {atual,pct,status};
}
function latestMetric(alunoId,metrica){ const l=assessmentsOf(alunoId); return l.length?METRICAS[metrica].get(l[l.length-1]):null; }

/* ==================================================================================
   TOAST, MODAIS, VALIDAÇÃO
   ================================================================================== */
function toast(msg,opts={}){
  const type=opts.type||'success'; const wrap=$('toast-wrap'); const t=document.createElement('div');
  t.className='toast toast-'+type; t.setAttribute('role',type==='error'?'alert':'status');
  t.innerHTML=icon(opts.icon||(type==='error'?'alert':type==='info'?'info':'check'))+'<span>'+esc(msg)+'</span>';
  const dismiss=()=>{ t.classList.add('out'); setTimeout(()=>t.remove(),240); };
  if(opts.undo){ const b=document.createElement('button'); b.className='toast-undo'; b.innerHTML=icon('undo')+'Desfazer'; b.onclick=()=>{ opts.undo(); dismiss(); }; t.appendChild(b); }
  wrap.appendChild(t); setTimeout(dismiss, opts.undo?7000:(type==='error'?5500:3400));
}

let lastFocus=null;
const HOST={pt:'phone-personal',al:'phone-aluno'};
function openModal(id,host){
  const el=$(id); lastFocus=document.activeElement;
  if(host&&HOST[host]){ $(HOST[host]).appendChild(el); el.classList.add('in-phone'); el.dataset.moved='1'; }
  el.classList.add('open');
  setTimeout(()=>{ const f=el.querySelector('.modal-body input:not([disabled]),.modal-body select:not([disabled]),.modal-body textarea')||el.querySelector('.btn-primary')||el.querySelector('.close-x'); if(f) f.focus({preventScroll:true}); },40);
}
function closeModal(id){
  const el=$(id); el.classList.remove('open');
  if(el.dataset.moved){ document.body.appendChild(el); el.classList.remove('in-phone'); delete el.dataset.moved; }
  if(lastFocus&&document.contains(lastFocus)) lastFocus.focus({preventScroll:true});
}
function openDrawer(id){ const el=$(id); lastFocus=document.activeElement; el.hidden=false; el.classList.add('open'); setTimeout(()=>{ const c=el.querySelector('.close-x'); if(c) c.focus({preventScroll:true}); },40); }
function closeDrawer(id){ const el=$(id); el.classList.remove('open'); el.hidden=true; if(lastFocus&&document.contains(lastFocus)) lastFocus.focus({preventScroll:true}); }

function setErr(id,msg){
  const el=$(id); if(!el) return; const f=el.closest('.field'); if(!f) return;
  f.classList.toggle('has-error',!!msg);
  let e=f.querySelector('.field-error');
  if(msg){
    if(!e){ e=document.createElement('div'); e.className='field-error'; e.id=id+'-err'; e.setAttribute('role','alert'); f.appendChild(e); }
    e.innerHTML=icon('alert')+'<span>'+esc(msg)+'</span>'; el.setAttribute('aria-invalid','true'); el.setAttribute('aria-describedby',e.id);
  } else { if(e) e.remove(); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
}
function clearErrs(scopeId){ $(scopeId).querySelectorAll('.field.has-error').forEach(f=>{ const i=f.querySelector('input,select,textarea'); if(i) setErr(i.id,''); }); }
function firstErr(scopeId){ const i=$(scopeId).querySelector('.field.has-error input,.field.has-error select,.field.has-error textarea'); if(i){ i.focus(); return true; } return false; }
function resetForm(scopeId,ids){ clearErrs(scopeId); ids.forEach(id=>{ const e=$(id); if(e) e.value=''; }); }

let confirmCb=null;
function confirmAction({title,body,confirmLabel='Confirmar',danger=false,field=null,onConfirm,host}){
  $('cf-title').textContent=title; $('cf-body').innerHTML=body;
  const ok=$('cf-ok'); ok.textContent=confirmLabel; ok.className='btn '+(danger?'btn-danger':'btn-primary');
  const fw=$('cf-field'); const inp=$('cf-input'); setErr('cf-input','');
  if(field){ fw.hidden=false; $('cf-field-label').textContent=field.label; inp.value=field.value||''; if(field.min) inp.min=field.min; else inp.removeAttribute('min'); inp.dataset.minmsg=field.minMsg||''; }
  else { fw.hidden=true; inp.removeAttribute('min'); }
  confirmCb=onConfirm; openModal('modal-confirm',host);
}
$('cf-ok').addEventListener('click',()=>{
  const fw=$('cf-field'); const inp=$('cf-input'); let val;
  if(!fw.hidden){
    val=inp.value;
    if(!val){ setErr('cf-input','Informe a data de encerramento.'); inp.focus(); return; }
    if(inp.min&&val<inp.min){ setErr('cf-input',inp.dataset.minmsg||'Data anterior ao permitido.'); inp.focus(); return; }
    if(val>TODAY_ISO){ setErr('cf-input','A data de encerramento não pode ser futura.'); inp.focus(); return; }
  }
  const cb=confirmCb; closeModal('modal-confirm'); if(cb) cb(val);
});

document.addEventListener('input',e=>{ const f=e.target.closest&&e.target.closest('.field.has-error'); if(f&&e.target.id) setErr(e.target.id,''); });
document.addEventListener('change',e=>{ const f=e.target.closest&&e.target.closest('.field.has-error'); if(f&&e.target.id) setErr(e.target.id,''); });
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-close]'); if(c){ closeModal(c.dataset.close); return; }
  const cd=e.target.closest('[data-close-drawer]'); if(cd){ closeDrawer(cd.dataset.closeDrawer); return; }
  if(e.target.classList.contains('overlay')){ closeModal(e.target.id); return; }
  if(e.target.classList.contains('drawer-overlay')){ closeDrawer(e.target.id); return; }
  const ma=e.target.closest('[data-markall]'); if(ma) markAllRead(ma.dataset.markall);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    const ov=[...document.querySelectorAll('.overlay.open')].pop(); if(ov){ closeModal(ov.id); return; }
    const dr=[...document.querySelectorAll('.drawer-overlay.open')].pop(); if(dr){ closeDrawer(dr.id); return; }
    closePops(); return;
  }
  if(e.key==='Tab'){
    const open=[...document.querySelectorAll('.overlay.open,.drawer-overlay.open')].pop(); if(!open) return;
    const f=[...open.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null);
    if(!f.length) return; const first=f[0], last=f[f.length-1];
    if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
  }
});

/* ==================================================================================
   TABELAS — ordenação e paginação
   ================================================================================== */
const TBL={};
function defTable(id,cfg){ TBL[id]=Object.assign({sortKey:null,sortDir:'asc',page:1,pageSize:8},cfg); if(cfg.defaultSort){ TBL[id].sortKey=cfg.defaultSort.key; TBL[id].sortDir=cfg.defaultSort.dir; } }
function renderTable(id){
  const t=TBL[id]; if(!t) return; const host=$('tw-'+id); if(!host) return;
  const act=document.activeElement; const keep=act&&act.classList&&act.classList.contains('th-btn')&&host.contains(act)?act.dataset.sort:null;
  let rows=t.getRows();
  if(t.sortKey){
    const col=t.cols.find(c=>c.key===t.sortKey);
    rows=[...rows].sort((a,b)=>{ const va=col.sort(a), vb=col.sort(b); const r=(typeof va==='number'&&typeof vb==='number')?va-vb:String(va).localeCompare(String(vb),'pt-BR'); return t.sortDir==='asc'?r:-r; });
  }
  const total=rows.length; const pages=Math.max(1,Math.ceil(total/t.pageSize)); t.page=Math.min(t.page,pages);
  const from=(t.page-1)*t.pageSize; const slice=rows.slice(from,from+t.pageSize);
  const head=t.cols.map(c=>{
    if(!c.sort) return `<th class="${c.cls||''}">${c.label}</th>`;
    const active=t.sortKey===c.key; const ar=active?(t.sortDir==='asc'?'ascending':'descending'):'none';
    return `<th aria-sort="${ar}" class="${c.cls||''}"><button class="th-btn" data-tbl="${id}" data-sort="${c.key}">${c.label}${icon(active?(t.sortDir==='asc'?'chevU':'chevD'):'sort')}</button></th>`;
  }).join('');
  const body=slice.length?slice.map(r=>`<tr>${t.cols.map(c=>`<td class="${c.cls||''}">${c.render(r)}</td>`).join('')}</tr>`).join('')
    :`<tr><td colspan="${t.cols.length}" style="position:static;"><div class="empty-state"><div class="es-icon">${icon(t.empty.icon||'search')}</div><b>${t.empty.title}</b><span>${t.empty.text||''}</span>${t.empty.cta||''}</div></td></tr>`;
  host.innerHTML=`<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  const pg=$('pager-'+id);
  if(pg){
    pg.hidden=total===0;
    pg.innerHTML=`<span>${total===0?'':`Mostrando ${from+1}–${from+slice.length} de ${total}`}</span>`+(pages>1?`<div class="pg-ctrl"><button class="btn btn-secondary btn-sm pg-btn" data-tbl="${id}" data-dir="-1" ${t.page<=1?'disabled':''}>${icon('chevL')}Anterior</button><span>Página ${t.page} de ${pages}</span><button class="btn btn-secondary btn-sm pg-btn" data-tbl="${id}" data-dir="1" ${t.page>=pages?'disabled':''}>Próxima${icon('chevR')}</button></div>`:'');
  }
  if(keep){ const n=host.querySelector(`.th-btn[data-sort="${keep}"]`); if(n) n.focus(); }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.th-btn');
  if(b){ const t=TBL[b.dataset.tbl]; const k=b.dataset.sort; if(t.sortKey===k) t.sortDir=t.sortDir==='asc'?'desc':'asc'; else { t.sortKey=k; t.sortDir='asc'; } t.page=1; renderTable(b.dataset.tbl); return; }
  const p=e.target.closest('.pg-btn');
  if(p){ const t=TBL[p.dataset.tbl]; t.page+=Number(p.dataset.dir); renderTable(p.dataset.tbl); }
});
