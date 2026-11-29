/* ==================================================================================
   V3 — EXTENSÕES DE DADOS (módulos novos, inspirados nos sistemas do mercado)
   ================================================================================== */
const daysAgo=n=>{ const d=new Date(TODAY); d.setDate(d.getDate()-n); return d.toISOString().slice(0,10); };
const sOf=id=>byId(DB.students,id);

sOf('s6').nascimento='1990-09-17'; sOf('s9').nascimento='1994-09-15';
Object.assign(sOf('s1'),{recorrencia:'Pix Automático',origem:'Indicação',parq:{data:'2026-03-10',atencao:false}});
Object.assign(sOf('s2'),{recorrencia:'Cartão',origem:'Wellhub',parq:{data:'2026-01-15',atencao:false}});
Object.assign(sOf('s3'),{origem:'Instagram'});
Object.assign(sOf('s4'),{origem:'Site',aviso:'Lesão antiga no joelho direito: evitar impacto e saltos.',parq:{data:'2026-01-21',atencao:true}});
Object.assign(sOf('s5'),{origem:'TotalPass'}); Object.assign(sOf('s6'),{origem:'TotalPass'});
Object.assign(sOf('s8'),{origem:'Wellhub'}); Object.assign(sOf('s10'),{origem:'ClassPass'});
DB.students.forEach(s=>{ s.recorrencia=s.recorrencia||null; s.origem=s.origem||'Balcão'; s.parq=s.parq||null; s.aviso=s.aviso||''; });

DB.enrollments.forEach(e=>{ e.contrato='Assinado'; });
['e1','e3','e8'].forEach(id=>{ byId(DB.enrollments,id).contrato='Aguardando assinatura'; });
const metodoPago={pg1:'Pix',pg6:'Cartão',pg7:'Cartão',pg8:'Pix',pg9:'Cartão',pg10:'Pix'};
DB.payments.forEach(p=>{ p.metodo=metodoPago[p.id]||null; });

const ckGen=(offs,hs)=>offs.map((o,i)=>({d:daysAgo(o),h:hs[i%hs.length]}));
Object.assign(DB.checkins,{
  s2:ckGen([0,1,3,4,6,8,10,11,13,15,18,20,22,25,27],['06:30','18:45','07:10']),
  s3:[],
  s4:ckGen([22,24,27,29,34,36,41],['19:10','20:00']),
  s5:ckGen([0,5,7,9,12,14,16,19,21,23,26],['09:00','10:15']),
  s6:ckGen([12,14,17,19,21,24,27],['18:20','19:05']),
  s7:ckGen([310],['10:00']),
  s8:ckGen([0,1,2,4,5,7,8,10,12,13,15,18,20,22],['07:45','12:10']),
  s9:ckGen([0,2,4,7,9,11],['08:00','17:30']),
  s10:ckGen([180],['10:00']),
});

