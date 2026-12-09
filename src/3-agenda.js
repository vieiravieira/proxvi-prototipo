/* ---------- GESTOR: agenda ---------- */
function selProm(){return `<label class="f">Promotor<select name="promotorId" required>${S.promotores.filter(p=>p.ativo).map(p=>`<option value="${p.id}">${esc(p.nome)}</option>`).join('')}</select></label>`;}
function selLoja(){return `<label class="f">PDV<select name="lojaId" required>${S.lojas.filter(l=>l.ativo).map(l=>`<option value="${l.id}">${esc(l.nome)}</option>`).join('')}</select></label>`;}
function chkMarcas(){return `<fieldset style="border:1px solid #EAECF0;border-radius:8px;padding:10px;margin:0"><legend style="font-size:13px;font-weight:600;padding:0 4px">Clientes da visita</legend><div class="row">${S.clientes.filter(c=>c.ativo).map(c=>`<label class="chk"><input type="checkbox" name="clientes" value="${c.id}">${esc(c.nome)}</label>`).join('')}</div></fieldset>`;}
function telaAgenda(){
  const H=hoje(), fim=addDias(H,14);
  const ini0=segunda(H);const prox=S.visitas.filter(v=>v.data>=ini0&&v.data<=fim&&v.status!=='Cancelada'&&(v.data>=H||v.status==='Planejada')).sort((a,b)=>(a.data+a.hora)<(b.data+b.hora)?-1:1);
  const rots=S.rotinas.filter(r=>r.fim>=H);
  const form=ui.agTab==='avulsa'?`<form data-f="novaAvulsa" style="display:flex;flex-direction:column;gap:12px">${selProm()}${selLoja()}${chkMarcas()}
    <div class="row"><label class="f">Data<input type="date" name="data" min="${H}" value="${H}" required></label><label class="f">Horário<input type="time" name="hora" value="09:00" required></label></div>
    <button class="btn">Agendar visita</button></form>`
   :`<form data-f="novaRotina" style="display:flex;flex-direction:column;gap:12px">${selProm()}${selLoja()}${chkMarcas()}
    <fieldset style="border:1px solid #EAECF0;border-radius:8px;padding:10px;margin:0"><legend style="font-size:13px;font-weight:600;padding:0 4px">Dias da semana</legend><div class="row">${DIAS.map((d,i)=>`<label class="chk"><input type="checkbox" name="dias" value="${i}" ${i>0&&i<6&&i%2?'checked':''}>${d}</label>`).join('')}</div></fieldset>
    <div class="row"><label class="f">Horário<input type="time" name="hora" value="09:00" required></label></div>
    <div class="row"><label class="f">Vale de<input type="date" name="inicio" min="${H}" value="${H}" required></label><label class="f">Até<input type="date" name="fim" min="${H}" value="${addDias(H,30)}" required></label></div>
    <button class="btn">Criar rotina e gerar visitas</button></form>`;
  return `<section class="col"><h1 style="font-size:26px">Agenda</h1>
   <div class="card"><h2 style="font-size:18px">Rotinas fixas em vigor</h2><div class="tbl"><table><thead><tr><th>Promotor</th><th>PDV</th><th>Clientes</th><th>Dias</th><th>Horário</th><th>Período</th><th></th></tr></thead><tbody>
   ${rots.map(r=>`<tr><td>${esc(nomeProm(r.promotorId))}</td><td>${esc(nomeLoja(r.lojaId))}</td><td>${cliTags(r.marcas)}</td><td>${r.dias.map(d=>DIAS[d]).join(', ')}</td><td>${r.hora}</td><td>${br(r.inicio)} a ${br(r.fim)}</td><td><button class="lnk" data-a="encerrarRotina" data-id="${r.id}">Encerrar</button></td></tr>`).join('')||'<tr><td colspan="7" class="muted">Nenhuma rotina em vigor.</td></tr>'}
   </tbody></table></div></div>
   <div class="card"><h2 style="font-size:18px">Visitas desta semana e dos próximos 14 dias</h2><div class="tbl"><table><thead><tr><th>Data</th><th>Hora</th><th>Promotor</th><th>PDV</th><th>Clientes</th><th>Origem</th><th>Status</th><th></th></tr></thead><tbody>
   ${prox.map(v=>{const pode=v.status==='Planejada';const atr=v.data<H;const cands=S.promotores.filter(p=>p.ativo&&p.id!==quem(v)&&v.marcas.every(m=>p.marcas.includes(cliDaMarca(m)?.id)));
    return `<tr style="${atr?'background:#FFF8F7':''}"><td>${br(v.data)} <span class="muted">${DIAS[new Date(v.data+'T12:00').getDay()]}</span>${atr?'<div><span class="pill bad">Atrasada</span></div>':''}</td><td>${v.hora}</td><td>${v.executorId&&v.executorId!==v.promotorId?`<strong>${esc(nomeProm(v.executorId))}</strong><div class="muted">substituindo ${esc(nomeProm(v.promotorId))}</div>`:esc(nomeProm(v.promotorId))}</td><td>${esc(nomeLoja(v.lojaId))}</td><td>${cliTags(v.marcas)}</td><td>${v.rotinaId?'Rotina':'Avulsa'}</td><td>${pillSt(v.status)}</td>
    <td style="white-space:normal;min-width:200px">${pode?(ui.trocaId===v.id?`<label class="f" style="font-size:13px">Novo promotor<select data-a="trocaSel" data-id="${v.id}"><option value="">Escolha…</option>${cands.map(p=>`<option value="${p.id}">${esc(p.nome)} (${esc(p.vinculo||'')})</option>`).join('')}</select></label>${cands.length?'':'<span class="muted">Ninguém ativo atende esses clientes.</span>'} <button class="lnk" data-a="troca" data-id="${v.id}">fechar</button>`:`<button class="lnk" data-a="troca" data-id="${v.id}">Trocar promotor</button> · <button class="lnk" data-a="cancelarVisita" data-id="${v.id}">Cancelar</button>`):''}</td></tr>`;}).join('')||'<tr><td colspan="8" class="muted">Nada agendado.</td></tr>'}
   </tbody></table></div></div></section>
  <aside class="card"><div class="tabs"><button class="${ui.agTab==='avulsa'?'on':''}" data-a="agTab" data-k="avulsa">Visita avulsa</button><button class="${ui.agTab==='rotina'?'on':''}" data-a="agTab" data-k="rotina">Rotina fixa</button></div>${msgs()}${form}
  <p class="muted" style="font-size:12px">O sistema recusa cliente que o promotor não atende ou que não é atendido no PDV.</p></aside>`;
}
function segunda(d){const x=new Date(d+'T12:00');const w=(x.getDay()+6)%7;return addDias(d,-w);}
function classifica(v){
  const H=hoje(), feita=FEITA.includes(v.status);
  if(feita)return 'realizada';
  if(v.data<H)return 'naofeita';
  const n=new Date();
  if(v.data===H&&v.hora<`${pad(n.getHours())}:${pad(n.getMinutes())}`&&v.status==='Planejada')return 'atrasada';
  return 'futura';
}
function telaPainel(){
  if(!ui.semana)ui.semana=segunda(hoje());
  const ini=ui.semana, fim=addDias(ini,6);
  const vs=S.visitas.filter(v=>v.status!=='Cancelada'&&v.data>=ini&&v.data<=fim&&(!ui.fMarca||v.marcas.some(m=>cliDaMarca(m)?.id===ui.fMarca))&&(!ui.fProm||v.promotorId===ui.fProm));
  const cnt=arr=>{const c={plan:arr.length,realizada:0,naofeita:0,atrasada:0,futura:0};arr.forEach(v=>c[classifica(v)]++);c.ate=c.plan-c.futura;c.ader=c.ate?Math.round(c.realizada/c.ate*100):null;return c;};
  const c=cnt(vs);
  const porProm=S.promotores.filter(p=>vs.some(v=>v.promotorId===p.id)).map(p=>({p,c:cnt(vs.filter(v=>v.promotorId===p.id))}));
  const CL={realizada:'<span class="pill ok">Realizada</span>',naofeita:'<span class="pill bad">Não feita</span>',atrasada:'<span class="pill warn">Atrasada</span>'};
  const ader=x=>x===null?'—':x+'%';
  return `<section class="col" style="flex-basis:100%"><div class="row between"><div><h1 style="font-size:26px">Planejado x realizado</h1><p class="muted">Aderência = realizadas ÷ planejadas até agora (visitas futuras não contam).</p></div>
   <div class="row"><button class="btn ghost" data-a="sem" data-n="-7" aria-label="Semana anterior">‹</button><strong>${br(ini)} a ${br(fim)}</strong><button class="btn ghost" data-a="sem" data-n="7" aria-label="Próxima semana">›</button></div></div>
   <div class="row"><select data-a="fMarca" style="width:auto" aria-label="Cliente"><option value="">Todos os clientes</option>${S.clientes.map(c=>`<option value="${c.id}" ${ui.fMarca===c.id?'selected':''}>${esc(c.nome)}</option>`).join('')}</select>
   <select data-a="fProm" style="width:auto" aria-label="Promotor"><option value="">Todos os promotores</option>${S.promotores.map(p=>`<option value="${p.id}" ${ui.fProm===p.id?'selected':''}>${esc(p.nome)}</option>`).join('')}</select></div>
   <div class="kpis"><div class="kpi"><b>${c.plan}</b><span>Planejadas</span></div><div class="kpi"><b>${c.realizada}</b><span>Realizadas</span></div><div class="kpi"><b style="color:#9B1C12">${c.naofeita}</b><span>Não feitas</span></div><div class="kpi"><b style="color:#8A4B00">${c.atrasada}</b><span>Atrasadas (hoje)</span></div><div class="kpi"><b style="color:#08523B">${ader(c.ader)}</b><span>Aderência</span></div></div>
   <div class="card"><h2 style="font-size:18px">Por promotor</h2><div class="tbl"><table><thead><tr><th>Promotor</th><th>Planejadas</th><th>Realizadas</th><th>Não feitas</th><th>Atrasadas</th><th>Aderência</th></tr></thead><tbody>
   ${porProm.map(({p,c})=>`<tr><td>${esc(p.nome)}</td><td>${c.plan}</td><td>${c.realizada}</td><td>${c.naofeita}</td><td>${c.atrasada}</td><td><strong>${ader(c.ader)}</strong></td></tr>`).join('')||'<tr><td colspan="6" class="muted">Sem visitas nesta semana.</td></tr>'}
   </tbody></table></div></div>
   <div class="card"><h2 style="font-size:18px">Visitas da semana</h2><div class="tbl"><table><thead><tr><th>Data</th><th>Hora</th><th>Promotor</th><th>PDV</th><th>Clientes</th><th>Situação</th><th>Status</th></tr></thead><tbody>
   ${vs.sort((a,b)=>(a.data+a.hora)<(b.data+b.hora)?-1:1).map(v=>`<tr><td>${br(v.data)}</td><td>${v.hora}</td><td>${esc(nomeProm(v.promotorId))}</td><td>${esc(nomeLoja(v.lojaId))}</td><td>${cliTags(v.marcas)}</td><td>${CL[classifica(v)]||'<span class="muted">A fazer</span>'}</td><td>${pillSt(v.status)}</td></tr>`).join('')||'<tr><td colspan="7" class="muted">Nada nesta semana.</td></tr>'}
   </tbody></table></div></div></section>`;
}
