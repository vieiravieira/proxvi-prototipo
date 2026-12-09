/* ---------- PROMOTOR (celular) ---------- */
const catsDaVisita=v=>{const cl=new Set(v.marcas.map(m=>cliDaMarca(m)?.id));return S.marcas.filter(m=>v.marcas.includes(m.id)||(m.ativo&&cl.has(m.clienteId)&&(m.lojas||[]).includes(v.lojaId))).map(m=>m.id);};
function skusDaVisita(v){const cs=catsDaVisita(v);return S.skus.filter(s=>cs.includes(s.marcaId)&&((s.ativo&&!(S.mix[v.lojaId]||[]).includes(s.id))||v.skus[s.id]));}
function formsDaVisita(v){return S.forms.filter(f=>formOk(f,catsDaVisita(v)));}
function editaveis(v){if(v.status==='Em andamento')return skusDaVisita(v).map(s=>s.id);if(v.status==='Refazer'&&v.redoCheckin)return v.refazer;return [];}
function promotor(){
  const ps=S.promotores.filter(p=>p.ativo);
  if(!ui.promLogin||!ps.find(p=>p.id===ui.promLogin))ui.promLogin=(ps[0]||{}).id;
  const p=get('promotores',ui.promLogin);
  const top=`<div class="top dark"><div class="brand"><div class="mark">P</div>PROXVI</div><button class="lnk" style="color:#C5D0DC" data-a="sair">Sair</button></div>`;
  if(!p)return top+'<div class="mob"><div class="card"><p class="muted">Nenhum promotor ativo.</p></div></div>';
  const v=get('visitas',ui.execId);
  if(v&&quem(v)===p.id)return top+`<div class="mob">${ui.histRO?telaHist(v):telaExec(v)}</div>`;
  const H=hoje(), minhas=S.visitas.filter(x=>quem(x)===p.id&&x.status!=='Cancelada');
  const abas=`<div class="tabs"><button class="${ui.promTab!=='hist'?'on':''}" data-a="promTab" data-k="hoje">Minhas visitas</button><button class="${ui.promTab==='hist'?'on':''}" data-a="promTab" data-k="hist">Histórico</button></div>`;
  const sel=`<label class="f">Ver como (exemplo)<select data-a="promLogin">${ps.map(x=>`<option value="${x.id}" ${x.id===ui.promLogin?'selected':''}>${esc(x.nome)}</option>`).join('')}</select></label>`;
  if(ui.promTab==='hist'){
    const hist=minhas.filter(x=>x.data<H||['Em análise','Aprovada'].includes(x.status)).sort((a,b)=>(a.data+a.hora)>(b.data+b.hora)?-1:1);
    return top+`<div class="mob">${sel}${abas}<p class="muted">Somente consulta: nada aqui pode ser alterado.</p>
    ${hist.map(x=>{const nf=!FEITA.includes(x.status)&&x.status!=='Em andamento';return `<button class="mitem" data-a="abrirHist" data-id="${x.id}" style="width:100%;box-sizing:border-box"><div class="row between"><strong>${br(x.data)} · ${esc(nomeLoja(x.lojaId))}</strong>${nf?'<span class="pill bad">Não realizada</span>':pillSt(x.status)}</div><span class="muted">${cliNomes(x.marcas).map(esc).join(' · ')}</span></button>`;}).join('')||'<p class="muted">Sem histórico ainda.</p>'}</div>`;
  }
  const refazer=minhas.filter(x=>x.status==='Refazer');
  const atras=minhas.filter(x=>x.status==='Planejada'&&x.data<H&&x.data>=addDias(H,-7)).sort((a,b)=>a.data<b.data?-1:1);
  const deHoje=minhas.filter(x=>x.data===H).sort((a,b)=>a.hora<b.hora?-1:1);
  const prox=minhas.filter(x=>x.data>H).sort((a,b)=>(a.data+a.hora)<(b.data+b.hora)?-1:1).slice(0,4);
  const cartao=x=>`<button class="mitem" data-a="abrirVisita" data-id="${x.id}" style="width:100%;box-sizing:border-box"><div class="row between"><strong>${x.data===H?x.hora:br(x.data)+' · '+x.hora} · ${esc(nomeLoja(x.lojaId))}</strong>${pillSt(x.status)}</div><span class="muted">${cliNomes(x.marcas).map(esc).join(' · ')}</span></button>`;
  return top+`<div class="mob">${sel}${abas}
  <h2 style="font-size:20px">Olá, ${esc(p.nome.split(' ')[0])}</h2>
  ${refazer.length?`<div class="card" style="border-color:#E4A39C"><h3 style="font-size:16px;color:#9B1C12">Pendências: refazer (${refazer.length})</h3><p class="muted">Precisa voltar ao PDV. Refaça só os produtos reprovados.</p>${refazer.map(cartao).join('')}</div>`:''}
  ${atras.length?`<div class="card" style="border-color:#E8C08A"><h3 style="font-size:16px;color:#8A4B00">Atrasadas (${atras.length})</h3><p class="muted">Ainda dá para fazer, mas fica registrado fora da data.</p>${atras.map(cartao).join('')}</div>`:''}
  <div class="card"><h3 style="font-size:16px">Visitas de hoje · ${br(H)}</h3>${deHoje.map(cartao).join('')||'<p class="muted">Nenhuma visita hoje.</p>'}</div>
  <div class="card"><h3 style="font-size:16px">Próximas</h3>${prox.map(cartao).join('')||'<p class="muted">Nada agendado.</p>'}</div></div>`;
}
function telaExec(v){
  const loja=get('lojas',v.lojaId);
  const head=`<button class="lnk" data-a="voltarLista">‹ Minhas visitas</button>
   <div class="card"><div class="row between"><h2 style="font-size:20px">${esc(loja.nome)}</h2>${pillSt(v.status)}</div><p class="muted">${br(v.data)} · ${v.hora} · ${cliNomes(v.marcas).map(esc).join(' · ')}</p>
   ${v.checkin?`<p class="muted">Check-in ${hhmm(v.checkin.t)} · ${v.checkin.dist} m do PDV${v.checkin.demo?' (simulado)':''}</p>`:''}</div>`;
  const precisaCheckin=v.status==='Planejada'||(v.status==='Refazer'&&!v.redoCheckin);
  if(precisaCheckin){
    if(v.status==='Planejada'&&v.data<addDias(hoje(),-7))return head+`<div class="card"><p class="muted">Visita de mais de 7 dias atrás que não foi realizada. Não pode mais ser feita.</p></div>`;
    const late=v.status==='Planejada'&&v.data<hoje()?`<div class="card" style="border-color:#E8C08A"><strong style="color:#8A4B00">Visita atrasada</strong><p class="muted">Era para ${br(v.data)}. Ela será registrada como feita fora da data combinada.</p></div>`:'';
    if(v.data>hoje())return head+`<div class="card"><p class="muted">Esta visita é para ${br(v.data)}. O check-in libera no dia.</p></div>`;
    const sk=v.status==='Refazer'?v.refazer.map(id=>get('skus',id)):[];
    return head+late+(v.status==='Refazer'?`<div class="card" style="border-color:#E4A39C"><h3 style="font-size:16px;color:#9B1C12">Reprovado pelo gestor</h3>${sk.map(s=>`<p style="margin:0;font-size:14px"><strong>${esc(s.nome)}:</strong> ${esc(v.skus[s.id].review?.obs||'')}</p>`).join('')}<p class="muted">Para refazer, faça um novo check-in no PDV.</p></div>`:'')+
    `<div class="card">${msgs()}<button class="btn big" data-a="checkin">Fazer check-in (GPS)</button>
     <p class="muted">Só libera dentro de ${loja.raio} m do PDV.</p>
     <button class="lnk" data-a="checkinDemo">Estou longe do PDV: simular check-in (só no exemplo)</button></div>`;
  }
  const ed=editaveis(v);
  if(!ed.length){
    return head+`<div class="card"><h3 style="font-size:16px">Visita finalizada e travada</h3><p class="muted">${v.status==='Aprovada'?'Aprovada pelo gestor.':'Aguardando validação do gestor. Não é possível alterar.'}</p></div>`+resumoSkus(v);
  }
  const redo=v.status==='Refazer';
  const cards=ed.map(id=>{const s=get('skus',id),x=v.skus[id];const t=totalSku(x);
    return `<div class="card"><div class="row between"><div><strong>${esc(s.nome)}</strong><div class="muted">${esc(nomeCM(s.marcaId))} · mínimo ${minX(x,s)} un.</div></div><span id="sit-${id}">${situacao(x,s)}</span></div>
    ${redo&&x.review?.obs?`<div class="err" style="font-size:13px">Motivo: ${esc(x.review.obs)}</div>`:''}
    <div class="seg"><button class="d ${x.tipo==='disp'?'on':''}" data-a="tipo" data-sku="${id}" data-v="disp">Disponível</button><button class="r ${x.tipo==='rupt'?'on':''}" data-a="tipo" data-sku="${id}" data-v="rupt">Ruptura</button></div>
    ${x.tipo==='disp'?`${x.linhas.map((l,i)=>`<div class="linha"><label class="f" style="font-size:12px">Quantidade*<input type="number" min="1" inputmode="numeric" value="${esc(l.qtd)}" data-b="ln" data-sku="${id}" data-i="${i}" data-k="qtd"></label><label class="f" style="font-size:12px">Validade*<input type="date" value="${esc(l.val)}" data-b="ln" data-sku="${id}" data-i="${i}" data-k="val"></label><label class="f" style="font-size:12px">Lote<input value="${esc(l.lote)}" data-b="ln" data-sku="${id}" data-i="${i}" data-k="lote"></label>${x.linhas.length>1?`<button class="lnk" style="padding-bottom:10px" data-a="rmLinha" data-sku="${id}" data-i="${i}" aria-label="Remover linha">✕</button>`:'<span></span>'}</div>`).join('')}
      <div class="row between"><button class="lnk" data-a="addLinha" data-sku="${id}">+ Adicionar outra validade</button><strong id="tot-${id}">Total: ${t} un.</strong></div>`:x.tipo==='rupt'?'<p class="muted">Nenhuma unidade no PDV.</p>':''}
    <div class="row" style="flex-wrap:nowrap">${['antes','depois'].map(sl=>`<button class="slot" data-a="foto" data-sku="${id}" data-slot="${sl}">${x.fotos[sl]&&fotoSrc(x.fotos[sl])?`<img src="${fotoSrc(x.fotos[sl])}" alt=""><span class="lbl">${sl==='antes'?'Antes':'Depois'} · tirar de novo</span>`:`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>Foto ${sl==='antes'?'ANTES':'DEPOIS'}*`}</button>`).join('')}</div></div>`;}).join('');
  const forms=redo?'':formsDaVisita(v).map(f=>{const r=v.respostas[f.id]||{};return `<div class="card"><h3 style="font-size:16px">${esc(f.nome)}</h3>${f.campos.map(c=>{const val=r[c.id]??'';const lb=`${esc(c.label)}${c.opcional?' <span class="muted">(opcional)</span>':'*'}`;const at=`data-b="resp" data-form="${f.id}" data-campo="${c.id}"`;
    if(c.tipo==='simnao')return `<label class="f">${lb}<select ${at}><option value=""></option><option ${val==='Sim'?'selected':''}>Sim</option><option ${val==='Não'?'selected':''}>Não</option></select></label>`;
    if(c.tipo==='opcoes')return `<label class="f">${lb}<select ${at}><option value=""></option>${(c.opcoes||[]).map(o=>`<option ${val===o?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
    if(c.tipo==='numero')return `<label class="f">${lb}<input type="number" value="${esc(val)}" ${at}></label>`;
    return `<label class="f">${lb}<textarea ${at}>${esc(val)}</textarea></label>`;}).join('')}</div>`;}).join('');
  return head+(redo?'<div class="okmsg">Novo check-in feito. Refaça só os produtos abaixo, com fotos novas.</div>':'')+cards+forms+
   `<div class="card">${msgs()}<button class="btn big" data-a="finalizar">Finalizar visita</button><p class="muted">Depois de finalizar, a visita fica travada e vai para análise.</p><p class="muted" style="font-size:12px">Exemplo: fotos tiradas ficam só até recarregar a página.</p></div>`;
}
function telaHist(v){
  const feita=FEITA.includes(v.status)||v.status==='Em andamento';
  const forms=formsDaVisita(v).filter(f=>v.respostas[f.id]);
  return `<button class="lnk" data-a="voltarLista">‹ Histórico</button>
  <div class="card"><div class="row between"><h2 style="font-size:20px">${esc(nomeLoja(v.lojaId))}</h2>${feita?pillSt(v.status):'<span class="pill bad">Não realizada</span>'}</div>
  <p class="muted">${br(v.data)} · ${v.hora} · ${cliNomes(v.marcas).map(esc).join(' · ')}</p>
  <p class="muted" style="font-weight:600">Somente consulta.</p>
  ${v.hist.length?`<div class="tl">${v.hist.map(h=>`<span>${hhmm(h.t)} — ${esc(h.txt)}</span>`).join('')}</div>`:''}</div>
  ${resumoSkus(v)}
  ${forms.map(f=>`<div class="card"><h3 style="font-size:16px">${esc(f.nome)}</h3>${f.campos.map(c=>`<p style="margin:0;font-size:14px"><span class="muted">${esc(c.label)}:</span> ${esc(v.respostas[f.id][c.id]||'—')}</p>`).join('')}</div>`).join('')}`;
}
function resumoSkus(v){
  return skusDaVisita(v).filter(s=>v.skus[s.id]).map(s=>{const x=v.skus[s.id];return `<div class="card"><div class="row between"><strong>${esc(s.nome)}</strong>${situacao(x,s)}</div>
  ${x.tipo==='disp'?`<div class="muted">${x.linhas.map(l=>`${l.qtd} un. · val. ${br(l.val)}${l.lote?' · lote '+esc(l.lote):''}`).join('<br>')}</div>`:''}
  <div class="thumbs">${fotoThumb(x.fotos.antes,'Antes')}${fotoThumb(x.fotos.depois,'Depois')}</div></div>`;}).join('');
}
function fotoThumb(id,lb){const s=fotoSrc(id);return s?`<button class="thumb" data-a="verFoto" data-src="${esc(id)}"><img src="${s}" alt="${lb}">${lb}</button>`:`<span class="thumb"><span style="width:92px;height:70px;border-radius:6px;background:#F2F4F7;display:flex;align-items:center;justify-content:center;font-size:11px">sem foto</span>${lb}</span>`;}
function fazerCheckin(v,dist,demo){
  const t=agora();
  if(v.status==='Refazer'){v.redoCheckin={t,dist,demo};v.refazer.forEach(id=>{v.skus[id].fotos={};});v.hist.push({t,txt:`Novo check-in para refazer (${dist} m${demo?', simulado':''})`});}
  else{v.checkin={t,dist,demo};v.status='Em andamento';const fora=v.data!==hoje();skusDaVisita(v).forEach(s=>{v.skus[s.id]={min:minDe(s,v.lojaId),tipo:null,linhas:[{qtd:'',val:'',lote:''}],fotos:{},review:null};});v.hist.push({t,txt:`Check-in dentro do raio (${dist} m${demo?', simulado':''})${fora?` — fora da data: era ${br(v.data)}`:''}`});}
  log(`Check-in em ${nomeLoja(v.lojaId)} (${dist} m${demo?', simulado no exemplo':''})`);ui.erro='';
}
function finalizar(v){
  const ed=editaveis(v), errs=[];
  ed.forEach(id=>{const s=get('skus',id),x=v.skus[id];
    if(!x.tipo)errs.push(`${s.nome}: escolha Disponível ou Ruptura`);
    if(x.tipo==='disp'&&x.linhas.some(l=>!(+l.qtd>0)||!l.val))errs.push(`${s.nome}: preencha quantidade e validade em todas as linhas`);
    if(!x.fotos.antes||!x.fotos.depois)errs.push(`${s.nome}: faltam as fotos antes e depois`);});
  if(v.status==='Em andamento')formsDaVisita(v).forEach(f=>f.campos.forEach(c=>{if(!c.opcional&&!String(v.respostas[f.id]?.[c.id]??'').trim())errs.push(`${f.nome}: responda “${c.label}”`);}));
  if(errs.length){ui.erro='Falta completar:<br>• '+errs.map(esc).join('<br>• ');return;}
  const t=agora();
  if(v.status==='Refazer'){v.refazer.forEach(id=>{v.skus[id].review=null;});v.refazer=[];v.redoCheckin=null;v.hist.push({t,txt:'Refeita → Em análise'});}
  else{v.finalizadaEm=t;v.hist.push({t,txt:'Visita finalizada → Em análise'});}
  v.status='Em análise';v.analiseDesde=t;ui.erro='';ui.msg='';
  log(`Finalizou a visita em ${nomeLoja(v.lojaId)} (${br(v.data)})`);
}
/* câmera ao vivo */
let camStream=null,camTarget=null;
const $=id=>document.getElementById(id);
async function abrirCam(t){
  camTarget=t;$('cam').style.display='flex';$('camMsg').textContent='Abrindo a câmera…';$('camDemo').style.display='none';$('camShot').disabled=true;
  try{
    camStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:3840},height:{ideal:2160}},audio:false});
    $('camv').srcObject=camStream;$('camShot').disabled=false;$('camMsg').textContent='Somente câmera ao vivo, sem galeria.';
  }catch(e){
    $('camMsg').textContent='Não consegui abrir a câmera aqui ('+(e.name||'erro')+'). No app real a foto só pode ser tirada pela câmera ao vivo.';$('camDemo').style.display='inline-block';
  }
}
function fecharCam(){if(camStream)camStream.getTracks().forEach(t=>t.stop());camStream=null;$('camv').srcObject=null;$('cam').style.display='none';}
async function tirarFoto(){
  const track=camStream&&camStream.getVideoTracks()[0];if(!track)return;$('camShot').disabled=true;$('camMsg').textContent='Capturando…';
  let url=null;
  try{if('ImageCapture' in window){const blob=await new ImageCapture(track).takePhoto();url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob);});}}catch(e){url=null;}
  if(!url){const vd=$('camv'),c=document.createElement('canvas');c.width=vd.videoWidth;c.height=vd.videoHeight;c.getContext('2d').drawImage(vd,0,0);url=c.toDataURL('image/jpeg',0.92);}
  guardarFoto(url);
}
function guardarFoto(url){
  const id=url.startsWith('data:image/svg')?url:'f'+uid();if(!id.startsWith('data:'))FOTOS[id]=url;const v=get('visitas',camTarget.v);
  if(v&&v.skus[camTarget.sku]){v.skus[camTarget.sku].fotos[camTarget.slot]=id;}
  fecharCam();save();render();
}
$('camClose').onclick=fecharCam;$('camShot').onclick=tirarFoto;
$('camDemo').onclick=()=>{const s=get('skus',camTarget.sku);guardarFoto(fotoDemo((camTarget.slot==='antes'?'ANTES · ':'DEPOIS · ')+(s?s.nome:''),camTarget.slot==='antes'?'#7A8794':'#1F7A5A'));};
