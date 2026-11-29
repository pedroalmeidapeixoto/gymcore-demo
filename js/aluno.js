/* ==================================================================================
   ALUNO (mobile)
   ================================================================================== */
function alGoTo(page){
  document.querySelectorAll('#al-tabs button').forEach(b=>{ if(b.dataset.al===page) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
  document.querySelectorAll('#view-aluno .mobile-page').forEach(p=>p.classList.toggle('active',p.id==='al-page-'+page));
  const sc=document.querySelector(`#al-page-${page} .app-scroll`); if(sc) sc.scrollTop=0;
}
$('al-tabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) alGoTo(b.dataset.al); });
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const AL_HOST='al';

function renderAlunoHome(){
  const s=byId(DB.students,AL_ID), enr=currentEnrollment(AL_ID), plano=byId(DB.plans,enr.planoId), ck=DB.checkins[AL_ID]; const hoje=ck.find(c=>c.d===TODAY_ISO); const bloq=isBlocked(AL_ID);
  const n30=checkins30(AL_ID);
  const hist=[...ck].sort((a,b)=>(b.d+b.h).localeCompare(a.d+a.h)).slice(0,3);
  const todos=[];
  if(enr.contrato==='Aguardando assinatura') todos.push(`<button class="todo-row warn" data-todo="contrato"><span class="t-ico">${icon('sign')}</span><span style="flex:1;"><b class="lr-name" style="display:block;">Assinar contrato</b><span class="lr-sub">${esc(plano.nome)} · leva 1 minuto</span></span>${icon('chevR')}</button>`);
  if(!s.parq) todos.push(`<button class="todo-row warn" data-todo="parq"><span class="t-ico">${icon('heart')}</span><span style="flex:1;"><b class="lr-name" style="display:block;">Responder o PAR-Q</b><span class="lr-sub">7 perguntas sobre sua saúde</span></span>${icon('chevR')}</button>`);
  if(!DB.nps.some(n=>n.alunoId===AL_ID)) todos.push(`<button class="todo-row" data-todo="nps"><span class="t-ico">${icon('star')}</span><span style="flex:1;"><b class="lr-name" style="display:block;">Avaliar a academia</b><span class="lr-sub">Uma nota de 0 a 10</span></span>${icon('chevR')}</button>`);
  const prox=DB.classes.filter(c=>c.data>=TODAY_ISO&&(c.inscritos.includes(AL_ID)||c.espera.includes(AL_ID))).sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora))[0];
  const fin=financialStatus(AL_ID); const pend=paymentsOf(AL_ID).filter(p=>p.status==='Pendente'||p.status==='Vencido').sort((a,b)=>a.vencimento.localeCompare(b.vencimento))[0];
  let when=''; if(pend){ const d=daysBetween(TODAY_ISO,pend.vencimento); when=d<0?`venceu há ${-d} ${plural(-d,'dia','dias')}`:d===0?'vence hoje':`vence em ${d} ${plural(d,'dia','dias')}`; }
  const bs=activeBondsOf(AL_ID);
  $('al-home').innerHTML=`${bloq?`<div class="blocked-banner">${icon('lock')}<span>Seu acesso está bloqueado por cobrança em atraso. Pague pelo app para liberar a catraca e as reservas.</span></div>`:''}
  <div class="mcard hero-card"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;"><div><div style="color:rgba(255,255,255,.85);font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;">Plano atual</div><div style="font-family:var(--font-display);font-weight:800;font-size:24px;margin-top:2px;">${esc(plano.nome)}</div></div>${badge('matricula',enr.status)}</div><div style="color:rgba(255,255,255,.9);font-size:13.5px;margin:8px 0 14px;">Contratado por ${fmtBRL(enr.valorContratado)} · início em ${fmtDate(enr.inicio)}</div><span class="streak">${icon('flame')}${n30} ${plural(n30,'treino','treinos')} em 30 dias</span></div>
  <div class="mcard"><div class="mcard-head"><h4>Check-in de hoje</h4></div>${hoje?`<div class="checkin-done">${icon('check')}<div>Check-in feito hoje<small>Registrado às ${hoje.h}</small></div></div>`:`<button class="btn btn-primary btn-block" onclick="doCheckin()" ${bloq?'aria-describedby="chk-block"':''}>${icon('check')}Registrar check-in</button>${bloq?'<div class="helper-text" id="chk-block">Check-in indisponível enquanto o acesso estiver bloqueado.</div>':''}`}
    <div class="rule-title" style="margin-top:14px;">Últimos treinos</div>${hist.map(c=>`<div class="list-row" style="padding:8px 0;"><div style="flex:1;"><div class="lr-name">${cap(new Date(c.d+'T12:00:00').toLocaleDateString('pt-BR',{weekday:'long'}))}</div><div class="lr-sub">${fmtDate(c.d)}</div></div><span class="mono lr-sub">${c.h}</span></div>`).join('')}</div>
  ${todos.length?`<div class="mcard"><div class="mcard-head"><h4>Pendências</h4><span class="chip chip-lime">${todos.length}</span></div>${todos.join('')}</div>`:''}
  <div class="mcard"><div class="mcard-head"><h4>Próxima aula</h4><button class="link" onclick="alGoTo('aulas')">Ver grade</button></div>${prox?`<div class="list-row" style="padding:2px 0;"><div class="dev-ico">${icon('calendar')}</div><div style="flex:1;"><div class="lr-name">${esc(prox.nome)}</div><div class="lr-sub">${classDateLabel(prox.data)}, ${prox.hora} · ${prox.inscritos.includes(AL_ID)?'reserva confirmada':'na lista de espera'}</div></div></div>`:'<div class="lr-sub">Você não tem aula reservada. Veja a grade da semana.</div>'}</div>
  <div class="mcard"><div class="mcard-head"><h4>Meu dia</h4></div><div class="stat-mini"><div class="sm-box"><div class="sm-val">${state.saudeSync?nf(state.passos,0):'—'}</div><div class="sm-lbl">${icon('steps','sm')} passos hoje</div></div><div class="sm-box"><div class="sm-val">${nf(state.agua*0.25,2)} L</div><div class="sm-lbl">${icon('droplet','sm')} de 2 L</div></div></div><div class="water-row" role="group" aria-label="Copos de água de 250 ml">${Array.from({length:8},(_,i)=>`<button data-copo="${i}" aria-pressed="${i<state.agua}" aria-label="Copo ${i+1} de 8">${icon('droplet')}</button>`).join('')}</div><div class="switch-row" style="margin-top:6px;"><div><div class="sr-t" style="font-size:14px;">Sincronizar saúde</div><div class="sr-d">Apple Saúde ou Google Fit</div></div><button class="switch" role="switch" aria-checked="${state.saudeSync}" aria-label="Sincronizar com Apple Saúde ou Google Fit" data-sync></button></div></div>
  <div class="mcard"><div class="mcard-head"><h4>Novidades</h4></div>${DB.news.filter(n=>n.publico!=='Personais').slice(0,2).map(n=>`<div class="list-row" style="align-items:flex-start;"><div class="dev-ico">${icon('megaphone')}</div><div style="flex:1;"><div class="lr-name">${esc(n.titulo)}</div><div class="lr-sub">${esc(n.texto)}</div></div></div>`).join('')}</div>
  <div class="mcard"><div class="mcard-head"><h4>Meus personais</h4></div>${bs.length?bs.map(b=>{ const t=byId(DB.trainers,b.trainerId); return `<div class="list-row"><div class="avatar-sm" style="width:42px;height:42px;">${initials(t.nome)}</div><div style="flex:1;"><div class="lr-name">${esc(t.nome)}</div><div class="lr-sub">${esc(b.modalidade)}</div></div></div>`; }).join(''):'<p class="helper-text">Você ainda não tem personal vinculado.</p>'}</div>
  <div class="mcard"><div class="mcard-head"><h4>Situação financeira</h4><button class="link" onclick="alConta('fin')">Ver tudo</button></div>${badge('financeiro',fin)}${pend?`<div class="lr-name mono" style="margin-top:12px;">${fmtBRL(pend.valor)}</div><div class="lr-sub" style="margin-bottom:12px;">Próxima cobrança ${when} · ${fmtDate(pend.vencimento)}</div><button class="btn btn-primary btn-block" onclick="openCheckout('${pend.id}','aluno')">${icon('card')}Pagar agora</button>`:'<div class="lr-sub" style="margin-top:10px;">Nenhuma cobrança em aberto.</div>'}</div>`;
}
$('al-home').addEventListener('click',e=>{
  const t=e.target.closest('[data-todo]'); if(t){ ({contrato:assinarContrato,parq:responderParq,nps:responderNps})[t.dataset.todo](); return; }
  const c=e.target.closest('[data-copo]'); if(c){ const i=Number(c.dataset.copo); state.agua=(state.agua===i+1)?i:i+1; renderAlunoHome(); const nb=document.querySelector(`[data-copo="${i}"]`); if(nb) nb.focus(); return; }
  if(e.target.closest('[data-sync]')){ state.saudeSync=!state.saudeSync; renderAlunoHome(); toast(state.saudeSync?'Saúde sincronizada (simulação).':'Sincronização desligada.',{type:'info'}); }
});
function alConta(sec){ state.alConta=sec; alGoTo('conta'); renderAlunoConta(); }
function doCheckin(){
  const ck=DB.checkins[AL_ID];
  if(isBlocked(AL_ID)){ toast('Acesso bloqueado por cobrança em atraso. Regularize para fazer check-in.',{type:'error'}); return; }
  if(ck.some(c=>c.d===TODAY_ISO)){ toast('Você já fez o check-in de hoje.',{type:'error'}); return; }
  ck.push({d:TODAY_ISO,h:'09:41'}); refreshAll(); toast(`Check-in registrado. +${DB.rules.checkin} pontos no clube!`);
}
function assinarContrato(){
  const s=byId(DB.students,AL_ID), enr=currentEnrollment(AL_ID), pl=byId(DB.plans,enr.planoId);
  openForm({title:'Assinar contrato',submitLabel:'Assinar contrato',host:AL_HOST,intro:`Plano <b>${esc(pl.nome)}</b> · ${fmtBRL(enr.valorContratado)} · ${pl.duracaoDias} dias, a partir de ${fmtDate(enr.inicio)}. A assinatura digital tem validade jurídica.`,fields:[
    {name:'nome',label:'Digite seu nome completo para assinar',required:true,requiredMsg:'Digite seu nome completo.',validate:v=>v.toLowerCase()!==s.nome.toLowerCase()?`O nome precisa ser igual ao do cadastro: ${s.nome}.`:''},
    {name:'aceite',label:'Termos do contrato',type:'select',options:[{value:'',label:'Selecione'},{value:'ok',label:'Li e concordo com os termos'}],required:true,requiredMsg:'Confirme que leu e concorda com os termos.'}],
    onSubmit:()=>{ enr.contrato='Assinado'; logEvent('Contrato assinado',s.nome,`Contrato do plano ${pl.nome} assinado digitalmente por ${s.nome}.`); refreshAll(); toast('Contrato assinado. Uma cópia foi enviada para o seu e-mail.'); }});
}
function responderParq(){
  const s=byId(DB.students,AL_ID);
  openForm({title:'Questionário PAR-Q',submitLabel:'Enviar respostas',host:AL_HOST,intro:'Responda com sinceridade. Isso ajuda o personal a montar um treino seguro.',
    fields:PARQ.map((q,i)=>({name:'q'+i,label:`${i+1}. ${q}`,type:'select',required:true,requiredMsg:'Responda Sim ou Não.',options:[{value:'',label:'Selecione'},'Não','Sim']})),
    onSubmit:v=>{ const atencao=PARQ.some((_,i)=>v['q'+i]==='Sim'); s.parq={data:TODAY_ISO,atencao}; logEvent('PAR-Q respondido',s.nome,`${s.nome} respondeu o PAR-Q${atencao?' (requer atenção)':''}.`); refreshAll(); toast(atencao?'Respostas enviadas. Seu personal vai avaliar os pontos de atenção.':'Respostas enviadas. Tudo certo para treinar!',{type:atencao?'info':'success'}); }});
}
function responderNps(){
  openForm({title:'Como está a sua experiência?',submitLabel:'Enviar avaliação',host:AL_HOST,intro:'De 0 a 10, qual a chance de você indicar a GymCore a um amigo?',fields:[
    {name:'nota',label:'Nota',type:'select',required:true,requiredMsg:'Escolha uma nota de 0 a 10.',options:[{value:'',label:'Selecione'},...Array.from({length:11},(_,i)=>String(i))]},
    {name:'comentario',label:'Quer contar mais? (opcional)',type:'textarea'}],
    onSubmit:v=>{ DB.nps.push({id:uid('np'),alunoId:AL_ID,nota:parseInt(v.nota,10),comentario:v.comentario.trim(),data:TODAY_ISO}); refreshAll(); toast('Obrigado pela avaliação!'); }});
}

/* ---- Aulas (aluno) ---- */
function renderAlunoAulas(){
  const days=weekDays().filter(d=>d>=TODAY_ISO); if(!days.includes(state.alDay)) state.alDay=days[0];
  const list=DB.classes.filter(c=>c.data===state.alDay).sort((a,b)=>a.hora.localeCompare(b.hora)); const bloq=isBlocked(AL_ID); const enr=currentEnrollment(AL_ID); const ok=enr&&enr.status==='Ativa';
  $('al-aulas').innerHTML=`${bloq?`<div class="blocked-banner">${icon('lock')}<span>Reservas bloqueadas por cobrança em atraso.</span></div>`:''}<div class="day-tabs" role="group" aria-label="Dia da semana">${days.map(iso=>{ const d=new Date(iso+'T12:00:00'); return `<button class="day-tab" data-aday="${iso}" aria-pressed="${iso===state.alDay}" aria-label="${classDateLabel(iso)}"><small>${d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')}</small><strong>${iso.slice(8)}</strong></button>`; }).join('')}</div>`+(list.length?list.map(c=>{
    const t=byId(DB.trainers,c.trainerId), mine=c.inscritos.includes(AL_ID), wait=c.espera.indexOf(AL_ID), full=c.inscritos.length>=c.vagas, pct=Math.round(c.inscritos.length/c.vagas*100);
    let act; if(mine) act=`<button class="btn btn-danger-ghost btn-block" data-cancel="${c.id}">Cancelar reserva</button>`; else if(wait>=0) act=`<button class="btn btn-secondary btn-block" data-cancel="${c.id}">Sair da lista de espera (${wait+1}º)</button>`; else if(!ok||bloq) act=`<button class="btn btn-secondary btn-block" disabled>${bloq?'Acesso bloqueado':'Disponível só com matrícula ativa'}</button>`; else act=`<button class="btn ${full?'btn-secondary':'btn-primary'} btn-block" data-book="${c.id}">${full?'Entrar na lista de espera':'Reservar vaga'}</button>`;
    return `<div class="mcard"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;"><div><div class="class-time">${c.hora}<small>${c.dur} min</small></div></div>${mine?badge('contrato','Assinado','Reservada'):wait>=0?badge('aula','Lista de espera'):badge('aula',classState(c))}</div><div class="lr-name" style="margin-top:6px;font-size:16px;">${esc(c.nome)}</div><div class="lr-sub">com ${esc(t.nome)} · ${c.inscritos.length} de ${c.vagas} vagas</div><div class="meter" role="img" aria-label="${pct}% das vagas ocupadas"><span class="${pct>=100?'full':pct>=75?'high':''}" style="width:${Math.min(100,pct)}%"></span></div><div style="margin-top:12px;">${act}</div></div>`;
  }).join(''):emptyBox('calendar','Nenhuma aula neste dia','Escolha outro dia da semana.'));
}
$('al-aulas').addEventListener('click',e=>{
  const d=e.target.closest('[data-aday]'); if(d){ state.alDay=d.dataset.aday; renderAlunoAulas(); const nb=document.querySelector(`[data-aday="${state.alDay}"]`); if(nb) nb.focus(); return; }
  const b=e.target.closest('[data-book]'); if(b){ const r=bookClass(b.dataset.book,AL_ID); const c=byId(DB.classes,b.dataset.book); if(!r.ok){ toast(r.msg,{type:'error'}); return; } logEvent('Reserva de aula',byId(DB.students,AL_ID).nome,`${byId(DB.students,AL_ID).nome} ${r.status==='espera'?'entrou na lista de espera de':'reservou'} ${c.nome}.`); refreshAll(); toast(r.status==='espera'?'Aula lotada: você entrou na lista de espera e será avisada se abrir vaga.':`Vaga reservada em ${c.nome}.`,{type:r.status==='espera'?'info':'success'}); return; }
  const x=e.target.closest('[data-cancel]'); if(x){ const c=byId(DB.classes,x.dataset.cancel); confirmAction({title:'Cancelar reserva?',danger:true,confirmLabel:'Cancelar reserva',host:AL_HOST,body:`<p>Sua vaga em <b>${esc(c.nome)}</b> (${classDateLabel(c.data)}, ${c.hora}) será liberada${c.espera.length&&c.inscritos.includes(AL_ID)?' para a próxima pessoa da lista de espera':''}.</p>`,onConfirm:()=>{ cancelClass(c.id,AL_ID); refreshAll(); toast('Reserva cancelada.',{type:'info'}); }}); }
});

