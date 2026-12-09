/* ---------- AGENDA: Rotas Fixas / Rotas Não Fixas ---------- */

function rotsDoGrupo(gid){return S.rotinas.filter(r=>r.grupoId===gid&&r.fim>=hoje());}
function prev30(g){const H=hoje(),p0=g.inicio>H?g.inicio:H,p1=addDias(p0,29);let n=0;
  rotsDoGrupo(g.id).forEach(r=>{for(let d=p0>r.inicio?p0:r.inicio;d<=p1;d=addDias(d,1)){if(r.dias.includes(new Date(d+'T12:00').getDay()))n++;}});return [n,p0,p1];}
function auditGrupo(gid,dias){const H=hoje(),de=addDias(H,-(dias||30)),ids=new Set(S.rotinas.filter(r=>r.grupoId===gid).map(r=>r.id));
  const vs=S.visitas.filter(v=>ids.has(v.rotinaId)&&v.data>=de&&v.data<=H&&v.status!=='Cancelada');
  const c={conforme:0,atraso:0,subst:0,noshow:0,pendente:0};vs.forEach(v=>{const r=resultado(v);if(r)c[r]=(c[r]||0)+1;});
  const dec=c.conforme+c.atraso+c.subst+c.noshow;return {vs,c,dec,pct:k=>dec?Math.round(100*(k.reduce((s,x)=>s+c[x],0))/dec):0};}
