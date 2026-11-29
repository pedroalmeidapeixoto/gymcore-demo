/* ==================================================================================
   PERFIL CONSOLIDADO (drawer do admin) + BLOCOS COMPARTILHADOS
   ================================================================================== */
const sg=n=>n>0?'+'+nf(n):n<0?'−'+nf(Math.abs(n)):'0';
function emptyBox(ic,title,text){ return `<div class="empty-state"><div class="es-icon">${icon(ic)}</div><b>${title}</b><span>${text||''}</span></div>`; }

function workoutCard(vs){
  const cur=vs[0];
  const rows=cur.itens.map(it=>{ const ex=byId(DB.exercises,it.exId); return `<div class="exercise-row"><div class="ex-name">${esc(ex.nome)} <span class="chip" style="margin-left:6px;">${esc(ex.grupo)}</span></div><div class="ex-meta"><span>Séries <b>${esc(it.series)}</b></span><span>Reps <b>${esc(it.reps)}</b></span><span>Carga <b>${esc(it.carga)}</b></span><span>Descanso <b>${esc(it.descanso)}</b></span>${it.obs?`<span>Obs: <b>${esc(it.obs)}</b></span>`:''}</div></div>`; }).join('');
  const old=vs.slice(1).map(v=>`<div class="list-row"><div style="flex:1;"><div class="lr-name">${esc(v.nome)}</div><div class="lr-sub">Versão ${v.versao} · ${fmtDate(v.data)} · ${v.itens.length} exercícios</div></div>${badge('treino','Encerrado')}</div>`).join('');
  return `<div class="mcard"><div class="mcard-head"><h4>${esc(cur.nome)} <span class="chip" style="margin-left:6px;">v${cur.versao}</span></h4>${badge('treino',cur.status)}</div><div class="helper-text" style="margin:-4px 0 10px;">Prescrito por ${esc(byId(DB.trainers,cur.trainerId).nome)} em ${fmtDate(cur.data)}</div>${rows}${old?`<div class="section-title" style="margin-top:16px;">Versões anteriores desta prescrição</div>${old}`:''}</div>`;
}
function assessmentsBlock(alunoId){
  const list=assessmentsOf(alunoId);
  if(!list.length) return emptyBox('trend','Nenhuma avaliação registrada','As avaliações físicas aparecem aqui assim que o personal registrar a primeira.');
  const first=list[0], last=list[list.length-1], multi=list.length>1; const il=imc(last.peso,last.altura), if0=imc(first.peso,first.altura);
  const tile=(val,lbl,delta)=>`<div class="sm-box"><div class="sm-val">${val}</div><div class="sm-lbl">${lbl}</div>${multi?`<div class="lr-sub">${delta} desde a 1ª</div>`:''}</div>`;
  let html=`<div class="stat-mini" style="margin-bottom:6px;">${tile(nf(last.peso)+' kg','Peso',sg(last.peso-first.peso)+' kg')}${tile(nf(il),'IMC · '+imcLabel(il),sg(il-if0))}${tile(nf(last.gordura)+'%','Gordura corporal',sg(last.gordura-first.gordura)+' p.p.')}${tile(nf(last.massa)+' kg','Massa muscular',sg(last.massa-first.massa)+' kg')}</div>`;
  if(multi) html+=`<div class="helper-text" style="margin-bottom:6px;">Comparação entre a primeira (${fmtDate(first.data)}) e a mais recente avaliação (${fmtDate(last.data)}).</div>`;
  const wm=list.filter(a=>a.medidas&&Object.keys(a.medidas).length);
  if(wm.length){
    const f=wm[0].medidas, l=wm[wm.length-1].medidas;
    html+=`<div class="section-title">Medidas corporais</div>`+MEDIDAS.filter(([k])=>l[k]!=null).map(([k,lb])=>`<div class="list-row"><div class="lr-name" style="flex:1;">${lb}</div><b class="mono">${nf(l[k])} cm</b><span class="lr-sub mono" style="min-width:64px;text-align:right;">${wm.length>1&&f[k]!=null?sg(l[k]-f[k])+' cm':''}</span></div>`).join('');
  }
  html+=`<div class="section-title">Histórico de avaliações</div>`+list.slice().reverse().map(a=>`<div class="list-row"><div style="flex:1;"><div class="lr-name">${fmtDate(a.data)}</div><div class="lr-sub">Peso ${nf(a.peso)} kg · gordura ${nf(a.gordura)}% · massa ${nf(a.massa)} kg · IMC ${nf(imc(a.peso,a.altura))}${a.obs?` · “${esc(a.obs)}”`:''}</div></div></div>`).join('');
  return html;
}
function goalRow(x){
  const g=x.g,m=METRICAS[g.metrica];
  return `<div style="margin-bottom:18px;"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><b style="font-size:14.5px;">${m.label}</b>${badge('meta',x.status)}</div><div class="progress-track" role="progressbar" aria-label="Progresso da meta ${m.label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${x.pct}"><div class="progress-fill ${x.status==='Concluída'?'done':''}" style="width:${x.pct}%"></div></div><div class="helper-text">De ${nf(g.inicial)} para ${nf(g.alvo)} · agora ${nf(x.atual)} (${x.pct}%) · até ${fmtDate(g.dataAlvo)}</div></div>`;
}
function goalsBlock(alunoId,add,ctx){
  const all=DB.goals.filter(g=>g.alunoId===alunoId).map(g=>({g,...goalInfo(g)}));
  const open=all.filter(x=>x.status!=='Concluída'), done=all.filter(x=>x.status==='Concluída');
  const btn=add?`<button class="btn btn-secondary btn-sm" onclick="openNovaMeta('${alunoId}','${ctx}')">${icon('plus')}Nova meta</button>`:'';
  let h=`<div class="section-title">Em andamento ${btn}</div>`+(open.length?open.map(goalRow).join(''):emptyBox('target','Nenhuma meta em andamento',add?'Cadastre uma meta para acompanhar o progresso.':'Seu personal pode cadastrar metas para você.'));
  if(done.length) h+=`<div class="section-title">Concluídas</div>`+done.map(goalRow).join('');
  return h;
}
function profileTabBody(tab,alunoId,ctx){
  const s=byId(DB.students,alunoId), admin=ctx==='admin';
  if(tab==='pessoais') return `<div class="kv-list">${admin?`<div class="kv"><span>Nome completo</span><b>${esc(s.nome)}</b></div><div class="kv"><span>CPF</span><b class="mono">${maskCpf(s.cpf)}</b></div>`:`<div class="kv" style="grid-column:1/-1;"><span>Nome completo</span><b>${esc(s.nome)}</b></div>`}<div class="kv"><span>E-mail</span><b>${esc(s.email)}</b></div><div class="kv"><span>Telefone</span><b>${esc(s.telefone)}</b></div><div class="kv"><span>Nascimento</span><b>${fmtDate(s.nascimento)} · ${age(s.nascimento)} anos</b></div>${admin?`<div class="kv"><span>Conta</span><b>${s.ativo?'Ativa':'Inativa'}</b></div>`:''}</div>${admin?'':`<div class="note-banner" style="margin-top:18px;">${icon('lock')}Matrícula e dados financeiros não aparecem para o personal trainer.</div>`}`;
  if(tab==='matricula'){ const hist=DB.enrollments.filter(e=>e.alunoId===alunoId).sort((a,b)=>b.inicio.localeCompare(a.inicio)); return `<div class="section-title">Histórico de matrículas</div>`+(hist.length?hist.map(e=>`<div class="list-row"><div style="flex:1;"><div class="lr-name">${esc(byId(DB.plans,e.planoId).nome)}</div><div class="lr-sub">Início em ${fmtDate(e.inicio)} · contratado por ${fmtBRL(e.valorContratado)}</div></div>${badge('matricula',e.status)}</div>`).join(''):emptyBox('doc','Nenhuma matrícula','Crie uma matrícula em Matrículas.')); }
  if(tab==='personais'){ const bs=DB.bonds.filter(b=>b.alunoId===alunoId).sort((a,b)=>(a.fim?1:0)-(b.fim?1:0)||b.inicio.localeCompare(a.inicio)); return bs.length?bs.map(b=>{ const t=byId(DB.trainers,b.trainerId); return `<div class="list-row"><div class="avatar-sm">${initials(t.nome)}</div><div style="flex:1;"><div class="lr-name">${esc(t.nome)}${t.id===PT_ID&&!admin?' (você)':''} <span class="chip" style="margin-left:6px;">${esc(b.modalidade)}</span></div><div class="lr-sub">${fmtDate(b.inicio)} até ${b.fim?fmtDate(b.fim):'hoje'}</div></div>${badge('vinculo',b.fim?'Encerrado':'Ativo')}</div>`; }).join(''):emptyBox('link','Nenhum personal vinculado'); }
  if(tab==='treinos'){ const lines=admin?workoutLinesOf(alunoId):workoutLines(w=>w.alunoId===alunoId&&w.trainerId===PT_ID); return lines.length?lines.map(workoutCard).join(''):emptyBox('dumbbell','Nenhum treino prescrito',admin?'':'Use “Nova prescrição” para criar o primeiro.'); }
  if(tab==='avaliacoes') return assessmentsBlock(alunoId);
  if(tab==='metas') return goalsBlock(alunoId,true,ctx);
  if(tab==='financeiro'){ const fin=financialStatus(alunoId); return `<div class="section-title">Situação financeira ${badge('financeiro',fin)}</div><div class="kv-list" style="margin-bottom:6px;"><div class="kv"><span>Cobrança automática</span><b>${s.recorrencia?esc(s.recorrencia):'Não ativada'}</b></div><div class="kv"><span>Acesso à academia</span><b>${isBlocked(alunoId)?'Bloqueado por inadimplência':'Liberado'}</b></div></div>`+paymentsOf(alunoId).map(p=>`<div class="list-row"><div style="flex:1;"><div class="lr-name mono">${fmtBRL(p.valor)}</div><div class="lr-sub">Vencimento ${fmtDate(p.vencimento)}</div></div>${badge('pagamento',p.status)}</div>`).join(''); }
  if(tab==='historico'){ const ev=DB.audit.filter(a=>a.desc.includes(s.nome)||a.responsavel===s.nome); return ev.length?ev.map(a=>`<div class="list-row"><div style="flex:1;"><div class="lr-name" style="font-size:14px;">${esc(a.evento)}</div><div class="lr-sub">${esc(a.desc)}</div></div><div class="lr-sub mono">${fmtDate(a.data.split(' ')[0])}</div></div>`).join(''):emptyBox('shield','Sem eventos registrados para este aluno'); }
  return '';
}
const PROFILE_TABS=[['pessoais','Dados pessoais'],['matricula','Matrícula'],['personais','Personal(is)'],['treinos','Treinos'],['avaliacoes','Avaliações'],['metas','Metas'],['saude','Saúde'],['financeiro','Financeiro'],['historico','Histórico']];
function openAlunoDrawer(id,tab){ state.currentAluno=id; state.profTab=tab||'pessoais'; renderAlunoDrawer(); openDrawer('drawer-perfil'); }
function renderAlunoDrawer(){
  const s=byId(DB.students,state.currentAluno);
  $('pc-avatar').textContent=initials(s.nome); $('pc-nome').textContent=s.nome;
  $('pc-meta').innerHTML=`<span class="mono">${maskCpf(s.cpf)}</span><span>${age(s.nascimento)} anos</span>${badge('conta',s.ativo?'Ativo':'Inativo')}`;
  $('pc-actions').innerHTML=s.ativo?`<button class="btn btn-danger-ghost btn-sm" onclick="askInativarAluno('${s.id}')">Inativar aluno</button>`:`<button class="btn btn-secondary btn-sm" onclick="reativarAluno('${s.id}')">Reativar aluno</button>`;
  $('pc-tabs').innerHTML=PROFILE_TABS.map(([k,l])=>`<button role="tab" data-ptab="${k}" aria-selected="${k===state.profTab}">${l}</button>`).join('');
  $('pc-body').innerHTML=profileTab(state.profTab,s.id,'admin');
}
$('pc-tabs').addEventListener('click',e=>{ const b=e.target.closest('[data-ptab]'); if(!b) return; state.profTab=b.dataset.ptab; renderAlunoDrawer(); const nb=document.querySelector(`#pc-tabs [data-ptab="${state.profTab}"]`); if(nb) nb.focus(); });