function renderAlunoTreinos(){
  const lines=workoutLinesOf(AL_ID); const s=byId(DB.students,AL_ID);
  $('al-treinos-list').innerHTML=(s.aviso?`<div class="note-banner warn">${icon('alert')}Aviso médico: ${esc(s.aviso)}</div>`:'')+(lines.length?lines.map(workoutCard).join(''):emptyBox('dumbbell','Nenhum treino ainda','Quando seu personal criar um treino, ele aparece aqui.'));
}
const NUTRI=[
  {q:'O que comer antes do treino?',a:'Uma refeição leve, com carboidrato e pouca gordura, de 1 a 2 horas antes costuma manter a energia. Ajuste com seu nutricionista.'},
  {q:'Quanta água devo beber?',a:()=>{ const l=assessmentsOf(AL_ID); const p=l.length?l[l.length-1].peso:65; return `Uma referência comum é cerca de 35 ml por kg ao dia. Com ${nf(p)} kg, isso dá perto de ${nf(p*0.035,1)} litros, mais a reposição do treino.`; }},
  {q:'E depois do treino?',a:'Proteína com carboidrato ajuda na recuperação. Prefira comida de verdade e mantenha a hidratação.'},
];
function renderAlunoEvolucao(){
  const list=assessmentsOf(AL_ID); let chart;
  if(list.length){
    const W=300,H=160,pl=34,pr=16,pt=26,pb=30; const vals=list.map(a=>a.peso); const mn=Math.floor(Math.min(...vals))-1, mx=Math.ceil(Math.max(...vals))+1;
    const X=i=>list.length===1?(pl+W-pr)/2:pl+i*((W-pl-pr)/(list.length-1)); const Y=v=>pt+(1-(v-mn)/(mx-mn))*(H-pt-pb);
    const pts=list.map((a,i)=>[X(i),Y(a.peso)]); const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
    const area=path+` L${pts[pts.length-1][0]},${H-pb} L${pts[0][0]},${H-pb} Z`;
    const grid=[mn,(mn+mx)/2,mx].map(v=>`<line x1="${pl}" y1="${Y(v)}" x2="${W-pr}" y2="${Y(v)}" stroke="var(--border)"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="var(--ink-faint)" font-family="var(--font-mono)">${nf(v)}</text>`).join('');
    const marks=pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i===pts.length-1?6:4}" fill="${i===pts.length-1?'var(--accent)':'var(--brand)'}" stroke="var(--brand)" stroke-width="2"/><text x="${p[0]}" y="${p[1]-11}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)" font-family="var(--font-mono)">${nf(list[i].peso)}</text><text x="${p[0]}" y="${H-10}" text-anchor="middle" font-size="11" fill="var(--ink-muted)" font-family="var(--font-body)">${fmtDate(list[i].data).slice(0,5)}</text>`).join('');
    chart=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do peso: ${list.map(a=>nf(a.peso)+' kg em '+fmtDate(a.data)).join(', ')}" style="width:100%;height:auto;">${grid}<path d="${area}" fill="var(--brand-soft)"/><path d="${path}" fill="none" stroke="var(--brand)" stroke-width="2.6" stroke-linejoin="round"/>${marks}</svg>`;
  } else chart=emptyBox('trend','Sem dados ainda','O gráfico aparece após a primeira avaliação.');
  const withPhoto=list.filter(a=>a.fotos&&a.fotos.length); const f1=withPhoto[0], f2=withPhoto[withPhoto.length-1];
  const ph=(a,label)=>a?`<div style="flex:1;"><img src="${a.fotos[0]}" alt="Foto de evolução de ${fmtDate(a.data)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:14px;"><div class="lr-sub" style="text-align:center;margin-top:4px;">${label} · ${fmtDate(a.data)}</div></div>`:`<div style="flex:1;aspect-ratio:3/4;border:1.5px dashed var(--border-strong);border-radius:14px;display:grid;place-items:center;color:var(--ink-faint);">${icon('camera')}</div>`;
  $('al-evolucao').innerHTML=`<div class="mcard"><div class="mcard-head"><h4>Peso corporal (kg)</h4></div>${chart}</div><div class="mcard"><div class="mcard-head"><h4>Avaliação física</h4></div>${assessmentsBlock(AL_ID)}</div><div class="mcard"><div class="mcard-head"><h4>Minhas metas</h4></div>${goalsBlock(AL_ID,false,'al')}</div><div class="mcard"><div class="mcard-head"><h4>Fotos de evolução</h4></div><div style="display:flex;gap:10px;">${withPhoto.length>1?ph(f1,'Antes')+ph(f2,'Agora'):withPhoto.length===1?ph(f1,'Última')+ph(null):ph(null)+ph(null)}</div><div class="helper-text">O personal anexa a foto ao registrar cada avaliação.</div></div>
  <div class="mcard"><div class="mcard-head"><h4>Assistente nutricional <span class="chip chip-lime">IA simulada</span></h4></div><div class="suggest" id="nutri-sug" style="margin-top:0;">${NUTRI.map((n,i)=>`<button type="button" data-nutri="${i}">${esc(n.q)}</button>`).join('')}</div><div id="nutri-ans" class="helper-box ai" hidden></div><div class="helper-text">Orientações gerais. Não substituem um nutricionista.</div></div>`;
}
$('al-evolucao').addEventListener('click',e=>{ const b=e.target.closest('[data-nutri]'); if(!b) return; const n=NUTRI[Number(b.dataset.nutri)]; const a=$('nutri-ans'); a.hidden=false; a.textContent=typeof n.a==='function'?n.a():n.a; });

