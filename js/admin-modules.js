/* ==================================================================================
   V3 — MÓDULOS NOVOS DO PAINEL (hero, assistente, funil, aulas, acesso, retenção, caixa,
   comunicação, recompensas, relatórios, rede, integrações)
   ================================================================================== */
const minutesOf=hhmm=>{ const [h,m]=hhmm.split(':').map(Number); return h*60+m; };
function workoutStatus(sid){
  const w=DB.workouts.filter(x=>x.alunoId===sid&&x.status==='Ativo').sort((a,b)=>b.data.localeCompare(a.data))[0];
  if(!w) return {k:'Sem treino',dias:null,w:null};
  const d=daysBetween(w.data,TODAY_ISO); return {k:d>45?'Vencido':d>30?'Vencendo':'Em dia',dias:d,w};
}
function upcomingBirthdays(maxDays){
  const out=[];
  DB.students.filter(s=>s.ativo).forEach(s=>{
    const [,m,d]=s.nascimento.split('-'); let next=new Date(`${TODAY.getFullYear()}-${m}-${d}T12:00:00`); if(next<new Date(TODAY_ISO+'T00:00:00')) next=new Date(`${TODAY.getFullYear()+1}-${m}-${d}T12:00:00`);
    const diff=Math.round((next-new Date(TODAY_ISO+'T12:00:00'))/86400000); if(diff>=0&&diff<=maxDays) out.push({s,diff});
  });
  return out.sort((a,b)=>a.diff-b.diff);
}

