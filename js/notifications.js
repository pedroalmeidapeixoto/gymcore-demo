/* ==================================================================================
   NOTIFICAÇÕES (admin, personal, aluno)
   ================================================================================== */
const NROLE={admin:'admin',pt:'t1',al:'s1'};
function renderNotifs(){
  ['admin','pt','al'].forEach(who=>{
    const list=DB.notifications[NROLE[who]]; const unread=list.filter(n=>!n.lida).length;
    const c=$('notif-count-'+who); c.textContent=unread; c.hidden=unread===0;
    $('notif-list-'+who).innerHTML=list.length?list.map(n=>`<button class="notif-item ${n.lida?'read':'unread'}" data-nid="${n.id}" data-who="${who}"><span class="ni-dot"></span><span style="display:block;flex:1;"><span style="display:block;font-size:14px;color:var(--ink);">${esc(n.texto)}</span><span class="d">${fmtDate(n.data)}</span>${n.lida?'':'<span class="hint" style="display:block;">Toque para marcar como lida</span>'}</span></button>`).join(''):emptyBox('bell','Sem notificações','Avisos importantes para o seu perfil aparecem aqui.');
  });
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-nid]'); if(!b) return;
  const n=DB.notifications[NROLE[b.dataset.who]].find(x=>x.id===b.dataset.nid);
  if(n&&!n.lida){ n.lida=true; renderNotifs(); renderPtHome(); }
});
function markAllRead(who){ DB.notifications[NROLE[who]].forEach(n=>n.lida=true); renderNotifs(); renderPtHome(); toast('Todas as notificações foram marcadas como lidas.',{type:'info'}); }