function openPersonalDrawer(id){ state.currentPersonal=id; renderPersonalDrawer(); openDrawer('drawer-personal'); }
function renderPersonalDrawer(){
  const t=byId(DB.trainers,state.currentPersonal);
  $('pp-avatar').textContent=initials(t.nome); $('pp-nome').textContent=t.nome;
  $('pp-meta').innerHTML=`<span class="mono">CREF ${esc(t.cref)}</span>${t.especialidades.map(e=>`<span class="chip">${esc(e)}</span>`).join('')}${badge('conta',t.ativo?'Ativo':'Inativo')}`;
  $('pp-actions').innerHTML=t.ativo?`<button class="btn btn-danger-ghost btn-sm" onclick="askInativarPersonal('${t.id}')">Inativar personal</button>`:`<button class="btn btn-secondary btn-sm" onclick="reativarPersonal('${t.id}')">Reativar personal</button>`;
  const cur=DB.bonds.filter(b=>b.trainerId===t.id&&!b.fim), past=DB.bonds.filter(b=>b.trainerId===t.id&&b.fim);
  const row=b=>{ const s=byId(DB.students,b.alunoId); return `<div class="list-row"><div class="avatar-sm">${initials(s.nome)}</div><div style="flex:1;"><button class="link-btn" onclick="switchToAluno('${s.id}')">${esc(s.nome)}</button><div class="lr-sub">${esc(b.modalidade)} · ${fmtDate(b.inicio)} até ${b.fim?fmtDate(b.fim):'hoje'}</div></div>${badge('vinculo',b.fim?'Encerrado':'Ativo')}</div>`; };
  $('pp-body').innerHTML=`<div class="section-title">Alunos atuais · ${cur.length}</div>${cur.length?cur.map(row).join(''):emptyBox('users','Nenhum aluno atribuído no momento')}<div class="section-title">Histórico de alunos atendidos · ${past.length}</div>${past.length?past.map(row).join(''):emptyBox('clock','Nenhum vínculo encerrado')}`;
}
function switchToAluno(id){ closeDrawer('drawer-personal'); openAlunoDrawer(id); }

