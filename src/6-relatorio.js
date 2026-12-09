/* ---------- RELATÓRIOS (gestor) e PORTAL DA MARCA ---------- */
function dadosRel(modo){
  const ms=S.marcas.filter(m=>m.ativo||modo==='gestor');
  const r=ui.rel;r.per=r.per||'30';if(r.per!=='custom'){r.ate=hoje();r.de=r.per==='7'?addDias(hoje(),-6):r.per==='mes'?hoje().slice(0,8)+'01':addDias(hoje(),-29);}
  const marcaIds=modo==='marca'?marcasDoCli(ui.cliLogin).filter(m=>m.ativo).map(m=>m.id):ms.filter(m=>(!ui.relMarcas.length||ui.relMarcas.includes(m.clienteId))&&(!ui.relCats.length||ui.relCats.includes(m.id))).map(m=>m.id);const marcaId=marcaIds[0];
  const vs=S.visitas.filter(v=>v.status==='Aprovada'&&v.marcas.some(m=>marcaIds.includes(m))&&v.data>=r.de&&v.data<=r.ate&&(!r.loja||v.lojaId===r.loja)).sort((a,b)=>(a.data+a.hora)>(b.data+b.hora)?-1:1);
  const skus=S.skus.filter(s=>marcaIds.includes(s.marcaId)&&(s.ativo||vs.some(v=>v.skus[s.id])));
  const H=hoje(),lim=addDias(H,30);
  const linhasSku=skus.map(s=>{const ent=vs.filter(v=>v.skus[s.id]).map(v=>({v,x:v.skus[s.id]}));const u=ent[0];
    const porVal={};if(u&&u.x.tipo==='disp')u.x.linhas.forEach(l=>{porVal[l.val]=(porVal[l.val]||0)+(+l.qtd||0);});
    return {s,ent,ult:u,porVal,rupt:ent.filter(e=>emRupt(e.x,s)).length,baixo:0};});
  const vistos={};let venc=0;
  vs.forEach(v=>skus.forEach(s=>{const k=s.id+v.lojaId;if(vistos[k]||!v.skus[s.id])return;vistos[k]=1;const x=v.skus[s.id];if(x.tipo==='disp')x.linhas.forEach(l=>{if(l.val>=H&&l.val<=lim)venc+=+l.qtd||0;});}));
  const atencao=skus.map(s=>{
    const lojas={};vs.slice().reverse().forEach(v=>{if(v.skus[s.id])(lojas[v.lojaId]=lojas[v.lojaId]||[]).push(v.skus[s.id]);});
    let atual=0,ant=0,temAnt=false;const rupt=[],baixo=[];let vencS=0;
    Object.entries(lojas).forEach(([lj,arr])=>{const u=arr[arr.length-1],p=arr[arr.length-2];const tu=u.tipo==='rupt'?0:totalSku(u);atual+=tu;
      if(p){temAnt=true;ant+=p.tipo==='rupt'?0:totalSku(p);}else ant+=tu;
      if(emRupt(u,s))rupt.push(nomeLoja(lj));
      if(u.tipo==='disp')u.linhas.forEach(l=>{if(l.val>=H&&l.val<=lim)vencS+=+l.qtd||0;});});
    const rec=linhasSku.find(l=>l.s.id===s.id).rupt;
    const pct=temAnt&&ant?Math.round((atual-ant)/ant*100):null;
    const alertas=[];
    if(rupt.length)alertas.push(['bad',`Ruptura agora: ${rupt.join(', ')}`]);
    if(vencS)alertas.push(['warn',`${vencS} un. vencem em 30 dias`]);
    if(rec>=2)alertas.push(['bad',`Ruptura repetida: ${rec}× no período`]);
    if(pct!==null&&pct<=-20&&!rupt.length)alertas.push(['warn',`Estoque caindo ${Math.abs(pct)}%`]);
    return {s,atual,lojas:Object.keys(lojas).length,pct,alertas};
  }).filter(a=>a.lojas).sort((a,b)=>b.alertas.length-a.alertas.length||nomeMarca(a.s.marcaId).localeCompare(nomeMarca(b.s.marcaId)));
  return {atencao,marcaIds,marcaId,ms,vs,skus,linhasSku,kpi:{vis:vs.length,lojas:new Set(vs.map(v=>v.lojaId)).size,rupt:linhasSku.reduce((a,l)=>a+l.rupt,0),venc}};
}
const sitTxt=(x,s)=>!x?'—':x.tipo==='rupt'?'Ruptura (zerado)':totalSku(x)<minX(x,s)?`Ruptura (${totalSku(x)} un., mín. ${minX(x,s)})`:`${totalSku(x)} un.`;
function blocoEntrega(r){
  const H=hoje(),ate=r.ate>H?H:r.ate,nd=Math.max(1,diasEntre(r.de,ate)+1);
  const cls=S.clientes.filter(c=>c.ativo&&(!ui.relMarcas.length||ui.relMarcas.includes(c.id)));
  const L=cls.map(c=>{const cats=marcasDoCli(c.id).map(m=>m.id);const vs=S.visitas.filter(v=>v.status!=='Cancelada'&&v.data>=r.de&&v.data<=ate&&v.marcas.some(m=>cats.includes(m))&&(!r.loja||v.lojaId===r.loja));
    const x={conforme:0,atraso:0,subst:0,noshow:0,pendente:0};vs.forEach(v=>{x[resultado(v)]++;});const feitas=x.conforme+x.atraso+x.subst;
    const contr=c.visitasMes?Math.round(c.visitasMes*nd/30):0, valor=c.valorMes?c.valorMes*nd/30:0;
    const custo=vs.filter(v=>['conforme','atraso','subst'].includes(resultado(v))).reduce((a,v)=>{const p=get('promotores',quem(v));return a+(p&&p.vinculo!=='CLT'?(+p.valor||0):0);},0);
    return {c,x,feitas,contr,valor,custo};});
  const cor=p=>p===null?'#667085':p>=90?'#067647':p>=70?'#B54708':'#B42318';
  const T=k=>L.reduce((a,l)=>a+(typeof k==='function'?k(l):l[k]),0);
  const pc=(a,b)=>b?Math.round(a/b*100):null;
  return `<div class="card"><div><h2 style="font-size:20px">Contratado × entregue</h2><p class="muted">Período de ${br(r.de)} a ${br(ate)} (${nd} dia${nd>1?'s':''}). Contratadas e valor do contrato são proporcionais ao período. Não conforme = feita com atraso ou por substituto.</p></div>
   <div class="tbl"><table><thead><tr><th>Cliente</th><th>Contratadas</th><th>Feitas</th><th>Conforme</th><th>Não conforme</th><th>No-show</th><th>Entregue</th><th>Contrato × custo diárias</th></tr></thead><tbody>
   ${L.map(l=>{const e=pc(l.feitas,l.contr);return `<tr class="click" data-a="carAbrir" data-id="${l.c.id}"><td><strong>${esc(l.c.nome)}</strong></td><td>${l.contr||'—'}</td><td>${l.feitas}</td><td style="color:#067647;font-weight:600">${l.x.conforme}</td><td style="color:#B54708;font-weight:600">${l.x.atraso+l.x.subst}</td><td style="color:#B42318;font-weight:600">${l.x.noshow}</td><td><strong style="color:${cor(e)}">${e===null?'—':e+'%'}</strong></td><td>${l.valor?brl(l.valor):'—'}<div class="muted">custo ${brl(l.custo)}</div></td></tr>`;}).join('')||'<tr><td colspan="8" class="muted">Nenhum cliente.</td></tr>'}
   ${L.length>1?`<tr style="font-weight:700"><td>Total</td><td>${T('contr')}</td><td>${T('feitas')}</td><td>${T(l=>l.x.conforme)}</td><td>${T(l=>l.x.atraso+l.x.subst)}</td><td>${T(l=>l.x.noshow)}</td><td style="color:${cor(pc(T('feitas'),T('contr')))}">${pc(T('feitas'),T('contr'))===null?'—':pc(T('feitas'),T('contr'))+'%'}</td><td>${brl(T('valor'))}<div class="muted">custo ${brl(T('custo'))}</div></td></tr>`:''}
   </tbody></table></div></div>`;
}
function relatorio(modo){
  const d=dadosRel(modo), r=ui.rel;
  if(!d.marcaId)return '<section class="col"><div class="card"><p class="muted">Nenhum cliente ativo.</p></div></section>';
  const filtros=`<div class="card"><div class="row" style="align-items:flex-end">
   ${modo==='gestor'?ddMulti('relMarcas','Clientes','Todos os clientes',S.clientes.map(c=>[c.id,c.nome]))+ddMulti('relCats','Categorias','Todas as marcas',d.ms.filter(m=>!ui.relMarcas.length||ui.relMarcas.includes(m.clienteId)).map(m=>[m.id,nomeCM(m.id)])):''}
   <div class="f" style="flex:2 1 360px;display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:500"><span>Período</span><div class="perbtn">${[['7','7 dias'],['30','30 dias'],['mes','Este mês'],['custom','Escolher datas']].map(([k,t])=>`<button class="${(r.per||'30')===k?'on':''}" data-a="relPer" data-k="${k}" style="min-height:44px;font-size:16px;padding:0 14px">${t}</button>`).join('')}</div></div>
   ${r.per==='custom'?`<label class="f" style="flex:1 1 140px">De<input type="date" value="${r.de}" data-a="relF" data-k="de"></label><label class="f" style="flex:1 1 140px">Até<input type="date" value="${r.ate}" data-a="relF" data-k="ate"></label>`:''}
   <label class="f" style="flex:1 1 170px">PDV<select data-a="relF" data-k="loja"><option value="">Todos os PDVs</option>${S.lojas.map(l=>`<option value="${l.id}" ${r.loja===l.id?'selected':''}>${esc(l.nome)}</option>`).join('')}</select></label>
   <button class="btn ghost" data-a="exportPdf">Exportar PDF</button><button class="btn ghost" data-a="exportXls">Exportar Excel</button></div></div>`;
  const kpis=`<div class="kpis"><div class="kpi"><b>${d.kpi.vis}</b><span>Visitas aprovadas</span></div><div class="kpi"><b>${d.kpi.lojas}</b><span>PDVs</span></div><div class="kpi"><b style="color:#9B1C12">${d.kpi.rupt}</b><span>Rupturas</span></div><div class="kpi"><b style="color:#8A4B00">${d.kpi.venc}</b><span>Unidades vencendo em 30 dias</span></div></div>`;
  const tend=p=>p===null?'<span class="muted">—</span>':p>5?`<span style="color:#08523B;font-weight:600">▲ ${p}%</span>`:p<-5?`<span style="color:#9B1C12;font-weight:600">▼ ${Math.abs(p)}%</span>`:'<span class="muted">● estável</span>';
  const nAt=d.atencao.filter(a=>a.alertas.length).length;
  const atencao=`<div class="card" style="border-color:${nAt?'#E8C08A':'#EAECF0'}"><div class="row between"><div><h2 style="font-size:19px">Pontos de atenção</h2><p class="muted">${nAt?`${nAt} produto(s) pedem atenção.`:'Nenhum alerta no período.'} Estoque atual = soma da última contagem de cada PDV. Tendência = comparação com a contagem anterior.</p></div></div>
   <div class="tbl"><table><thead><tr><th>Cliente</th><th>Produto</th><th>Estoque atual</th><th>Tendência</th><th>Alertas</th></tr></thead><tbody>
   ${d.atencao.map(a=>`<tr><td><span class="tag">${esc(nomeMarca(a.s.marcaId))}</span><div class="muted">${esc(nomeCat(a.s.marcaId))}</div></td><td><strong>${esc(a.s.nome)}</strong><div class="muted">${a.lojas} loja(s)</div></td><td>${a.atual} un.</td><td>${tend(a.pct)}</td><td style="white-space:normal">${a.alertas.map(([c,t])=>`<span class="pill ${c}" style="margin:0 4px 4px 0;white-space:normal">${esc(t)}</span>`).join('')||'<span class="pill ok">Tudo certo</span>'}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">Sem contagens no período.</td></tr>'}
   </tbody></table></div></div>`;
  let corpo='';
  if(r.tab!=='visita'){
    const sel=d.linhasSku.find(l=>l.s.id===ui.relSku);
    corpo=`<div class="tbl"><table><thead><tr><th>Produto</th><th>Última contagem</th><th>Quantidade por validade</th><th>Vezes em ruptura</th></tr></thead><tbody>
    ${d.linhasSku.map(l=>`<tr class="click" data-a="relSku" data-id="${l.s.id}" style="${sel&&sel.s.id===l.s.id?'background:#F0F8F4':''}"><td><strong>${esc(l.s.nome)}</strong><div class="muted">${esc(nomeCM(l.s.marcaId))} · ${esc(l.s.ean)}</div></td><td>${l.ult?`${situacao(l.ult.x,l.s)}<div class="muted">${br(l.ult.v.data)} · ${esc(nomeLoja(l.ult.v.lojaId))}</div>`:'—'}</td><td style="white-space:normal">${Object.entries(l.porVal).sort().map(([v,q])=>`${q} un. · ${br(v)}`).join('<br>')||'—'}</td><td>${l.rupt}</td></tr>`).join('')||'<tr><td colspan="4" class="muted">Nenhum SKU.</td></tr>'}
    </tbody></table></div><p class="muted">Clique num produto para ver o histórico por PDV e as fotos antes x depois.</p>
    ${sel?`<div class="card" style="background:#F9FAFB"><div class="row between"><h3 style="font-size:17px">${esc(sel.s.nome)} — histórico</h3><button class="lnk" data-a="relSku" data-id="">Fechar</button></div>
     ${sel.ent.map(({v,x})=>`<div class="row between" style="border-top:1px solid #F2F4F7;padding-top:10px;align-items:flex-start"><div style="display:flex;flex-direction:column;gap:4px"><strong style="font-size:14px">${br(v.data)} · ${esc(nomeLoja(v.lojaId))}</strong>${situacao(x,sel.s)}<span class="muted">${x.tipo==='disp'?x.linhas.map(l=>`${l.qtd} un. · val. ${br(l.val)}${l.lote?' · lote '+esc(l.lote):''}`).join('<br>'):''}</span></div><div class="thumbs">${fotoThumb(x.fotos.antes,'Antes')}${fotoThumb(x.fotos.depois,'Depois')}</div></div>`).join('')||'<p class="muted">Sem registros no período.</p>'}</div>`:''}`;
  } else {
    const big=(id,lb)=>{const s=fotoSrc(id);return `<button class="thumb" style="flex:1;min-width:0" ${s?`data-a="verFoto" data-src="${esc(id)}"`:''}>${s?`<img src="${s}" alt="${lb}" style="width:100%;height:150px">`:'<span style="height:150px;border-radius:6px;background:#F2F4F7;display:flex;align-items:center;justify-content:center">sem foto</span>'}<span style="font-weight:600">${lb}</span></button>`;};
    corpo=d.vs.map(v=>{const fs=formsDaVisita(v).filter(f=>formOk(f,d.marcaIds)&&v.respostas[f.id]);const aberto=ui.relVis===v.id;
      return `<div class="card" style="background:#F9FAFB"><div class="row between"><div><strong>${br(v.data)} · ${esc(nomeLoja(v.lojaId))}</strong><div class="muted">${esc(nomeProm(quem(v)))}</div></div><button class="btn ghost" style="height:36px" data-a="relVis" data-id="${v.id}">${aberto?'Fechar':'Ver formulário e detalhes'}</button></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px">
      ${d.skus.filter(s=>v.skus[s.id]).map(s=>{const x=v.skus[s.id];return `<div style="background:#fff;border:1px solid #EAECF0;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;gap:8px">${big(x.fotos.antes,'Antes')}${big(x.fotos.depois,'Depois')}</div>
        <div><strong style="font-size:14px">${esc(nomeCM(s.marcaId))} · ${esc(s.nome)}</strong><div class="muted">${br(v.data)} · ${esc(nomeLoja(v.lojaId))}</div></div><div>${situacao(x,s)}</div></div>`;}).join('')}</div>
      ${aberto?`<div class="tbl"><table><thead><tr><th>Produto</th><th>Disponibilidade</th><th>Quantidade por validade</th></tr></thead><tbody>
       ${d.skus.filter(s=>v.skus[s.id]).map(s=>{const x=v.skus[s.id];return `<tr><td>${esc(s.nome)}</td><td>${situacao(x,s)}</td><td style="white-space:normal">${x.tipo==='disp'?x.linhas.map(l=>`${l.qtd} un. · ${br(l.val)}${l.lote?' · lote '+esc(l.lote):''}`).join('<br>'):'—'}</td></tr>`;}).join('')}</tbody></table></div>
       ${fs.map(f=>`<div style="background:#fff;border:1px solid #EAECF0;border-radius:10px;padding:12px"><strong style="font-size:14px">${esc(f.nome)}</strong>${f.campos.map(c=>`<div style="font-size:14px;margin-top:4px"><span class="muted">${esc(c.label)}:</span> ${esc(v.respostas[f.id][c.id]||'—')}</div>`).join('')}</div>`).join('')||'<p class="muted">Sem formulário nesta visita.</p>'}`:''}</div>`;}).join('')||'<p class="muted">Nenhuma visita aprovada no período.</p>';
  }
  return `<section class="col" style="flex-basis:100%"><div><h1 style="font-size:28px">${modo==='gestor'?'Relatório dos clientes':'Relatório completo'}</h1><p style="margin:6px 0 0;font-size:18px;color:#475467">${d.kpi.vis?`De ${br(r.de)} a ${br(r.ate)}: <strong>${d.kpi.vis} visita${d.kpi.vis>1?'s':''} aprovada${d.kpi.vis>1?'s':''}</strong> em ${d.kpi.lojas} PDV${d.kpi.lojas>1?'s':''}. ${d.atencao.filter(a=>a.alertas.length).length?`<strong>${d.atencao.filter(a=>a.alertas.length).length} produto(s) pedem atenção.</strong>`:'Nenhum produto com problema.'}`:'Nenhuma visita aprovada neste período.'}${modo==='gestor'?' É o mesmo relatório que o cliente vê no portal dele.':''}</p></div>
   ${filtros}${kpis}${modo==='gestor'?blocoEntrega(r):''}${atencao}<div class="card"><div class="perbtn" style="align-self:flex-start"><button class="${r.tab!=='visita'?'on':''}" data-a="relTab" data-k="sku">Por produto</button><button class="${r.tab==='visita'?'on':''}" data-a="relTab" data-k="visita">Por visita (fotos)</button></div>${corpo}</div></section>`;
}
function cliente(){
  const ms=S.clientes.filter(c=>c.ativo);
  if(!ui.cliLogin||!ms.find(c=>c.id===ui.cliLogin))ui.cliLogin=(ms[0]||{}).id;
  ui.ctab=ui.ctab||'resumo';
  return `<div class="top"><div class="row"><div class="logo-ag">[LOGO DA AGÊNCIA]</div><strong style="font-size:18px">Portal do cliente</strong></div><div class="row"><label class="muted">Ver como (exemplo) <select data-a="cliLogin" style="width:auto;height:38px">${ms.map(x=>`<option value="${x.id}" ${x.id===ui.cliLogin?'selected':''}>${esc(x.nome)}</option>`).join('')}</select></label><button class="lnk" style="font-size:17px" data-a="sair">Sair</button></div></div>
  <div class="body"><main><div style="flex-basis:100%"><div class="perbtn" style="display:inline-flex"><button class="${ui.ctab==='resumo'?'on':''}" data-a="ctab" data-k="resumo">Resumo</button><button class="${ui.ctab==='rel'?'on':''}" data-a="ctab" data-k="rel">Relatório completo</button></div></div>
  ${ui.ctab==='resumo'?resumoMarca():relatorio('marca')}</main></div>`;
}
function resumoMarca(){
  const d=dadosRel('marca'),r=ui.rel,H=hoje();
  if(!d.marcaId)return '<section class="col"><div class="card"><p class="muted">Nenhum cliente ativo.</p></div></section>';
  const at=d.atencao, rupt=at.filter(a=>a.alertas.some(x=>x[1].startsWith('Ruptura agora')));
  const frases=[];
  at.forEach(a=>a.alertas.forEach(([c,t])=>{if(!t.startsWith('Estoque caindo')&&!t.startsWith('Ruptura repetida'))frases.push([c,`<strong>${esc(a.s.nome)}:</strong> ${esc(t.replace('Ruptura agora: ','em falta em ').replace('Abaixo do mínimo: ','abaixo do estoque mínimo em ').replace(' un. vencem em 30 dias',' unidades vencem nos próximos 30 dias'))}.`]);}));
  const ult=d.vs.slice(0,3);
  const big=(id,lb)=>{const s=fotoSrc(id);return `<button class="thumb" style="flex:1;min-width:0" ${s?`data-a="verFoto" data-src="${esc(id)}"`:''}>${s?`<img src="${s}" alt="${lb}" style="width:100%;height:140px">`:'<span style="height:140px;border-radius:6px;background:#F2F4F7;display:flex;align-items:center;justify-content:center">sem foto</span>'}<span style="font-weight:600;font-size:14px">${lb}</span></button>`;};
  return `<section class="col" style="flex-basis:100%;gap:22px">
  <div class="row between"><div><h1 style="font-size:28px">${esc(get('clientes',ui.cliLogin)?.nome||'')}</h1><p style="margin:6px 0 0;font-size:18px;color:#475467">Como estão seus produtos nos PDVs.</p></div>
   <div class="perbtn">${[['7','7 dias'],['30','30 dias'],['mes','Este mês']].map(([k,t])=>`<button class="${(r.per||'30')===k?'on':''}" data-a="relPer" data-k="${k}">${t}</button>`).join('')}</div></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px">
   <div class="bigcard"><span class="bl">Visitas feitas</span><span class="bign">${d.kpi.vis}</span></div>
   <div class="bigcard"><span class="bl">PDVs visitados</span><span class="bign">${d.kpi.lojas}</span></div>
   <div class="bigcard"><span class="bl">Produtos em falta agora</span><span class="bign" style="color:${rupt.length?'#9B1C12':'#08523B'}">${rupt.length}</span></div>
   <div class="bigcard"><span class="bl">Unidades vencendo em 30 dias</span><span class="bign" style="color:${d.kpi.venc?'#8A4B00':'#08523B'}">${d.kpi.venc}</span></div></div>
  <div style="display:flex;flex-direction:column;gap:12px"><h2 style="font-size:20px">Pontos de atenção</h2>
   ${frases.length?frases.slice(0,6).map(([c,t])=>`<div class="ins"><span class="insic ${c}">!</span><p>${t}</p></div>`).join(''):'<div class="ins"><span class="insic ok">✓</span><p><strong>Tudo certo com seus produtos.</strong></p></div>'}</div>
  <div style="display:flex;flex-direction:column;gap:12px"><div class="row between"><h2 style="font-size:20px">Últimas visitas</h2><button class="lnk" style="font-size:17px" data-a="ctab" data-k="rel">Ver todas</button></div>
   ${ult.map(v=>`<div class="bigcard"><strong style="font-size:19px">${br(v.data)} · ${esc(nomeLoja(v.lojaId))}</strong><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px">${d.skus.filter(s=>v.skus[s.id]).map(s=>{const x=v.skus[s.id];return `<div style="border:1px solid #EAECF0;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:8px">${big(x.fotos.antes,'Antes')}${big(x.fotos.depois,'Depois')}</div><strong style="font-size:16px">${esc(s.nome)}</strong><div>${situacao(x,s)}</div></div>`;}).join('')}</div></div>`).join('')||'<p style="font-size:17px;color:#475467">Nenhuma visita aprovada neste período.</p>'}</div></section>`;
}
/* exportação: só o logo da agência + rodapé Proxvi */
function htmlExport(modo,comFotos){
  const d=dadosRel(modo), r=ui.rel;
  const img=id=>{const s=fotoSrc(id);return comFotos&&s?`<img src="${s}" style="width:110px;height:82px;object-fit:cover;margin-right:4px">`:'';};
  const th='style="border:1px solid #999;padding:4px;background:#EEE;text-align:left"',td='style="border:1px solid #999;padding:4px;vertical-align:top"';
  return `<div style="font-family:Arial,sans-serif;color:#000"><div style="border:1px dashed #999;width:160px;height:50px;display:flex;align-items:center;justify-content:center;font-size:11px">[LOGO DA AGÊNCIA]</div>
  <h2 style="margin:12px 0 4px">Relatório — ${esc(d.marcaIds.map(nomeCM).join(', '))}</h2><p style="margin:0 0 10px;font-size:12px">Período: ${br(r.de)} a ${br(r.ate)}${r.loja?' · Loja: '+esc(nomeLoja(r.loja)):''} · somente visitas aprovadas</p>
  <table style="border-collapse:collapse;margin-bottom:14px"><tr><th ${th}>Visitas aprovadas</th><th ${th}>PDVs</th><th ${th}>Rupturas</th><th ${th}>Unidades vencendo em 30 dias</th></tr><tr><td ${td}>${d.kpi.vis}</td><td ${td}>${d.kpi.lojas}</td><td ${td}>${d.kpi.rupt}</td><td ${td}>${d.kpi.venc}</td></tr></table>
  <h3>Por SKU</h3><table style="border-collapse:collapse;width:100%;margin-bottom:14px"><tr><th ${th}>Cliente</th><th ${th}>SKU</th><th ${th}>Produto</th><th ${th}>Última contagem</th><th ${th}>Data / PDV</th><th ${th}>Quantidade por validade</th><th ${th}>Vezes em ruptura</th></tr>
  ${d.linhasSku.map(l=>`<tr><td ${td}>${esc(nomeCM(l.s.marcaId))}</td><td ${td}>${esc(l.s.ean)}</td><td ${td}>${esc(l.s.nome)}</td><td ${td}>${sitTxt(l.ult?.x,l.s)}</td><td ${td}>${l.ult?br(l.ult.v.data)+' · '+esc(nomeLoja(l.ult.v.lojaId)):'—'}</td><td ${td}>${Object.entries(l.porVal).sort().map(([v,q])=>`${q} un. · ${br(v)}`).join('<br>')||'—'}</td><td ${td}>${l.rupt}</td></tr>`).join('')}</table>
  <h3>Por visita</h3><table style="border-collapse:collapse;width:100%"><tr><th ${th}>Data</th><th ${th}>PDV</th><th ${th}>Promotor</th><th ${th}>Produto</th><th ${th}>Disponibilidade</th><th ${th}>Validades</th>${comFotos?`<th ${th}>Fotos antes x depois</th>`:''}</tr>
  ${d.vs.map(v=>d.skus.filter(s=>v.skus[s.id]).map(s=>{const x=v.skus[s.id];return `<tr><td ${td}>${br(v.data)}</td><td ${td}>${esc(nomeLoja(v.lojaId))}</td><td ${td}>${esc(nomeProm(quem(v)))}</td><td ${td}>${esc(nomeCM(s.marcaId))} · ${esc(s.nome)}</td><td ${td}>${sitTxt(x,s)}</td><td ${td}>${x.tipo==='disp'?x.linhas.map(l=>`${l.qtd} un. · ${br(l.val)}${l.lote?' · lote '+esc(l.lote):''}`).join('<br>'):'—'}</td>${comFotos?`<td ${td}>${img(x.fotos.antes)}${img(x.fotos.depois)}</td>`:''}</tr>`;}).join('')).join('')}</table>
  <p style="margin-top:18px;font-size:11px;text-align:center">Via sistema Proxvi</p></div>`;
}
function exportPdf(modo){$('print').innerHTML=htmlExport(modo,true);window.print();}
async function exportXls(modo){
  const html=`<html><head><meta charset="utf-8"></head><body>${htmlExport(modo,false)}</body></html>`;
  const nome=`relatorio-${(dadosRel(modo).marcaIds.length>1?'marcas':nomeMarca(dadosRel(modo).marcaId)).replace(/\W+/g,'-')}-${ui.rel.de}-a-${ui.rel.ate}.xls`;
  try{const dl=window.claude&&await window.claude.use('downloads');if(dl){await dl.save({filename:nome,data:'\ufeff'+html});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+html],{type:'application/vnd.ms-excel'}));a.download=nome;document.body.appendChild(a);a.click();a.remove();
}
