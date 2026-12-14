/* ---------- PROMOTOR (celular) ---------- */
const catsDaVisita=v=>{const cl=new Set(v.marcas.map(m=>cliDaMarca(m)?.id));return S.marcas.filter(m=>v.marcas.includes(m.id)||(m.ativo&&cl.has(m.clienteId)&&(m.lojas||[]).includes(v.lojaId))).map(m=>m.id);};
function skusDaVisita(v){const cs=catsDaVisita(v);return S.skus.filter(s=>cs.includes(s.marcaId)&&((s.ativo&&!(S.mix[v.lojaId]||[]).includes(s.id))||v.skus[s.id]));}
function formsDaVisita(v){return S.forms.filter(f=>formOk(f,catsDaVisita(v)));}
function editaveis(v){if(v.status==='Em andamento')return skusDaVisita(v).map(s=>s.id);if(v.status==='Refazer'&&v.redoCheckin)return v.refazer;return [];}
function promotor(){
  const ps=S.promotores.filter(p=>p.ativo);
  if(NV.ag){const em=String(NV.email||'').toLowerCase();ui.promLogin=(ps.find(p=>String(p.email||'').toLowerCase()===em)||{}).id;}
  else if(!ui.promLogin||!ps.find(p=>p.id===ui.promLogin))ui.promLogin=(ps[0]||{}).id;
  const p=get('promotores',ui.promLogin);
  const top=`<div class="top dark"><div class="brand"><div class="mark">P</div>PROXVI</div><button class="lnk" style="color:#C5D0DC" data-a="sair">Sair</button></div>`;
  if(!p)return top+`<div class="mob"><div class="card"><p class="muted">${NV.ag?'Seu e-mail não está cadastrado como promotor ativo. Fale com o gestor da agência.':'Nenhum promotor ativo.'}</p></div></div>`;
  const v=get('visitas',ui.execId);
  if(v&&quem(v)===p.id)return top+`<div class="mob">${ui.histRO?telaHist(v):telaExec(v)}</div>`;
  const H=hoje(), minhas=S.visitas.filter(x=>quem(x)===p.id&&x.status!=='Cancelada');
  const abas=`<div class="tabs"><button class="${ui.promTab!=='hist'?'on':''}" data-a="promTab" data-k="hoje">Minhas visitas</button><button class="${ui.promTab==='hist'?'on':''}" data-a="promTab" data-k="hist">Histórico</button></div>`;
  const sel=NV.ag?'':`<label class="f">Ver como (exemplo)<select data-a="promLogin">${ps.map(x=>`<option value="${x.id}" ${x.id===ui.promLogin?'selected':''}>${esc(x.nome)}</option>`).join('')}</select></label>`;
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
     ${NV.ag?'':'<button class="lnk" data-a="checkinDemo">Estou longe do PDV: simular check-in (só no exemplo)</button>'}</div>`;
  }
  const ed=editaveis(v);
  if(!ed.length){
    return head+`<div class="card"><h3 style="font-size:16px">Visita finalizada e travada</h3><p class="muted">${v.status==='Aprovada'?'Aprovada pelo gestor.':'Aguardando validação do gestor. Não é possível alterar.'}</p></div>`+resumoSkus(v);
  }
  return execCampo(v,ed,head);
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
  <div class="thumbs">${fotoThumb(x.fotos.antes,'Antes')}${x.fotos.antes2?fotoThumb(x.fotos.antes2,'Antes 2'):''}${fotoThumb(x.fotos.depois,'Depois')}${x.fotos.depois2?fotoThumb(x.fotos.depois2,'Depois 2'):''}</div></div>`;}).join('');
}
function fotoThumb(id,lb){const s=fotoSrc(id);return s?`<button class="thumb" data-a="verFoto" data-src="${esc(id)}"><img src="${s}" alt="${lb}">${lb}</button>`:`<span class="thumb"><span style="width:92px;height:70px;border-radius:6px;background:#F2F4F7;display:flex;align-items:center;justify-content:center;font-size:11px">sem foto</span>${lb}</span>`;}
function fazerCheckin(v,dist,demo){
  const t=agora();
  if(v.status==='Refazer'){v.redoCheckin={t,dist,demo};v.refazer.forEach(id=>{v.skus[id].fotos={};});v.hist.push({t,txt:`Novo check-in para refazer (${dist} m${demo?', simulado':''})`});}
  else{v.checkin={t,dist,demo};v.status='Em andamento';const fora=v.data!==hoje();skusDaVisita(v).forEach(s=>{v.skus[s.id]={min:minDe(s,v.lojaId),tipo:null,linhas:[{qtd:'',val:'',lote:''}],fotos:{},resp:{},review:null};});v.hist.push({t,txt:`Check-in dentro do raio (${dist} m${demo?', simulado':''})${fora?` — fora da data: era ${br(v.data)}`:''}`});}
  log(`Check-in em ${nomeLoja(v.lojaId)} (${dist} m${demo?', simulado no exemplo':''})`);ui.erro='';
}
function finalizar(v){
  const ed=editaveis(v), errs=[];
  ed.forEach(id=>{const f=faltaItem(v,id);if(f.length)errs.push(`${get('skus',id).nome}: falta ${f.join(', ')}`);});
  if(v.status==='Em andamento')formsGerais().forEach(f=>f.campos.forEach(c=>{if(!c.opcional&&!String(v.respostas[f.id]?.[c.id]??'').trim())errs.push(`${f.nome}: responda “${c.label}”`);}));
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
async function guardarFoto(url){
  if(!url.startsWith('data:image/svg'))url=await reduzFoto(url);
  const v=get('visitas',camTarget.v);let id;
  if(url.startsWith('data:image/svg'))id=url;else if(NV.ag){id='sb:'+NV.ag+'/'+v.id+'/'+camTarget.sku+'-'+camTarget.slot+'-'+uid()+'.jpg';FOTOS[id]=url;nvFilaFoto(id,url);}else{id='f'+uid();FOTOS[id]=url;}
  if(v&&v.skus[camTarget.sku]){v.skus[camTarget.sku].fotos[camTarget.slot]=id;}
  fecharCam();save();render();
}
$('camClose').onclick=fecharCam;$('camShot').onclick=tirarFoto;
$('camDemo').onclick=()=>{const s=get('skus',camTarget.sku);guardarFoto(fotoDemo((camTarget.slot==='antes'?'ANTES · ':'DEPOIS · ')+(s?s.nome:''),camTarget.slot==='antes'?'#7A8794':'#1F7A5A'));};