/* ==================================================================================
   AÇÕES DO ADMIN (com confirmação ou desfazer)
   ================================================================================== */
function askInativarAluno(id){
  const s=byId(DB.students,id);
  confirmAction({title:'Inativar aluno?',danger:true,confirmLabel:'Inativar aluno',
    body:`<p><b>${esc(s.nome)}</b> deixará de acessar o sistema. Matrículas, treinos, avaliações e pagamentos continuam preservados no histórico.</p><p class="helper-text" style="margin-top:8px;">Você pode reativar o aluno quando quiser.</p>`,
    onConfirm:()=>{ s.ativo=false; logEvent('Aluno inativado',ADMIN_NAME,`Conta de ${s.nome} inativada.`); refreshAll(); toast(`${shortName(s.nome)} foi inativado. O histórico foi preservado.`,{type:'info'}); }});
}
function reativarAluno(id){ const s=byId(DB.students,id); s.ativo=true; logEvent('Aluno reativado',ADMIN_NAME,`Conta de ${s.nome} reativada.`); refreshAll(); toast(`${shortName(s.nome)} foi reativado.`); }
function askInativarPersonal(id){
  const t=byId(DB.trainers,id); const n=activeBondsByTrainer(id).length;
  confirmAction({title:'Inativar personal trainer?',danger:true,confirmLabel:'Inativar personal',
    body:`<p><b>${esc(t.nome)}</b> deixará de acessar o sistema. ${n?`Há <b>${n} ${plural(n,'aluno','alunos')}</b> com vínculo ativo; encerre os vínculos em “Vínculos” se necessário.`:'Não há alunos com vínculo ativo.'}</p><p class="helper-text" style="margin-top:8px;">Treinos e avaliações já registrados são preservados.</p>`,
    onConfirm:()=>{ t.ativo=false; logEvent('Personal inativado',ADMIN_NAME,`Personal ${t.nome} inativado.`); refreshAll(); toast(`${shortName(t.nome)} foi inativado.`,{type:'info'}); }});
}
function reativarPersonal(id){ const t=byId(DB.trainers,id); t.ativo=true; logEvent('Personal reativado',ADMIN_NAME,`Personal ${t.nome} reativado.`); refreshAll(); toast(`${shortName(t.nome)} foi reativado.`); }
function askEncerrarVinculo(id){
  const b=byId(DB.bonds,id), s=byId(DB.students,b.alunoId), t=byId(DB.trainers,b.trainerId);
  confirmAction({title:'Encerrar vínculo?',danger:true,confirmLabel:'Encerrar vínculo',
    body:`<p>O vínculo de <b>${esc(s.nome)}</b> com <b>${esc(t.nome)}</b> em <b>${esc(b.modalidade)}</b> será encerrado.</p><p class="helper-text" style="margin-top:8px;">O vínculo não é excluído: ele continua no histórico com as datas de início e encerramento. Esta ação não pode ser desfeita.</p>`,
    field:{label:'Data de encerramento',value:TODAY_ISO,min:b.inicio,minMsg:`A data não pode ser anterior ao início do vínculo (${fmtDate(b.inicio)}).`},
    onConfirm:v=>{ b.fim=v; logEvent('Vínculo encerrado',ADMIN_NAME,`Vínculo entre ${t.nome} e ${s.nome} (${b.modalidade}) encerrado em ${fmtDate(v)}.`); refreshAll(); toast('Vínculo encerrado. O histórico foi preservado.',{type:'info'}); }});
}
function togglePlano(id){
  const p=byId(DB.plans,id); p.ativo=!p.ativo; logEvent(p.ativo?'Plano reativado':'Plano desativado',ADMIN_NAME,`Plano "${p.nome}" ${p.ativo?'reativado':'desativado para novas matrículas'}.`); refreshAll();
  toast(p.ativo?`Plano "${p.nome}" reativado.`:`Plano "${p.nome}" desativado. Matrículas existentes não foram alteradas.`,{undo:()=>{ p.ativo=!p.ativo; refreshAll(); }});
}
function toggleExercicio(id){
  const x=byId(DB.exercises,id); x.ativo=!x.ativo; refreshAll();
  toast(x.ativo?`"${x.nome}" reativado no catálogo.`:`"${x.nome}" inativado. Os treinos que já o usam não mudam.`,{undo:()=>{ x.ativo=!x.ativo; refreshAll(); }});
}
function toggleModalidade(id){
  const m=byId(DB.modalidades,id); m.ativo=!m.ativo; refreshAll();
  toast(m.ativo?`Modalidade "${m.nome}" reativada.`:`Modalidade "${m.nome}" inativada. Vínculos existentes continuam válidos.`,{undo:()=>{ m.ativo=!m.ativo; refreshAll(); }});
}

