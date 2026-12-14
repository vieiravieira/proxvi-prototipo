/* ---------- APP DO PROMOTOR: PDV → clientes → itens → item ---------- */
const SLOTS_A=['antes','antes2'],SLOTS_D=['depois','depois2'];
function formsItem(s){return S.forms.filter(f=>f.ativo&&!f.geral&&formOk(f,[s.marcaId]));}
function formsGerais(){return S.forms.filter(f=>f.ativo&&f.geral);}
function faltaItem(v,id){const s=get('skus',id),x=v.skus[id],f=[];
  if(!x||!x.tipo)return ['responder se está presente'];
  if(x.tipo==='rupt')return f;
  if(!x.linhas.length||x.linhas.some(l=>!(+l.qtd>0)))f.push('quantidade');
  SLOTS_A.concat(SLOTS_D).forEach(sl=>{if(!x.fotos[sl])f.push('foto '+(sl.startsWith('antes')?'antes':'depois'));});
  formsItem(s).forEach(fm=>fm.campos.forEach(c=>{if(!c.opcional&&!String((x.resp||{})[fm.id]?.[c.id]??'').trim())f.push(`“${c.label}”`);}));
  return [...new Set(f)];}
function slotFoto(v,id,sl,lb){const x=v.skus[id],src=x.fotos[sl]&&fotoSrc(x.fotos[sl]);
  return `<button class="slot" data-a="foto" data-sku="${id}" data-slot="${sl}">${src?`<img src="${src}" alt=""><span class="lbl">${lb} · tirar de novo</span>`:x.fotos[sl]?`<span class="lbl">${lb} · foto salva</span>`:`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>${lb}*`}</button>`;}
