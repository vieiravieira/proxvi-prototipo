/* ---------- CADASTRO › MARCA (assistente em 3 etapas) ---------- */
function telaMarca(){
  if(ui.wz)return telaMarcaWz();
  const q=(ui.mkQ||'').toLowerCase();
  const ms=S.marcas.filter(m=>(ui.mkSt==='todas'||(ui.mkSt==='inativas'?!m.ativo:m.ativo))&&(!q||(m.nome+' '+nomeMarca(m.id)).toLowerCase().includes(q))).sort((a,b)=>a.nome.localeCompare(b.nome));
  const ativas=S.marcas.filter(m=>m.ativo), pdvs=new Set(ativas.flatMap(m=>m.lojas||[])), prods=S.skus.filter(s=>s.ativo&&ativas.some(m=>m.id===s.marcaId));
  const kpi=(n,lb,ic)=>`<div class="kpic"><span class="kpii">${ic}</span><div><b>${String(n).padStart(2,'0')}</b><span>${lb}</span></div></div>`;
  return `<section class="col" style="flex-basis:100%;gap:18px">
   <div class="row between"><div><h1>Marcas</h1><p class="muted" style="font-size:16px;margin-top:6px">Cadastre a marca e os produtos dela. Os PDVs onde ela é atendida você vincula em Cadastro › PDV.</p></div><button class="btn" data-a="wzNovo">+ Nova marca</button></div>${msgs()}
   <div class="kpis3">${kpi(ativas.length,'Marcas ativas',ICO_TAG)}${kpi(prods.length,'Produtos cadastrados',ICO_BOX)}${kpi(pdvs.size,'PDVs atendidos',ICO_PDV)}</div>
   <div class="card" style="padding:0;gap:0"><div class="row" style="padding:16px 20px;border-bottom:1px solid #EAECF0"><input placeholder="Buscar marca ou cliente" value="${esc(ui.mkQ||'')}" data-a="mkQ" style="flex:3 1 260px;width:auto" aria-label="Buscar marca">
    <select data-a="mkSt" style="flex:1 1 150px;width:auto" aria-label="Situação"><option value="ativas" ${ui.mkSt!=='inativas'&&ui.mkSt!=='todas'?'selected':''}>Ativas</option><option value="inativas" ${ui.mkSt==='inativas'?'selected':''}>Inativas</option><option value="todas" ${ui.mkSt==='todas'?'selected':''}>Todas</option></select></div>
    <div class="tbl"><table><thead><tr><th>Marca</th><th>Cliente</th><th>Produtos</th><th>PDVs</th><th>Situação</th><th></th></tr></thead><tbody>
    ${ms.map(m=>{const sk=S.skus.filter(s=>s.ativo&&s.marcaId===m.id),ls=S.lojas.filter(l=>(m.lojas||[]).includes(l.id));
      return `<tr class="click ${m.ativo?'':'off'}" data-a="wzAbrir" data-id="${m.id}"><td><span style="display:flex;align-items:center;gap:12px">${ini(m.nome)}<strong>${esc(m.nome)}</strong></span></td><td>${esc(nomeMarca(m.id))}</td>
       <td>${sk.length?`<span class="tipn" tabindex="0" data-tip="${esc(JSON.stringify({t:'Produtos',i:sk.map(s=>s.nome)}))}">${sk.length}</span>`:'<span class="muted">0</span>'}</td>
       <td>${ls.length?`<span class="tipn" tabindex="0" data-tip="${esc(JSON.stringify({t:'PDVs',i:ls.map(l=>l.nome+' · '+l.cidade)}))}">${ls.length}</span>`:'<span class="muted">0</span>'}</td>
       <td>${st(m.ativo,'Ativa','Inativa')}</td><td style="text-align:right;color:#98A2B3;font-size:20px">›</td></tr>`;}).join('')||'<tr><td colspan="6" class="muted">Nenhuma marca encontrada.</td></tr>'}
    </tbody></table></div></div></section>`;
}
const ICO_TAG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>';
const ICO_BOX='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8"/></svg>';
function telaMarcaWz(){
  const w=ui.wz, d=ui.wzd||{}, m=get('marcas',w.id), P=w.passo;
  const passos=[['Marca'],['Produtos']];
  const topo=`<div class="wzsteps">${passos.map(([t],i)=>{const n=i+1,on=n===P,ok=n<P||(m&&n!==P);return `<button type="button" class="wzs ${on?'on':''} ${ok&&!on?'ok':''}" ${m?`data-a="wzIr" data-k="${n}"`:'disabled'}><span>${n<P?'✓':n}</span>${t}</button>`;}).join('<span class="wzline"></span>')}</div>`;
  let corpo='';
  if(P===1){
    corpo=`<h2>Qual é a marca?</h2>
     <label class="f">Nome da marca<input data-wz="nome" value="${esc(d.nome||'')}" placeholder="ex.: Opa Bier" autofocus></label>
     ${m?`<button class="lnk" style="align-self:flex-start;color:#B42318" data-a="marcaAtivo" data-id="${m.id}">${m.ativo?'Inativar esta marca':'Reativar esta marca'}</button>`:''}`;
  } else if(P===2){
    const sk=S.skus.filter(s=>s.marcaId===m.id);
    const thumb=x=>x.img?`<img src="${x.img}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #EAECF0">`:`<span class="ini" style="background:#F2F4F7;color:#667085;width:44px;height:44px">${ICO_BOX}</span>`;
    corpo=`<div class="row between"><h2>Produtos de ${esc(nomeMarca(m.id))}</h2><button class="btn" data-a="itemNovo" data-m="${m.id}">+ Cadastrar produto</button></div>
     <div class="tbl" style="border:1px solid #EAECF0;border-radius:10px"><table><thead><tr><th></th><th>Produto</th><th>Estoque mínimo</th><th></th></tr></thead><tbody>${sk.map(s=>`<tr class="${s.ativo?'':'off'}"><td style="width:60px">${thumb(s)}</td><td><strong>${esc(s.nome)}</strong><div class="muted">${s.cat?esc(s.cat)+' · ':''}EAN ${esc(s.ean||'—')}${s.dun?' · DUN '+esc(s.dun):''}</div></td><td style="width:170px"><input type="number" min="0" value="${s.min}" data-b="skuMin" data-id="${s.id}" style="width:80px;height:40px" aria-label="Estoque mínimo"> un.</td><td style="width:150px;white-space:nowrap"><button class="lnk" data-a="itemEditar" data-id="${s.id}">editar</button> · <button class="lnk" style="color:#B42318" data-a="skuAtivo" data-id="${s.id}">${s.ativo?'inativar':'reativar'}</button></td></tr>`).join('')||'<tr><td colspan="4" class="muted" style="padding:28px;text-align:center">Nenhum produto ainda. Clique em “+ Cadastrar produto”.</td></tr>'}</tbody></table></div>
     <p class="muted">Estoque mínimo: se o promotor contar menos que isso, vira Ruptura.</p>`;
  } else {
    const skA=S.skus.filter(s=>s.ativo&&s.marcaId===m.id), q=(ui.lojaQ||'').toLowerCase();
    const todas=S.lojas.filter(l=>l.ativo||(m.lojas||[]).includes(l.id)), vis=todas.filter(l=>!q||(l.nome+' '+l.rede+' '+l.cidade).toLowerCase().includes(q));
    const nl=ui.nl||{}, inp=(k,lb,extra)=>`<label class="f" style="flex:1 1 200px">${lb}<input data-nl="${k}" value="${esc(nl[k]??(k==='raio'?'150':''))}" ${extra||''}></label>`;
    const linha=l=>{const tem=(m.lojas||[]).includes(l.id),ex=S.mix[l.id]||[],ov=S.minLoja[l.id]||{},v=skA.filter(s=>!ex.includes(s.id)).length,ab=tem&&ui.wzPdv===l.id;
      return `<div style="border:1px solid ${tem?'#0B6E4F':'#EAECF0'};border-radius:10px;background:${tem?'#F6FBF8':'#fff'}"><div class="row" style="padding:10px 14px;gap:12px"><label class="chk" style="flex:1 1 260px;gap:12px;cursor:pointer"><input type="checkbox" data-a="marcaPdv" data-m="${m.id}" data-id="${l.id}" ${tem?'checked':''}><span><strong>${esc(l.nome)}</strong> <span class="muted">· ${esc(l.rede)} · ${esc(l.cidade)}</span></span></label>
       ${tem?`<span style="font-size:14px;color:#475467"><strong style="color:#101828">${v}</strong> de ${skA.length} produtos</span><button class="btn ghost" style="min-height:38px" data-a="wzPdv" data-id="${l.id}">${ab?'Fechar ▴':'Ajustar ▾'}</button>`:''}</div>
       ${ab?`<div style="border-top:1px solid #EAECF0;padding:10px 14px;display:flex;flex-direction:column;gap:6px;background:#fff;border-radius:0 0 10px 10px"><span class="muted">O que este PDV vende e o estoque mínimo daqui:</span>${skA.map(s=>{const t=!ex.includes(s.id),o=ov[s.id];return `<div class="row" style="gap:12px"><button class="pill ${t?'ok':'gray'}" style="border:0;cursor:pointer;min-width:110px" data-a="mixToggle" data-id="${s.id}">${t?'Vende':'Não vende'}</button><span style="flex:1 1 200px;${t?'':'color:#667085'}">${esc(s.nome)}</span>${t?`<label style="display:flex;align-items:center;gap:6px;font-size:14px">Mín. aqui <input type="number" min="0" value="${o!=null?o:s.min}" data-b="minLoja" data-id="${s.id}" style="width:76px;height:38px"></label>${o!=null?'<span class="pill warn">só aqui</span>':''}`:''}</div>`;}).join('')}</div>`:''}</div>`;};
    corpo=`<h2>Em quais PDVs a ${esc(m.nome)} é atendida?</h2>
     ${skA.length?'':'<div class="err">Cadastre pelo menos um produto antes (etapa 2).</div>'}
     <div class="row"><input placeholder="Buscar PDV, rede ou cidade" value="${esc(ui.lojaQ||'')}" data-a="lojaQ" style="flex:1 1 280px;width:auto" aria-label="Buscar PDV"><label class="chk" style="font-weight:600"><input type="checkbox" data-a="marcaPdvAll" data-m="${m.id}" ${todas.length&&todas.every(l=>(m.lojas||[]).includes(l.id))?'checked':''}>Marcar todos</label></div>
     <div style="display:flex;flex-direction:column;gap:8px">${vis.map(linha).join('')||'<p class="muted">Nenhum PDV encontrado.</p>'}</div>
     ${ui.novaMerc?`<div style="border:1px solid #0B6E4F;border-radius:10px;padding:14px;display:flex;flex-direction:column;gap:10px"><strong>Cadastrar PDV novo</strong>
       <div class="row">${inp('nome','Nome do PDV')}${inp('rede','Rede / bandeira')}</div>
       <div class="row">${inp('cidade','Cidade')}<label class="f" style="flex:0 1 110px">UF<input data-nl="uf" maxlength="2" value="${esc(nl.uf||'')}" style="text-transform:uppercase"></label>${inp('raio','Raio do check-in (m)','type="number" min="30"')}</div>
       <div class="row" style="align-items:flex-end">${inp('lat','Latitude','id="lojaLat"')}${inp('lng','Longitude','id="lojaLng"')}<button type="button" class="btn ghost" data-a="minhaPos">Usar minha localização</button></div><span id="geoMsg" class="muted"></span>
       <div class="row"><button class="btn" data-a="salvarMercSolo">Salvar e marcar este PDV</button><button class="lnk" data-a="novaMercTog">cancelar</button></div></div>`
      :`<span style="font-size:15px;color:#475467">O PDV não está na lista? <button class="lnk" data-a="novaMercTog">Cadastrar PDV novo</button></span>`}
     <p class="muted">Ao marcar um PDV, todos os produtos entram como “vende”. Use “Ajustar” para desmarcar o que aquele PDV não vende.</p>`;
  }
  return `<section class="col" style="flex-basis:100%;gap:18px;max-width:980px">
   <button class="lnk" style="align-self:flex-start;font-size:16px" data-a="wzFechar">‹ Voltar para ${esc((get('clientes',ui.cliOpen)||{}).nome||'o cliente')}</button>
   <div><h1>${ui.cliOpen&&m?'Produtos':m?esc(m.nome):'Nova marca'}</h1>${m?`<p class="muted" style="font-size:16px;margin-top:4px">${esc(nomeMarca(m.id))}</p>`:''}</div>
   ${ui.cliOpen?'':topo}${msgs()}
   <div class="card wzbox" style="gap:16px;padding:24px">${corpo}</div>
   <div class="row between"><span>${P>1&&!ui.cliOpen?`<button class="btn ghost" data-a="wzVoltar">‹ Voltar</button>`:''}</span><button class="btn" data-a="${P<2?'wzProx':'wzFim'}">${P<2?'Próximo ›':'Concluir'}</button></div>
   ${ui.itemModal?modalItem(get('clientes',ui.cliSel)):''}</section>`;
}