/* ---------- Dashboard: hero + assistente ---------- */
function renderHero(){
  const hoje=DB.students.filter(s=>(DB.checkins[s.id]||[]).some(c=>c.d===TODAY_ISO)).length;
  const aulas=DB.classes.filter(c=>c.data===TODAY_ISO); const prox=aulas.filter(c=>c.hora>'09:41')[0];
  const vagas=aulas.reduce((s,c)=>s+c.vagas,0), insc=aulas.reduce((s,c)=>s+c.inscritos.length,0); const ocup=vagas?Math.round(insc/vagas*100):0;
  $('dash-hero').innerHTML=`<div><span class="eyebrow"><span class="live-dot"></span>Ao vivo · terça, 15 de setembro</span><h1>Bom dia, Carla</h1><p>${hoje} ${plural(hoje,'aluno já treinou','alunos já treinaram')} hoje.${prox?` A próxima aula é ${esc(prox.nome)}, às ${prox.hora}, com ${prox.inscritos.length} de ${prox.vagas} vagas ocupadas.`:''}</p></div><div class="hero-stats"><div class="hero-stat"><b>${hoje}</b><span>check-ins hoje</span></div><div class="hero-stat"><b>${ocup}%</b><span>ocupação das aulas de hoje</span></div><div class="hero-stat"><b>${npsScore()}</b><span>NPS atual</span></div></div>`;
}
const chatLog=[]; const ASSIST_SUGGEST=['Quem faltou esta semana?','Quem faz aniversário?','Quais cobranças estão em atraso?','Quais treinos estão vencendo?','Como está a ocupação das aulas?'];
function assistantAnswer(q){
  const t=q.toLowerCase();
  if(/falt|ausen|sumi|risco|evas|treinou/.test(t)){
    const l=DB.students.filter(s=>s.ativo&&(currentEnrollment(s.id)||{}).status==='Ativa'&&riskOf(s.id)!=='Baixo').sort((a,b)=>daysSinceCheckin(b.id)-daysSinceCheckin(a.id));
    return l.length?`<b>${l.length} ${plural(l.length,'aluno está','alunos estão')} há mais de 7 dias sem treinar:</b><br>${l.map(s=>`${esc(shortName(s.nome))} (${daysSinceCheckin(s.id)} dias)`).join('<br>')}<br>Abra <b>Retenção</b> para enviar uma mensagem.`:'Todos os alunos ativos treinaram nos últimos 7 dias.';
  }
  if(/anivers/.test(t)){ const l=upcomingBirthdays(7); return l.length?`<b>Aniversariantes dos próximos 7 dias:</b><br>${l.map(x=>`${esc(shortName(x.s.nome))}: ${x.diff===0?'hoje':'em '+x.diff+' '+plural(x.diff,'dia','dias')}`).join('<br>')}`:'Ninguém faz aniversário nos próximos 7 dias.'; }
  if(/atras|inadimpl|cobran|devend/.test(t)){ const l=DB.payments.filter(p=>p.status==='Vencido'); return l.length?`<b>${l.length} ${plural(l.length,'cobrança em atraso','cobranças em atraso')}:</b><br>${l.map(p=>`${esc(shortName(byId(DB.students,p.alunoId).nome))}: ${fmtBRL(p.valor)}, venceu em ${fmtDate(p.vencimento)}`).join('<br>')}`:'Não há cobranças em atraso.'; }
  if(/treino|planilha|venc/.test(t)){ const l=DB.students.filter(s=>s.ativo).map(s=>({s,st:workoutStatus(s.id)})).filter(x=>x.st.k==='Vencendo'||x.st.k==='Vencido'); return l.length?`<b>Treinos que precisam de renovação:</b><br>${l.map(x=>`${esc(shortName(x.s.nome))}: ${x.st.k.toLowerCase()} (${x.st.dias} dias)`).join('<br>')}`:'Todos os treinos estão em dia.'; }
  if(/aula|ocupa|vaga/.test(t)){ const a=DB.classes.filter(c=>c.data===TODAY_ISO); return a.length?`<b>Aulas de hoje:</b><br>${a.map(c=>`${c.hora} · ${esc(c.nome)}: ${c.inscritos.length}/${c.vagas}${c.espera.length?` (${c.espera.length} na espera)`:''}`).join('<br>')}`:'Não há aulas hoje.'; }
  if(/nps|satisf/.test(t)) return `O NPS atual é <b>${npsScore()}</b>, com ${DB.nps.length} respostas.`;
  if(/receita|faturamento|receb/.test(t)){ const r=DB.payments.filter(p=>p.status==='Pago').reduce((s,p)=>s+p.valor,0), ar=DB.payments.filter(p=>p.status==='Pendente').reduce((s,p)=>s+p.valor,0); return `Recebido até agora: <b>${fmtBRL(r)}</b>. A receber: <b>${fmtBRL(ar)}</b>.`; }
  return 'Posso responder sobre faltas, aniversários, cobranças em atraso, treinos vencendo, ocupação das aulas, NPS e receita.';
}
function renderChat(){
  $('chat-log').innerHTML=chatLog.map(m=>`<div class="bubble ${m.who}">${m.html}</div>`).join('');
  const box=$('chat-log'); box.scrollTop=box.scrollHeight;
  $('chat-suggest').innerHTML=ASSIST_SUGGEST.map(q=>`<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('');
}
function askAssistant(q){ if(!q.trim()) return; chatLog.push({who:'me',html:esc(q)}); chatLog.push({who:'bot',html:assistantAnswer(q)}); renderChat(); }
$('chat-form').addEventListener('submit',e=>{ e.preventDefault(); const i=$('chat-input'); askAssistant(i.value); i.value=''; });
$('chat-suggest').addEventListener('click',e=>{ const b=e.target.closest('[data-q]'); if(b) askAssistant(b.dataset.q); });
chatLog.push({who:'bot',html:'Oi, Carla! Pergunte sobre faltas, aniversários, cobranças, treinos ou aulas. Uso só os dados desta academia.'});

/* ---------- Saúde (aviso médico + PAR-Q) e contrato ---------- */
function profileTab(tab,alunoId,ctx){
  const s=byId(DB.students,alunoId); if(tab==='saude') return saudeBlock(s,ctx);
  const ban=(s.aviso&&(tab==='treinos'||tab==='pessoais'))?`<div class="note-banner warn">${icon('alert')}Aviso médico: ${esc(s.aviso)}</div>`:'';
  return ban+profileTabBody(tab,alunoId,ctx);
}
function saudeBlock(s,ctx){
  const aviso=s.aviso?`<div class="note-banner warn">${icon('alert')}${esc(s.aviso)}</div>`:`<div class="note-banner">${icon('heart')}Nenhum aviso médico registrado.</div>`;
  const parq=s.parq?`<div class="list-row"><div style="flex:1;"><div class="lr-name">Questionário PAR-Q</div><div class="lr-sub">Respondido em ${fmtDate(s.parq.data)}</div></div>${s.parq.atencao?badge('risco','Médio','Requer atenção'):badge('contrato','Assinado','Sem restrições')}</div>`:`<div class="list-row"><div style="flex:1;"><div class="lr-name">Questionário PAR-Q</div><div class="lr-sub">O aluno ainda não respondeu</div></div>${badge('contrato','Aguardando assinatura','Pendente')}</div>`;
  return `<div class="section-title">Aviso médico <button class="btn btn-secondary btn-sm" onclick="editAviso('${s.id}','${ctx}')">${icon('edit')}${s.aviso?'Editar':'Registrar'}</button></div>${aviso}<div class="section-title">Prontidão para atividade física</div>${parq}<div class="helper-text">O aviso médico aparece para o personal antes de cada treino do aluno.</div>`;
}
function editAviso(sid,ctx){
  const s=byId(DB.students,sid);
  openForm({title:`Aviso médico de ${shortName(s.nome)}`,submitLabel:'Salvar aviso',host:ctx==='pt'?'pt':undefined,intro:'Descreva restrições e cuidados. Deixe em branco para remover o aviso.',
    fields:[{name:'aviso',label:'Aviso médico',type:'textarea',value:s.aviso,placeholder:'Ex.: evitar impacto no joelho direito'}],
    onSubmit:v=>{ s.aviso=v.aviso.trim(); logEvent('Aviso médico atualizado',ctx==='pt'?'Rafael Nunes':ADMIN_NAME,`Aviso médico de ${s.nome} ${s.aviso?'atualizado':'removido'}.`); refreshAll(); toast('Aviso médico salvo.'); }});
}
function reenviarContrato(id){
  const e=byId(DB.enrollments,id), s=byId(DB.students,e.alunoId);
  sendMessage(s.id,'Contrato para assinatura','WhatsApp'); logEvent('Contrato reenviado',ADMIN_NAME,`Contrato de ${s.nome} reenviado para assinatura digital.`); refreshAll(); toast(`Contrato reenviado para ${shortName(s.nome)} por e-mail e WhatsApp.`,{type:'info'});
}
function renderCheckoutMethod(){
  document.querySelectorAll('#co-method button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===state.coMethod)));
  const p=state.checkout?byId(DB.payments,state.checkout.paymentId):null; const code=p?`00020126GYMCORE5204SIMULADO${p.id.toUpperCase()}`:'';
  $('co-method-body').innerHTML=state.coMethod==='Pix'
    ?`<div class="pix-box"><div class="pix-qr" role="img" aria-label="QR Code Pix simulado"></div><div style="min-width:0;"><div class="lr-name">Pix copia e cola</div><div class="pix-code">${code}</div><button type="button" class="btn btn-secondary btn-sm" style="margin-top:8px;" onclick="copyText('${code}','Código Pix copiado.')">${icon('copy')}Copiar código</button></div></div>`
    :`<div class="pix-box"><div class="dev-ico">${icon('card')}</div><div><div class="lr-name">Cartão salvo final 4242</div><div class="lr-sub">Cartão de demonstração. Este protótipo não coleta dados de cartão.</div></div></div>`;
  $('co-rec').setAttribute('aria-checked',String(state.coRec));
  $('co-rec-desc').textContent=state.coMethod==='Pix'?'Autorize uma vez e as próximas mensalidades são cobradas por Pix Automático.':'As próximas mensalidades serão cobradas no cartão salvo.';
}
$('co-method').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; state.coMethod=b.dataset.m; renderCheckoutMethod(); });
$('co-rec').addEventListener('click',()=>{ state.coRec=!state.coRec; renderCheckoutMethod(); });

/* ---------- Funil de vendas (CRM) ---------- */
const PATH=['Novo','Contato','Aula experimental','Proposta','Matriculado'];
function renderFunil(){
  const L=DB.leads, ativos=L.filter(l=>l.etapa!=='Matriculado'&&l.etapa!=='Perdido').length, mat=L.filter(l=>l.etapa==='Matriculado').length, per=L.filter(l=>l.etapa==='Perdido').length;
  const conv=(mat+per)?Math.round(mat/(mat+per)*100):0, pct=Math.min(100,DB.crm.contatosHoje/DB.crm.metaContatos*100);
  $('funil-metrics').innerHTML=`<div class="kpi t-violet"><div class="kpi-top"><div class="kpi-icon">${icon('funnel')}</div></div><div class="kpi-val">${ativos}</div><div class="kpi-label">Leads em andamento</div></div><div class="kpi t-lime"><div class="kpi-top"><div class="kpi-icon">${icon('trend')}</div></div><div class="kpi-val">${conv}%</div><div class="kpi-label">Conversão: matriculados ÷ finalizados</div></div><div class="kpi"><div class="kpi-top"><div class="kpi-icon">${icon('phone')}</div></div><div class="kpi-val">${DB.crm.contatosHoje}/${DB.crm.metaContatos}</div><div class="kpi-label">Contatos feitos hoje</div><div class="progress-track" role="progressbar" aria-label="Meta diária de contatos" aria-valuemin="0" aria-valuemax="${DB.crm.metaContatos}" aria-valuenow="${DB.crm.contatosHoje}"><div class="progress-fill" style="width:${pct}%"></div></div><button class="btn btn-secondary btn-sm" style="margin-top:10px;align-self:flex-start;" onclick="registrarContato()">Registrar contato</button></div>`;
  $('kanban').innerHTML=ETAPAS.map(et=>{
    const cards=L.filter(l=>l.etapa===et); const idx=PATH.indexOf(et);
    return `<div class="kcol" role="group" aria-label="Etapa ${et}"><div class="kcol-head"><span>${et}</span><span class="n">${cards.length}</span></div>${cards.map(l=>{
      const prev=idx>0?`<button class="btn btn-secondary" onclick="moveLead('${l.id}',-1)" aria-label="Voltar ${esc(l.nome)} para ${PATH[idx-1]}">${icon('chevL')}</button>`:'';
      const next=idx>=0&&idx<PATH.length-1?`<button class="btn btn-secondary" onclick="moveLead('${l.id}',1)" aria-label="Avançar ${esc(l.nome)} para ${PATH[idx+1]}">${icon('chevR')}</button>`:'';
      const lost=idx>=0&&idx<PATH.length-1?`<button class="btn btn-ghost" onclick="perderLead('${l.id}')">Perdido</button>`:'';
      const reopen=et==='Perdido'?`<button class="btn btn-secondary" onclick="reabrirLead('${l.id}')">Reabrir</button>`:'';
      const conv2=et==='Matriculado'?(l.aluno?`<span class="badge badge-success">${icon('check')}Aluno cadastrado</span>`:`<button class="btn btn-primary" onclick="cadastrarLead('${l.id}')">Cadastrar como aluno</button>`):'';
      return `<div class="kcard"><b>${esc(l.nome)}</b><div class="meta">${esc(l.interesse)} · ${esc(l.origem)} · há ${l.dias} ${plural(l.dias,'dia','dias')}</div><div class="k-actions">${prev}${next}${lost}${reopen}${conv2}</div></div>`;
    }).join('')||'<div class="helper-text" style="padding:6px;">Nenhum lead nesta etapa.</div>'}</div>`;
  }).join('');
}
function moveLead(id,dir){ const l=byId(DB.leads,id); const i=PATH.indexOf(l.etapa); l.etapa=PATH[i+dir]; l.dias=0; if(l.etapa==='Matriculado'){ logEvent('Lead convertido',ADMIN_NAME,`${l.nome} avançou para Matriculado no funil.`); toast(`${shortName(l.nome)} fechou! Cadastre como aluno para criar a matrícula.`); } else toast(`${shortName(l.nome)} avançou para ${l.etapa}.`,{type:'info'}); refreshAll(); }
function perderLead(id){ const l=byId(DB.leads,id); confirmAction({title:'Marcar lead como perdido?',danger:true,confirmLabel:'Marcar como perdido',body:`<p><b>${esc(l.nome)}</b> sai do funil ativo. Você pode reabrir o lead depois.</p>`,onConfirm:()=>{ l.etapa='Perdido'; refreshAll(); toast('Lead marcado como perdido.',{type:'info'}); }}); }
function reabrirLead(id){ const l=byId(DB.leads,id); l.etapa='Novo'; refreshAll(); toast(`${shortName(l.nome)} voltou para Novo.`); }
function cadastrarLead(id){ const l=byId(DB.leads,id); l.aluno=true; openNovoAluno(); $('na-nome').value=l.nome; $('na-telefone').value=l.telefone; refreshAll(); }
function registrarContato(){ if(DB.crm.contatosHoje>=DB.crm.metaContatos){ toast('Meta de contatos de hoje já foi batida.',{type:'info'}); return; } DB.crm.contatosHoje++; refreshAll(); toast(`Contato registrado. Faltam ${Math.max(0,DB.crm.metaContatos-DB.crm.contatosHoje)} para a meta.`); }
function openNovoLead(){
  openForm({title:'Novo lead',submitLabel:'Cadastrar lead',fields:[
    {name:'nome',label:'Nome',required:true,requiredMsg:'Informe o nome do interessado.',placeholder:'Ex.: Fábio Teixeira'},
    {name:'telefone',label:'Telefone',type:'tel',half:true,required:true,requiredMsg:'Informe um telefone com DDD.',placeholder:'(11) 90000-0000',validate:v=>v.replace(/\D/g,'').length<10?'Informe o telefone com DDD.':''},
    {name:'origem',label:'Origem',type:'select',half:true,options:['Instagram','Indicação','Site','Google','Balcão']},
    {name:'interesse',label:'Interesse',type:'select',options:DB.modalidades.filter(m=>m.ativo).map(m=>m.nome)}],
    onSubmit:v=>{ DB.leads.unshift({id:uid('l'),nome:v.nome,telefone:v.telefone,origem:v.origem,interesse:v.interesse,etapa:'Novo',dias:0}); refreshAll(); toast(`${shortName(v.nome)} entrou no funil.`); }});
}

/* ---------- Aulas ---------- */
const weekDays=()=>[14,15,16,17,18,19,20].map(d=>`2026-09-${d}`);
function classState(c){ return c.inscritos.length>=c.vagas?(c.espera.length?'Lista de espera':'Lotada'):'Aberta'; }
function bookClass(cid,sid){
  const c=byId(DB.classes,cid), enr=currentEnrollment(sid);
  if(!enr||enr.status!=='Ativa') return {ok:false,msg:'Só alunos com matrícula ativa podem reservar aulas.'};
  if(isBlocked(sid)) return {ok:false,msg:'Acesso bloqueado por inadimplência. Regularize para reservar.'};
  if(c.data<TODAY_ISO) return {ok:false,msg:'Esta aula já aconteceu.'};
  if(c.inscritos.includes(sid)||c.espera.includes(sid)) return {ok:false,msg:'Este aluno já está nesta aula.'};
  if(c.inscritos.length<c.vagas){ c.inscritos.push(sid); return {ok:true,status:'reservada'}; }
  c.espera.push(sid); return {ok:true,status:'espera'};
}
function cancelClass(cid,sid){
  const c=byId(DB.classes,cid); const i=c.inscritos.indexOf(sid);
  if(i>=0){ c.inscritos.splice(i,1); if(c.espera.length){ const nx=c.espera.shift(); c.inscritos.push(nx); if(nx===AL_ID) DB.notifications.s1.unshift({id:uid('ns'),texto:`Sua vaga em ${c.nome} (${classDateLabel(c.data)}, ${c.hora}) foi confirmada: saiu da lista de espera.`,data:TODAY_ISO,lida:false}); return {promoted:nx}; } }
  else c.espera=c.espera.filter(x=>x!==sid);
  return {};
}
function renderClasses(){
  $('class-days').innerHTML=weekDays().map(iso=>{ const d=new Date(iso+'T12:00:00'); const n=DB.classes.filter(c=>c.data===iso).length; return `<button class="day-tab" data-day="${iso}" aria-pressed="${iso===state.classDay}" aria-label="${classDateLabel(iso)}, ${n} ${plural(n,'aula','aulas')}"><small>${d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}</small><strong>${iso.slice(8)}</strong></button>`; }).join('');
  const list=DB.classes.filter(c=>c.data===state.classDay).sort((a,b)=>a.hora.localeCompare(b.hora));
  $('class-list').innerHTML=list.length?list.map(c=>{
    const t=byId(DB.trainers,c.trainerId), st=classState(c), past=c.data<TODAY_ISO, pct=Math.round(c.inscritos.length/c.vagas*100);
    return `<div class="class-card"><div class="class-time">${c.hora}<small>${c.dur} min</small></div><div><div class="title">${esc(c.nome)} <span class="chip">${esc(c.modalidade)}</span></div><div class="lr-sub">com ${esc(t.nome)} · ${c.inscritos.length} de ${c.vagas} vagas${c.espera.length?` · ${c.espera.length} na lista de espera`:''}</div><div class="meter" role="img" aria-label="${pct}% das vagas ocupadas"><span class="${pct>=100?'full':pct>=75?'high':''}" style="width:${Math.min(100,pct)}%"></span></div></div><div class="cc-act" style="display:flex;gap:8px;align-items:center;">${past?badge('aula','Aberta','Encerrada').replace('badge-success','badge-neutral'):badge('aula',st)}<button class="btn btn-secondary btn-sm" onclick="openRoster('${c.id}')">Inscritos</button></div></div>`;
  }).join(''):emptyBox('calendar','Nenhuma aula neste dia','Use “Nova aula” para montar a grade.');
}
$('class-days').addEventListener('click',e=>{ const b=e.target.closest('[data-day]'); if(!b) return; state.classDay=b.dataset.day; renderClasses(); const nb=document.querySelector(`[data-day="${state.classDay}"]`); if(nb) nb.focus(); });
function openRoster(cid){ state.rosterId=cid; renderRoster(); openModal('modal-info'); }
function renderRoster(){
  const c=byId(DB.classes,state.rosterId); if(!c) return; const t=byId(DB.trainers,c.trainerId);
  const row=(sid,wait)=>{ const s=byId(DB.students,sid); return `<div class="list-row"><div class="avatar-sm">${initials(s.nome)}</div><div style="flex:1;"><div class="lr-name">${esc(s.nome)}</div><div class="lr-sub">${wait?'Na lista de espera':'Reserva confirmada'}</div></div><button class="btn btn-danger-ghost btn-sm" onclick="rosterRemove('${c.id}','${sid}')">Remover</button></div>`; };
  const elig=DB.students.filter(s=>s.ativo&&!c.inscritos.includes(s.id)&&!c.espera.includes(s.id));
  $('in-title').textContent=`${c.nome} · ${classDateLabel(c.data)}, ${c.hora}`;
  $('in-body').innerHTML=`<div class="lr-sub" style="margin-bottom:10px;">com ${esc(t.nome)} · ${c.inscritos.length} de ${c.vagas} vagas</div><div class="section-title">Inscritos</div>${c.inscritos.length?c.inscritos.map(s=>row(s,false)).join(''):'<div class="helper-text">Ninguém inscrito ainda.</div>'}${c.espera.length?`<div class="section-title">Lista de espera</div>${c.espera.map(s=>row(s,true)).join('')}`:''}<div class="section-title">Adicionar aluno</div><div style="display:flex;gap:8px;"><select id="roster-add" aria-label="Aluno para adicionar">${optHtml(elig,s=>s.nome)}</select><button class="btn btn-brand" onclick="rosterAdd('${c.id}')">Adicionar</button></div><div class="field-error" id="roster-err" role="alert" hidden></div>`;
}
function rosterAdd(cid){ const sid=$('roster-add').value; if(!sid) return; const r=bookClass(cid,sid); const err=$('roster-err'); if(!r.ok){ err.innerHTML=icon('alert')+'<span>'+esc(r.msg)+'</span>'; err.hidden=false; return; } logEvent('Reserva de aula',ADMIN_NAME,`${byId(DB.students,sid).nome} ${r.status==='espera'?'entrou na lista de espera de':'foi inscrito em'} ${byId(DB.classes,cid).nome}.`); refreshAll(); renderRoster(); toast(r.status==='espera'?'Aula lotada: aluno entrou na lista de espera.':'Aluno inscrito.',{type:r.status==='espera'?'info':'success'}); }
function rosterRemove(cid,sid){ const r=cancelClass(cid,sid); refreshAll(); renderRoster(); toast(r.promoted?`Reserva removida. ${shortName(byId(DB.students,r.promoted).nome)} saiu da espera e entrou na aula.`:'Reserva removida.',{type:'info'}); }
function openNovaAula(){
  openForm({title:'Nova aula',submitLabel:'Criar aula',fields:[
    {name:'nome',label:'Nome da aula',required:true,requiredMsg:'Dê um nome à aula.',placeholder:'Ex.: Funcional Energia'},
    {name:'modalidade',label:'Modalidade',type:'select',half:true,options:DB.modalidades.filter(m=>m.ativo).map(m=>m.nome)},
    {name:'trainerId',label:'Personal trainer',type:'select',half:true,options:DB.trainers.filter(t=>t.ativo).map(t=>({value:t.id,label:t.nome}))},
    {name:'data',label:'Dia',type:'select',half:true,value:state.classDay,options:weekDays().map(d=>({value:d,label:classDateLabel(d)}))},
    {name:'hora',label:'Horário',type:'time',half:true,value:'18:00',required:true,requiredMsg:'Informe o horário.'},
    {name:'dur',label:'Duração (min)',type:'number',half:true,value:'60',min:15,required:true,validate:v=>!(v>=15&&v<=180)?'Informe entre 15 e 180 minutos.':''},
    {name:'vagas',label:'Vagas',type:'number',half:true,value:'8',min:1,required:true,validate:v=>!(Number.isInteger(v)&&v>=1&&v<=60)?'Informe de 1 a 60 vagas.':''}],
    onSubmit:v=>{ if(DB.classes.some(c=>c.trainerId===v.trainerId&&c.data===v.data&&c.hora===v.hora)){ setErr('fm-hora','Este personal já tem uma aula neste horário.'); return false; } DB.classes.push({id:uid('c'),nome:v.nome,modalidade:v.modalidade,trainerId:v.trainerId,data:v.data,hora:v.hora,dur:v.dur,vagas:v.vagas,inscritos:[],espera:[]}); state.classDay=v.data; logEvent('Aula criada',ADMIN_NAME,`Aula "${v.nome}" criada para ${classDateLabel(v.data)}, ${v.hora}.`); refreshAll(); toast(`Aula "${v.nome}" criada.`); }});
}

/* ---------- Controle de acesso ---------- */
function renderAccess(){
  const list=[...DB.access].sort((a,b)=>b.hora.localeCompare(a.hora)); const ok=list.filter(a=>a.resultado==='Liberado').length;
  $('access-sub').textContent=`${ok} ${plural(ok,'liberada','liberadas')} · ${list.length-ok} ${plural(list.length-ok,'bloqueada','bloqueadas')}`;
  $('access-feed').innerHTML=list.map(a=>{ const s=byId(DB.students,a.alunoId); return `<div class="feed-row"><span class="t">${a.hora}</span><div class="avatar-sm">${initials(s.nome)}</div><div style="flex:1;min-width:0;"><div class="lr-name">${esc(s.nome)}</div><div class="lr-sub">${esc(a.metodo)} · ${esc(a.dispositivo)}${a.motivo?` · ${esc(a.motivo)}`:''}</div>${a.flag?`<div class="helper-box warn" style="margin:6px 0 0;">${icon('alert','sm')} ${esc(a.flag)}</div>`:''}</div>${badge('acesso',a.resultado)}</div>`; }).join('');
  const rule=(k,t,d,locked)=>`<div class="switch-row"><div><div class="sr-t">${t}</div><div class="sr-d">${d}</div></div><button class="switch" role="switch" aria-checked="${locked?true:DB.settings[k]}" aria-label="${t}" ${locked?'disabled':`data-setting="${k}"`}></button></div>`;
  $('access-rules').innerHTML=rule('exigeMatriculaAtiva','Exigir matrícula ativa','Matrículas pendentes, expiradas ou canceladas não passam.',true)+rule('blockInadimplente','Bloquear inadimplentes','Aluno com cobrança vencida fica sem acesso à catraca e às reservas do app.')+rule('antiFraude','Alerta antifraude','Sinaliza acessos repetidos em catracas diferentes em poucos minutos.');
  $('access-devices').innerHTML=DB.devices.map(d=>`<div class="device-row"><div class="dev-ico">${icon(d.tipo.includes('Totem')?'qr':'door')}</div><div style="flex:1;"><div class="lr-name">${esc(d.nome)}</div><div class="lr-sub">${esc(d.tipo)}</div></div>${badge('dispositivo',d.status)}</div>`).join('');
}
$('access-rules').addEventListener('click',e=>{ const b=e.target.closest('[data-setting]'); if(!b) return; const k=b.dataset.setting; DB.settings[k]=!DB.settings[k]; logEvent('Regra de acesso alterada',ADMIN_NAME,`Regra "${k==='blockInadimplente'?'bloquear inadimplentes':'alerta antifraude'}" ${DB.settings[k]?'ativada':'desativada'}.`); refreshAll(); toast(DB.settings[k]?'Regra ativada.':'Regra desativada.',{type:'info',undo:()=>{ DB.settings[k]=!DB.settings[k]; refreshAll(); }}); });
function evalAccess(sid,dispositivo,metodo){
  const s=byId(DB.students,sid), enr=currentEnrollment(sid); let res='Liberado',motivo='',flag='';
  if(!s.ativo){ res='Bloqueado'; motivo='Conta inativa'; }
  else if(DB.settings.exigeMatriculaAtiva&&(!enr||enr.status!=='Ativa')){ res='Bloqueado'; motivo=enr?`Matrícula ${enr.status.toLowerCase()}`:'Sem matrícula'; }
  else if(isBlocked(sid)){ res='Bloqueado'; motivo='Cobrança vencida: regularizar no app ou na recepção'; }
  const hora=stamp().split(' ')[1];
  if(res==='Liberado'&&DB.settings.antiFraude&&DB.access.some(a=>a.alunoId===sid&&a.resultado==='Liberado'&&a.dispositivo!==dispositivo&&minutesOf(hora)-minutesOf(a.hora)<=10&&minutesOf(hora)>=minutesOf(a.hora))) flag='Possível compartilhamento de matrícula: acessos em catracas diferentes em menos de 10 minutos';
  DB.access.unshift({id:uid('ac'),alunoId:sid,hora,metodo,dispositivo,resultado:res,motivo,flag});
  if(res==='Liberado'&&!(DB.checkins[sid]=DB.checkins[sid]||[]).some(c=>c.d===TODAY_ISO)) DB.checkins[sid].push({d:TODAY_ISO,h:hora});
  logEvent(res==='Liberado'?'Acesso liberado':'Acesso bloqueado','Sistema',`${s.nome} em ${dispositivo}${motivo?`: ${motivo}`:''}.`);
  refreshAll(); toast(res==='Liberado'?`Acesso liberado para ${shortName(s.nome)}.${flag?' Atenção: alerta antifraude.':''}`:`Acesso bloqueado: ${motivo}.`,{type:res==='Liberado'?'success':'error'});
}
function openSimularAcesso(){
  openForm({title:'Simular passagem na catraca',submitLabel:'Simular passagem',intro:'Escolha quem tenta entrar. O resultado depende da conta, da matrícula e do financeiro.',fields:[
    // Default to another student: if Marina (the demo student) passes here, her check-in is already done in the app.
    {name:'aluno',label:'Aluno',type:'select',value:(DB.students.find(s=>s.ativo&&s.id!==AL_ID)||DB.students[0]).id,options:DB.students.map(s=>({value:s.id,label:s.nome+(s.ativo?'':' (inativo)')}))},
    {name:'dispositivo',label:'Dispositivo',type:'select',half:true,options:DB.devices.filter(d=>d.status==='Online').map(d=>d.nome)},
    {name:'metodo',label:'Método',type:'select',half:true,options:['Facial','Biometria','Totem (CPF)','QR Code']}],
    onSubmit:v=>{ evalAccess(v.aluno,v.dispositivo,v.metodo); }});
}

/* ---------- Retenção ---------- */
function renderRetencao(){
  const ativos=DB.students.filter(s=>s.ativo&&(currentEnrollment(s.id)||{}).status==='Ativa');
  const alto=ativos.filter(s=>riskOf(s.id)==='Alto').length, medio=ativos.filter(s=>riskOf(s.id)==='Médio').length, bd=upcomingBirthdays(7);
  const k=(tone,ic,val,lb)=>`<div class="kpi t-${tone}"><div class="kpi-top"><div class="kpi-icon">${icon(ic)}</div></div><div class="kpi-val">${val}</div><div class="kpi-label">${lb}</div></div>`;
  $('ret-kpis').innerHTML=k(alto?'heat':'amber','alert',alto,'Risco alto · 14+ dias sem treinar')+k('amber','clock',medio,'Risco médio · 7 a 13 dias')+k('violet','cake',bd.length,'Aniversários nos próximos 7 dias')+k('lime','star',npsScore(),'NPS atual');
  $('ret-bday').innerHTML=bd.length?bd.map(x=>`<div class="list-row"><div class="avatar-sm">${initials(x.s.nome)}</div><div style="flex:1;"><div class="lr-name">${esc(shortName(x.s.nome))}</div><div class="lr-sub">${x.diff===0?'Hoje':'Em '+x.diff+' '+plural(x.diff,'dia','dias')} · ${age(x.s.nascimento)+(x.diff>0?1:0)} anos</div></div><button class="btn btn-secondary btn-sm" onclick="parabenizar('${x.s.id}')">${icon('cake')}Parabenizar</button></div>`).join(''):'<div class="helper-text">Nenhum aniversário nesta semana.</div>';
  const n=DB.nps.length, pro=DB.nps.filter(x=>x.nota>=9).length, pas=DB.nps.filter(x=>x.nota>=7&&x.nota<=8).length, det=DB.nps.filter(x=>x.nota<=6).length;
  const counts=Array.from({length:11},(_,i)=>DB.nps.filter(x=>x.nota===i).length), mx=Math.max(1,...counts);
  const lbl=npsScore()>=75?'Excelência':npsScore()>=50?'Zona de qualidade':npsScore()>=0?'Zona de aperfeiçoamento':'Zona crítica';
  $('ret-nps').innerHTML=`<div style="display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;"><div class="big-num">${npsScore()}</div><div><span class="badge badge-brand">${icon('star')}${lbl}</span><div class="lr-sub" style="margin-top:4px;">${n} respostas · ${pro} promotores · ${pas} neutros · ${det} detratores</div></div></div><div class="nps-bars" role="img" aria-label="Distribuição das notas de 0 a 10">${counts.map((c,i)=>`<div style="height:${Math.max(5,c/mx*100)}%;background:${i>=9?'var(--success-vivid)':i>=7?'var(--warning-vivid)':'var(--danger-vivid)'};"></div>`).join('')}</div><div class="nps-scale">${counts.map((_,i)=>`<span>${i}</span>`).join('')}</div><div class="rule-title">Últimos comentários</div>${DB.nps.filter(x=>x.comentario).slice().sort((a,b)=>b.data.localeCompare(a.data)).slice(0,3).map(x=>`<div class="list-row"><div style="flex:1;"><div class="lr-name" style="font-size:14px;">“${esc(x.comentario)}”</div><div class="lr-sub">${esc(shortName(byId(DB.students,x.alunoId).nome))} · nota ${x.nota} · ${fmtDate(x.data)}</div></div></div>`).join('')}`;
}
function parabenizar(sid){ const tp=DB.templates.find(t=>t.nome==='Parabéns'); sendMessage(sid,tp.nome,tp.canal); logEvent('Mensagem enviada',ADMIN_NAME,`Parabéns enviado para ${byId(DB.students,sid).nome}.`); refreshAll(); toast(`Parabéns enviado para ${shortName(byId(DB.students,sid).nome)} no WhatsApp.`); }
function openMensagem(sid,tplName){
  const s=byId(DB.students,sid); const tpl=DB.templates.find(t=>t.nome===tplName)||DB.templates[3];
  openForm({title:`Mensagem para ${shortName(s.nome)}`,submitLabel:'Enviar mensagem',intro:`Última visita há ${daysSinceCheckin(sid)>=9999?'muito tempo':daysSinceCheckin(sid)+' dias'}. A mensagem é enviada no canal do modelo (simulação).`,fields:[
    {name:'modelo',label:'Modelo',type:'select',value:tpl.nome,options:DB.templates.map(t=>t.nome)},
    {name:'texto',label:'Mensagem',type:'textarea',value:fillTpl(tpl.texto,s),required:true,requiredMsg:'A mensagem não pode ficar vazia.'}],
    onSubmit:v=>{ const t=DB.templates.find(x=>x.nome===v.modelo); sendMessage(sid,t.nome,t.canal); DB.crm.contatosHoje++; logEvent('Mensagem enviada',ADMIN_NAME,`${t.nome} enviada para ${s.nome} por ${t.canal}.`); refreshAll(); toast(`Mensagem enviada para ${shortName(s.nome)} por ${t.canal}.`); }});
  $('fm-modelo').addEventListener('change',e=>{ const t=DB.templates.find(x=>x.nome===e.target.value); $('fm-texto').value=fillTpl(t.texto,s); });
}

/* ---------- Caixa e estoque ---------- */
const stockStatus=p=>p.estoque===0?'Zerado':p.estoque<=p.minimo?'Baixo':'OK';
function renderCaixa(){
  const ent=DB.cash.filter(c=>c.tipo==='Entrada').reduce((s,c)=>s+c.valor,0), sai=DB.cash.filter(c=>c.tipo==='Saída').reduce((s,c)=>s+c.valor,0);
  const k=(tone,ic,val,lb)=>`<div class="kpi t-${tone}"><div class="kpi-top"><div class="kpi-icon">${icon(ic)}</div></div><div class="kpi-val mono">${fmtBRL(val)}</div><div class="kpi-label">${lb}</div></div>`;
  $('cash-summary').innerHTML=k('lime','cash',ent,'Entradas de hoje')+k('amber','wallet',sai,'Saídas de hoje')+k('violet','bag',ent-sai,'Saldo do dia');
  const low=DB.products.filter(p=>stockStatus(p)!=='OK');
  $('stock-alerts').innerHTML=low.length?`<div class="attention"><div class="attn-row warning">${icon('alert')}<span class="attn-text">${low.length} ${plural(low.length,'produto precisa','produtos precisam')} de reposição: ${low.map(p=>esc(p.nome)).join(', ')}.</span></div></div>`:'';
}
function openNovaVenda(){
  openForm({title:'Registrar venda',submitLabel:'Registrar venda',fields:[
    {name:'produto',label:'Produto',type:'select',options:DB.products.map(p=>({value:p.id,label:`${p.nome} · ${fmtBRL(p.preco)} · estoque ${p.estoque}`}))},
    {name:'qtd',label:'Quantidade',type:'number',half:true,value:'1',min:1,required:true,validate:(v,all)=>{ const p=byId(DB.products,all.produto); return !(Number.isInteger(v)&&v>=1)?'Informe uma quantidade inteira.':v>p.estoque?`Só há ${p.estoque} em estoque.`:''; }},
    {name:'forma',label:'Forma de pagamento',type:'select',half:true,options:['Pix','Cartão','Dinheiro']}],
    onSubmit:v=>{ const p=byId(DB.products,v.produto); p.estoque-=v.qtd; DB.cash.unshift({id:uid('cx'),hora:stamp().split(' ')[1],tipo:'Entrada',desc:`Venda: ${p.nome} × ${v.qtd}`,valor:p.preco*v.qtd,forma:v.forma}); refreshAll(); toast(`Venda de ${fmtBRL(p.preco*v.qtd)} registrada.`); }});
}
function openNovaDespesa(){
  openForm({title:'Registrar despesa',submitLabel:'Registrar despesa',fields:[
    {name:'desc',label:'Descrição',required:true,requiredMsg:'Descreva a despesa.',placeholder:'Ex.: Manutenção da esteira'},
    {name:'valor',label:'Valor (R$)',type:'number',half:true,step:'0.01',min:0,required:true,validate:v=>!(v>0)?'Informe um valor maior que zero.':''},
    {name:'forma',label:'Forma',type:'select',half:true,options:['Dinheiro','Pix','Cartão']}],
    onSubmit:v=>{ DB.cash.unshift({id:uid('cx'),hora:stamp().split(' ')[1],tipo:'Saída',desc:v.desc,valor:v.valor,forma:v.forma}); refreshAll(); toast(`Despesa de ${fmtBRL(v.valor)} registrada.`); }});
}
function reporEstoque(id){ const p=byId(DB.products,id); p.estoque+=10; logEvent('Estoque reposto',ADMIN_NAME,`10 unidades de ${p.nome} repostas.`); refreshAll(); toast(`+10 unidades de ${p.nome}.`,{undo:()=>{ p.estoque-=10; refreshAll(); }}); }

/* ---------- Comunicação ---------- */
const COM_TABS=[['comunicados','Comunicados'],['automacoes','Automações'],['modelos','Modelos'],['envios','Envios']];
function renderComunicacao(){
  $('com-tabs').innerHTML=COM_TABS.map(([k,l])=>`<button role="tab" data-ctab="${k}" aria-selected="${k===state.comTab}">${l}</button>`).join('');
  const pane=$('com-pane');
  if(state.comTab==='comunicados'){
    pane.innerHTML=`<div class="section-title">Mural do app <button class="btn btn-primary btn-sm" onclick="openNovoComunicado()">${icon('plus')}Novo comunicado</button></div>`+DB.news.map(n=>`<div class="news-item"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;"><b>${esc(n.titulo)}</b><span class="chip">${esc(n.publico)}</span></div><p style="margin-top:4px;color:var(--ink-muted);">${esc(n.texto)}</p><div class="lr-sub" style="margin-top:6px;">${fmtDate(n.data)}</div></div>`).join('');
  } else if(state.comTab==='automacoes'){
    const groups=['Cobrança','Retenção','Relacionamento'];
    pane.innerHTML=groups.map(g=>`<div class="rule-title" style="margin-top:${g==='Cobrança'?0:18}px;">${g}</div>`+DB.automacoes.filter(a=>a.grupo===g).map(a=>`<div class="switch-row"><div><div class="sr-t">${esc(a.nome)}</div><div class="sr-d"><span class="chip">${esc(a.canal)}</span> Gatilho: ${esc(a.gatilho)} · ${a.enviados} ${plural(a.enviados,'envio','envios')} em 30 dias</div></div><button class="switch" role="switch" aria-checked="${a.ativa}" aria-label="${esc(a.nome)}" data-auto="${a.id}"></button></div>`).join('')).join('');
  } else if(state.comTab==='modelos'){
    pane.innerHTML=`<div class="grid-auto">${DB.templates.map(t=>`<div class="int-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><b style="font-family:var(--font-display);font-size:16px;">${esc(t.nome)}</b><span class="chip">${esc(t.canal)}</span></div><p style="color:var(--ink-muted);font-size:13.5px;">${esc(t.texto)}</p><button class="btn btn-secondary btn-sm" style="align-self:flex-start;" onclick="editarModelo('${t.id}')">${icon('edit')}Editar</button></div>`).join('')}</div><div class="helper-text">Variáveis disponíveis: {nome}, {valor}, {vencimento}, {dias}.</div>`;
  } else {
    pane.innerHTML=`<div class="table-wrap" id="tw-envios" style="margin:-20px;"></div><div class="pager" id="pager-envios" style="margin:20px -20px -20px;"></div>`; renderTable('envios');
  }
}
$('com-tabs').addEventListener('click',e=>{ const b=e.target.closest('[data-ctab]'); if(!b) return; state.comTab=b.dataset.ctab; renderComunicacao(); const nb=document.querySelector(`[data-ctab="${state.comTab}"]`); if(nb) nb.focus(); });
$('com-pane').addEventListener('click',e=>{ const b=e.target.closest('[data-auto]'); if(!b) return; const a=byId(DB.automacoes,b.dataset.auto); a.ativa=!a.ativa; logEvent('Automação alterada',ADMIN_NAME,`Automação "${a.nome}" ${a.ativa?'ativada':'desativada'}.`); refreshAll(); toast(`Automação ${a.ativa?'ativada':'desativada'}.`,{type:'info',undo:()=>{ a.ativa=!a.ativa; refreshAll(); }}); });
function openNovoComunicado(){
  openForm({title:'Novo comunicado',submitLabel:'Publicar comunicado',intro:'O comunicado aparece no mural do app e chega como notificação.',fields:[
    {name:'titulo',label:'Título',required:true,requiredMsg:'Informe um título.',placeholder:'Ex.: Manutenção da piscina'},
    {name:'texto',label:'Mensagem',type:'textarea',required:true,requiredMsg:'Escreva a mensagem do comunicado.'},
    {name:'publico',label:'Público',type:'select',options:['Todos','Alunos ativos','Personais']}],
    onSubmit:v=>{ DB.news.unshift({id:uid('n'),titulo:v.titulo,texto:v.texto,data:TODAY_ISO,publico:v.publico}); if(v.publico!=='Personais') DB.notifications.s1.unshift({id:uid('ns'),texto:`Novo comunicado: ${v.titulo}`,data:TODAY_ISO,lida:false}); if(v.publico!=='Alunos ativos') DB.notifications.t1.unshift({id:uid('nt'),texto:`Novo comunicado: ${v.titulo}`,data:TODAY_ISO,lida:false}); logEvent('Comunicado publicado',ADMIN_NAME,`Comunicado "${v.titulo}" publicado para ${v.publico.toLowerCase()}.`); refreshAll(); toast('Comunicado publicado no app.'); }});
}
function editarModelo(id){
  const t=byId(DB.templates,id);
  openForm({title:`Editar modelo: ${t.nome}`,submitLabel:'Salvar modelo',fields:[{name:'texto',label:'Texto da mensagem',type:'textarea',value:t.texto,required:true,requiredMsg:'O texto não pode ficar vazio.',help:'Variáveis: {nome}, {valor}, {vencimento}, {dias}.'}],onSubmit:v=>{ t.texto=v.texto; refreshAll(); toast('Modelo atualizado.'); }});
}