DB.settings={blockInadimplente:true,antiFraude:true,exigeMatriculaAtiva:true};
DB.classes=[
  {id:'c10',nome:'Pilates Solo',modalidade:'Pilates',trainerId:'t2',data:'2026-09-14',hora:'18:00',dur:50,vagas:4,inscritos:['s5'],espera:[]},
  {id:'c1',nome:'Funcional Energia',modalidade:'Funcional',trainerId:'t2',data:'2026-09-15',hora:'07:00',dur:60,vagas:3,inscritos:['s2','s5','s8'],espera:['s9']},
  {id:'c2',nome:'Boxe Fit',modalidade:'Boxe',trainerId:'t3',data:'2026-09-15',hora:'18:30',dur:60,vagas:4,inscritos:['s6'],espera:[]},
  {id:'c3',nome:'Pilates Solo',modalidade:'Pilates',trainerId:'t2',data:'2026-09-16',hora:'06:30',dur:50,vagas:4,inscritos:['s5'],espera:[]},
  {id:'c4',nome:'Funcional Energia',modalidade:'Funcional',trainerId:'t2',data:'2026-09-16',hora:'19:00',dur:60,vagas:5,inscritos:['s1','s8'],espera:[]},
  {id:'c5',nome:'Boxe Fit',modalidade:'Boxe',trainerId:'t3',data:'2026-09-17',hora:'07:00',dur:60,vagas:4,inscritos:[],espera:[]},
  {id:'c6',nome:'Musculação Guiada',modalidade:'Musculação',trainerId:'t1',data:'2026-09-17',hora:'18:00',dur:60,vagas:6,inscritos:['s2','s4'],espera:[]},
  {id:'c7',nome:'Funcional Express',modalidade:'Funcional',trainerId:'t1',data:'2026-09-18',hora:'19:30',dur:45,vagas:5,inscritos:['s9'],espera:[]},
  {id:'c8',nome:'Boxe de Sábado',modalidade:'Boxe',trainerId:'t3',data:'2026-09-19',hora:'09:00',dur:60,vagas:4,inscritos:['s6'],espera:[]},
  {id:'c9',nome:'Funcional de Sábado',modalidade:'Funcional',trainerId:'t2',data:'2026-09-19',hora:'10:00',dur:60,vagas:5,inscritos:[],espera:[]},
];
DB.access=[
  {id:'ac1',alunoId:'s2',hora:'06:31',metodo:'Biometria',dispositivo:'Catraca musculação',resultado:'Liberado',motivo:''},
  {id:'ac2',alunoId:'s4',hora:'07:15',metodo:'Facial',dispositivo:'Catraca entrada',resultado:'Bloqueado',motivo:'Cobrança vencida desde 01/08'},
  {id:'ac3',alunoId:'s8',hora:'07:42',metodo:'Facial',dispositivo:'Catraca entrada',resultado:'Liberado',motivo:''},
  {id:'ac4',alunoId:'s9',hora:'08:03',metodo:'Facial',dispositivo:'Catraca entrada',resultado:'Liberado',motivo:''},
  {id:'ac5',alunoId:'s9',hora:'08:05',metodo:'Facial',dispositivo:'Catraca musculação',resultado:'Liberado',motivo:'',flag:'Possível compartilhamento: 2 acessos em 2 minutos em catracas diferentes'},
  {id:'ac6',alunoId:'s5',hora:'09:02',metodo:'Totem (CPF)',dispositivo:'Totem recepção',resultado:'Liberado',motivo:''},
];
DB.devices=[
  {id:'d1',nome:'Catraca entrada',tipo:'Catraca com reconhecimento facial',status:'Online'},
  {id:'d2',nome:'Catraca musculação',tipo:'Catraca com leitor biométrico',status:'Online'},
  {id:'d3',nome:'Totem recepção',tipo:'Totem de autoatendimento',status:'Online'},
  {id:'d4',nome:'Leitor da sala de aulas',tipo:'Leitor de QR Code',status:'Offline'},
];
const ETAPAS=['Novo','Contato','Aula experimental','Proposta','Matriculado','Perdido'];
DB.leads=[
  {id:'l1',nome:'Paulo Henrique Dias',telefone:'(11) 98111-2233',origem:'Instagram',interesse:'Musculação',etapa:'Novo',dias:1},
  {id:'l2',nome:'Aline Castro',telefone:'(11) 97222-3344',origem:'Indicação',interesse:'Pilates',etapa:'Novo',dias:2},
  {id:'l3',nome:'Renato Pires',telefone:'(11) 96333-4455',origem:'Site',interesse:'Boxe',etapa:'Contato',dias:3},
  {id:'l4',nome:'Bianca Moraes',telefone:'(11) 95444-5566',origem:'Google',interesse:'Funcional',etapa:'Contato',dias:4},
  {id:'l5',nome:'Caio Ferraz',telefone:'(11) 94555-6677',origem:'Instagram',interesse:'Musculação',etapa:'Aula experimental',dias:5},
  {id:'l6',nome:'Helena Duarte',telefone:'(11) 93666-7788',origem:'Indicação',interesse:'Funcional',etapa:'Proposta',dias:6},
  {id:'l7',nome:'Otávio Brandão',telefone:'(11) 92777-8899',origem:'Site',interesse:'Crossfit',etapa:'Proposta',dias:8},
  {id:'l8',nome:'Sofia Meirelles',telefone:'(11) 91888-9900',origem:'Instagram',interesse:'Pilates',etapa:'Matriculado',dias:9},
  {id:'l9',nome:'Marcos Vidal',telefone:'(11) 90999-0011',origem:'Google',interesse:'Boxe',etapa:'Perdido',dias:12},
];
DB.crm={contatosHoje:7,metaContatos:12};
DB.templates=[
  {id:'tp1',nome:'Boas-vindas',canal:'WhatsApp',texto:'Oi, {nome}! Que bom ter você na GymCore. Seu primeiro treino já está esperando no app.'},
  {id:'tp2',nome:'Lembrete de vencimento',canal:'WhatsApp',texto:'Oi, {nome}! Sua mensalidade de {valor} vence em {vencimento}. Pague pelo app com Pix ou cartão.'},
  {id:'tp3',nome:'Cobrança em atraso',canal:'SMS',texto:'Olá, {nome}. Há uma cobrança de {valor} em atraso. Regularize pelo app para manter seu acesso.'},
  {id:'tp4',nome:'Sentimos sua falta',canal:'WhatsApp',texto:'Oi, {nome}! Faz {dias} dias que não vemos você por aqui. Bora retomar? Seu treino está pronto.'},
  {id:'tp5',nome:'Parabéns',canal:'WhatsApp',texto:'Parabéns, {nome}! A equipe GymCore deseja um dia incrível. Vem treinar hoje?'},
];
DB.messages=[
  {id:'ms1',data:'2026-09-14 09:15',alunoId:'s4',canal:'SMS',modelo:'Cobrança em atraso',status:'Enviado'},
  {id:'ms2',data:'2026-09-12 08:00',alunoId:'s3',canal:'WhatsApp',modelo:'Lembrete de vencimento',status:'Enviado'},
  {id:'ms3',data:'2026-09-10 10:30',alunoId:'s3',canal:'WhatsApp',modelo:'Boas-vindas',status:'Enviado'},
];
DB.automacoes=[
  {id:'au1',grupo:'Cobrança',nome:'Lembrete 3 dias antes do vencimento',canal:'WhatsApp',gatilho:'D-3',ativa:true,enviados:42},
  {id:'au2',grupo:'Cobrança',nome:'Aviso no dia do vencimento',canal:'E-mail',gatilho:'D0',ativa:true,enviados:31},
  {id:'au3',grupo:'Cobrança',nome:'Cobrança de atraso',canal:'SMS',gatilho:'D+3',ativa:true,enviados:9},
  {id:'au4',grupo:'Cobrança',nome:'Bloqueio de acesso por inadimplência',canal:'Catraca e app',gatilho:'D+7',ativa:true,enviados:3},
  {id:'au5',grupo:'Retenção',nome:'Incentivo após 7 dias sem treinar',canal:'WhatsApp',gatilho:'7 dias sem check-in',ativa:true,enviados:18},
  {id:'au6',grupo:'Retenção',nome:'Tarefa de contato após 14 dias sem treinar',canal:'CRM',gatilho:'14 dias sem check-in',ativa:true,enviados:6},
  {id:'au7',grupo:'Relacionamento',nome:'Parabéns no aniversário',canal:'WhatsApp',gatilho:'Data de nascimento',ativa:false,enviados:0},
  {id:'au8',grupo:'Relacionamento',nome:'Boas-vindas ao novo aluno',canal:'WhatsApp',gatilho:'Matrícula criada',ativa:true,enviados:12},
];
DB.news=[
  {id:'n1',titulo:'Funcionamento no feriado de 12 de outubro',texto:'Abrimos das 8h às 14h. As aulas coletivas seguem a grade de sábado.',data:'2026-09-12',publico:'Todos'},
  {id:'n2',titulo:'Novo plano Trimestral Performance',texto:'Mais economia para quem treina o ano todo. Fale com a recepção.',data:'2026-09-08',publico:'Todos'},
];
DB.rules={checkin:10,avaliacao:20,indicacao:100};
DB.rewards=[
  {id:'r1',nome:'Garrafa térmica GymCore',pontos:300,estoque:12},
  {id:'r2',nome:'Aula experimental para um amigo',pontos:150,estoque:99},
  {id:'r3',nome:'Desconto de R$ 30 na mensalidade',pontos:500,estoque:20},
  {id:'r4',nome:'Camiseta GymCore',pontos:800,estoque:6},
];
DB.referrals=[{alunoId:'s1',indicado:'Aline Castro'},{alunoId:'s1',indicado:'Paulo Henrique Dias'},{alunoId:'s2',indicado:'Caio Ferraz'}];
DB.redemptions=[{id:'rd1',alunoId:'s2',rewardId:'r2',data:'2026-09-02'}];
DB.nps=[
  {id:'np1',alunoId:'s2',nota:10,comentario:'Treino muito bem acompanhado.',data:'2026-09-03'},
  {id:'np2',alunoId:'s5',nota:9,comentario:'',data:'2026-09-01'},
  {id:'np3',alunoId:'s8',nota:10,comentario:'As aulas funcionais são ótimas.',data:'2026-09-05'},
  {id:'np4',alunoId:'s9',nota:9,comentario:'',data:'2026-09-06'},
  {id:'np5',alunoId:'s6',nota:7,comentario:'Gostaria de mais horários de boxe.',data:'2026-08-29'},
  {id:'np6',alunoId:'s4',nota:4,comentario:'A catraca fica fora do ar e a recepção demora para liberar.',data:'2026-08-20'},
  {id:'np7',alunoId:'s10',nota:6,comentario:'',data:'2026-08-15'},
];
DB.products=[
  {id:'pd1',nome:'Água 500 ml',preco:4,estoque:46,minimo:20},
  {id:'pd2',nome:'Whey sachê 30 g',preco:12,estoque:9,minimo:10},
  {id:'pd3',nome:'Barra de proteína',preco:9,estoque:24,minimo:12},
  {id:'pd4',nome:'Camiseta GymCore',preco:59,estoque:6,minimo:5},
  {id:'pd5',nome:'Luva de treino',preco:45,estoque:0,minimo:3},
];
DB.cash=[
  {id:'cx1',hora:'07:20',tipo:'Entrada',desc:'Venda: Água 500 ml × 2',valor:8,forma:'Pix'},
  {id:'cx2',hora:'08:05',tipo:'Entrada',desc:'Venda: Whey sachê 30 g',valor:12,forma:'Cartão'},
  {id:'cx3',hora:'08:40',tipo:'Saída',desc:'Material de limpeza',valor:36.9,forma:'Dinheiro'},
  {id:'cx4',hora:'09:05',tipo:'Entrada',desc:'Venda: Camiseta GymCore',valor:59,forma:'Cartão'},
];
DB.units=[
  {id:'u1',nome:'Centro',atual:true},
  {id:'u2',nome:'Zona Sul',alunos:312,receita:51840,inad:6.2,nps:61,ocup:74},
  {id:'u3',nome:'Barra',alunos:198,receita:33210,inad:8.9,nps:48,ocup:66},
];
DB.integracoes=[
  {id:'i1',cat:'Parceiros de acesso',nome:'Wellhub',sigla:'W',tone:'heat',on:true,desc:'Alunos de convênio entram com o app do parceiro e geram check-in.'},
  {id:'i2',cat:'Parceiros de acesso',nome:'TotalPass',sigla:'T',tone:'brand',on:true,desc:'Importa os acessos dos alunos TotalPass e concilia o repasse.'},
  {id:'i3',cat:'Parceiros de acesso',nome:'ClassPass',sigla:'C',tone:'ink',on:false,desc:'Libera aulas para reserva por usuários ClassPass.'},
  {id:'i4',cat:'Hardware',nome:'Catraca e reconhecimento facial',sigla:'CF',tone:'lime',on:true,desc:'Mais de 50 modelos de catraca, leitor biométrico e facial.'},
  {id:'i5',cat:'Hardware',nome:'Balança de bioimpedância',sigla:'B',tone:'brand',on:true,desc:'Importa peso, gordura e massa muscular direto na avaliação.'},
  {id:'i6',cat:'Pagamentos',nome:'Stone',sigla:'S',tone:'ink',on:true,desc:'Adquirente para cartão recorrente e conciliação automática.'},
  {id:'i7',cat:'Pagamentos',nome:'Cielo',sigla:'Ci',tone:'brand',on:false,desc:'Adquirente alternativo para cartão de crédito e débito.'},
  {id:'i8',cat:'Pagamentos',nome:'Pix Automático',sigla:'Px',tone:'lime',on:true,desc:'Cobrança recorrente por Pix com autorização única do aluno.'},
  {id:'i9',cat:'Mensagens',nome:'WhatsApp Business',sigla:'WA',tone:'heat',on:true,desc:'Envia lembretes, cobranças e mensagens de retenção.'},
  {id:'i10',cat:'Saúde',nome:'Apple Saúde e Google Fit',sigla:'♥',tone:'brand',on:true,desc:'Passos, calorias e hidratação sincronizados no app do aluno.'},
];
const INT_LOGOS={i1:{logos:['wellhub']},i2:{logos:['totalpass']},i3:{logos:['classpass']},i4:{glyph:'door'},i5:{glyph:'scale'},i6:{logos:['stone']},i7:{},i8:{logos:['pix']},i9:{logos:['whatsapp']},i10:{logos:['apple','googlefit']}};
DB.integracoes.forEach(i=>Object.assign(i,INT_LOGOS[i.id]));
const PARQ=[
  'Algum médico já disse que você possui um problema de coração e que só deveria praticar atividade física com supervisão?',
  'Você sente dor no peito quando pratica atividade física?',
  'No último mês, você sentiu dor no peito sem estar fazendo atividade física?',
  'Você perde o equilíbrio por tontura ou já perdeu a consciência?',
  'Você tem algum problema ósseo ou articular que poderia piorar com a atividade física?',
  'Você toma medicamento para pressão arterial ou problema do coração?',
  'Você conhece alguma outra razão pela qual não deveria praticar atividade física?',
];
const OBJETIVOS={
  hipertrofia:{label:'Hipertrofia',itens:[['x1','4','10','30kg','75s'],['x2','4','10','25kg','75s'],['x3','4','10','45kg','75s'],['x8','3','12','12kg','60s'],['x4','3','12','12kg','45s'],['x5','3','12','16kg','45s']]},
  emagrecimento:{label:'Emagrecimento',itens:[['x11','1','20min','—','—'],['x7','3','15','40kg','45s'],['x6','3','40s','—','30s'],['x1','3','15','20kg','45s'],['x10','3','15','5kg','30s']]},
  condicionamento:{label:'Condicionamento',itens:[['x11','1','15min','—','—'],['x6','3','45s','—','30s'],['x9','3','12','20kg','45s'],['x1','3','12','18kg','45s']]},
};