function campoForm(f,c,val,extra){const lb=`${esc(c.label)}${c.opcional?' <span class="muted">(opcional)</span>':'*'}`;const at=`data-b="resp" data-form="${f.id}" data-campo="${c.id}" ${extra||''}`;
  if(c.tipo==='simnao')return `<label class="f">${lb}<select ${at}><option value=""></option><option ${val==='Sim'?'selected':''}>Sim</option><option ${val==='Não'?'selected':''}>Não</option></select></label>`;
  if(c.tipo==='opcoes')return `<label class="f">${lb}<select ${at}><option value=""></option>${(c.opcoes||[]).map(o=>`<option ${val===o?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
  if(c.tipo==='numero')return `<label class="f">${lb}<input type="number" inputmode="numeric" value="${esc(val)}" ${at}></label>`;
  return `<label class="f">${lb}<textarea ${at}>${esc(val)}</textarea></label>`;}
function execCampo(v,ed,head){
  const redo=v.status==='Refazer', porCli={};
  ed.forEach(id=>{const s=get('skus',id),c=cliDaMarca(s.marcaId);if(!c)return;(porCli[c.id]=porCli[c.id]||{c,ids:[]}).ids.push(id);});
  const grupos=Object.values(porCli).sort((a,b)=>a.c.nome.localeCompare(b.c.nome));
  if(ui.exSku&&ed.includes(ui.exSku)){
    const id=ui.exSku,s=get('skus',id),x=v.skus[id],c=cliDaMarca(s.marcaId),t=totalSku(x);
    const sim=x.tipo==='disp',nao=x.tipo==='rupt';
    return `<button class="lnk" data-a="exVoltarCli">‹ ${esc(c.nome)}</button>
     <div class="card"><div class="row" style="gap:12px;flex-wrap:nowrap">${s.img?`<img src="${s.img}" alt="" style="width:64px;height:64px;object-fit:cover;border-radius:10px;border:1px solid #EAECF0">`:''}<div><strong style="font-size:18px">${esc(s.nome)}</strong><div class="muted">EAN ${esc(s.ean||'—')} · mínimo ${minX(x,s)} un.</div></div></div>
      ${redo&&x.review?.obs?`<div class="err" style="font-size:13px">Reprovado: ${esc(x.review.obs)}</div>`:''}
      <strong style="font-size:17px;margin-top:6px">Está presente no PDV?</strong>
      <div class="seg"><button class="d ${sim?'on':''}" data-a="tipo" data-sku="${id}" data-v="disp">Sim</button><button class="r ${nao?'on':''}" data-a="tipo" data-sku="${id}" data-v="rupt">Não</button></div></div>
     ${nao?`<div class="card"><p class="muted">O item fica registrado como <strong>ausente (ruptura)</strong>.</p>${msgs()}<button class="btn big" data-a="exSalvarItem" data-sku="${id}">Enviar pesquisa</button></div>`:''}
     ${sim?`<div class="card"><h3 style="font-size:16px">1. Fotos ANTES</h3><div class="row" style="flex-wrap:nowrap">${slotFoto(v,id,'antes','Antes 1')}${slotFoto(v,id,'antes2','Antes 2')}</div></div>
      <div class="card"><h3 style="font-size:16px">2. Quantidade na gôndola</h3>
       ${x.linhas.map((l,i)=>`<div class="linha"><label class="f" style="font-size:12px">Quantidade*<input type="number" min="1" inputmode="numeric" value="${esc(l.qtd)}" data-b="ln" data-sku="${id}" data-i="${i}" data-k="qtd"></label><label class="f" style="font-size:12px">Validade<input type="date" value="${esc(l.val)}" data-b="ln" data-sku="${id}" data-i="${i}" data-k="val"></label><label class="f" style="font-size:12px">Lote<input value="${esc(l.lote)}" data-b="ln" data-sku="${id}" data-i="${i}" data-k="lote"></label>${x.linhas.length>1?`<button class="lnk" style="padding-top:18px" data-a="rmLinha" data-sku="${id}" data-i="${i}">remover</button>`:''}</div>`).join('')}
       <div class="row between"><button class="lnk" data-a="addLinha" data-sku="${id}">+ Outra validade</button><strong id="tot-${id}">Total: ${t} un.</strong></div><span id="sit-${id}">${situacao(x,s)}</span></div>
      ${formsItem(s).map((f,k)=>`<div class="card"><h3 style="font-size:16px">${k===0?'3. ':''}${esc(f.nome)}</h3>${f.campos.map(cp=>campoForm(f,cp,(x.resp||{})[f.id]?.[cp.id]??'',`data-sku="${id}"`)).join('')}</div>`).join('')}
      <div class="card"><h3 style="font-size:16px">${formsItem(s).length?'4':'3'}. Fotos DEPOIS</h3><div class="row" style="flex-wrap:nowrap">${slotFoto(v,id,'depois','Depois 1')}${slotFoto(v,id,'depois2','Depois 2')}</div></div>
      <div class="card">${msgs()}<button class="btn big" data-a="exSalvarItem" data-sku="${id}">Salvar item</button></div>`:''}`;
  }
  if(ui.exCli&&porCli[ui.exCli]){const g=porCli[ui.exCli];
    return `<button class="lnk" data-a="exVoltarPdv">‹ ${esc(nomeLoja(v.lojaId))}</button>
     <div class="card"><div class="row between"><h2 style="font-size:20px">${esc(g.c.nome)}</h2><span class="muted">${g.ids.filter(i=>!faltaItem(v,i).length).length} de ${g.ids.length}</span></div>
     ${g.ids.map(id=>{const s=get('skus',id),x=v.skus[id],ok=!faltaItem(v,id).length;
      return `<button class="mitem mrow" data-a="exItem" data-id="${id}" style="width:100%;box-sizing:border-box;display:flex;align-items:center;gap:12px">${s.img?`<img src="${s.img}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px">`:'<span class="ini" style="background:#F2F4F7;color:#98A2B3;font-size:10px">sem foto</span>'}<span style="flex:1;text-align:left"><strong>${esc(s.nome)}</strong><span class="muted" style="display:block;font-size:13px">${!x.tipo?'A fazer':x.tipo==='rupt'?'Não está no PDV':ok?`Presente · ${totalSku(x)} un.`:'Incompleto'}</span></span><span style="font-size:20px;color:${ok?'#067647':'#98A2B3'}">${ok?'✓':'›'}</span></button>`;}).join('')}</div>`;
  }
  const tudo=ed.every(i=>!faltaItem(v,i).length);
  const gerais=redo?[]:formsGerais();
  return head+(redo?'<div class="okmsg">Novo check-in feito. Refaça só os itens reprovados, com fotos novas.</div>':'')+
   `<div class="card"><h3 style="font-size:16px">Clientes neste PDV</h3>${grupos.map(g=>{const n=g.ids.filter(i=>!faltaItem(v,i).length).length,ok=n===g.ids.length;
     return `<button class="mitem mrow" data-a="exCli" data-id="${g.c.id}" style="width:100%;box-sizing:border-box;display:flex;align-items:center;gap:12px">${ini(g.c.nome)}<span style="flex:1;text-align:left"><strong>${esc(g.c.nome)}</strong><span class="muted" style="display:block;font-size:13px">${n} de ${g.ids.length} itens</span></span><span style="font-size:20px;color:${ok?'#067647':'#98A2B3'}">${ok?'✓':'›'}</span></button>`;}).join('')||'<p class="muted">Nenhum item para conferir neste PDV.</p>'}</div>
   ${gerais.map(f=>`<div class="card"><h3 style="font-size:16px">${esc(f.nome)}</h3>${f.campos.map(c=>campoForm(f,c,v.respostas[f.id]?.[c.id]??'')).join('')}</div>`).join('')}
   <div class="card">${msgs()}<button class="btn big" data-a="finalizar" ${tudo?'':'style="opacity:.55"'}>Finalizar visita</button><p class="muted">${tudo?'Depois de finalizar, a visita fica travada e vai para o gestor aprovar.':'Termine todos os itens de todos os clientes para finalizar.'}</p></div>`;
}
/* fotos: reduz o tamanho e envia para a nuvem */
function reduzFoto(url){return new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',0.8));};im.onerror=()=>res(url);im.src=url;});}