/* ==================================================================================
   FORMULÁRIOS DO ADMIN (validação inline)
   ================================================================================== */
const optHtml=(arr,labelFn)=>arr.map(i=>`<option value="${i.id}">${esc(labelFn(i))}</option>`).join('');
const EMAIL_RE=/^\S+@\S+\.\S+$/;

function openNovoAluno(){ resetForm('modal-novo-aluno',['na-nome','na-cpf','na-nascimento','na-email','na-telefone']); openModal('modal-novo-aluno'); }
$('na-cpf').addEventListener('input',e=>{ e.target.value=formatCpfRaw(e.target.value); });
$('na-telefone').addEventListener('input',e=>{ e.target.value=formatPhoneRaw(e.target.value); });
$('na-cpf').addEventListener('blur',e=>{ const d=e.target.value.replace(/\D/g,''); if(d.length===11&&DB.students.some(s=>s.cpf===d)) setErr('na-cpf','Já existe um aluno cadastrado com este CPF.'); });
function submitNovoAluno(){
  clearErrs('modal-novo-aluno');
  const nome=$('na-nome').value.trim(), cpf=$('na-cpf').value.replace(/\D/g,''), email=$('na-email').value.trim(), tel=$('na-telefone').value.replace(/\D/g,''), nasc=$('na-nascimento').value;
  if(nome.length<3||!nome.includes(' ')) setErr('na-nome','Informe o nome completo, com sobrenome.');
  if(cpf.length!==11) setErr('na-cpf','O CPF precisa ter 11 dígitos.'); else if(DB.students.some(s=>s.cpf===cpf)) setErr('na-cpf','Já existe um aluno cadastrado com este CPF.');
  if(!EMAIL_RE.test(email)) setErr('na-email','Informe um e-mail válido, como nome@email.com.');
  if(tel.length<10) setErr('na-telefone','Informe o telefone com DDD.');
  if(!nasc) setErr('na-nascimento','Informe a data de nascimento.'); else if(nasc>TODAY_ISO) setErr('na-nascimento','A data de nascimento não pode ser futura.');
  if(firstErr('modal-novo-aluno')) return;
  const id=uid('s'); DB.students.push({id,nome,cpf,email,telefone:$('na-telefone').value,nascimento:nasc,ativo:true});
  logEvent('Aluno cadastrado',ADMIN_NAME,`Aluno ${nome} cadastrado.`); closeModal('modal-novo-aluno'); refreshAll();
  toast(`${shortName(nome)} foi cadastrado. Próximo passo: criar a matrícula.`);
}