/* ---------- Recompensas ---------- */
function renderRecompensas(){
  const R=DB.rules, row=(k,lb)=>`<div class="switch-row"><div class="sr-t">${lb}</div><div style="display:flex;align-items:center;gap:8px;"><input type="number" min="0" step="1" value="${R[k]}" data-rule="${k}" aria-label="Pontos por ${lb.toLowerCase()}" style="width:84px;"><span class="lr-sub">pts</span></div></div>`;
  $('rew-rules').innerHTML=row('checkin','Check-in')+row('avaliacao','Avaliação física')+row('indicacao','Indicação que vira aluno');
  const rank=DB.students.filter(s=>s.ativo).map(s=>({s,p:pointsOf(s.id)})).sort((a,b)=>b.p-a.p).slice(0,5), mx=Math.max(1,...rank.map(r=>r.p));
  $('rew-ranking').innerHTML=rank.map((r,i)=>`<div class="list-row"><div class="rank-n">${i+1}</div><div style="flex:1;"><div class="lr-name">${esc(shortName(r.s.nome))}</div><div class="meter" style="margin-top:4px;"><span style="width:${r.p/mx*100}%;background:var(--brand);"></span></div></div><b class="mono">${r.p}</b></div>`).join('');
}
$('rew-rules').addEventListener('change',e=>{ const k=e.target.dataset.rule; if(!k) return; const v=parseInt(e.target.value,10); if(!(v>=0)){ toast('Informe um número de pontos igual ou maior que zero.',{type:'error'}); renderRecompensas(); return; } DB.rules[k]=v; refreshAll(); toast('Regra de pontos atualizada.'); });
function openNovoPremio(){
  openForm({title:'Novo prêmio',submitLabel:'Cadastrar prêmio',fields:[
    {name:'nome',label:'Nome do prêmio',required:true,requiredMsg:'Informe o nome do prêmio.',placeholder:'Ex.: Mês grátis de avaliação'},
    {name:'pontos',label:'Pontos necessários',type:'number',half:true,min:1,required:true,validate:v=>!(Number.isInteger(v)&&v>=1)?'Informe pontos inteiros, maiores que zero.':''},
    {name:'estoque',label:'Quantidade disponível',type:'number',half:true,min:0,value:'10',required:true,validate:v=>!(Number.isInteger(v)&&v>=0)?'Informe zero ou mais.':''}],
    onSubmit:v=>{ DB.rewards.push({id:uid('r'),nome:v.nome,pontos:v.pontos,estoque:v.estoque}); refreshAll(); toast(`Prêmio "${v.nome}" cadastrado.`); }});
}
function reporPremio(id){ const r=byId(DB.rewards,id); r.estoque+=5; refreshAll(); toast(`+5 unidades de "${r.nome}".`,{undo:()=>{ r.estoque-=5; refreshAll(); }}); }
function resgatarPremio(rid,sid,host){
  const r=byId(DB.rewards,rid), s=byId(DB.students,sid);
  if(pointsOf(sid)<r.pontos){ toast('Pontos insuficientes para este prêmio.',{type:'error'}); return; }
  if(r.estoque<=0){ toast('Este prêmio está sem estoque no momento.',{type:'error'}); return; }
  confirmAction({title:'Resgatar prêmio?',confirmLabel:'Resgatar',host,body:`<p>Trocar <b>${r.pontos} pontos</b> por <b>${esc(r.nome)}</b>? Você retira na recepção.</p>`,onConfirm:()=>{ DB.redemptions.unshift({id:uid('rd'),alunoId:sid,rewardId:rid,data:TODAY_ISO}); if(r.id!=='r2') r.estoque-=1; logEvent('Prêmio resgatado',s.nome,`${s.nome} resgatou "${r.nome}" por ${r.pontos} pontos.`); refreshAll(); toast(`Resgate feito! Retire "${r.nome}" na recepção.`); }});
}

