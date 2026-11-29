/* ==================================================================================
   PERSONAL TRAINER (mobile)
   ================================================================================== */
function ptGoTo(page){
  const tab=page==='perfil-aluno'?'alunos':page;
  document.querySelectorAll('#pt-tabs button').forEach(b=>{ if(b.dataset.pt===tab) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
  document.querySelectorAll('#view-personal .mobile-page').forEach(p=>p.classList.toggle('active',p.id==='pt-page-'+page));
  const sc=document.querySelector(`#pt-page-${page} .app-scroll`); if(sc) sc.scrollTop=0;
}
$('pt-tabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) ptGoTo(b.dataset.pt); });
const wsBadge=k=>badge('risco',k==='Em dia'?'Baixo':k==='Vencendo'?'Médio':'Alto',k);

function renderPtHome(){
  const st=ptStudents(), ids=st.map(s=>s.id);
  const aval=DB.assessments.filter(a=>ids.includes(a.alunoId)&&daysBetween(a.data,TODAY_ISO)<=30).length;
  const metas=DB.goals.filter(g=>ids.includes(g.alunoId)&&goalInfo(g).status!=='Concluída').length;
  const ws=st.map(s=>({s,w:workoutStatus(s.id)}));
  const em=ws.filter(x=>x.w.k==='Em dia').length, ven=ws.filter(x=>x.w.k==='Vencendo').length, vcd=ws.filter(x=>x.w.k==='Vencido').length, sem=ws.filter(x=>x.w.k==='Sem treino').length;
  const todo=ws.filter(x=>x.w.k!=='Em dia').map(x=>`<div class="todo-row ${x.w.k==='Vencido'?'warn':''}"><div class="t-ico">${icon('dumbbell')}</div><div style="flex:1;min-width:0;"><div class="lr-name">${esc(shortName(x.s.nome))}</div><div class="lr-sub">${x.w.k==='Sem treino'?'Sem treino ativo':`Treino ${x.w.k.toLowerCase()} · ${x.w.dias} dias`}</div></div><button class="btn btn-primary btn-sm" onclick="openNovaPrescricao('${x.s.id}')">Renovar</button></div>`).join('');
  const avisos=st.filter(s=>s.aviso).map(s=>`<div class="note-banner warn">${icon('alert')}<span><b>${esc(shortName(s.nome))}:</b> ${esc(s.aviso)}</span></div>`).join('');
  const bd=upcomingBirthdays(7).filter(x=>ids.includes(x.s.id));
  const aulas=DB.classes.filter(c=>c.trainerId===PT_ID&&c.data>=TODAY_ISO).sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora)).slice(0,3);
  const nt=DB.notifications.t1.slice(0,2);
  $('pt-home').innerHTML=`<div class="chip" style="margin-bottom:14px;">CREF 012345-G/SP · Musculação · Funcional</div>
  <div class="mcard"><div class="mcard-head"><h4>Meu painel</h4></div><div class="stat-mini"><div class="sm-box violet"><div class="sm-val">${st.length}</div><div class="sm-lbl">Alunos ativos</div></div><div class="sm-box lime"><div class="sm-val">${DB.workouts.filter(w=>w.trainerId===PT_ID&&w.status==='Ativo').length}</div><div class="sm-lbl">Treinos ativos</div></div><div class="sm-box"><div class="sm-val">${aval}</div><div class="sm-lbl">Avaliações (30 dias)</div></div><div class="sm-box"><div class="sm-val">${metas}</div><div class="sm-lbl">Metas em andamento</div></div></div></div>
  <div class="mcard"><div class="mcard-head"><h4>Situação dos treinos</h4></div><div class="stat-mini" style="grid-template-columns:repeat(4,1fr);gap:6px;"><div class="sm-box" style="padding:9px 6px;text-align:center;"><div class="sm-val" style="font-size:22px;">${em}</div><div class="sm-lbl">Em dia</div></div><div class="sm-box" style="padding:9px 6px;text-align:center;"><div class="sm-val" style="font-size:22px;">${ven}</div><div class="sm-lbl">Vencendo</div></div><div class="sm-box" style="padding:9px 6px;text-align:center;"><div class="sm-val" style="font-size:22px;">${vcd}</div><div class="sm-lbl">Vencidos</div></div><div class="sm-box" style="padding:9px 6px;text-align:center;"><div class="sm-val" style="font-size:22px;">${sem}</div><div class="sm-lbl">Sem treino</div></div></div>${todo?`<div style="margin-top:12px;">${todo}</div>`:''}${avisos?`<div style="margin-top:6px;">${avisos}</div>`:''}</div>
  ${bd.length?`<div class="mcard lime-card"><div class="mcard-head"><h4>Aniversariantes dos seus alunos</h4></div>${bd.map(x=>`<div class="lr-name">${icon('cake','sm')} ${esc(shortName(x.s.nome))} · ${x.diff===0?'hoje':'em '+x.diff+' '+plural(x.diff,'dia','dias')}</div>`).join('')}</div>`:''}
  <div class="mcard"><div class="mcard-head"><h4>Minhas próximas aulas</h4></div>${aulas.length?aulas.map(c=>`<div class="list-row"><div class="dev-ico">${icon('calendar')}</div><div style="flex:1;"><div class="lr-name">${esc(c.nome)}</div><div class="lr-sub">${classDateLabel(c.data)}, ${c.hora} · ${c.inscritos.length}/${c.vagas} inscritos</div></div></div>`).join(''):'<div class="helper-text">Nenhuma aula marcada para você.</div>'}</div>
  <div class="mcard"><div class="mcard-head"><h4>Notificações recentes</h4><button class="link" onclick="openModal('sheet-pt')">Ver todas</button></div>${nt.map(n=>`<div class="list-row"><span style="width:9px;height:9px;border-radius:50%;flex:none;background:${n.lida?'transparent':'var(--heat)'};border:${n.lida?'1.5px solid var(--border-strong)':'none'};"></span><div style="flex:1;"><div style="font-size:14px;">${esc(n.texto)}</div><div class="lr-sub">${fmtDate(n.data)}</div></div></div>`).join('')}</div>
  <div class="mcard"><div class="mcard-head"><h4>Ações rápidas</h4></div><div style="display:flex;flex-direction:column;gap:8px;"><button class="btn btn-primary" style="justify-content:flex-start;" onclick="openNovaPrescricao()">${icon('dumbbell')}Nova prescrição de treino</button><button class="btn btn-secondary" style="justify-content:flex-start;" onclick="openNovaAvaliacao()">${icon('trend')}Registrar avaliação física</button><button class="btn btn-secondary" style="justify-content:flex-start;" onclick="openNovaMeta(null,'pt')">${icon('target')}Cadastrar meta</button></div></div>`;
}
function renderPtAlunos(){
  const st=ptStudents();
  $('pt-alunos-list').innerHTML=st.length?st.map(s=>{
    const mods=activeBondsByTrainer(PT_ID).filter(b=>b.alunoId===s.id).map(b=>b.modalidade); const w=workoutStatus(s.id);
    return `<button class="mcard" style="width:100%;text-align:left;display:flex;align-items:center;gap:12px;cursor:pointer;font:inherit;color:inherit;" onclick="openPtPerfil('${s.id}')" aria-label="Abrir perfil de ${esc(s.nome)}"><div class="avatar-sm" style="width:46px;height:46px;font-size:14px;">${initials(s.nome)}</div><div style="flex:1;min-width:0;"><div class="lr-name">${esc(s.nome)}</div><div class="lr-sub">${esc(mods.join(', '))}</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">${wsBadge(w.k)}${s.aviso?badge('risco','Médio','Aviso médico'):''}</div></div>${icon('chevR')}</button>`;
  }).join(''):emptyBox('users','Nenhum aluno atribuído','Quando a administração vincular um aluno a você, ele aparece aqui.');
}
function openPtPerfil(id){ state.ptAluno=id; state.ptProfTab='pessoais'; renderPtPerfil(); ptGoTo('perfil-aluno'); }
const PT_PROFILE_TABS=[['pessoais','Dados'],['saude','Saúde'],['personais','Equipe'],['treinos','Treinos'],['avaliacoes','Avaliações'],['metas','Metas']];
function renderPtPerfil(){
  if(!state.ptAluno) return; const s=byId(DB.students,state.ptAluno); if(!s) return;
  $('pt-perfil-nome').textContent=shortName(s.nome);
  $('pt-perfil-tabs').innerHTML=PT_PROFILE_TABS.map(([k,l])=>`<button role="tab" data-ptpt="${k}" aria-selected="${k===state.ptProfTab}">${l}</button>`).join('');
  $('pt-perfil-body').innerHTML=profileTab(state.ptProfTab,s.id,'pt');
}
$('pt-perfil-tabs').addEventListener('click',e=>{ const b=e.target.closest('[data-ptpt]'); if(!b) return; state.ptProfTab=b.dataset.ptpt; renderPtPerfil(); $('pt-perfil-body').scrollTop=0; });

function renderPtTreinos(){
  $('pt-seg-presc').setAttribute('aria-pressed',String(state.ptSeg==='presc')); $('pt-seg-cat').setAttribute('aria-pressed',String(state.ptSeg==='cat'));
  const host=$('pt-treinos-list');
  if(state.ptSeg==='presc'){
    const lines=workoutLinesOfTrainer(PT_ID);
    host.innerHTML=lines.length?lines.map(vs=>{ const c=vs[0],a=byId(DB.students,c.alunoId); return `<div class="mcard"><div class="mcard-head"><h4>${esc(a.nome)}</h4>${badge('treino',c.status)}</div><div class="lr-name">${esc(c.nome)} <span class="chip">v${c.versao}</span></div><div class="lr-sub">${c.itens.length} exercícios · prescrito em ${fmtDate(c.data)}</div>${vs.length>1?`<div class="helper-text">${vs.length-1} ${plural(vs.length-1,'versão anterior preservada','versões anteriores preservadas')} no histórico</div>`:''}</div>`; }).join(''):emptyBox('dumbbell','Nenhum treino prescrito','Crie a primeira prescrição para um dos seus alunos.');
  } else {
    host.innerHTML=`<div class="field"><label for="pt-ex-search" class="sr-only">Buscar exercício</label><input type="search" id="pt-ex-search" placeholder="Nome ou grupo muscular" value="${esc(state.ptExQuery)}"></div><div id="pt-ex-list"></div>`;
    renderPtExList();
  }
}
function renderPtExList(){
  const q=state.ptExQuery.trim().toLowerCase(); const l=DB.exercises.filter(x=>x.ativo&&(!q||x.nome.toLowerCase().includes(q)||x.grupo.toLowerCase().includes(q)));
  $('pt-ex-list').innerHTML=l.length?l.map(x=>`<div class="mcard" style="padding:13px 14px;margin-bottom:10px;"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;"><b style="font-size:14.5px;">${esc(x.nome)}</b><span class="chip">${esc(x.grupo)}</span></div><div class="helper-text" style="margin-top:6px;">${esc(x.desc)}</div></div>`).join(''):emptyBox('search','Nenhum exercício encontrado','Busque pelo nome ou grupo muscular.');
}
$('pt-treinos-list').addEventListener('input',e=>{ if(e.target.id==='pt-ex-search'){ state.ptExQuery=e.target.value; renderPtExList(); } });
$('pt-seg-presc').addEventListener('click',()=>{ state.ptSeg='presc'; renderPtTreinos(); });
$('pt-seg-cat').addEventListener('click',()=>{ state.ptSeg='cat'; renderPtTreinos(); });

function renderPtAvaliacoes(){
  const ids=ptStudents().map(s=>s.id); const list=DB.assessments.filter(a=>ids.includes(a.alunoId)).sort((a,b)=>b.data.localeCompare(a.data));
  $('pt-avaliacoes-list').innerHTML=list.length?list.map(a=>{
    const s=byId(DB.students,a.alunoId); const m=a.medidas&&Object.keys(a.medidas).length?MEDIDAS.filter(([k])=>a.medidas[k]!=null).map(([k,l])=>`${l} ${nf(a.medidas[k])} cm`).join(' · '):'';
    return `<div class="mcard"><div class="mcard-head"><h4>${esc(s.nome)}</h4><span class="chip">${fmtDate(a.data)}</span></div><div class="stat-mini"><div class="sm-box"><div class="sm-val">${nf(a.peso)} kg</div><div class="sm-lbl">Peso</div></div><div class="sm-box"><div class="sm-val">${nf(imc(a.peso,a.altura))}</div><div class="sm-lbl">IMC</div></div><div class="sm-box"><div class="sm-val">${nf(a.gordura)}%</div><div class="sm-lbl">Gordura</div></div><div class="sm-box"><div class="sm-val">${nf(a.massa)} kg</div><div class="sm-lbl">Massa muscular</div></div></div>${m?`<div class="helper-text" style="margin-top:10px;">${m}</div>`:''}${a.fotos&&a.fotos.length?`<img src="${a.fotos[0]}" alt="Foto de evolução de ${esc(s.nome)}" style="margin-top:10px;max-height:120px;border-radius:12px;">`:''}${a.obs?`<div class="helper-text" style="margin-top:6px;">“${esc(a.obs)}”</div>`:''}</div>`;
  }).join(''):emptyBox('trend','Nenhuma avaliação registrada','Registre a primeira avaliação física de um aluno.');
}

/* ---- Nova prescrição (versionada) com modelos e sugestão por IA ---- */
function openNovaPrescricao(alunoId){
  const st=ptStudents(); resetForm('modal-nova-prescricao',['pr-nome']);
  $('pr-aluno').innerHTML=optHtml(st,s=>s.nome); if(alunoId&&st.some(s=>s.id===alunoId)) $('pr-aluno').value=alunoId;
  $('pr-modelo').innerHTML='<option value="">Montar do zero</option>'+Object.entries(OBJETIVOS).map(([k,o])=>`<option value="${k}">${o.label}</option>`).join('');
  $('pr-rows').innerHTML=''; $('pr-rows-err').hidden=true; $('pr-ia-note').hidden=true; addExerciseRow(); updateVersaoInfo(); openModal('modal-nova-prescricao','pt');
}
function updateVersaoInfo(){
  const al=$('pr-aluno').value; const ex=DB.workouts.find(w=>w.alunoId===al&&w.trainerId===PT_ID&&w.status==='Ativo'); const box=$('pr-versao-info'); const s=al?byId(DB.students,al):null;
  box.innerHTML=(ex?`${esc(shortName(s.nome))} tem o treino ativo “${esc(ex.nome)}” (v${ex.versao}). Ao salvar, ele vira a versão ${ex.versao+1} e a anterior fica preservada no histórico.`:'Este será o primeiro treino (versão 1) deste aluno.')+(s&&s.aviso?`<br><b>Aviso médico:</b> ${esc(s.aviso)}`:'');
  box.className='helper-box '+(s&&s.aviso?'warn':'info');
}
$('pr-aluno').addEventListener('change',updateVersaoInfo);
function fillRows(items){ $('pr-rows').innerHTML=''; items.forEach(i=>addExerciseRow({exId:i[0],series:i[1],reps:i[2],carga:i[3],descanso:i[4]})); $('pr-rows-err').hidden=true; }
$('pr-modelo').addEventListener('change',e=>{ const k=e.target.value; $('pr-ia-note').hidden=true; if(!k) return; fillRows(OBJETIVOS[k].itens.filter(i=>byId(DB.exercises,i[0]).ativo)); if(!$('pr-nome').value.trim()) $('pr-nome').value='Treino — '+OBJETIVOS[k].label; });
$('pr-ia-btn').addEventListener('click',()=>{
  const al=$('pr-aluno').value; if(!al){ setErr('pr-aluno','Selecione um aluno para receber a sugestão.'); return; }
  const s=byId(DB.students,al); const goal=DB.goals.filter(g=>g.alunoId===al).map(g=>({g,...goalInfo(g)})).find(x=>x.status!=='Concluída');
  const obj=!goal?'condicionamento':(goal.g.metrica==='massa'?'hipertrofia':(goal.g.metrica==='gordura'||goal.g.metrica==='peso')?'emagrecimento':'condicionamento');
  let itens=OBJETIVOS[obj].itens.filter(i=>byId(DB.exercises,i[0]).ativo); if(s.aviso) itens=itens.filter(i=>i[0]!=='x11');
  fillRows(itens); $('pr-modelo').value=obj; if(!$('pr-nome').value.trim()) $('pr-nome').value='Treino — '+OBJETIVOS[obj].label;
  const note=$('pr-ia-note'); note.hidden=false;
  note.innerHTML=`${icon('sparkle','sm')} Sugestão simulada: ${goal?`${esc(shortName(s.nome))} tem a meta de ${METRICAS[goal.g.metrica].label.toLowerCase()} em ${goal.pct}%.`:`${esc(shortName(s.nome))} não tem meta ativa.`} Montei um treino de <b>${OBJETIVOS[obj].label.toLowerCase()}</b>.${s.aviso?' Tirei exercícios de impacto por causa do aviso médico.':''} Revise antes de salvar.`;
});
function addExerciseRow(v){
  const d=v||{series:'3',reps:'12',carga:'20kg',descanso:'60s'};
  const row=document.createElement('div'); row.className='dyn-row';
  const opts=DB.exercises.filter(x=>x.ativo).map(x=>`<option value="${x.id}"${d.exId===x.id?' selected':''}>${esc(x.nome)} · ${esc(x.grupo)}</option>`).join('');
  row.innerHTML=`<div class="ex-sel"><label>Exercício</label><select class="ex-select">${opts}</select></div><div><label>Séries</label><input type="text" inputmode="numeric" class="ex-series" value="${esc(d.series)}"></div><div><label>Reps</label><input type="text" class="ex-reps" value="${esc(d.reps)}"></div><div><label>Carga</label><input type="text" class="ex-carga" value="${esc(d.carga)}"></div><div><label>Descanso</label><input type="text" class="ex-descanso" value="${esc(d.descanso)}"></div><button type="button" class="remove-row-btn" aria-label="Remover exercício">${icon('x')}<span class="rm-label">Remover exercício</span></button>`;
  row.querySelector('.remove-row-btn').onclick=()=>row.remove();
  row.addEventListener('input',e=>{ e.target.classList.remove('row-err'); $('pr-rows-err').hidden=true; });
  $('pr-rows').appendChild(row);
}
function submitNovaPrescricao(){
  clearErrs('modal-nova-prescricao'); const err=$('pr-rows-err'); err.hidden=true;
  const alunoId=$('pr-aluno').value, nome=$('pr-nome').value.trim(); const rows=[...document.querySelectorAll('#pr-rows .dyn-row')];
  if(!alunoId) setErr('pr-aluno','Selecione um aluno.');
  if(nome.length<3) setErr('pr-nome','Dê um nome ao treino, como “Treino B — Força”.');
  let rowMsg=''; if(!rows.length) rowMsg='Adicione ao menos um exercício ao treino.';
  rows.forEach(r=>['.ex-series','.ex-reps'].forEach(sel=>{ const i=r.querySelector(sel); if(!i.value.trim()){ i.classList.add('row-err'); rowMsg='Preencha séries e repetições de todos os exercícios.'; } }));
  if(rowMsg){ err.innerHTML=icon('alert')+'<span>'+rowMsg+'</span>'; err.hidden=false; }
  if(firstErr('modal-nova-prescricao')||rowMsg) return;
  const itens=rows.map(r=>({exId:r.querySelector('.ex-select').value,series:r.querySelector('.ex-series').value.trim(),reps:r.querySelector('.ex-reps').value.trim(),carga:r.querySelector('.ex-carga').value.trim()||'—',descanso:r.querySelector('.ex-descanso').value.trim()||'—',obs:''}));
  const ex=DB.workouts.find(w=>w.alunoId===alunoId&&w.trainerId===PT_ID&&w.status==='Ativo'); let linhaId,versao;
  if(ex){ ex.status='Encerrado'; linhaId=ex.linhaId; versao=ex.versao+1; } else { linhaId=uid('L'); versao=1; }
  DB.workouts.unshift({id:uid('w'),linhaId,alunoId,trainerId:PT_ID,nome,versao,status:'Ativo',data:TODAY_ISO,itens});
  const a=byId(DB.students,alunoId); if(alunoId===AL_ID) DB.notifications.s1.unshift({id:uid('ns'),texto:`Rafael Nunes atualizou a sua prescrição: ${nome}.`,data:TODAY_ISO,lida:false});
  logEvent('Nova prescrição de treino','Rafael Nunes',`Treino "${nome}" criado para ${a.nome}${ex?', substituindo a versão anterior':''}.`);
  state.ptSeg='presc'; closeModal('modal-nova-prescricao'); refreshAll(); ptGoTo('treinos');
  toast(ex?`Versão ${versao} salva. A versão anterior continua no histórico.`:'Prescrição salva.');
}

/* ---- Nova avaliação física (balança + foto) ---- */
let pendingFoto=null;
function openNovaAvaliacao(){
  resetForm('modal-nova-avaliacao',['av-peso','av-altura','av-gordura','av-massa','av-cintura','av-quadril','av-braco','av-coxa','av-obs']);
  pendingFoto=null; $('av-foto').value=''; $('av-foto-prev').hidden=true;
  $('av-aluno').innerHTML=optHtml(ptStudents(),s=>s.nome); $('av-imc-preview').hidden=true; openModal('modal-nova-avaliacao','pt');
}
function updateImcPreview(){
  const p=parseFloat($('av-peso').value), a=parseFloat($('av-altura').value), b=$('av-imc-preview');
  if(p>0&&a>0){ const v=imc(p,a); b.hidden=false; b.textContent=`IMC calculado: ${nf(v)} · ${imcLabel(v)}`; } else b.hidden=true;
}
['av-peso','av-altura'].forEach(id=>$(id).addEventListener('input',updateImcPreview));
$('av-balanca').addEventListener('click',()=>{
  const al=$('av-aluno').value; const l=al?assessmentsOf(al):[]; const last=l[l.length-1];
  $('av-peso').value=last?(last.peso-0.4).toFixed(1):'70.0'; $('av-altura').value=last?last.altura:'1.70'; $('av-gordura').value=last?(last.gordura-0.6).toFixed(1):'24.0'; $('av-massa').value=last?(last.massa+0.3).toFixed(1):'28.0';
  ['av-peso','av-altura','av-gordura','av-massa'].forEach(id=>setErr(id,'')); updateImcPreview(); toast('Leitura da balança importada (simulada). Confira antes de salvar.',{type:'info'});
});
$('av-foto').addEventListener('change',e=>{
  const f=e.target.files[0]; if(!f){ pendingFoto=null; $('av-foto-prev').hidden=true; return; }
  if(!f.type.startsWith('image/')||f.size>4*1024*1024){ toast('Escolha uma imagem de até 4 MB.',{type:'error'}); e.target.value=''; return; }
  const r=new FileReader(); r.onload=()=>{ pendingFoto=r.result; $('av-foto-prev').src=r.result; $('av-foto-prev').hidden=false; }; r.readAsDataURL(f);
});
function submitNovaAvaliacao(){
  clearErrs('modal-nova-avaliacao');
  const g=id=>$(id).value===''?NaN:parseFloat($(id).value); const alunoId=$('av-aluno').value;
  const peso=g('av-peso'),altura=g('av-altura'),gordura=g('av-gordura'),massa=g('av-massa');
  if(!alunoId) setErr('av-aluno','Selecione um aluno.');
  if(!(peso>=20&&peso<=400)) setErr('av-peso','Informe o peso em kg, entre 20 e 400.');
  if(!(altura>=0.8&&altura<=2.5)) setErr('av-altura','Informe a altura em metros, entre 0,80 e 2,50.');
  if(!(gordura>=1&&gordura<=70)) setErr('av-gordura','Informe o percentual entre 1 e 70.');
  if(!(massa>=5&&massa<=200)) setErr('av-massa','Informe a massa muscular em kg, entre 5 e 200.');
  const medidas={}; MEDIDAS.forEach(([k])=>{ const id='av-'+k; if($(id).value!==''){ const v=g(id); if(!(v>0&&v<300)) setErr(id,'Informe a medida em cm, maior que zero.'); else medidas[k]=v; } });
  if(firstErr('modal-nova-avaliacao')) return;
  DB.assessments.push({id:uid('as'),alunoId,data:TODAY_ISO,peso,altura,gordura,massa,obs:$('av-obs').value.trim(),medidas,fotos:pendingFoto?[pendingFoto]:[]});
  const a=byId(DB.students,alunoId);
  logEvent('Avaliação física registrada','Rafael Nunes',`Nova avaliação para ${a.nome} (peso ${nf(peso)} kg, gordura ${nf(gordura)}%).`);
  closeModal('modal-nova-avaliacao'); refreshAll(); ptGoTo('avaliacoes'); toast(`Avaliação de ${shortName(a.nome)} registrada. As anteriores foram mantidas.`);
}

/* ---- Nova meta ---- */
function openNovaMeta(alunoId,ctx){
  state.metaCtx=ctx||'admin'; resetForm('modal-nova-meta',['mg-inicial','mg-alvo','mg-data']);
  const alunos=state.metaCtx==='pt'?ptStudents():DB.students.filter(s=>s.ativo);
  $('mg-aluno').innerHTML=optHtml(alunos,s=>s.nome); if(alunoId&&alunos.some(s=>s.id===alunoId)) $('mg-aluno').value=alunoId;
  $('mg-metrica').innerHTML=Object.entries(METRICAS).map(([k,m])=>`<option value="${k}">${m.label}</option>`).join('');
  updateMetaRef(); openModal('modal-nova-meta',state.metaCtx==='pt'?'pt':undefined);
}
function updateMetaRef(){
  const al=$('mg-aluno').value, mk=$('mg-metrica').value, v=al?latestMetric(al,mk):null, box=$('mg-ref'); box.hidden=false;
  if(v==null){ box.className='helper-box warn'; box.textContent='Este aluno ainda não tem avaliação física. O progresso só será calculado depois da primeira avaliação.'; }
  else { box.className='helper-box'; box.textContent=`Valor mais recente nas avaliações: ${nf(v)}${METRICAS[mk].unit?' '+METRICAS[mk].unit:''}.`; $('mg-inicial').value=Number(v.toFixed(1)); }
}
$('mg-aluno').addEventListener('change',updateMetaRef); $('mg-metrica').addEventListener('change',updateMetaRef);
function submitNovaMeta(){
  clearErrs('modal-nova-meta');
  const alunoId=$('mg-aluno').value, metrica=$('mg-metrica').value, ini=parseFloat($('mg-inicial').value), alvo=parseFloat($('mg-alvo').value), data=$('mg-data').value;
  if(!alunoId) setErr('mg-aluno','Selecione um aluno.');
  if(isNaN(ini)) setErr('mg-inicial','Informe o valor inicial.');
  if(isNaN(alvo)) setErr('mg-alvo','Informe o valor alvo.'); else if(!isNaN(ini)&&alvo===ini) setErr('mg-alvo','O valor alvo precisa ser diferente do inicial.');
  if(!data) setErr('mg-data','Informe a data alvo.'); else if(data<=TODAY_ISO) setErr('mg-data','A data alvo precisa ser posterior a hoje.');
  if(firstErr('modal-nova-meta')) return;
  const por=state.metaCtx==='pt'?'Rafael Nunes':ADMIN_NAME, a=byId(DB.students,alunoId);
  DB.goals.push({id:uid('g'),alunoId,metrica,inicial:ini,alvo,dataAlvo:data,criadaPor:por});
  logEvent('Meta cadastrada',por,`Meta de ${METRICAS[metrica].label} cadastrada para ${a.nome}.`); closeModal('modal-nova-meta'); refreshAll();
  toast(`Meta cadastrada para ${shortName(a.nome)}.`);
}
