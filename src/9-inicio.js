/* ---------- GESTOR: início simplificado ---------- */
const ICO={
 inicio:'<path d="M3 11l9-8 9 8v10H3z"/>',
 agenda:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 validacao:'<path d="M5 12l5 5L20 7"/>',
 equipe:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M17 11a3 3 0 1 0 0-6M22 20c0-2.6-1.6-4.6-4-5.5"/>',
 relatorios:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 cadastros:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
};
const ico=(k,s=24)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICO[k]}</svg>`;
const TIT={inicio:['Gestão','Início'],agenda:['Gestão','Agenda'],validacao:['Gestão','Aprovar visitas'],equipe:['Gestão','Minha equipe'],relatorios:['Gestão','Relatório dos clientes'],painel:['Gestão','Painel'],cliente:['Cadastro','Clientes'],mercado:['Cadastro','PDVs'],marca:['Cadastro','Marca'],perguntas:['Cadastro','Forms'],promotor:['Minha equipe','Promotores'],historico:['Gestão','Histórico de ações']};
function crumb(){const [a,b]=TIT[ui.tela]||TIT.inicio;
  return `<div class="crumb"><div class="row" style="gap:10px">${ico(a==='Cadastro'?'cadastros':'inicio')}<span style="color:#475467">${a}</span><span style="color:#98A2B3">›</span><strong>${b}</strong></div><div class="row" style="gap:18px"><span style="color:#475467"><span class="dot"></span>${NV.ag?`${esc(NV.agNome)} · <span id="nvst">${esc(NV.status)}</span>`:'Simulação'}</span><button class="lnk" data-a="sair">Sair</button></div></div>`;}
function navGestor(){
  const fila=S.visitas.filter(v=>v.status==='Em análise').length;
  const it=[['inicio','Início'],['agenda','Agenda'],['validacao','Aprovar visitas',fila],['equipe','Minha equipe'],['relatorios','Relatório dos clientes']];
  const item=([k,t,b])=>`<button class="${ui.tela===k||(k==='equipe'&&ui.tela==='promotor')?'on':''}" data-a="tela" data-k="${k}"><span style="display:flex;align-items:center;gap:12px">${ico(k)}${t}</span>${b?`<span class="badge" style="font-size:14px;padding:2px 9px">${b}</span>`:ui.tela===k?'<span aria-hidden="true">›</span>':''}</button>`;
  const emCad=['cliente','mercado','perguntas'].includes(ui.tela), aberto=emCad||ui.navCad;
  return `<nav class="side bignav"><div class="lvbrand"><div class="lvlogo">PROX<span>VI</span></div><div class="lvsub">Gestão de trade marketing</div></div>
   <div class="sub">Área de gestão</div>${it.map(item).join('')}
   <button class="${emCad&&!aberto?'on':''}" data-a="navCad" aria-expanded="${!!aberto}"><span style="display:flex;align-items:center;gap:12px">${ico('cadastros')}Cadastro</span><span aria-hidden="true">${aberto?'▴':'▾'}</span></button>
   ${aberto?[['cliente','Clientes'],['mercado','PDVs'],['perguntas','Forms']].map(([k,t])=>`<button class="${ui.tela===k?'on':''}" data-a="tela" data-k="${k}" style="padding-left:50px;min-height:46px">${t}${ui.tela===k?'<span aria-hidden="true">›</span>':''}</button>`).join(''):''}
   <div style="flex:1"></div><button data-a="tela" data-k="historico" class="${ui.tela==='historico'?'on':''}" style="font-size:14px;min-height:40px;color:#98A2B3">Histórico de ações</button>
   <div class="lvag"><div class="lvagic">${ico('cadastros')}</div><div><strong>${NV.ag?esc(NV.agNome):'Agência Exemplo'}</strong><div>${NV.ag?esc(NV.nome||''):'Ambiente de simulação'}</div></div></div></nav>`;
}
function periodo(){
  const H=hoje();
  if(ui.per==='hoje')return [H,H];
  if(ui.per==='mes')return [H.slice(0,8)+'01',H];
  return [segunda(H),H];
}
function ultimoEstado(){
  // última contagem aprovada de cada SKU em cada PDV
  const m={};
  S.visitas.filter(v=>v.status==='Aprovada').sort((a,b)=>a.data<b.data?-1:1).forEach(v=>Object.entries(v.skus).forEach(([sid,x])=>{m[sid+'|'+v.lojaId]={sid,lojaId:v.lojaId,x,data:v.data};}));
  return Object.values(m);
}
function cardsDia(){
  const H=hoje(),n=new Date(),hm=`${pad(n.getHours())}:${pad(n.getMinutes())}`;
  const vs=S.visitas.filter(v=>v.data===H&&v.status!=='Cancelada'), fe=v=>FEITA.includes(v.status);
  const conc=vs.filter(fe).length, just=vs.filter(v=>!fe(v)&&v.executorId&&v.executorId!==v.promotorId).length, pend=vs.length-conc-just;
  let itT=0,itC=0;vs.forEach(v=>{const sk=skusDaVisita(v);itT+=sk.length;itC+=fe(v)?sk.length:sk.filter(s=>v.skus[s.id]&&(v.skus[s.id].linhas||[]).length).length;});
  const at=S.promotores.filter(p=>p.ativo);
  const h=str=>{let x=0;for(const c of str)x=(x*31+c.charCodeAt(0))%1000;return x;};
  const ord=at.map(p=>p.id).sort(),visto=p=>{if(vs.some(v=>quem(v)===p.id&&(fe(v)||v.status==='Em andamento')))return 1;const i=ord.indexOf(p.id);return i%2===0?1+i:35+h(p.id)%120;};
  const eq=at.map(p=>({p,min:visto(p)})),on=eq.filter(x=>x.min<5),off=eq.filter(x=>x.min>=5);
  const comRot=at.filter(p=>vs.some(v=>v.promotorId===p.id)),naoLog=comRot.filter(p=>!vs.some(v=>quem(v)===p.id&&(fe(v)||v.status==='Em andamento'||v.checkin))&&visto(p)>=20);
  const pc=(a,b)=>b?(100*a/b).toFixed(1).replace('.',','):'0';
  const det=(rows)=>`<div style="display:grid;grid-template-columns:auto auto;gap:2px 10px;font-size:13px;align-self:center">${rows.map(([k,v])=>`<span style="opacity:.85;text-align:right">${k}</span><b>${v}</b>`).join('')}</div>`;
  const card=(k,t,body)=>`<button type="button" class="dcard ${ui.dCard===k?'on':''}" data-a="dCard" data-k="${k}"><span class="dct">${t}<span aria-hidden="true">${ui.dCard===k?'▴':'▾'}</span></span>${body}</button>`;
  const fmtMin=m=>m<60?`há ${m} min`:`há ${Math.floor(m/60)}h${pad(m%60)}`;
  let painel='';
  if(ui.dCard==='equipe')painel=`<div class="dpanel"><strong>Equipe de campo agora</strong><div class="tbl"><table><thead><tr><th>Promotor</th><th>Situação</th><th>Último sinal</th></tr></thead><tbody>${eq.sort((a,b)=>a.min-b.min).map(x=>`<tr><td>${esc(x.p.nome)}</td><td>${x.min<5?'<span class="pill ok">Online</span>':'<span class="pill gray">Offline</span>'}</td><td>${fmtMin(x.min)}</td></tr>`).join('')}</tbody></table></div><p class="muted">Online = o app mandou sinal nos últimos 5 minutos (logado e com internet). Só conta durante o expediente.</p></div>`;
  if(ui.dCard==='naolog')painel=`<div class="dpanel"><strong>Têm visita hoje e ainda não abriram o app</strong><div class="tbl"><table><thead><tr><th>Promotor</th><th>Visitas de hoje</th><th>Último sinal</th></tr></thead><tbody>${naoLog.map(p=>`<tr><td><strong>${esc(p.nome)}</strong><div class="muted">${esc(p.cel||'')}</div></td><td>${vs.filter(v=>v.promotorId===p.id).map(v=>`${v.hora} · ${esc(nomeLoja(v.lojaId))}`).join('<br>')}</td><td>${fmtMin(visto(p))}</td></tr>`).join('')||'<tr><td colspan="3" class="muted">Todo mundo com visita hoje já abriu o app.</td></tr>'}</tbody></table></div><p class="muted">Ligue para o promotor ou troque a visita antes que vire no-show.</p></div>`;
  if(ui.dCard==='visitas'||ui.dCard==='itens')painel=`<div class="dpanel"><strong>Visitas de hoje</strong><div class="tbl"><table><thead><tr><th>Hora</th><th>Promotor</th><th>PDV</th><th>Itens</th><th>Situação</th></tr></thead><tbody>${vs.sort((a,b)=>a.hora<b.hora?-1:1).map(v=>{const sk=skusDaVisita(v),c=fe(v)?sk.length:sk.filter(s=>v.skus[s.id]&&(v.skus[s.id].linhas||[]).length).length;return `<tr><td>${v.hora}</td><td>${esc(nomeProm(quem(v)))}</td><td>${esc(nomeLoja(v.lojaId))}</td><td>${c} de ${sk.length}</td><td>${fe(v)?'<span class="pill ok">Concluída</span>':v.executorId&&v.executorId!==v.promotorId?'<span class="pill warn">Justificada</span>':v.hora<hm?'<span class="pill bad">Pendente</span>':'<span class="pill gray">Pendente</span>'}</td></tr>`;}).join('')||'<tr><td colspan="5" class="muted">Nenhuma visita hoje.</td></tr>'}</tbody></table></div></div>`;
  return `<div class="dcards">
   ${card('visitas','Visitas do dia',`<span class="dcb"><b class="dbig">${pc(conc,vs.length)}%</b>${det([['Justificadas',just],['Pendentes',pend],['Concluídas',conc],['Total',vs.length]])}</span>`)}
   ${card('itens','Itens do dia',`<span class="dcb"><b class="dbig">${pc(itC,itT)}%</b>${det([['Pendentes',itT-itC],['Concluídos',itC],['Total',itT]])}</span>`)}
   ${card('equipe','Equipe de campo',`<span class="dcb" style="justify-content:space-around"><span class="dnum"><b>${on.length}</b>Online</span><span class="dnum"><b>${off.length}</b>Offline</span></span>`)}
   ${card('naolog','Com roteiro e não logaram',`<span class="dcb"><b class="dbig">${naoLog.length}</b><span style="font-size:14px;align-self:center;max-width:140px;text-align:left">Clique para ver quem</span></span>`)}
  </div>${painel}`;
}
function telaInicio(){
  ui.per=ui.per||'semana';
  const H=hoje(),[de,ate]=periodo(),agoraHM=`${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`;
  const vs=S.visitas.filter(v=>v.status!=='Cancelada'&&v.data>=de&&v.data<=ate);
  const feita=v=>FEITA.includes(v.status)||v.status==='Em andamento';
  const comb=vs.filter(v=>v.data<H||v.hora<=agoraHM||feita(v));
  const feitas=comb.filter(feita), faltas=vs.filter(v=>v.data<H&&!feita(v)), atrasadas=feitas.filter(v=>execDia(v)!==v.data);
  const pct=comb.length?Math.round(feitas.length/comb.length*100):null;
  const fila=S.visitas.filter(v=>v.status==='Em análise'), parada=fila.filter(v=>horasDesde(v.analiseDesde)>=24);
  const est=ultimoEstado().filter(e=>get('skus',e.sid)?.ativo&&get('lojas',e.lojaId)?.ativo);
  const rupt=est.filter(e=>emRupt(e.x,get('skus',e.sid))), lim=addDias(H,30);
  const skusRupt=[...new Set(rupt.map(e=>e.sid))], marcasRupt=new Set(skusRupt.map(id=>get('skus',id).marcaId));
  // frases de atenção
  const ins=[];
  const porProm=S.promotores.filter(p=>p.ativo).map(p=>{const m=vs.filter(v=>v.promotorId===p.id);const c=m.filter(v=>v.data<H||feita(v));return {p,plan:c.length,dia:c.filter(v=>feita(v)&&execDia(v)===v.data).length,nao:m.filter(v=>v.data<H&&!feita(v)).length,fora:m.filter(v=>feita(v)&&execDia(v)!==v.data).length,hojeAtr:m.filter(v=>v.data===H&&v.status==='Planejada'&&v.hora<agoraHM).length};});
  const pior=porProm.filter(x=>x.nao).sort((a,b)=>b.nao-a.nao||b.fora-a.fora)[0];
  if(pior)ins.push(['bad',`<strong>${esc(pior.p.nome)} faltou ${pior.nao} visita${pior.nao>1?'s':''}</strong>${pior.fora?` e atrasou outra${pior.fora>1?'s':''} ${pior.fora}`:''} ${ui.per==='hoje'?'hoje':ui.per==='mes'?'neste mês':'nesta semana'}.`,'Ver o promotor',`data-k="equipe" data-prom="${pior.p.id}"`]);
  skusRupt.slice(0,3).forEach(id=>{const s=get('skus',id);const n=rupt.filter(e=>e.sid===id).length;
    const vezes=S.visitas.filter(v=>v.status==='Aprovada'&&v.data>=addDias(H,-30)&&emRupt(v.skus[id],s)).length;
    ins.push(['bad',`<strong>${esc(nomeCM(s.marcaId))}:</strong> o ${esc(s.nome)} está em falta em ${n} PDV${n>1?'s':''}.${vezes>=2?` Já é a ${vezes}ª vez nos últimos 30 dias.`:''}`,'Ver o produto',`data-k="relatorios" data-marca="${cliDaMarca(s.marcaId)?.id}" data-sku="${id}"`]);});
  if(parada.length)ins.push(['warn',`<strong>${parada.length} visita${parada.length>1?'s esperam':' espera'} sua aprovação há mais de 1 dia.</strong> O cliente só vê depois que você aprova.`,'Aprovar',`data-k="validacao"`]);
  const baixo=[];
  [...new Set(baixo.map(e=>e.sid))].slice(0,2).forEach(id=>{const s=get('skus',id);const ls=baixo.filter(e=>e.sid===id).map(e=>nomeLoja(e.lojaId));
    ins.push(['warn',`<strong>${esc(nomeCM(s.marcaId))}:</strong> o ${esc(s.nome)} está abaixo do mínimo em ${esc(ls.join(', '))}.`,'Ver o produto',`data-k="relatorios" data-marca="${cliDaMarca(s.marcaId)?.id}" data-sku="${id}"`]);});
  S.marcas.filter(m=>m.ativo).forEach(m=>{let u=0;est.filter(e=>get('skus',e.sid).marcaId===m.id&&e.x.tipo==='disp').forEach(e=>e.x.linhas.forEach(l=>{if(l.val>=H&&l.val<=lim)u+=+l.qtd||0;}));
    if(u)ins.push(['warn',`<strong>${esc(nomeCM(m.id))}:</strong> ${u} unidade${u>1?'s vencem':' vence'} nos próximos 30 dias.`,'Ver as validades',`data-k="relatorios" data-marca="${cliDaMarca(m.id)?.id}"`]);});
  // gráfico
  let barras;
  if(ui.per==='mes'){const sems=[];for(let d=segunda(de);d<=ate;d=addDias(d,7))sems.push(d);
    barras=sems.map((s,i)=>{const m=comb.filter(v=>v.data>=s&&v.data<=addDias(s,6));return {lb:`Sem ${i+1}`,plan:m.length,ok:m.filter(feita).length};});}
  else{const s0=segunda(H);barras=[0,1,2,3,4,5,6].map(i=>{const d=addDias(s0,i);const m=S.visitas.filter(v=>v.status!=='Cancelada'&&v.data===d&&(d<H||v.hora<=agoraHM||feita(v)));return {lb:d===H?'hoje':DIAS[new Date(d+'T12:00').getDay()],plan:m.length,ok:m.filter(feita).length,fut:d>H};}).filter(b=>b.plan||(!b.fut&&b.lb!=='Dom'&&b.lb!=='Sáb'));}
  const maxB=Math.max(1,...barras.map(b=>b.plan));
  const pior2=barras.filter(b=>b.plan&&b.lb!=='hoje').sort((a,b)=>a.ok/a.plan-b.ok/b.plan)[0];
  const grafico=`<div style="display:flex;gap:16px;align-items:flex-end;height:210px;padding:0 6px;border-bottom:2px solid #D0D5DD">${barras.map(b=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end"><span style="font-size:15px;font-weight:600">${b.plan?b.ok+'/'+b.plan:''}</span><div title="${b.lb}: ${b.ok} de ${b.plan}" style="width:100%;max-width:70px;height:${b.plan/maxB*160}px;background:#E6ECE9;border-radius:6px 6px 0 0;display:flex;flex-direction:column;justify-content:flex-end"><div style="height:${b.plan?b.ok/b.plan*100:0}%;background:#0B6E4F;border-radius:6px 6px 0 0"></div></div></div>`).join('')}</div>
   <div style="display:flex;gap:16px;padding:0 6px;font-size:16px;color:#475467">${barras.map(b=>`<span style="flex:1;text-align:center">${b.lb}</span>`).join('')}</div>
   <p style="margin:0;font-size:16px;color:#475467"><span style="display:inline-block;width:14px;height:14px;background:#0B6E4F;border-radius:3px;vertical-align:middle"></span> feitas &nbsp; <span style="display:inline-block;width:14px;height:14px;background:#E6ECE9;border:1px solid #D0D5DD;border-radius:3px;vertical-align:middle"></span> combinadas.${pior2&&pior2.ok<pior2.plan?` <strong>${pior2.lb.length<4?({Seg:'Segunda',Ter:'Terça',Qua:'Quarta',Qui:'Quinta',Sex:'Sexta','Sáb':'Sábado',Dom:'Domingo'}[pior2.lb]+' foi o pior dia.'):pior2.lb+' foi a pior semana.'}</strong>`:''}</p>`;
  // equipe
  const equipe=porProm.filter(x=>x.plan||x.hojeAtr).map(x=>{const st=x.nao?['bad','Faltando',`Faltou ${x.nao} visita${x.nao>1?'s':''}`]:(x.fora||x.hojeAtr)?['warn','Atrasando',x.hojeAtr?`${x.hojeAtr} visita${x.hojeAtr>1?'s':''} de hoje ainda não começou`:`${x.fora} visita${x.fora>1?'s':''} fora da data`]:['ok','Em dia',`${x.dia} de ${x.plan} visitas no dia certo`];return {x,st};}).sort((a,b)=>({bad:0,warn:1,ok:2}[a.st[0]]-{bad:0,warn:1,ok:2}[b.st[0]]));
  const ini=n=>{const w=n.split(' ').filter(Boolean);return ((w[0]||'')[0]+(w.length>1?w[w.length-1][0]:'')).toUpperCase();};
  // clientes
  const clientes=S.clientes.filter(c=>c.ativo).map(c=>{const mids=marcasDoCli(c.id).map(m=>m.id);const ap=S.visitas.filter(v=>v.status==='Aprovada'&&v.data>=de&&v.data<=ate&&v.marcas.some(x=>mids.includes(x)));const r=rupt.filter(e=>mids.includes(get('skus',e.sid).marcaId)).length,b=baixo.filter(e=>mids.includes(get('skus',e.sid).marcaId)).length;
    return {m:c,mids,ap:ap.length,lojas:new Set(ap.map(v=>v.lojaId)).size,r,b};});
  const card=(t,body)=>`<div class="bigcard">${t}${body}</div>`;
  const hr=new Date().getHours(),saud=hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
  return `<section class="col" style="flex-basis:100%;gap:24px">
  <div class="row between"><div><h1 style="font-size:28px">${saud}!</h1><p style="margin:6px 0 0;font-size:18px;color:#475467">Este é o resumo da sua operação. Tudo o que importa, numa tela só.</p></div>
   <div role="group" aria-label="Período" class="perbtn">${[['hoje','Hoje'],['semana','Esta semana'],['mes','Este mês']].map(([k,t])=>`<button class="${ui.per===k?'on':''}" data-a="per" data-k="${k}">${t}</button>`).join('')}</div></div>
  ${cardsDia()}
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px">
   ${card('<span class="bl">Visitas feitas</span>',`<div style="display:flex;align-items:baseline;gap:8px"><span class="bign">${feitas.length}</span><span style="font-size:20px;color:#475467">de ${comb.length}</span></div><div style="height:12px;background:#E6ECE9;border-radius:6px"><div style="width:${pct||0}%;height:12px;background:${pct>=90?'#0B6E4F':pct>=75?'#E0A030':'#C0392B'};border-radius:6px"></div></div><span style="font-size:16px;font-weight:600;color:${pct>=90?'#08523B':pct>=75?'#8A4B00':'#9B1C12'}">${pct===null?'Nada combinado ainda':pct+'% — '+(pct>=90?'ótimo':pct>=75?'atenção':'ruim')}</span>`)}
   ${card('<span class="bl">Faltas da equipe</span>',`<span class="bign" style="color:${faltas.length?'#9B1C12':'#08523B'}">${faltas.length}</span><span style="font-size:16px;color:#475467">${atrasadas.length?`e ${atrasadas.length} visita${atrasadas.length>1?'s':''} feita${atrasadas.length>1?'s':''} com atraso`:'nenhuma visita atrasada'}</span>`)}
   <div class="bigcard" style="${fila.length?'background:#FFF7E8;border:2px solid #E0A030':''}"><span class="bl">Esperando sua aprovação</span><span class="bign" style="color:${fila.length?'#8A4B00':'#08523B'}">${fila.length}</span>${fila.length?`<button class="act" style="background:#8A4B00" data-a="ir" data-k="validacao">Aprovar agora</button>`:'<span style="font-size:16px;color:#475467">Tudo em dia</span>'}</div>
   ${card('<span class="bl">Produtos em falta nos PDVs</span>',`<span class="bign" style="color:${skusRupt.length?'#9B1C12':'#08523B'}">${skusRupt.length}</span><span style="font-size:16px;color:#475467">${skusRupt.length?`em ${new Set([...marcasRupt].map(m=>cliDaMarca(m)?.id)).size} cliente${new Set([...marcasRupt].map(m=>cliDaMarca(m)?.id)).size>1?'s':''}`:'nenhuma falta agora'}</span>`)}
  </div>
  <div style="display:flex;flex-direction:column;gap:12px"><h2 style="font-size:20px">O que precisa da sua atenção</h2>
   ${ins.length?ins.slice(0,6).map(([c,t,b,attr])=>`<div class="ins"><span class="insic ${c}">!</span><p>${t}</p><button class="act" data-a="ir" ${attr}>${b}</button></div>`).join(''):'<div class="ins"><span class="insic ok">✓</span><p><strong>Tudo certo por aqui.</strong> Nenhum problema encontrado.</p></div>'}</div>
  <div style="display:flex;flex-wrap:wrap;gap:20px;align-items:stretch">
   <div class="bigcard" style="flex:3 1 440px"><h2 style="font-size:20px">${ui.per==='mes'?'Visitas do mês':'Visitas da semana'}</h2>${grafico}</div>
   <div class="bigcard" style="flex:2 1 340px"><div class="row between"><h2 style="font-size:20px">Sua equipe</h2><button class="lnk" style="font-size:17px" data-a="ir" data-k="equipe">Ver detalhes</button></div>
    ${equipe.map(({x,st},i)=>`<div style="display:flex;align-items:center;gap:14px;padding:10px 0;${i<equipe.length-1?'border-bottom:1px solid #F2F4F7':''}"><span style="width:48px;height:48px;border-radius:50%;background:#E8EEF6;color:#1E3A5F;display:flex;align-items:center;justify-content:center;font-weight:700;flex:none">${esc(ini(x.p.nome))}</span><div style="flex:1"><strong style="font-size:18px">${esc(x.p.nome)}</strong><div style="font-size:16px;color:#475467">${st[2]}</div></div><span class="pill ${st[0]}" style="font-size:16px;padding:6px 14px">${st[1]}</span></div>`).join('')||'<p style="font-size:17px;color:#475467">Nenhuma visita combinada no período.</p>'}</div></div>
  <div style="display:flex;flex-direction:column;gap:12px"><h2 style="font-size:20px">Seus clientes</h2>
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px">${clientes.map(c=>{const p=c.r?['bad',`${c.r+c.b} problema${c.r+c.b>1?'s':''}`]:c.b?['warn',`${c.b} alerta${c.b>1?'s':''}`]:['ok','Tudo certo'];
    return `<button class="bigcard cli" data-a="ir" data-k="relatorios" data-marca="${c.m.id}"><div class="row between" style="width:100%"><strong style="font-size:21px">${esc(c.m.nome)}</strong><span class="pill ${p[0]}" style="font-size:15px;padding:5px 12px">${p[1]}</span></div><span style="font-size:17px;color:#475467">${c.ap} visita${c.ap!==1?'s':''} aprovada${c.ap!==1?'s':''} · ${c.lojas} PDV${c.lojas!==1?'s':''}</span><span style="font-size:17px;color:#0B6E4F;font-weight:600">Abrir relatório ›</span></button>`;}).join('')}</div></div>
  </section>`;
}
function telaCliente(){
  if(ui.wz)return telaMarcaWz();
  if(ui.cliOpen&&get('clientes',ui.cliOpen)){ui.cliSel=ui.cliOpen;return telaClientes();}
  return `<div style="flex-basis:100%;display:flex;flex-direction:column;gap:12px"><div class="row between"><div><h1 style="font-size:28px">Clientes</h1><p style="margin:6px 0 0;font-size:18px;color:#475467">Clique num cliente para ver e ajustar o cadastro dele.</p></div>
   <form data-f="novoCliente" class="row" style="flex-wrap:nowrap"><input name="nome" placeholder="Nome do novo cliente" required aria-label="Novo cliente" style="width:260px"><button class="btn">+ Novo cliente</button></form></div>${msgs()}</div>${telaCarteira()}`;
}
function telaPromotor(){return `<div style="flex-basis:100%;display:flex;flex-direction:column;gap:8px"><button class="lnk" style="align-self:flex-start;font-size:16px" data-a="tela" data-k="equipe">‹ Minha equipe</button><h1>Promotores</h1></div>`+telaPromotores();}
function telaCadastros(){
  ui.cad=ui.cad||'carteira';
  const it=[['carteira','Resumo da carteira'],['marcas','Clientes e produtos'],['promotores','Promotores'],['lojas','Lojas'],['formularios','Formulários'],['auditoria','Histórico de ações']];
  const m={carteira:telaCarteira,marcas:telaClientes,promotores:telaPromotores,lojas:telaLojas,formularios:telaForms,auditoria:()=>auditoria(false)}[ui.cad];
  return `<div style="flex-basis:100%;display:flex;flex-direction:column;gap:14px"><h1 style="font-size:28px">Cadastros</h1><div class="perbtn" style="flex-wrap:wrap;align-self:flex-start">${it.map(([k,t])=>`<button class="${ui.cad===k?'on':''}" data-a="cad" data-k="${k}">${t}</button>`).join('')}</div></div>${m()}`;
}