/* ---- Conta (financeiro | clube | perfil) ---- */
function renderAlunoConta(){
  document.querySelectorAll('#al-page-conta .seg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sec===state.alConta)));
  const s=byId(DB.students,AL_ID), enr=currentEnrollment(AL_ID), pl=byId(DB.plans,enr.planoId); let h='';
  if(state.alConta==='fin'){
    h=`<div class="mcard"><div class="mcard-head"><h4>Minha matrícula</h4></div><div class="kv-list"><div class="kv"><span>Plano</span><b>${esc(pl.nome)}</b></div><div class="kv"><span>Status</span><b>${badge('matricula',enr.status)}</b></div><div class="kv"><span>Valor contratado</span><b class="mono">${fmtBRL(enr.valorContratado)}</b></div><div class="kv"><span>Início</span><b class="mono">${fmtDate(enr.inicio)}</b></div></div><div class="list-row" style="margin-top:12px;"><div style="flex:1;"><div class="lr-name">Contrato</div><div class="lr-sub">Assinatura digital</div></div>${badge('contrato',enr.contrato)}${enr.contrato==='Aguardando assinatura'?`<button class="btn btn-primary btn-sm" data-act="contrato">Assinar</button>`:''}</div></div>
    <div class="mcard"><div class="mcard-head"><h4>Cobrança automática</h4></div><div class="switch-row" style="padding-top:0;"><div><div class="sr-t">${s.recorrencia?esc(s.recorrencia):'Desativada'}</div><div class="sr-d">${s.recorrencia?'As mensalidades são cobradas sozinhas.':'Ative no próximo pagamento para não esquecer o vencimento.'}</div></div><button class="switch" role="switch" aria-checked="${!!s.recorrencia}" aria-label="Cobrança automática" data-act="rec"></button></div></div>
    <div class="mcard"><div class="mcard-head"><h4>Pagamentos</h4></div>${paymentsOf(AL_ID).map(p=>{ const can=p.status==='Pendente'||p.status==='Vencido'; return `<div class="list-row"><div style="flex:1;"><div class="lr-name mono">${fmtBRL(p.valor)}</div><div class="lr-sub">Vencimento ${fmtDate(p.vencimento)}${p.metodo?' · '+esc(p.metodo):''}</div></div>${badge('pagamento',p.status)}${can?`<button class="btn btn-primary btn-sm" onclick="openCheckout('${p.id}','aluno')">Pagar</button>`:''}</div>`; }).join('')}</div>`;
  } else if(state.alConta==='clube'){
    const pts=pointsOf(AL_ID); const rank=DB.students.filter(x=>x.ativo).map(x=>({s:x,n:checkins30(x.id)})).sort((a,b)=>b.n-a.n).slice(0,5);
    h=`<div class="mcard lime-card"><div class="mcard-head"><h4>Meu saldo</h4>${icon('trophy')}</div><div class="big-num">${pts}</div><div style="font-weight:600;">pontos no Clube GymCore</div><div style="font-size:13px;margin-top:6px;">${DB.rules.checkin} por check-in · ${DB.rules.avaliacao} por avaliação · ${DB.rules.indicacao} por indicação</div></div>
    <div class="mcard"><div class="mcard-head"><h4>Prêmios</h4></div>${DB.rewards.map(r=>{ const can=pts>=r.pontos&&r.estoque>0; return `<div class="prize"><div class="dev-ico">${icon('gift')}</div><div style="flex:1;min-width:0;"><div class="lr-name">${esc(r.nome)}</div><div class="lr-sub">${r.pontos} pontos${r.estoque<=0?' · esgotado':''}</div></div><button class="btn ${can?'btn-primary':'btn-secondary'} btn-sm" data-redeem="${r.id}" ${can?'':'disabled'}>${can?'Resgatar':(r.estoque<=0?'Esgotado':'Faltam '+(r.pontos-pts))}</button></div>`; }).join('')}</div>
    <div class="mcard"><div class="mcard-head"><h4>Ranking de frequência</h4><span class="lr-sub">30 dias</span></div>${rank.map((r,i)=>`<div class="rank-row ${r.s.id===AL_ID?'me':''}"><span class="rank-n">${i+1}</span><span style="flex:1;font-weight:600;">${r.s.id===AL_ID?'Você':esc(shortName(r.s.nome))}</span><b class="mono">${r.n} ${plural(r.n,'treino','treinos')}</b></div>`).join('')}</div>
    <div class="mcard"><div class="mcard-head"><h4>Indique um amigo</h4></div><p style="font-size:14px;color:var(--ink-muted);">Cada amigo que virar aluno vale ${DB.rules.indicacao} pontos. Você já indicou ${DB.referrals.filter(r=>r.alunoId===AL_ID).length}.</p><button class="btn btn-secondary btn-block" style="margin-top:10px;" data-act="invite">${icon('copy')}Copiar meu link de convite</button></div>`;
  } else {
    h=`<div class="mcard"><div class="mcard-head"><h4>Dados pessoais</h4></div><div class="kv-list" style="grid-template-columns:1fr;"><div class="kv"><span>Nome completo</span><b>${esc(s.nome)}</b></div><div class="kv"><span>CPF</span><b class="mono">${maskCpf(s.cpf)}</b></div><div class="kv"><span>E-mail</span><b>${esc(s.email)}</b></div><div class="kv"><span>Telefone</span><b>${esc(s.telefone)}</b></div><div class="kv"><span>Nascimento</span><b>${fmtDate(s.nascimento)}</b></div></div></div>
    <div class="mcard"><div class="mcard-head"><h4>Saúde</h4></div><div class="list-row" style="padding-top:0;"><div style="flex:1;"><div class="lr-name">Questionário PAR-Q</div><div class="lr-sub">${s.parq?`Respondido em ${fmtDate(s.parq.data)}`:'Ainda não respondido'}</div></div>${s.parq?(s.parq.atencao?badge('risco','Médio','Requer atenção'):badge('contrato','Assinado','Sem restrições')):`<button class="btn btn-primary btn-sm" data-act="parq">Responder</button>`}</div></div>
    <div class="note-banner">${icon('lock')}Você vê apenas os seus próprios dados. Para corrigir alguma informação, fale com a recepção.</div>
    <button class="btn btn-danger-ghost btn-block" onclick="logout('aluno')">${icon('logout')}Sair da conta</button>`;
  }
  $('al-conta').innerHTML=h;
}
$('al-page-conta').addEventListener('click',e=>{
  const sc=e.target.closest('[data-sec]'); if(sc){ state.alConta=sc.dataset.sec; renderAlunoConta(); $('al-conta').scrollTop=0; return; }
  const r=e.target.closest('[data-redeem]'); if(r){ resgatarPremio(r.dataset.redeem,AL_ID,AL_HOST); return; }
  const a=e.target.closest('[data-act]'); if(!a) return; const k=a.dataset.act; const s=byId(DB.students,AL_ID);
  if(k==='contrato') assinarContrato(); else if(k==='parq') responderParq();
  else if(k==='invite') copyText('https://gymcore.app/convite/marina-ribeiro','Link de convite copiado.');
  else if(k==='rec'){ if(s.recorrencia){ confirmAction({title:'Desativar cobrança automática?',danger:true,confirmLabel:'Desativar',host:AL_HOST,body:'<p>Você volta a pagar cada mensalidade manualmente. A próxima cobrança continua com o mesmo valor.</p>',onConfirm:()=>{ s.recorrencia=null; logEvent('Cobrança automática desativada',s.nome,`${s.nome} desativou a cobrança automática.`); refreshAll(); toast('Cobrança automática desativada.',{type:'info'}); }}); } else { const p=paymentsOf(AL_ID).find(x=>x.status==='Pendente'||x.status==='Vencido'); if(p) openCheckout(p.id,'aluno'); else { s.recorrencia='Pix Automático'; refreshAll(); toast('Cobrança automática ativada por Pix.'); } } }
});