function openNovoPersonal(){ resetForm('modal-novo-personal',['np-nome','np-cref','np-email','np-especialidades']); openModal('modal-novo-personal'); }
function submitNovoPersonal(){
  clearErrs('modal-novo-personal');
  const nome=$('np-nome').value.trim(), cref=$('np-cref').value.trim(), email=$('np-email').value.trim(), esp=$('np-especialidades').value.trim();
  if(nome.length<3||!nome.includes(' ')) setErr('np-nome','Informe o nome completo, com sobrenome.');
  if(!cref) setErr('np-cref','O CREF é obrigatório para cadastrar um personal trainer.'); else if(DB.trainers.some(t=>t.cref.toLowerCase()===cref.toLowerCase())) setErr('np-cref','Já existe um personal trainer com este CREF.');
  if(!EMAIL_RE.test(email)) setErr('np-email','Informe um e-mail válido, como nome@email.com.');
  if(firstErr('modal-novo-personal')) return;
  DB.trainers.push({id:uid('t'),nome,cref,email,especialidades:esp?esp.split(',').map(s=>s.trim()).filter(Boolean):['Geral'],ativo:true});
  logEvent('Personal cadastrado',ADMIN_NAME,`Personal ${nome} (CREF ${cref}) cadastrado.`); closeModal('modal-novo-personal'); refreshAll(); toast(`${shortName(nome)} foi cadastrado como personal trainer.`);
}