/* ---- helpers V3 ---- */
function copyText(text,okMsg){
  const done=()=>toast(okMsg||'Copiado.');
  const fallback=()=>{ const t=document.createElement('textarea'); t.value=text; t.style.cssText='position:fixed;opacity:0;'; document.body.appendChild(t); t.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(e){} t.remove(); if(ok) done(); else toast('Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.',{type:'error'}); };
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done,fallback); } else fallback();
}
let formCfg=null;
function fieldHtml(f){
  const id='fm-'+f.name, v=f.value==null?'':f.value; let ctl;
  if(f.type==='select') ctl=`<select id="${id}">${(f.options||[]).map(o=>{ const val=typeof o==='object'?o.value:o, lab=typeof o==='object'?o.label:o; return `<option value="${esc(val)}"${String(val)===String(v)?' selected':''}>${esc(lab)}</option>`; }).join('')}</select>`;
  else if(f.type==='textarea') ctl=`<textarea id="${id}" placeholder="${esc(f.placeholder||'')}">${esc(v)}</textarea>`;
  else ctl=`<input type="${f.type||'text'}" id="${id}" value="${esc(v)}" placeholder="${esc(f.placeholder||'')}"${f.min!=null?` min="${f.min}"`:''}${f.max!=null?` max="${f.max}"`:''}${f.step?` step="${f.step}"`:''} autocomplete="off">`;
  return `<div class="field"><label for="${id}">${esc(f.label)}</label>${ctl}${f.help?`<div class="helper-text">${esc(f.help)}</div>`:''}</div>`;
}
function openForm(cfg){
  formCfg=cfg; $('fm-title').textContent=cfg.title; $('fm-ok').textContent=cfg.submitLabel||'Salvar';
  let h=cfg.intro?`<div class="helper-box ${cfg.introTone||''}">${cfg.intro}</div>`:''; const fs=cfg.fields||[];
  for(let i=0;i<fs.length;i++){ if(fs[i].half&&fs[i+1]&&fs[i+1].half){ h+=`<div class="field-row">${fieldHtml(fs[i])}${fieldHtml(fs[i+1])}</div>`; i++; } else h+=fieldHtml(fs[i]); }
  $('fm-body').innerHTML=h; openModal('modal-form',cfg.host);
}
$('fm-ok').addEventListener('click',()=>{
  if(!formCfg) return; clearErrs('modal-form'); const vals={}; let bad=false;
  formCfg.fields.forEach(f=>{ let v=$('fm-'+f.name).value; if(f.type!=='textarea') v=v.trim(); if(f.type==='number') v=v===''?NaN:parseFloat(v); vals[f.name]=v; });
  formCfg.fields.forEach(f=>{ const v=vals[f.name]; let msg=''; if(f.required&&(v===''||(typeof v==='number'&&isNaN(v)))) msg=f.requiredMsg||'Preencha este campo.'; else if(f.validate) msg=f.validate(v,vals)||''; if(msg){ setErr('fm-'+f.name,msg); bad=true; } });
  if(bad){ firstErr('modal-form'); return; }
  if(formCfg.onSubmit(vals)!==false) closeModal('modal-form');
});
function openInfo(title,html,host){ $('in-title').textContent=title; $('in-body').innerHTML=html; openModal('modal-info',host); }
const lastCheckin=sid=>{ const l=(DB.checkins[sid]||[]).slice().sort((a,b)=>b.d.localeCompare(a.d))[0]; return l?l.d:null; };
const daysSinceCheckin=sid=>{ const l=lastCheckin(sid); return l==null?9999:daysBetween(l,TODAY_ISO); };
const checkins30=sid=>(DB.checkins[sid]||[]).filter(c=>daysBetween(c.d,TODAY_ISO)<=30).length;
function riskOf(sid){ const d=daysSinceCheckin(sid); return d>=14?'Alto':d>=7?'Médio':'Baixo'; }
function pointsOf(sid){
  const used=DB.redemptions.filter(r=>r.alunoId===sid).reduce((s,r)=>s+byId(DB.rewards,r.rewardId).pontos,0);
  return (DB.checkins[sid]||[]).length*DB.rules.checkin+assessmentsOf(sid).length*DB.rules.avaliacao+DB.referrals.filter(r=>r.alunoId===sid).length*DB.rules.indicacao-used;
}
function npsScore(){ const n=DB.nps.length||1; const pro=DB.nps.filter(x=>x.nota>=9).length, det=DB.nps.filter(x=>x.nota<=6).length; return Math.round((pro-det)/n*100); }
const isBlocked=sid=>DB.settings.blockInadimplente&&financialStatus(sid)==='Inadimplente';
const classDateLabel=iso=>{ const d=new Date(iso+'T12:00:00'); return d.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'}).replace('.',''); };
const fillTpl=(txt,s)=>{ const pend=paymentsOf(s.id).find(p=>p.status==='Pendente'||p.status==='Vencido'); return txt.replace('{nome}',firstName(s.nome)).replace('{dias}',daysSinceCheckin(s.id)>=9999?'muitos':daysSinceCheckin(s.id)).replace('{valor}',pend?fmtBRL(pend.valor):'—').replace('{vencimento}',pend?fmtDate(pend.vencimento):'—'); };
function sendMessage(alunoId,modeloNome,canal){ DB.messages.unshift({id:uid('ms'),data:stamp(),alunoId,canal,modelo:modeloNome,status:'Enviado'}); }
/* Logos das integrações: SVGs do Simple Icons (CC0) e ícones oficiais dos sites dos parceiros. */
const BRAND_LOGOS={"whatsapp": {"kind": "svg", "d": "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z", "fill": "#25D366"}, "apple": {"kind": "svg", "d": "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701", "fill": "#000000"}, "googlefit": {"kind": "svg", "d": "M23.218 4.868c-1.235-2.194-3.927-3.356-6.378-2.843-1.11.243-2.173.774-2.979 1.583-.622.613-1.242 1.229-1.864 1.841-.915-.91-1.788-1.937-2.882-2.648a5.98 5.98 0 0 0-3.904-.845c-4.757.578-6.936 6.346-3.615 9.85 3.481 3.418 6.937 6.863 10.413 10.288 3.291-3.251 6.573-6.51 9.871-9.752 2.132-1.831 2.8-5.026 1.338-7.474zM6.162 11.223c-.692-.755-1.511-1.404-2.141-2.208-.821-1.218-.158-3.012 1.26-3.397.781-.256 1.683-.031 2.279.527.627.609 1.236 1.237 1.866 1.843l.005.006a414.706 414.706 0 0 0-3.269 3.229zm5.846 5.758a3300.079 3300.079 0 0 1-3.255-3.22c2.555-2.516 5.103-5.042 7.65-7.566.393-.394.93-.646 1.487-.673 2.086-.154 3.285 2.372 1.801 3.866-2.549 2.542-5.121 5.062-7.683 7.593z", "fill": "#4285F4"}, "pix": {"kind": "svg", "d": "M5.283 18.36a3.505 3.505 0 0 0 2.493-1.032l3.6-3.6a.684.684 0 0 1 .946 0l3.613 3.613a3.504 3.504 0 0 0 2.493 1.032h.71l-4.56 4.56a3.647 3.647 0 0 1-5.156 0L4.85 18.36ZM18.428 5.627a3.505 3.505 0 0 0-2.493 1.032l-3.613 3.614a.67.67 0 0 1-.946 0l-3.6-3.6A3.505 3.505 0 0 0 5.283 5.64h-.434l4.573-4.572a3.646 3.646 0 0 1 5.156 0l4.559 4.559ZM1.068 9.422 3.79 6.699h1.492a2.483 2.483 0 0 1 1.744.722l3.6 3.6a1.73 1.73 0 0 0 2.443 0l3.614-3.613a2.482 2.482 0 0 1 1.744-.723h1.767l2.737 2.737a3.646 3.646 0 0 1 0 5.156l-2.736 2.736h-1.768a2.482 2.482 0 0 1-1.744-.722l-3.613-3.613a1.77 1.77 0 0 0-2.444 0l-3.6 3.6a2.483 2.483 0 0 1-1.744.722H3.791l-2.723-2.723a3.646 3.646 0 0 1 0-5.156", "fill": "#32BCAD"}, "wellhub": {"kind": "img", "src": "data:image/png;base64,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"}, "totalpass": {"kind": "img", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAMAAABg3Am1AAAAeFBMVEUm0HwAIQ8AGQoo2IEAGgon034QaTwAHAwQaz0AIA8AHg0UfUggtWsYkVUZlVcBJRIhum4OYTcFOB0kyXcLVC8TekcfsGgkxXUCKhUcoV8WhU0AEwYGPiEMWTIq4IYIRycKTisEMhobnl0RcUEXilABKBMIRCUZklUlcdAGAAABdUlEQVRIie2U25KCMAyGoW2oQbR4AkFZRFHf/w1tii6H1o6XO7P+V2Wan+Rr0gbBV/9MwC2BNz6NBpoZJT4Hbw9iLCYyr2ElwrHi9cbLcJQTg6h8CSBBKiPuYiWtD+WPBx+yrVZ1RIrHmj7qaP7SIgssC5B4ySi+ybleF+xXIqwL7iSviFye6Hd8x3oeFOHS5disCYLtaA+2o2OTTe4CUcQQn7UB8gbHh7awU/CWfor7FMg8jn/mnRhM82Rt1iWbGC4OCNO8bgeqSedFaxkgMQiSEJ78g3MK7cni9yGCmjCf7IL4jMqWt55/kABdnbuZLsx4YA0vCscZQbqnKoRp6WY4vMjU3DG5/EwxeDUIHT/qW6RHuFllrrngF4aIT4SF4b/uyrJsixycNwO2qJSKO4SIDPGtuwzvLlKaaGV5zy8i50z3KToZ/iu+mTe3+NLwK+87MzJcTAuP/mdjWFxNj9Sh+rSiICiWWvePK3o9tJ/Hf/X39QDQvxNwhyrjmQAAAABJRU5ErkJggg=="}, "classpass": {"kind": "img", "src": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAFC0lEQVRoge3ZWY9UVRAH8N+9c5ERGDZBNhEBEVQIiglqjBqJxqgPJsZEH9WP45fwhQeMJpq4RuODIEZcIoKKoqjBBQRkYNhnoX2oe+07t2/PdM/Ci/NPTqbn9Fmqzqn6V51qZjCD/zeSaV5/KVahB41S/0jeElzFFZzHOVysjB0T06nALXgJy2u+a2hV6DLO4A8cwmH0G0eZ6VTgWTyVC9cJklIbwgl8gU9xst2knsnJ2BYpHhLm07E5aN5MgvnYiDswiOPC3EZhuhSYjUewWHcKlFHMW4A7MQ+/CmX+w3Qp0IcdmFvpT402lbTU2plzAxnWYhF+UlIim0qpS+jDnErfIPZr2nOS75/l45fiRk2lyzdXfL4vX2eXYK5pU2CBMKNi4xTf4BXhoFWk6BWMtRXbhTJV82vgAfyFD5k+E9ou7LZAgs/wY5vxDaFYfz7mO3EAK2tkTLECP2CgmxtIxPUuEde9ENfXbNCHuyt9I/inw30aOIadOIUnMUvzNhq5DA9iVycKXId1uAu35ZN7c8HHcrzy9Q+JINUNBvGe8KVHa9bfio/HUqBH8PAObNJ0ykaljYcElzDQqeQlDOF9bBAsVMSBhqDoLe0UmI/HxTXNyye0BJEOkeCCyHUmgjMiGq+p9KfYVKfACjyHLfn/ExW8QCKc8/Ik1jiEs8Lvyre+qqrACryIW7UXPM3/FrcynhkNYK96+uwU/YIEFhntzH1lBebjee2FT0Xw+FOE9OMi/R0eZ/OT+ZzJYEiYYZU0skKBVNj8Zq3CJ7mQB7BbhPKucvYpQKL1TQGNQoENwmHrJp7D2/jE5Ox4MugVFlLFpUwEiYcF25RPvxB+J75ybU+8iuW4oSJDglOpoKfbtQo4LE7+y5rvriUSbBNZQFWOI6mgy77Kl6mgrr3XQsJxsB73ahX+Eg6mIj2oevewSL4uTbt4Y2MJntHK/yl+w88ZllUmFYHnyDUQcCysErS+USszDglSuZhppgoFEpw2sdxlKtCHe/CYCKxV4VN8LR5HMs3IWqBIvsYLUJ1itki722WuiaDJJcLet+Amwft1wh/HW3JKz/JBZSUaIoXu0XlJpB3W4WnxfmiHVFPJ6/K+uhQlFfnQazhadGYiqpZZqCFyjjkqFYAukeEJkbd3chBjZbypMOtX5aZT3uRvoUB5ocW4WfePkDLmiADUScLXDoXZ/YLXxTNyFDJRwltf6Z8tuPd7E/eFueqDTycoTLpf0PlH4gZakOFbUUUrs1FDPCG34fMJCEBUJnrV23IdknzsFZHBHsQ+UStt+ybJRGp8WFBXWYFeEUTOiajcLRaKPKuMYfFgH9Q0j0Los4JhjuZtQAe3l+WL7RY1yPKJNURt5gW8IRK6bh4li42mwgR78KZWpx7Jleva3IqSyOl8w7WVRRrCjjcLh7wo3rbj+UUiClBrSuuN4B38ns8vtwk/W4v3wDDexWrh0OUFG8Kp7xeUeFSwwjFhXkV1Yrj0eZlQuhA+EWYyGVarRTU6rhM/SqxUfypFUVb+/UhJyPL4zOgXVCIc82Vt2GSiqFbV+sUJrzb6AV1GuR5Uri73lFr1YIoUYI+pS1FQXxs9LeqT84TdZyYeiAqkwuz2TcFao9CuuHtexIcTgs8XjDG2E6T5egcmsUYtxhJqRDDGfhFMRkSyNSufl3bRLuADYUZTim5+5OsRwWmZyC6LSNsusha4KkoxB0w+u53BDGZQwb8hQUolIuUyZAAAAABJRU5ErkJggg=="}, "stone": {"kind": "img", "src": "data:image/png;base64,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"}};