/* ---------- Relatórios ---------- */
const REPORTS=[
  {id:'inad',cat:'Financeiro',titulo:'Inadimplência',desc:'Cobranças vencidas e dias de atraso',ic:'alert',build:()=>({cols:['Aluno','Valor','Vencimento','Dias de atraso'],rows:DB.payments.filter(p=>p.status==='Vencido').map(p=>[byId(DB.students,p.alunoId).nome,fmtBRL(p.valor),fmtDate(p.vencimento),daysBetween(p.vencimento,TODAY_ISO)])})},
  {id:'plano',cat:'Financeiro',titulo:'Receita por plano',desc:'Cobranças pagas agrupadas por plano',ic:'tag',build:()=>{ const m={}; DB.payments.filter(p=>p.status==='Pago').forEach(p=>{ const n=byId(DB.plans,byId(DB.enrollments,p.enrollmentId).planoId).nome; (m[n]=m[n]||{q:0,t:0}); m[n].q++; m[n].t+=p.valor; }); return {cols:['Plano','Cobranças pagas','Total recebido'],rows:Object.entries(m).map(([n,v])=>[n,v.q,fmtBRL(v.t)])}; }},
  {id:'forma',cat:'Financeiro',titulo:'Formas de pagamento',desc:'Pix, cartão e recorrência',ic:'card',build:()=>{ const m={}; DB.payments.filter(p=>p.status==='Pago').forEach(p=>{ const k=p.metodo||'Não informado'; (m[k]=m[k]||{q:0,t:0}); m[k].q++; m[k].t+=p.valor; }); return {cols:['Forma','Cobranças','Total'],rows:Object.entries(m).map(([n,v])=>[n,v.q,fmtBRL(v.t)])}; }},
  {id:'freq',cat:'Operação',titulo:'Frequência dos alunos',desc:'Check-ins nos últimos 30 dias e risco',ic:'pulse',build:()=>({cols:['Aluno','Check-ins (30 dias)','Último check-in','Risco'],rows:DB.students.filter(s=>s.ativo).sort((a,b)=>checkins30(b.id)-checkins30(a.id)).map(s=>[s.nome,checkins30(s.id),lastCheckin(s.id)?fmtDate(lastCheckin(s.id)):'—',riskOf(s.id)])})},
  {id:'ocup',cat:'Operação',titulo:'Ocupação das aulas',desc:'Vagas, inscritos e lista de espera',ic:'calendar',build:()=>({cols:['Aula','Dia','Vagas','Inscritos','Espera','Ocupação'],rows:DB.classes.map(c=>[c.nome,`${classDateLabel(c.data)} ${c.hora}`,c.vagas,c.inscritos.length,c.espera.length,Math.round(c.inscritos.length/c.vagas*100)+'%'])})},
  {id:'funil',cat:'Comercial',titulo:'Funil de vendas',desc:'Leads por etapa e participação',ic:'funnel',build:()=>({cols:['Etapa','Leads','Participação'],rows:ETAPAS.map(e=>{ const n=DB.leads.filter(l=>l.etapa===e).length; return [e,n,Math.round(n/DB.leads.length*100)+'%']; })})},
  {id:'prof',cat:'Pessoas',titulo:'Produtividade dos professores',desc:'Alunos, treinos e avaliações por personal',ic:'user',build:()=>({cols:['Personal','Alunos ativos','Treinos ativos','Treinos vencidos','Avaliações (30 dias)'],rows:DB.trainers.filter(t=>t.ativo).map(t=>{ const al=[...new Set(activeBondsByTrainer(t.id).map(b=>b.alunoId))]; return [t.nome,al.length,DB.workouts.filter(w=>w.trainerId===t.id&&w.status==='Ativo').length,al.filter(a=>{ const k=workoutStatus(a).k; return k==='Vencido'; }).length,DB.assessments.filter(a=>al.includes(a.alunoId)&&daysBetween(a.data,TODAY_ISO)<=30).length]; })})},
  {id:'aniv',cat:'Pessoas',titulo:'Aniversariantes do mês',desc:'Para ações de relacionamento',ic:'cake',build:()=>({cols:['Aluno','Data','Idade'],rows:DB.students.filter(s=>s.ativo&&s.nascimento.slice(5,7)==='09').sort((a,b)=>a.nascimento.slice(8)-b.nascimento.slice(8)).map(s=>[s.nome,s.nascimento.slice(8)+'/09',age(s.nascimento)+' anos'])})},
];
function renderRelatorios(){
  const cats=['Todos','Financeiro','Operação','Comercial','Pessoas'];
  $('rep-cats').innerHTML=cats.map(c=>`<button data-repcat="${c}" aria-pressed="${c===state.repCat}">${c}</button>`).join('');
  $('rep-cards').innerHTML=REPORTS.filter(r=>state.repCat==='Todos'||r.cat===state.repCat).map(r=>`<button class="report-card" data-rep="${r.id}" aria-pressed="${r.id===state.repId}"><span class="rc-ico">${icon(r.ic)}</span><b>${r.titulo}</b><span>${r.desc}</span></button>`).join('');
  const rep=REPORTS.find(r=>r.id===state.repId), v=$('rep-view');
  if(!rep){ v.hidden=true; return; }
  const d=rep.build(); v.hidden=false;
  v.innerHTML=`<div class="toolbar" style="justify-content:space-between;"><div><h3 style="font-size:18px;">${rep.titulo}</h3><div class="lr-sub">${d.rows.length} ${plural(d.rows.length,'linha','linhas')} · ${rep.desc}</div></div><button class="btn btn-secondary btn-sm" data-csv="${rep.id}">${icon('copy')}Copiar CSV</button></div><div class="table-wrap"><table><thead><tr>${d.cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${d.rows.length?d.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${d.cols.length}" style="position:static;"><div class="empty-state"><b>Sem dados para este relatório</b></div></td></tr>`}</tbody></table></div>`;
}
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-repcat]'); if(c){ state.repCat=c.dataset.repcat; renderRelatorios(); const nb=document.querySelector(`[data-repcat="${state.repCat}"]`); if(nb) nb.focus(); return; }
  const r=e.target.closest('[data-rep]'); if(r){ state.repId=r.dataset.rep; renderRelatorios(); const nb=document.querySelector(`[data-rep="${state.repId}"]`); if(nb) nb.focus(); return; }
  const x=e.target.closest('[data-csv]'); if(x){ const rep=REPORTS.find(q=>q.id===x.dataset.csv), d=rep.build(); copyText([d.cols,...d.rows].map(l=>l.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n'),'CSV copiado. Cole em uma planilha.'); }
});

/* ---------- Rede / unidades ---------- */
function unitData(){
  const ativos=DB.students.filter(s=>s.ativo); const rec=DB.payments.filter(p=>p.status==='Pago'&&p.vencimento.startsWith('2026-09')).reduce((s,p)=>s+p.valor,0);
  const inad=ativos.length?Math.round(ativos.filter(s=>financialStatus(s.id)==='Inadimplente').length/ativos.length*1000)/10:0;
  const vagas=DB.classes.reduce((s,c)=>s+c.vagas,0), ins=DB.classes.reduce((s,c)=>s+c.inscritos.length,0);
  const centro={nome:'Centro',alunos:ativos.length,receita:rec,inad,nps:npsScore(),ocup:vagas?Math.round(ins/vagas*100):0,real:true};
  return [centro,...DB.units.filter(u=>!u.atual).map(u=>({...u,real:false}))];
}
function renderRede(){
  const u=unitData(); const tot=u.reduce((s,x)=>s+x.alunos,0), rec=u.reduce((s,x)=>s+x.receita,0), nps=Math.round(u.reduce((s,x)=>s+x.nps,0)/u.length);
  $('rede-cards').innerHTML=`<div class="kpi t-violet"><div class="kpi-top"><div class="kpi-icon">${icon('users')}</div></div><div class="kpi-val">${tot}</div><div class="kpi-label">Alunos ativos na rede</div></div><div class="kpi t-lime"><div class="kpi-top"><div class="kpi-icon">${icon('cash')}</div></div><div class="kpi-val mono" style="font-size:28px;">${fmtBRL(rec)}</div><div class="kpi-label">Receita do mês na rede</div></div><div class="kpi t-ink"><div class="kpi-top"><div class="kpi-icon">${icon('star')}</div></div><div class="kpi-val">${nps}</div><div class="kpi-label">NPS médio da rede</div></div>`;
}
/* ---------- Integrações ---------- */
function brandLogo(i){
  const mk=k=>{ const b=BRAND_LOGOS[k]; if(!b) return ''; return b.kind==='svg'?`<svg viewBox="0 0 24 24" fill="${b.fill}" aria-hidden="true" focusable="false"><path d="${b.d}"/></svg>`:`<img src="${b.src}" alt="" width="32" height="32">`; };
  const ks=i.logos||[]; const inner=ks.length?ks.map(mk).join(''):(i.glyph?icon(i.glyph):`<span class="lm">${esc(i.sigla)}</span>`);
  return `<div class="int-logo${ks.length>1?' duo':''}" role="img" aria-label="Logo de ${esc(i.nome)}">${inner}</div>`;
}
const INT_ORDER=['Parceiros de acesso','Pagamentos','Mensagens','Hardware','Saúde'];
function renderIntegracoes(){
  const card=i=>{ const n=DB.students.filter(s=>s.origem===i.nome).length; return `<div class="int-card"><div class="int-head">${brandLogo(i)}<div style="flex:1;min-width:0;"><div class="int-name">${esc(i.nome)}</div><div style="margin-top:6px;">${badge('integracao',i.on?'Conectado':'Desconectado')}</div></div></div><p style="color:var(--ink-muted);font-size:13.5px;">${esc(i.desc)}</p>${i.cat==='Parceiros de acesso'?`<div class="stat-line"><span>Alunos vindos do parceiro</span><b>${n}</b></div>`:''}<button class="btn ${i.on?'btn-secondary':'btn-brand'} btn-sm" style="align-self:flex-start;" data-int="${i.id}">${i.on?'Desconectar':'Conectar'}</button></div>`; };
  $('int-grid').innerHTML=INT_ORDER.map(cat=>{ const l=DB.integracoes.filter(i=>i.cat===cat); if(!l.length) return ''; const on=l.filter(i=>i.on).length; return `<section class="int-group" aria-label="${cat}"><div class="section-title"><span>${cat}</span><span class="chip">${on} de ${l.length} ${plural(on,'conectado','conectados')}</span></div><div class="grid-auto">${l.map(card).join('')}</div></section>`; }).join('');
}
$('int-grid').addEventListener('click',e=>{
  const b=e.target.closest('[data-int]'); if(!b) return; const i=byId(DB.integracoes,b.dataset.int);
  if(i.on) confirmAction({title:`Desconectar ${i.nome}?`,danger:true,confirmLabel:'Desconectar',body:`<p>A integração com <b>${esc(i.nome)}</b> será pausada. Dados já importados continuam no sistema.</p>`,onConfirm:()=>{ i.on=false; logEvent('Integração desconectada',ADMIN_NAME,`${i.nome} desconectado.`); refreshAll(); toast(`${i.nome} desconectado.`,{type:'info'}); }});
  else { i.on=true; logEvent('Integração conectada',ADMIN_NAME,`${i.nome} conectado.`); refreshAll(); toast(`${i.nome} conectado (simulação).`); }
});

/* ---------- Tabelas dos módulos novos ---------- */
function initTablesV3(){
  defTable('risco',{pageSize:6,defaultSort:{key:'dias',dir:'desc'},
    getRows:()=>DB.students.filter(s=>s.ativo&&(currentEnrollment(s.id)||{}).status==='Ativa'&&riskOf(s.id)!=='Baixo'),
    empty:{icon:'check',title:'Ninguém em risco agora',text:'Todos os alunos ativos treinaram nos últimos 7 dias.'},
    cols:[
      {key:'nome',label:'Aluno',sort:s=>s.nome,render:s=>`<div class="name-cell"><div class="avatar-sm">${initials(s.nome)}</div><button class="link-btn" onclick="openAlunoDrawer('${s.id}')">${esc(shortName(s.nome))}</button></div>`},
      {key:'dias',label:'Dias sem treinar',sort:s=>daysSinceCheckin(s.id),render:s=>`<b class="mono">${daysSinceCheckin(s.id)>=9999?'—':daysSinceCheckin(s.id)}</b>`},
      {key:'risco',label:'Risco',sort:s=>riskOf(s.id),render:s=>badge('risco',riskOf(s.id))},
      {key:'acoes',label:ACT,cls:'actions-cell',render:s=>`<button class="btn btn-secondary btn-sm" onclick="openMensagem('${s.id}','Sentimos sua falta')">${icon('send')}Enviar mensagem</button>`},
    ]});
  defTable('caixa',{pageSize:6,defaultSort:{key:'hora',dir:'desc'},getRows:()=>DB.cash,empty:{icon:'cash',title:'Sem movimentações hoje'},
    cols:[
      {key:'hora',label:'Hora',sort:c=>c.hora,render:c=>`<span class="mono">${c.hora}</span>`},
      {key:'tipo',label:'Tipo',sort:c=>c.tipo,render:c=>`<span class="badge badge-${c.tipo==='Entrada'?'success':'danger'}">${icon(c.tipo==='Entrada'?'check':'minus')}${c.tipo}</span>`},
      {key:'desc',label:'Descrição',render:c=>esc(c.desc)},
      {key:'forma',label:'Forma',render:c=>`<span class="chip">${c.forma}</span>`},
      {key:'valor',label:'Valor',sort:c=>c.valor,render:c=>`<b class="mono">${c.tipo==='Saída'?'−':''}${fmtBRL(c.valor)}</b>`},
    ]});
  defTable('produtos',{pageSize:6,defaultSort:{key:'nome',dir:'asc'},getRows:()=>DB.products,empty:{icon:'bag',title:'Nenhum produto cadastrado'},
    cols:[
      {key:'nome',label:'Produto',sort:p=>p.nome,render:p=>`<span class="cell-name">${esc(p.nome)}</span><div class="cell-sub mono">${fmtBRL(p.preco)}</div>`},
      {key:'est',label:'Estoque',sort:p=>p.estoque,render:p=>`<b class="mono">${p.estoque}</b><div class="cell-sub">mínimo ${p.minimo}</div>`},
      {key:'status',label:'Situação',sort:p=>stockStatus(p),render:p=>badge('estoque',stockStatus(p))},
      {key:'acoes',label:ACT,cls:'actions-cell',render:p=>`<button class="btn btn-ghost btn-sm" onclick="reporEstoque('${p.id}')">+10</button>`},
    ]});
  defTable('envios',{pageSize:8,defaultSort:{key:'data',dir:'desc'},getRows:()=>DB.messages,empty:{icon:'send',title:'Nenhuma mensagem enviada'},
    cols:[
      {key:'data',label:'Data e hora',sort:m=>m.data,render:m=>`<span class="mono">${fmtDate(m.data.split(' ')[0])} ${m.data.split(' ')[1]}</span>`},
      {key:'aluno',label:'Aluno',sort:m=>byId(DB.students,m.alunoId).nome,render:m=>esc(byId(DB.students,m.alunoId).nome)},
      {key:'modelo',label:'Modelo',sort:m=>m.modelo,render:m=>esc(m.modelo)},
      {key:'canal',label:'Canal',render:m=>`<span class="chip">${esc(m.canal)}</span>`},
      {key:'status',label:'Status',render:m=>badge('envio',m.status)},
    ]});
  defTable('premios',{pageSize:6,defaultSort:{key:'pontos',dir:'asc'},getRows:()=>DB.rewards,empty:{icon:'gift',title:'Nenhum prêmio cadastrado'},
    cols:[
      {key:'nome',label:'Prêmio',sort:r=>r.nome,render:r=>`<span class="cell-name">${esc(r.nome)}</span>`},
      {key:'pontos',label:'Pontos',sort:r=>r.pontos,render:r=>`<b class="mono">${r.pontos}</b>`},
      {key:'estoque',label:'Estoque',sort:r=>r.estoque,render:r=>`<span class="mono">${r.estoque}</span>`},
      {key:'res',label:'Resgates',sort:r=>DB.redemptions.filter(x=>x.rewardId===r.id).length,render:r=>`<span class="mono">${DB.redemptions.filter(x=>x.rewardId===r.id).length}</span>`},
      {key:'acoes',label:ACT,cls:'actions-cell',render:r=>`<button class="btn btn-ghost btn-sm" onclick="reporPremio('${r.id}')">+5</button>`},
    ]});
  defTable('unidades',{pageSize:10,defaultSort:{key:'alunos',dir:'desc'},getRows:unitData,empty:{icon:'building',title:'Nenhuma unidade'},
    cols:[
      {key:'nome',label:'Unidade',sort:u=>u.nome,render:u=>`<span class="cell-name">${esc(u.nome)}</span> ${u.real?'<span class="chip chip-lime">Esta unidade</span>':'<span class="chip">dados simulados</span>'}`},
      {key:'alunos',label:'Alunos ativos',sort:u=>u.alunos,render:u=>`<b class="mono">${u.alunos}</b>`},
      {key:'receita',label:'Receita do mês',sort:u=>u.receita,render:u=>`<span class="mono">${fmtBRL(u.receita)}</span>`},
      {key:'inad',label:'Inadimplência',sort:u=>u.inad,render:u=>`<span class="mono">${nf(u.inad)}%</span>`},
      {key:'nps',label:'NPS',sort:u=>u.nps,render:u=>`<b class="mono">${u.nps}</b>`},
      {key:'ocup',label:'Ocupação das aulas',sort:u=>u.ocup,render:u=>`<span class="mono">${u.ocup}%</span>`},
    ]});
}
function renderModulesV3(){ renderHero(); renderChat(); renderFunil(); renderClasses(); renderAccess(); renderRetencao(); renderCaixa(); renderComunicacao(); renderRecompensas(); renderRelatorios(); renderRede(); renderIntegracoes(); if($('modal-info').classList.contains('open')&&state.rosterId&&$('in-title').textContent.includes('·')) { /* roster aberto é re-renderizado nas ações */ } }
