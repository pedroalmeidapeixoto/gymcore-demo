/* ==================================================================================
   LOGIN / SESSÃO / TROCA DE PERFIL
   ================================================================================== */
const DEMO_PASS='gymcore123';
const LOGIN={
  admin:{view:'view-admin',box:'login-admin',email:'carla.andrade@gymcore.com',role:'Administrador',home:()=>setAdminPage('dashboard')},
  personal:{view:'view-personal',box:'login-personal',email:'rafael.nunes@gymcore.com',role:'Personal Trainer',home:()=>ptGoTo('inicio')},
  aluno:{view:'view-aluno',box:'login-aluno',email:'marina.ribeiro@gmail.com',role:'Aluno',home:()=>alGoTo('inicio')},
};
function loginForm(p){
  const c=LOGIN[p];
  return `<form class="login-card" id="lf-${p}" novalidate onsubmit="return doLogin('${p}',event)"><h1>Entrar</h1><p class="lead">Acesse com a sua conta de <b>${c.role}</b>. O que você vê depende do seu perfil.</p><div class="field"><label for="lg-${p}-email">E-mail</label><input type="email" id="lg-${p}-email" value="${c.email}" autocomplete="username"></div><div class="field"><label for="lg-${p}-pass">Senha</label><input type="password" id="lg-${p}-pass" value="${DEMO_PASS}" autocomplete="current-password"></div><button class="btn btn-primary btn-block" type="submit">Entrar</button><div class="demo-note">${icon('info')}<span>Protótipo: as credenciais de demonstração já estão preenchidas. Outra combinação mostra o erro de login.</span></div></form>`;
}
function renderLogins(){
  $('login-admin').innerHTML=`<aside class="login-aside"><div class="sb-brand" style="padding:0;"><div class="mark">${icon('dumbbell')}</div><div class="name">GymCore<span>Gestão de academias</span></div></div><div><h2>Treino forte, <em>gestão</em> leve.</h2><p style="margin-top:14px;">Um único acesso, três visões, definidas pelo papel da conta.</p></div><ul class="role-list"><li><span class="rl-ico">${icon('shield')}</span><div><b>Administrador</b><span>Gerencia alunos, vendas, aulas, acesso e financeiro.</span></div></li><li><span class="rl-ico">${icon('dumbbell')}</span><div><b>Personal Trainer</b><span>Prescreve treinos e avalia só os alunos sob sua responsabilidade.</span></div></li><li><span class="rl-ico">${icon('user')}</span><div><b>Aluno</b><span>Treina, reserva aulas, acompanha evolução e paga pelo app.</span></div></li></ul></aside><div class="login-main">${loginForm('admin')}</div>`;
  ['personal','aluno'].forEach(p=>{ $(LOGIN[p].box).innerHTML=`<div class="brand-mark">${icon('dumbbell')}</div>${loginForm(p)}`; });
}
function doLogin(p,ev){
  ev.preventDefault(); const c=LOGIN[p], eId=`lg-${p}-email`, pId=`lg-${p}-pass`; setErr(eId,''); setErr(pId,'');
  const em=$(eId).value.trim().toLowerCase(), pw=$(pId).value;
  if(!em) setErr(eId,'Informe o seu e-mail.'); else if(!EMAIL_RE.test(em)) setErr(eId,'Informe um e-mail válido, como nome@email.com.');
  if(!pw) setErr(pId,'Informe a sua senha.');
  if(firstErr('lf-'+p)) return false;
  if(em!==c.email||pw!==DEMO_PASS){ setErr(pId,'E-mail ou senha incorretos. Confira os dados e tente de novo.'); $(pId).focus(); return false; }
  $(c.view).classList.remove('logged-out'); c.home(); toast(`Sessão iniciada como ${c.role}.`,{type:'info'}); return false;
}
function logout(p){
  const c=LOGIN[p]; closePops();
  document.querySelectorAll('.overlay.open').forEach(o=>closeModal(o.id)); document.querySelectorAll('.drawer-overlay.open').forEach(d=>closeDrawer(d.id));
  $(c.view).classList.add('logged-out'); c.home(); toast('Você saiu da conta.',{type:'info'});
}
$('sim-inadimplente').addEventListener('change',e=>{ state.simInad=e.target.checked; refreshAll(); toast(state.simInad?'Simulação: Marina agora está inadimplente. Veja o app do aluno e o controle de acesso.':'Simulação desligada.',{type:'info'}); });