function telaAgendaRotas(){
  const aba=ui.agAba||'fixas';
  const tabs=`<div class="segtabs"><button class="${aba==='fixas'?'on':''}" data-a="agAba" data-k="fixas">Rotas Fixas</button><button class="${aba==='naofixas'?'on':''}" data-a="agAba" data-k="naofixas">Rotas Não Fixas</button></div>`;
  if(aba==='naofixas')return rotasNaoFixas(tabs);
  if(ui.grp&&get('grupos',ui.grp))return grupoRota(get('grupos',ui.grp),tabs);
  const gs=S.grupos||[];
  return `<section class="col" style="flex-basis:100%;gap:18px">
   <div class="row between"><div><h1>Agenda</h1><p class="muted" style="font-size:16px;margin-top:6px">Planejamento das rotas e controle de presença dos promotores.</p></div></div>${tabs}${msgs()}
   <form data-f="novoGrupo" class="card" style="flex-direction:row;flex-wrap:wrap;align-items:flex-end;gap:12px;padding:18px 20px"><label class="f" style="flex:2 1 260px">Nome do grupo de rota<input name="nome" required placeholder="ex.: Joinville - Sul"></label><label class="f" style="flex:1 1 170px">Início da vigência<input type="date" name="inicio" value="${hoje()}" required></label><button class="btn">+ Criar grupo de rota</button></form>
   <div class="grpgrid">${gs.map(g=>{const rs=rotsDoGrupo(g.id),pr=new Set(rs.map(r=>r.promotorId)),pd=new Set(rs.map(r=>r.lojaId)),mk=new Set(rs.flatMap(r=>r.marcas)),[n]=prev30(g),a=auditGrupo(g.id,30);
     return `<button class="grpcard" data-a="grpAbrir" data-id="${g.id}"><div class="row between" style="width:100%"><strong style="font-size:19px">${esc(g.nome)}</strong><span style="color:#98A2B3;font-size:20px">›</span></div><span class="muted">Vigência desde ${br(g.inicio)}</span>
      <div class="grpnums"><span><b>${pr.size}</b>promotores</span><span><b>${pd.size}</b>PDVs</span><span><b>${mk.size}</b>marcas</span><span><b>${n}</b>visitas/30 dias</span></div>
      ${a.dec?`<div class="row" style="gap:8px;font-size:14px"><span class="pill ok">Presença ${a.pct(['conforme','atraso','subst'])}%</span>${a.c.noshow?`<span class="pill bad">${a.c.noshow} no-show</span>`:''}</div>`:'<span class="muted" style="font-size:14px">Sem visitas realizadas ainda.</span>'}</button>`;}).join('')||'<p class="muted">Nenhum grupo de rota ainda. Crie o primeiro acima.</p>'}</div></section>`;
}
function grupoRota(g,tabs){
  const H=hoje(),rs=rotsDoGrupo(g.id),pr=new Set(rs.map(r=>r.promotorId)),pd=new Set(rs.map(r=>r.lojaId)),mk=new Set(rs.flatMap(r=>r.marcas)),[n,p0,p1]=prev30(g);
  const kpi=(v,lb,sub)=>`<div class="kpic" style="flex-direction:column;align-items:flex-start;gap:2px"><b>${v}</b><span>${lb}</span>${sub?`<small class="muted">${sub}</small>`:''}</div>`;
  const vn=ui.vn||{}, prom=vn.prom&&get('promotores',vn.prom);
  const pdvs=S.lojas.filter(l=>l.ativo&&S.marcas.some(m=>m.ativo&&(m.lojas||[]).includes(l.id)));
  const mks=vn.loja?S.marcas.filter(m=>m.ativo&&(m.lojas||[]).includes(vn.loja)&&(!prom||prom.marcas.includes(m.clienteId))):[];
  const passo=(num,lb,html,on)=>`<div class="vnp ${on?'':'off'}"><span class="passo">${num}</span><div style="flex:1;display:flex;flex-direction:column;gap:6px"><strong>${lb}</strong>${html}</div></div>`;
  const add=`<div class="card" style="gap:14px;padding:20px"><h2 style="font-size:19px">Adicionar promotor à rota</h2>
   <div class="vngrid">
    ${passo(1,'Promotor',`<select data-vn="prom"><option value="">Escolha…</option>${S.promotores.filter(p=>p.ativo).map(p=>`<option value="${p.id}" ${vn.prom===p.id?'selected':''}>${esc(p.nome)}</option>`).join('')}</select>`,true)}
    ${passo(2,'PDV',`<select data-vn="loja" ${vn.prom?'':'disabled'}><option value="">Escolha…</option>${pdvs.map(l=>`<option value="${l.id}" ${vn.loja===l.id?'selected':''}>${esc(l.nome)} · ${esc(l.cidade)}</option>`).join('')}</select>`,!!vn.prom)}
    ${passo(3,'Marca',`<select data-vn="marca" ${vn.loja?'':'disabled'}><option value="">Escolha…</option>${mks.map(m=>`<option value="${m.id}" ${vn.marca===m.id?'selected':''}>${esc(m.nome)} · ${esc(nomeMarca(m.id))}</option>`).join('')}</select>${vn.loja&&!mks.length?'<span class="muted" style="font-size:13px">Este promotor não atende nenhuma marca deste PDV.</span>':''}`,!!vn.loja)}
    ${passo(4,'Dias da semana',`<div class="row" style="gap:6px">${DIAS.map((d,i)=>`<label class="diab ${(vn.dias||[]).includes(i)?'on':''}"><input type="checkbox" data-vnd="${i}" ${(vn.dias||[]).includes(i)?'checked':''} ${vn.marca?'':'disabled'}>${d}</label>`).join('')}</div>`,!!vn.marca)}
   </div><div class="row"><button class="btn" data-a="vnSalvar" ${vn.marca&&(vn.dias||[]).length?'':'disabled'}>Salvar</button><span class="muted">Repita para cada promotor da rota.</span></div></div>`;
  const tab=`<div class="card" style="padding:0;gap:0"><div style="padding:18px 20px"><h2 style="font-size:19px">Vínculos desta rota (${rs.length})</h2></div><div class="tbl"><table><thead><tr><th>Promotor</th><th>PDV</th><th>Marca</th><th>Dias</th><th>Visitas em 30 dias</th><th></th></tr></thead><tbody>
   ${rs.map(r=>{let k=0;for(let d=p0>r.inicio?p0:r.inicio;d<=p1;d=addDias(d,1))if(r.dias.includes(new Date(d+'T12:00').getDay()))k++;
     return `<tr><td><strong>${esc(nomeProm(r.promotorId))}</strong></td><td>${esc(nomeLoja(r.lojaId))}</td><td>${r.marcas.map(m=>`<span style="display:inline-flex;align-items:center;gap:8px;margin-right:8px">${ini(nomeCat(m))}${esc(nomeCat(m))}</span>`).join('')}</td><td>${r.dias.map(d=>`<span class="tag">${DIAS[d]}</span>`).join('')}</td><td>${k}</td><td><button class="lnk" style="color:#B42318" data-a="encerrarRotina" data-id="${r.id}">remover</button></td></tr>`;}).join('')||'<tr><td colspan="6" class="muted" style="padding:24px">Nenhum promotor nesta rota ainda.</td></tr>'}
   </tbody></table></div></div>`;
  // auditoria
  const dias=ui.audDias||30,a=auditGrupo(g.id,dias);
  const hojeV=S.visitas.filter(v=>v.data===H&&v.status!=='Cancelada'&&S.rotinas.some(r=>r.id===v.rotinaId&&r.grupoId===g.id)).sort((x,y)=>x.hora<y.hora?-1:1);
  const nAgora=new Date(),hh=`${pad(nAgora.getHours())}:${pad(nAgora.getMinutes())}`;
  const stHoje=v=>{if(FEITA.includes(v.status)||v.status==='Em andamento')return `<span class="pill ok">Check-in ${v.checkin&&v.checkin.t?hhmm(v.checkin.t).slice(-5):'feito'}</span>`;return v.hora<hh?'<span class="pill bad">Sem check-in</span>':'<span class="pill gray">Aguardando</span>';};
  const porP={};a.vs.forEach(v=>{const p=v.promotorId;(porP[p]=porP[p]||{conforme:0,atraso:0,subst:0,noshow:0,pendente:0,vs:[]});const r=resultado(v);if(r)porP[p][r]++;porP[p].vs.push(v);});
  const dot=v=>{const r=resultado(v);const c={conforme:'#12B76A',atraso:'#F79009',subst:'#7A5AF8',noshow:'#F04438',pendente:'#D0D5DD'}[r]||'#D0D5DD';const t={conforme:'Presente',atraso:'Com atraso',subst:'Substituído',noshow:'No-show',pendente:'Pendente'}[r]||'';return `<span class="hdot" style="background:${c}" title="${br(v.data)} · ${esc(nomeLoja(v.lojaId))} · ${t}"></span>`;};
  const aud=`<div class="card" style="gap:16px;padding:20px"><div class="row between"><h2 style="font-size:19px">Auditoria e presença</h2><div class="segtabs sm">${[[7,'7 dias'],[30,'30 dias']].map(([k,t])=>`<button class="${dias===k?'on':''}" data-a="audDias" data-k="${k}">${t}</button>`).join('')}</div></div>
   <div class="kpis3">
    <div class="kpic"><span class="kpii">✓</span><div><b>${a.pct(['conforme','atraso','subst'])}%</b><span>Presença (${a.c.conforme+a.c.atraso+a.c.subst} de ${a.dec})</span></div></div>
    <div class="kpic"><span class="kpii" style="background:#FEE4E2;color:#B42318!important">✕</span><div><b style="color:#B42318">${a.pct(['noshow'])}%</b><span>No-show (${a.c.noshow} falta${a.c.noshow!==1?'s':''})</span></div></div>
    <div class="kpic"><span class="kpii" style="background:#FEF0C7;color:#B54708!important">⏱</span><div><b style="color:#B54708">${a.pct(['atraso'])}%</b><span>Realizado com atraso (${a.c.atraso})</span></div></div>
   </div>
   <div><strong style="font-size:16px">Hoje, ${br(H)}: planejado × check-in</strong>
    <div class="tbl" style="border:1px solid #EAECF0;border-radius:10px;margin-top:8px"><table><thead><tr><th>Hora</th><th>Promotor</th><th>PDV</th><th>Marca</th><th>Situação</th></tr></thead><tbody>${hojeV.map(v=>`<tr><td>${v.hora}</td><td>${esc(nomeProm(quem(v)))}</td><td>${esc(nomeLoja(v.lojaId))}</td><td>${v.marcas.map(m=>esc(nomeCat(m))).join(', ')}</td><td>${stHoje(v)}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">Nenhuma visita desta rota hoje.</td></tr>'}</tbody></table></div></div>
   <div><strong style="font-size:16px">Comparecimento por promotor (últimos ${dias} dias)</strong>
    <div class="tbl" style="border:1px solid #EAECF0;border-radius:10px;margin-top:8px"><table><thead><tr><th>Promotor</th><th>Combinadas</th><th>Presente</th><th>Com atraso</th><th>Substituído</th><th>No-show</th><th>% Presença</th><th>Histórico nos dias combinados</th></tr></thead><tbody>
    ${Object.entries(porP).map(([p,x])=>{const dec=x.conforme+x.atraso+x.subst+x.noshow,pc=dec?Math.round(100*(x.conforme+x.atraso)/dec):0;return `<tr><td><strong>${esc(nomeProm(p))}</strong></td><td>${x.vs.length}</td><td>${x.conforme}</td><td>${x.atraso}</td><td>${x.subst}</td><td>${x.noshow?`<strong style="color:#B42318">${x.noshow}</strong>`:0}</td><td><strong style="color:${pc>=90?'#067647':pc>=75?'#B54708':'#B42318'}">${pc}%</strong></td><td><span style="display:flex;gap:3px;flex-wrap:wrap">${x.vs.sort((u,w)=>u.data<w.data?-1:1).slice(-20).map(dot).join('')}</span></td></tr>`;}).join('')||'<tr><td colspan="8" class="muted">Sem visitas no período.</td></tr>'}
    </tbody></table></div>
    <div class="row" style="gap:14px;font-size:13px;color:#475467;margin-top:8px">${[['#12B76A','Presente'],['#F79009','Com atraso'],['#7A5AF8','Substituído'],['#F04438','No-show'],['#D0D5DD','Pendente']].map(([c,t])=>`<span style="display:flex;align-items:center;gap:6px"><span class="hdot" style="background:${c}"></span>${t}</span>`).join('')}</div></div></div>`;
  return `<section class="col" style="flex-basis:100%;gap:18px">
   <button class="lnk" style="align-self:flex-start;font-size:16px" data-a="grpVoltar">‹ Todas as rotas fixas</button>
   <div><h1>${esc(g.nome)}</h1><p class="muted" style="font-size:16px;margin-top:4px">Rota fixa · vigência desde ${br(g.inicio)}</p></div>${msgs()}
   <div class="kpis4">${kpi(pr.size,'Promotores')}${kpi(pd.size,'PDVs')}${kpi(mk.size,'Marcas')}${kpi(n,'Visitas previstas em 30 dias',`de ${br(p0)} a ${br(p1)}`)}</div>
   ${add}${tab}${aud}</section>`;
}
function rotasNaoFixas(tabs){
  const H=hoje(),de=addDias(H,-14),ate=addDias(H,14);
  const vs=S.visitas.filter(v=>!v.rotinaId&&v.data>=de&&v.data<=ate&&v.status!=='Cancelada').sort((a,b)=>(b.data+b.hora)<(a.data+a.hora)?-1:1);
  const rs=v=>{const r=resultado(v);return r==='pendente'||!r?pillSt(v.status):pillRes(r);};
  return `<section class="col" style="flex-basis:100%;gap:18px">
   <div><h1>Agenda</h1><p class="muted" style="font-size:16px;margin-top:6px">Atendimentos avulsos ou esporádicos, separados das rotas fixas.</p></div>${tabs}${msgs()}
   <form data-f="novaAvulsa" class="card" style="gap:12px;padding:20px"><h2 style="font-size:19px">Agendar visita avulsa</h2>
    <div class="row">${selProm()}${selLoja()}<label class="f">Data<input type="date" name="data" min="${H}" value="${H}" required></label><label class="f">Horário<input type="time" name="hora" value="09:00" required></label></div>${chkMarcas()}
    <button class="btn" style="align-self:flex-start">Agendar visita</button></form>
   <div class="card" style="padding:0;gap:0"><div style="padding:18px 20px"><h2 style="font-size:19px">Visitas avulsas (últimos e próximos 14 dias)</h2></div><div class="tbl"><table><thead><tr><th>Data</th><th>Hora</th><th>Promotor</th><th>PDV</th><th>Clientes</th><th>Situação</th><th></th></tr></thead><tbody>
   ${vs.map(v=>`<tr><td>${br(v.data)} <span class="muted">${DIAS[new Date(v.data+'T12:00').getDay()]}</span></td><td>${v.hora}</td><td>${esc(nomeProm(quem(v)))}</td><td>${esc(nomeLoja(v.lojaId))}</td><td>${cliTags(v.marcas)}</td><td>${rs(v)}</td><td>${v.status==='Planejada'&&v.data>=H?`<button class="lnk" data-a="cancelarVisita" data-id="${v.id}">Cancelar</button>`:''}</td></tr>`).join('')||'<tr><td colspan="7" class="muted" style="padding:24px">Nenhuma visita avulsa no período.</td></tr>'}
   </tbody></table></div></div></section>`;
}