/* ---------- CADASTRO › PERGUNTAS DA VISITA ---------- */
function valePara(f){if(f.geral)return 'Todas as visitas';const ms=S.marcas.filter(m=>(f.marcas||[]).includes(m.id)||m.formId===f.id);return ms.length?ms.map(m=>`<span class="tag">${esc(nomeMarca(m.id))}</span>`).join(''):'<span class="muted">Nenhum cliente ainda</span>';}
function telaPerguntas(){
  const fe=ui.formEd;
  if(fe)return `<section class="col" style="flex-basis:100%;gap:18px;max-width:820px"><button class="lnk" style="align-self:flex-start;font-size:16px" data-a="cancelForm">‹ Voltar para Forms</button>
   <h1>${fe.id?esc(fe.nome||'Editar forms'):'Novo forms'}</h1>${msgs()}
   <div class="card" style="gap:14px;padding:24px">
    <label class="f">Nome<input data-fe="nome" value="${esc(fe.nome)}" placeholder="ex.: Posicionamento na gôndola"></label>
    <strong style="font-size:16px;margin-top:6px">Perguntas</strong>
    ${fe.campos.map((c,i)=>`<div style="border:1px solid #EAECF0;border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;background:#FAFBFA">
      <div class="row between"><strong style="font-size:14px;color:#475467">Pergunta ${i+1}</strong><button class="lnk" style="color:#B42318" data-a="rmCampo" data-i="${i}">remover</button></div>
      <input data-fe="campo:${i}:label" value="${esc(c.label)}" placeholder="Escreva a pergunta" aria-label="Pergunta">
      <div class="row"><label class="f" style="flex:1 1 200px">Tipo de resposta<select data-fe="campo:${i}:tipo">${Object.entries(TIPOS).map(([k,t])=>`<option value="${k}" ${c.tipo===k?'selected':''}>${t}</option>`).join('')}</select></label>
      <label class="chk" style="align-self:flex-end"><input type="checkbox" data-fe="campo:${i}:opcional" ${c.opcional?'checked':''}>Resposta opcional</label></div>
      ${c.tipo==='opcoes'?`<input data-fe="campo:${i}:opcoes" value="${esc((c.opcoes||[]).join(', '))}" placeholder="Opções separadas por vírgula" aria-label="Opções">`:''}</div>`).join('')}
    <button class="btn ghost" style="align-self:flex-start" data-a="addCampo">+ Adicionar pergunta</button>
    <strong style="font-size:16px;margin-top:6px">Vale para</strong>
    <label class="chk"><input type="radio" name="vale" data-fe="vale" value="todas" ${fe.geral?'checked':''}>Todas as visitas (qualquer cliente)</label>
    <label class="chk"><input type="radio" name="vale" data-fe="vale" value="marcas" ${fe.geral?'':'checked'}>Só nas visitas destes clientes:</label>
    ${fe.geral?'':`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:4px 16px;padding-left:28px">${S.marcas.filter(m=>m.ativo).map(m=>`<label class="chk"><input type="checkbox" data-fe="mk:${m.id}" ${(fe.marcas||[]).includes(m.id)?'checked':''}>${esc(nomeMarca(m.id))}</label>`).join('')}</div>`}
   </div>
   <div class="row"><button class="btn" data-a="salvarForm">Salvar forms</button><button class="lnk" data-a="cancelForm">cancelar</button>${fe.id?`<span style="flex:1"></span><button class="lnk" style="color:#B42318" data-a="formAtivo" data-id="${fe.id}">${get('forms',fe.id).ativo?'inativar':'reativar'}</button>`:''}</div></section>`;
  return `<section class="col" style="flex-basis:100%;gap:18px">
   <div class="row between"><div><h1>Forms</h1><p class="muted" style="font-size:16px;margin-top:6px">O que o promotor responde no celular durante a visita, além de contar os produtos e tirar as fotos.</p></div><button class="btn" data-a="novoForm">+ Novo forms</button></div>${msgs()}
   <div class="card" style="padding:0"><div class="tbl"><table><thead><tr><th>Nome</th><th>Vale para</th><th>Perguntas</th><th>Situação</th><th></th></tr></thead><tbody>
   ${S.forms.map(f=>`<tr class="click ${f.ativo?'':'off'}" data-a="editForm" data-id="${f.id}"><td><strong>${esc(f.nome)}</strong></td><td style="white-space:normal">${valePara(f)}</td><td>${f.campos.length}</td><td>${st(f.ativo)}</td><td style="text-align:right;color:#98A2B3;font-size:20px">›</td></tr>`).join('')||'<tr><td colspan="5" class="muted">Nenhuma pergunta criada.</td></tr>'}
   </tbody></table></div></div></section>`;
}