function openNovoVinculo(){
  resetForm('modal-novo-vinculo',['nv-inicio']);
  $('nv-aluno').innerHTML=optHtml(DB.students.filter(s=>s.ativo),s=>s.nome);
  $('nv-personal').innerHTML=optHtml(DB.trainers.filter(t=>t.ativo),t=>`${t.nome} · CREF ${t.cref}`);
  $('nv-modalidade').innerHTML=DB.modalidades.filter(m=>m.ativo).map(m=>`<option>${esc(m.nome)}</option>`).join('');
  $('nv-inicio').value=TODAY_ISO; updateVinculoInfo(); openModal('modal-novo-vinculo');
}
function updateVinculoInfo(){
  const box=$('nv-info'); const al=$('nv-aluno').value; const bs=al?activeBondsOf(al):[];
  if(!bs.length){ box.hidden=true; return; }
  box.hidden=false; box.textContent=`${shortName(byId(DB.students,al).nome)} já tem ${bs.length} ${plural(bs.length,'vínculo ativo','vínculos ativos')}: ${bs.map(b=>`${b.modalidade} com ${firstName(byId(DB.trainers,b.trainerId).nome)}`).join('; ')}. Você pode criar outro, em modalidade diferente.`;
}
$('nv-aluno').addEventListener('change',updateVinculoInfo);
function submitNovoVinculo(){
  clearErrs('modal-novo-vinculo');
  const alunoId=$('nv-aluno').value, trainerId=$('nv-personal').value, modalidade=$('nv-modalidade').value, inicio=$('nv-inicio').value;
  if(!alunoId) setErr('nv-aluno','Selecione um aluno.');
  if(!trainerId) setErr('nv-personal','Selecione um personal trainer.');
  if(!modalidade) setErr('nv-modalidade','Cadastre uma modalidade antes de criar o vínculo.');
  if(!inicio) setErr('nv-inicio','Informe a data de início.'); else if(inicio>TODAY_ISO) setErr('nv-inicio','A data de início não pode ser futura.');
  if(alunoId&&trainerId&&DB.bonds.some(b=>b.alunoId===alunoId&&b.trainerId===trainerId&&b.modalidade===modalidade&&!b.fim)) setErr('nv-modalidade',`Este aluno já tem um vínculo ativo em ${modalidade} com este personal.`);
  if(firstErr('modal-novo-vinculo')) return;
  DB.bonds.push({id:uid('b'),alunoId,trainerId,modalidade,inicio,fim:null});
  const a=byId(DB.students,alunoId), t=byId(DB.trainers,trainerId);
  logEvent('Vínculo criado',ADMIN_NAME,`${t.nome} atribuído a ${a.nome} em ${modalidade}.`); closeModal('modal-novo-vinculo'); refreshAll();
  toast(`${firstName(t.nome)} agora atende ${firstName(a.nome)} em ${modalidade}.`);
}

