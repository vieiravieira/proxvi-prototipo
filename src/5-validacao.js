/* ---------- GESTOR: validação ---------- */
const dec={};
function horasDesde(t){return Math.floor((agora()-t)/3600000);}
function tempoTxt(t){const h=horasDesde(t);return h<1?'menos de 1 h':h<48?h+' h':Math.floor(h/24)+' dias';}
function telaValidacao(){
  const v=get('visitas',ui.valId);
  if(v)return telaValidarVisita(v);
  ui.valTab=ui.valTab||'fila';
  const fila=S.visitas.filter(x=>x.status==='Em análise').sort((a,b)=>a.analiseDesde-b.analiseDesde);
  const ref=S.visitas.filter(x=>x.status==='Refazer');
  const lista=ui.valTab==='fila'?fila:ref;
  const cartao=x=>{const hot=x.status==='Em análise'&&horasDesde(x.analiseDesde)>=24;const n=Object.keys(x.skus).length;
    return `<div class="ins" style="${hot?'border:2px solid #E4A39C;background:#FFF8F7':''}"><div style="flex:1 1 320px;display:flex;flex-direction:column;gap:4px"><strong style="font-size:20px">${esc(nomeLoja(x.lojaId))} · ${br(x.data)}</strong><span style="font-size:17px;color:#475467">${esc(nomeProm(quem(x)))} · ${cliNomes(x.marcas).map(esc).join(', ')} · ${n} produto${n!==1?'s':''}</span>
    ${x.status==='Em análise'?`<span style="font-size:16px;font-weight:600;color:${hot?'#9B1C12':'#475467'}">${hot?'Parada há '+tempoTxt(x.analiseDesde)+' — o cliente está esperando':'Chegou há '+tempoTxt(x.analiseDesde)}</span>`:`<span style="font-size:16px;color:#9B1C12;font-weight:600">Refazer: ${x.refazer.map(id=>esc(get('skus',id)?.nome)).join(', ')}</span>`}</div>
    <button class="act" data-a="abrirVal" data-id="${x.id}">${x.status==='Em análise'?'Revisar':'Ver'}</button></div>`;};
  return `<section class="col" style="flex-basis:100%;gap:18px"><div><h1 style="font-size:28px">Aprovar visitas</h1><p style="margin:6px 0 0;font-size:18px;color:#475467">O cliente só vê a visita depois que você aprova.</p></div>${msgs()}
  <div class="perbtn" style="align-self:flex-start"><button class="${ui.valTab==='fila'?'on':''}" data-a="valTab" data-k="fila">Esperando você (${fila.length})</button><button class="${ui.valTab==='ref'?'on':''}" data-a="valTab" data-k="ref">Com o promotor para refazer (${ref.length})</button></div>
  ${lista.map(cartao).join('')||`<div class="ins"><span class="insic ok">✓</span><p><strong>${ui.valTab==='fila'?'Nenhuma visita esperando aprovação.':'Nada com o promotor para refazer.'}</strong></p></div>`}</section>`;
}
function ddMulti(key,label,todos,opts){
  const sel=ui[key],aberto=ui.dd===key,ids=opts.map(o=>o[0]);
  const txt=!sel.length||sel.length===ids.length?todos:sel.length===1?(opts.find(o=>o[0]===sel[0])||['',''])[1]:sel.length+' selecionadas';
  return `<div class="dd" style="flex:1 1 200px;position:relative;display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:500"><span>${label}</span><button type="button" data-a="ddToggle" data-k="${key}" aria-expanded="${aberto}" style="all:unset;box-sizing:border-box;width:100%;cursor:pointer;height:40px;border:1px solid #D0D5DD;border-radius:8px;padding:0 12px;background:#fff;display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:400"><span>${esc(txt)}</span><span aria-hidden="true">▾</span></button>
  ${aberto?`<div style="position:absolute;top:66px;left:0;right:0;z-index:20;background:#fff;border:1px solid #D0D5DD;border-radius:8px;box-shadow:0 8px 24px rgba(15,27,45,.15);padding:6px 10px">
   <label class="chk" style="font-weight:600;border-bottom:1px solid #F2F4F7"><input type="checkbox" data-a="ddAll" data-k="${key}" data-ids="${ids.join(',')}" ${!sel.length||sel.length===ids.length?'checked':''}>Selecionar todos</label>
   ${opts.map(([id,lb])=>`<label class="chk"><input type="checkbox" data-a="ddOpt" data-k="${key}" data-id="${id}" data-ids="${ids.join(',')}" ${!sel.length||sel.includes(id)?'checked':''}>${esc(lb)}</label>`).join('')}</div>`:''}</div>`;
}
function telaValidarVisita(v){
  const pode=v.status==='Em análise';
  const skus=skusDaVisita(v).filter(s=>v.skus[s.id]);
  const forms=formsDaVisita(v).filter(f=>v.respostas[f.id]);
  const estado=s=>{const x=v.skus[s.id];if(x.review)return x.review.st;const d=dec[v.id+s.id];return d&&d.st?d.st:'pend';};
  const okM=s=>!ui.valMarcas.length||ui.valMarcas.includes(s.marcaId);
  const okQ=s=>!ui.valQ||(s.nome+' '+s.ean).toLowerCase().includes(ui.valQ.toLowerCase());
  const cont=k=>skus.filter(s=>okM(s)&&estado(s)===k).length;
  const visiveis=skus.filter(s=>okM(s)&&(!ui.valSts.length||ui.valSts.includes(estado(s)))&&okQ(s));
  const pendVis=pode?visiveis.filter(s=>!v.skus[s.id].review&&estado(s)==='pend').length:0;
  const pendFora=pode?skus.filter(s=>!v.skus[s.id].review&&estado(s)==='pend').length-pendVis:0;
  const optM=v.marcas.map(m=>[m,nomeCM(m)+' ('+skus.filter(s=>s.marcaId===m).length+')']);
  const optS=(pode?[['pend','Pendentes ('+cont('pend')+')']]:[]).concat([['ok','Aprovados ('+cont('ok')+')'],['rep','Reprovados ('+cont('rep')+')']]);
  const filtros=`<div class="card" style="gap:10px"><div class="row" style="align-items:flex-end">
   ${ddMulti('valMarcas','Cliente · marca','Todos',optM)}${ddMulti('valSts','Situação','Todas as situações',optS)}
   <label class="f" style="flex:1 1 200px">Buscar<input placeholder="Produto ou SKU" value="${esc(ui.valQ)}" data-a="valQ"></label>
   ${pendVis?`<button class="btn ghost" data-a="aprovarVisiveis">Aprovar os ${pendVis} pendentes da lista</button>`:''}</div>
   ${pendFora>0?`<p class="muted">Há ${pendFora} produto(s) pendente(s) fora deste filtro. Todos precisam de decisão para concluir.</p>`:''}</div>`;
  return `<section class="col" style="flex-basis:100%"><button class="lnk" data-a="fecharVal">‹ Voltar para a fila</button>
  <div class="card"><div class="row between"><h1 style="font-size:24px">${esc(nomeLoja(v.lojaId))} · ${br(v.data)}</h1>${pillSt(v.status)}</div>
   <p class="muted">${esc(nomeProm(quem(v)))} · ${cliNomes(v.marcas).map(esc).join(' · ')}${v.checkin?` · check-in ${hhmm(v.checkin.t)}, ${v.checkin.dist} m do PDV${v.checkin.demo?' (simulado)':''}`:''}${pode?` · em análise há ${tempoTxt(v.analiseDesde)}`:''}</p>
   <div class="tl">${v.hist.map(h=>`<span>${hhmm(h.t)} — ${esc(h.txt)}</span>`).join('')}</div></div>
  ${msgs()}${pode?`<div class="ins" style="border:2px solid #0B6E4F;background:#F2FAF6"><p><strong>Conferiu e está tudo certo?</strong> Aprove a visita inteira de uma vez, ou revise produto por produto abaixo.</p><button class="act" data-a="aprovarTudo">Aprovar a visita inteira</button></div>`:''}${filtros}
  ${visiveis.length?'':'<div class="card"><p class="muted">Nenhum produto neste filtro.</p></div>'}${visiveis.map(s=>{const x=v.skus[s.id];const pend=pode&&!x.review;const d=dec[v.id+s.id]||{};
    return `<div class="card"><div class="row between"><div><strong>${esc(s.nome)}</strong> <span class="muted">${esc(nomeCM(s.marcaId))} · mínimo ${minX(x,s)} un.</span></div>${situacao(x,s)}</div>
    ${x.tipo==='disp'?`<div class="tbl"><table style="max-width:460px"><thead><tr><th>Quantidade</th><th>Validade</th><th>Lote</th></tr></thead><tbody>${x.linhas.map(l=>`<tr><td>${esc(l.qtd)} un.</td><td>${br(l.val)}</td><td>${esc(l.lote)||'—'}</td></tr>`).join('')}</tbody></table></div>`:''}
    <div class="thumbs">${fotoThumb(x.fotos.antes,'Antes')}${fotoThumb(x.fotos.depois,'Depois')}</div>
    ${pend?`<div class="row"><button class="btn ${d.st==='ok'?'':'ghost'}" data-a="dec" data-k="${v.id+s.id}" data-v="ok">Aprovar</button><button class="btn ${d.st==='rep'?'red':'ghost'}" style="${d.st==='rep'?'':'color:#B42318;border-color:#B42318'}" data-a="dec" data-k="${v.id+s.id}" data-v="rep">Reprovar</button>
      <input placeholder="Observação${d.st==='rep'?' (obrigatória)':''}" value="${esc(d.obs)}" data-b="decObs" data-k="${v.id+s.id}" style="flex:1 1 220px;width:auto" aria-label="Observação"></div>`
     :x.review?`<p class="muted">${x.review.st==='ok'?'Aprovado':'Reprovado'}${x.review.obs?': '+esc(x.review.obs):''}</p>`:v.status==='Refazer'?'<p class="muted">Aguardando o promotor refazer.</p>':''}</div>`;}).join('')}
  ${forms.map(f=>`<div class="card"><h3 style="font-size:16px">${esc(f.nome)}</h3>${f.campos.map(c=>`<p style="margin:0;font-size:14px"><span class="muted">${esc(c.label)}:</span> ${esc(v.respostas[f.id][c.id]||'—')}</p>`).join('')}</div>`).join('')}
  ${pode?'<div class="row"><button class="btn" data-a="concluirVal">Concluir validação</button><span class="muted">Se algum SKU for reprovado, a visita volta ao promotor só com ele.</span></div>':''}</section>`;
}
function concluirVal(v){
  const pend=skusDaVisita(v).filter(s=>v.skus[s.id]&&!v.skus[s.id].review);
  for(const s of pend){const d=dec[v.id+s.id];if(!d||!d.st){ui.erro=`Decida aprovar ou reprovar: ${esc(s.nome)}`;return;}if(d.st==='rep'&&!String(d.obs||'').trim()){ui.erro=`Escreva o motivo da reprovação: ${esc(s.nome)}`;return;}}
  pend.forEach(s=>{const d=dec[v.id+s.id];v.skus[s.id].review={st:d.st,obs:String(d.obs||'').trim()};delete dec[v.id+s.id];});
  const rep=Object.keys(v.skus).filter(id=>v.skus[id].review?.st==='rep');
  const t=agora();
  if(rep.length){v.status='Refazer';v.refazer=rep;v.hist.push({t,txt:`Reprovada: ${rep.length} SKU(s) para refazer`});log(`Reprovou ${rep.length} SKU(s) da visita em ${nomeLoja(v.lojaId)} (${br(v.data)})`);}
  else{v.status='Aprovada';v.aprovadaEm=t;v.hist.push({t,txt:'Aprovada pelo gestor'});log(`Aprovou a visita em ${nomeLoja(v.lojaId)} (${br(v.data)})`);}
  ui.erro='';ui.msg=v.status==='Aprovada'?'Visita aprovada. O cliente já pode ver.':'Visita devolvida ao promotor para refazer.';ui.valId=null;
}