function openNovoPlano(){ resetForm('modal-novo-plano',['npl-nome','npl-duracao','npl-valor']); openModal('modal-novo-plano'); }
function submitNovoPlano(){
  clearErrs('modal-novo-plano');
  const nome=$('npl-nome').value.trim(), dur=Number($('npl-duracao').value), valor=Number($('npl-valor').value);
  if(nome.length<3) setErr('npl-nome','Informe o nome do plano.'); else if(DB.plans.some(p=>p.nome.toLowerCase()===nome.toLowerCase())) setErr('npl-nome','Já existe um plano com este nome.');
  if(!Number.isInteger(dur)||dur<1) setErr('npl-duracao','Informe a duração em dias, com um número inteiro maior que zero.');
  if(!(valor>0)) setErr('npl-valor','Informe um valor maior que zero.');
  if(firstErr('modal-novo-plano')) return;
  DB.plans.push({id:uid('p'),nome,duracaoDias:dur,valor,ativo:true,historico:[{data:TODAY_ISO,valor}]});
  logEvent('Plano cadastrado',ADMIN_NAME,`Plano "${nome}" cadastrado por ${fmtBRL(valor)}.`); closeModal('modal-novo-plano'); refreshAll(); toast(`Plano "${nome}" cadastrado.`);
}

function openNovaMatricula(){
  resetForm('modal-nova-matricula',['mt-inicio']);
  $('mt-aluno').innerHTML=optHtml(DB.students.filter(s=>s.ativo),s=>s.nome);
  $('mt-plano').innerHTML=optHtml(DB.plans.filter(p=>p.ativo),p=>`${p.nome} · ${fmtBRL(p.valor)}`);
  $('mt-inicio').value=TODAY_ISO; updateMatriculaResumo(); openModal('modal-nova-matricula');
}
function updateMatriculaResumo(){
  const al=$('mt-aluno').value, pl=$('mt-plano').value, box=$('mt-resumo');
  const ativa=DB.enrollments.find(e=>e.alunoId===al&&e.status==='Ativa');
  if(ativa) setErr('mt-aluno',`${shortName(byId(DB.students,al).nome)} já tem uma matrícula ativa (${byId(DB.plans,ativa.planoId).nome}). Só é possível criar outra depois que ela terminar.`); else setErr('mt-aluno','');
  const p=byId(DB.plans,pl);
  if(p){ box.hidden=false; box.textContent=`Valor contratado: ${fmtBRL(p.valor)}, congelado mesmo se o plano for reajustado. Duração: ${p.duracaoDias} dias. A matrícula nasce como Pendente e fica Ativa após o primeiro pagamento.`; } else box.hidden=true;
}
$('mt-aluno').addEventListener('change',updateMatriculaResumo);
$('mt-plano').addEventListener('change',updateMatriculaResumo);
function submitNovaMatricula(){
  clearErrs('modal-nova-matricula');
  const alunoId=$('mt-aluno').value, planoId=$('mt-plano').value, inicio=$('mt-inicio').value;
  if(!alunoId) setErr('mt-aluno','Selecione um aluno.'); else if(DB.enrollments.some(e=>e.alunoId===alunoId&&e.status==='Ativa')) setErr('mt-aluno','Este aluno já tem uma matrícula ativa.');
  if(!planoId) setErr('mt-plano','Ative ou cadastre um plano antes de criar a matrícula.');
  if(!inicio) setErr('mt-inicio','Informe a data de início.');
  if(firstErr('modal-nova-matricula')) return;
  const p=byId(DB.plans,planoId), a=byId(DB.students,alunoId); const eid=uid('e');
  DB.enrollments.push({id:eid,alunoId,planoId,valorContratado:p.valor,inicio,status:'Pendente',contrato:'Aguardando assinatura'});
  DB.payments.push({id:uid('pg'),alunoId,enrollmentId:eid,valor:p.valor,vencimento:inicio,status:'Pendente',metodo:null});
  logEvent('Matrícula criada',ADMIN_NAME,`Matrícula de ${a.nome} no plano ${p.nome} criada como Pendente.`); closeModal('modal-nova-matricula'); refreshAll();
  toast(`Matrícula de ${shortName(a.nome)} criada como Pendente, com a primeira cobrança gerada.`);
}

function openNovoExercicio(){ resetForm('modal-novo-exercicio',['ne-nome','ne-desc']); $('ne-grupo').innerHTML=GRUPOS.map(g=>`<option>${g}</option>`).join(''); openModal('modal-novo-exercicio'); }
function submitNovoExercicio(){
  clearErrs('modal-novo-exercicio');
  const nome=$('ne-nome').value.trim(), grupo=$('ne-grupo').value, desc=$('ne-desc').value.trim();
  if(nome.length<3) setErr('ne-nome','Informe o nome do exercício.'); else if(DB.exercises.some(x=>x.nome.toLowerCase()===nome.toLowerCase())) setErr('ne-nome','Este exercício já está no catálogo.');
  if(firstErr('modal-novo-exercicio')) return;
  DB.exercises.push({id:uid('x'),nome,grupo,desc:desc||'Sem descrição.',ativo:true}); closeModal('modal-novo-exercicio'); refreshAll(); toast(`"${nome}" adicionado ao catálogo.`);
}
function openNovaModalidade(){ resetForm('modal-nova-modalidade',['nmd-nome']); openModal('modal-nova-modalidade'); }
function submitNovaModalidade(){
  clearErrs('modal-nova-modalidade'); const nome=$('nmd-nome').value.trim();
  if(nome.length<3) setErr('nmd-nome','Informe o nome da modalidade.'); else if(DB.modalidades.some(m=>m.nome.toLowerCase()===nome.toLowerCase())) setErr('nmd-nome','Esta modalidade já existe.');
  if(firstErr('modal-nova-modalidade')) return;
  DB.modalidades.push({id:uid('m'),nome,ativo:true}); closeModal('modal-nova-modalidade'); refreshAll(); toast(`Modalidade "${nome}" cadastrada.`);
}

/* ---- Checkout simulado (admin e aluno) ---- */
/* RF-PAG-01: charges are generated per enrollment. On an active monthly plan, settling a charge with
   no other open charge creates next month's charge as Pending. (In the demo this also keeps the
   student app from running out of bills after the admin pays Marina's.) */
function generateNextMonthlyCharge(e,pago){
  const pl=byId(DB.plans,e.planoId); if(e.status!=='Ativa'||!pl||pl.duracaoDias>31) return null;
  const doContrato=DB.payments.filter(x=>x.enrollmentId===e.id);
  if(doContrato.some(x=>x.status==='Pendente'||x.status==='Vencido')) return null;
  const ultimo=doContrato.map(x=>x.vencimento).sort().pop()||pago.vencimento;
  const d=new Date(ultimo+'T12:00:00'); const dia=d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+1);
  d.setDate(Math.min(dia,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())); // Jan 31 → Feb 28, not Mar 3
  const venc=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const nova={id:uid('pg'),alunoId:e.alunoId,enrollmentId:e.id,valor:e.valorContratado,vencimento:venc,status:'Pendente'};
  DB.payments.push(nova); return nova;
}
function openCheckout(paymentId,origin){
  const p=byId(DB.payments,paymentId), a=byId(DB.students,p.alunoId), e=byId(DB.enrollments,p.enrollmentId), pl=byId(DB.plans,e.planoId);
  state.checkout={paymentId,origin}; state.coMethod=a.recorrencia==='Cartão'?'Cartão':'Pix'; state.coRec=!!a.recorrencia; renderCheckoutMethod();
  $('co-aluno').textContent=a.nome; $('co-ref').textContent=pl.nome; $('co-venc').textContent=fmtDate(p.vencimento); $('co-valor').textContent=fmtBRL(p.valor);
  const ef=$('co-efeito'); if(e.status==='Pendente'){ ef.hidden=false; ef.textContent=`Ao confirmar, a matrícula de ${shortName(a.nome)} passa de Pendente para Ativa.`; } else ef.hidden=true;
  openModal('modal-checkout',origin==='aluno'?'al':undefined);
}
$('co-confirm-btn').addEventListener('click',()=>{
  if(!state.checkout) return; const ctx=state.checkout; const p=byId(DB.payments,ctx.paymentId), e=byId(DB.enrollments,p.enrollmentId), a=byId(DB.students,p.alunoId); let extra='';
  p.status='Pago'; p.metodo=state.coMethod; a.recorrencia=state.coRec?(state.coMethod==='Pix'?'Pix Automático':'Cartão'):null;
  if(e.status==='Pendente'){ e.status='Ativa'; extra=' A matrícula passou de Pendente para Ativa.'; }
  generateNextMonthlyCharge(e,p);
  logEvent('Pagamento confirmado',ctx.origin==='admin'?ADMIN_NAME:a.nome,`Pagamento de ${fmtBRL(p.valor)} confirmado${extra?'; matrícula de '+a.nome+' ativada automaticamente':''}.`);
  closeModal('modal-checkout'); state.checkout=null; refreshAll(); toast(`Pagamento de ${fmtBRL(p.valor)} confirmado.${extra}`);
});
