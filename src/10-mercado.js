/* ---------- CADASTRO › MERCADO ---------- */
function telaMercado(){
  const L=get('lojas',ui.mercOpen);
  if(L)return telaMercadoFicha(L);
  const q=(ui.mercQ||'').toLowerCase();
  const ls=S.lojas.filter(l=>(ui.mercSt==='todos'||(ui.mercSt==='inativos'?!l.ativo:l.ativo))&&(!q||(l.nome+' '+l.rede+' '+l.cidade).toLowerCase().includes(q))).sort((a,b)=>a.nome.localeCompare(b.nome));
  const tip=(tit,arr)=>arr.length?`<span class="tipn" tabindex="0" data-tip="${esc(JSON.stringify({t:tit,i:arr}))}">${arr.length}</span>`:'<span class="muted">0</span>';
  const nl=ui.nl||{}, inp=(k,lb,extra)=>`<label class="f" style="flex:1 1 200px">${lb}<input data-nl="${k}" value="${esc(nl[k]??(k==='raio'?'150':''))}" ${extra||''}></label>`;
  return `<section class="col" style="flex-basis:100%;gap:16px">
   <div class="row between"><div><h1 style="font-size:28px">PDVs</h1><p style="margin:6px 0 0;font-size:17px;color:#475467">Clique num PDV para ver as marcas atendidas nele e vincular novas.</p></div>${ui.novaMerc?'':'<button class="btn" data-a="novaMercTog">+ Cadastrar PDV</button>'}</div>${msgs()}
   ${ui.novaMerc?`<div class="card" style="border:2px solid #0B6E4F"><h2 style="font-size:20px">Cadastrar PDV</h2>
     <div class="row">${inp('nome','Nome do PDV')}${inp('rede','Rede / bandeira')}</div>
     <div class="row">${inp('cidade','Cidade')}<label class="f" style="flex:0 1 110px">UF<input data-nl="uf" maxlength="2" value="${esc(nl.uf||'')}" style="text-transform:uppercase"></label>${inp('raio','Raio do check-in (m)','type="number" min="30"')}</div>
     <div class="row" style="align-items:flex-end">${inp('lat','Latitude','id="lojaLat"')}${inp('lng','Longitude','id="lojaLng"')}<button type="button" class="btn ghost" data-a="minhaPos">Usar minha localização</button></div><span id="geoMsg" class="muted"></span>
     <div class="row"><button class="btn" data-a="salvarMercSolo">Salvar PDV</button><button class="lnk" data-a="novaMercTog">cancelar</button></div></div>`:''}
   <div class="card"><div class="row" style="align-items:flex-end"><label class="f" style="flex:2 1 260px">Buscar PDV<input placeholder="Nome, rede ou cidade" value="${esc(ui.mercQ||'')}" data-a="mercQ"></label>
    <label class="f" style="flex:1 1 140px">Situação<select data-a="mercSt"><option value="ativos" ${ui.mercSt!=='inativos'&&ui.mercSt!=='todos'?'selected':''}>Ativos</option><option value="inativos" ${ui.mercSt==='inativos'?'selected':''}>Inativos</option><option value="todos" ${ui.mercSt==='todos'?'selected':''}>Todos</option></select></label></div></div>
   <div class="card" style="padding:0"><div class="tbl"><table><thead><tr><th>PDV</th><th>Rede</th><th>Cidade</th><th>Raio</th><th>Marcas atendidas</th><th>Situação</th></tr></thead><tbody>
   ${ls.map(l=>{const cs=S.marcas.filter(m=>(m.lojas||[]).includes(l.id)).map(m=>({nome:m.nome+' · '+nomeMarca(m.id)}));return `<tr class="click ${l.ativo?'':'off'}" data-a="mercAbrir" data-id="${l.id}"><td><strong>${esc(l.nome)}</strong></td><td>${esc(l.rede)}</td><td>${esc(l.cidade)}</td><td>${l.raio} m</td><td>${(()=>{const mm=S.marcas.filter(m=>(m.lojas||[]).includes(l.id));return mm.length?`<span style="display:flex;gap:6px;align-items:center">${mm.slice(0,4).map(m=>ini(m.nome)).join('')}${mm.length>4?`<span class="muted">+${mm.length-4}</span>`:''}</span>`:'<span class="muted">Nenhuma</span>';})()}</td><td>${st(l.ativo,'Ativo','Inativo')}</td></tr>`;}).join('')||'<tr><td colspan="6" class="muted">Nenhum PDV encontrado.</td></tr>'}
   </tbody></table></div></div></section>`;
}
function telaMercadoFicha(L){
  const nl=ui.nl||{}, inp=(k,lb,extra)=>`<label class="f" style="flex:1 1 200px">${lb}<input data-nl="${k}" value="${esc(nl[k]??'')}" ${extra||''}></label>`;
  const cls=S.marcas.filter(m=>(m.lojas||[]).includes(L.id)), outros=S.marcas.filter(m=>m.ativo&&!(m.lojas||[]).includes(L.id));
  const ex=S.mix[L.id]||[], ov=S.minLoja[L.id]||{};
  const linhaMarca=c=>{const cats=[c],sk=S.skus.filter(x=>x.ativo&&x.marcaId===c.id),vende=sk.filter(x=>!ex.includes(x.id)),open=ui.mercCli===c.id;
    return `<div style="border:1px solid ${open?'#0B6E4F':'#EAECF0'};border-radius:12px;overflow:hidden"><div class="row" style="padding:12px 16px;gap:12px">${ini(c.nome)}<div style="flex:1 1 240px"><strong style="font-size:17px">${esc(c.nome)}</strong> <span class="muted">· ${esc(nomeMarca(c.id))}</span><div class="muted"><strong style="color:#101828">${vende.length}</strong> de ${sk.length} produtos vendidos neste PDV</div></div>
     <button class="btn ${open?'':'ghost'}" data-a="mercCli" data-id="${c.id}">${open?'Fechar produtos':'Produtos neste PDV'}</button><button class="btn ghost" data-a="carAbrir" data-id="${c.clienteId}" data-m="${c.id}">Editar marca</button><button class="lnk" style="color:#B42318" data-a="mercDesvincular" data-id="${c.id}">desvincular</button></div>
     ${open?`<div style="border-top:1px solid #EAECF0;padding:12px 16px;display:flex;flex-direction:column;gap:8px;background:#F9FAFB">${cats.map(m=>`<div class="row between"><strong>Produtos</strong><span class="row"><button class="lnk" data-a="catTudo" data-id="${m.id}" data-v="1">vende tudo</button><button class="lnk" data-a="catTudo" data-id="${m.id}" data-v="0">não vende nada</button></span></div>
      ${sk.filter(x=>x.marcaId===m.id).map(x=>{const tem=!ex.includes(x.id),o=ov[x.id];return `<div class="row" style="gap:12px"><button class="pill ${tem?'ok':'gray'}" style="border:0;cursor:pointer;font-size:14px;padding:8px 12px;min-width:110px" data-a="mixToggle" data-id="${x.id}">${tem?'✓ Vende':'Não vende'}</button><span style="flex:1 1 200px;${tem?'':'color:#667085'}">${esc(x.nome)}</span>${tem?`<label style="display:flex;align-items:center;gap:6px;font-size:14px">Mín. aqui <input type="number" min="0" value="${o!=null?o:x.min}" data-b="minLoja" data-id="${x.id}" style="width:72px;height:36px"></label>${o!=null?'<span class="pill warn">só aqui</span>':''}`:''}</div>`;}).join('')}`).join('')||'<p class="muted">Esta marca ainda não tem produtos cadastrados.</p>'}</div>`:''}</div>`;};
  return `<section class="col" style="flex-basis:100%;gap:16px">
   <button class="lnk" style="font-size:17px;align-self:flex-start" data-a="mercVoltar">‹ PDVs</button>
   <div class="row between"><h1 style="font-size:28px">${esc(L.nome)} ${L.ativo?'':'<span class="pill gray">Inativo</span>'}</h1><button class="lnk" style="color:#B42318" data-a="lojaAtivo" data-id="${L.id}">${L.ativo?'Inativar PDV':'Reativar PDV'}</button></div>${msgs()}
   <div class="card"><h2 style="font-size:20px">Dados do PDV</h2>
    <div class="row">${inp('nome','Nome do PDV')}${inp('rede','Rede / bandeira')}</div>
    <div class="row">${inp('cidade','Cidade')}<label class="f" style="flex:0 1 110px">UF<input data-nl="uf" maxlength="2" value="${esc(nl.uf||'')}" style="text-transform:uppercase"></label>${inp('raio','Raio do check-in (m)','type="number" min="30"')}</div>
    <div class="row" style="align-items:flex-end">${inp('lat','Latitude','id="lojaLat"')}${inp('lng','Longitude','id="lojaLng"')}<button type="button" class="btn ghost" data-a="minhaPos">Usar minha localização</button></div><span id="geoMsg" class="muted"></span>
    <div><button class="btn" data-a="salvarDadosMerc">Salvar dados do PDV</button></div></div>
   <div class="card"><div class="row between"><h2 style="font-size:20px">Marcas atendidas neste PDV (${cls.length})</h2></div>
    ${cls.map(linhaMarca).join('')||'<p class="muted">Nenhuma marca atendida neste PDV ainda.</p>'}
    <div style="border-top:1px solid #EAECF0;padding-top:12px;display:flex;flex-direction:column;gap:10px">
     ${outros.length?`<div class="row" style="align-items:flex-end"><label class="f" style="flex:1 1 260px">Vincular marca já cadastrada<select id="mercVinc"><option value="">Escolha…</option>${outros.map(c=>`<option value="${c.id}">${esc(c.nome)} · ${esc(nomeMarca(c.id))}</option>`).join('')}</select></label><button class="btn ghost" data-a="mercVincular">Vincular</button></div>`:''}
     <div class="row" style="align-items:flex-end"><label class="f" style="flex:1 1 260px">Cliente novo, ainda não cadastrado (cria o cliente e a marca com o mesmo nome)<input id="mercNovaMarca" placeholder="Nome do cliente / marca"></label><button class="btn ghost" data-a="mercNovaMarca">Cadastrar e vincular</button></div>
     <p class="muted">Ao vincular, a marca começa vendendo todos os produtos dela neste PDV. Ajuste em "Produtos neste PDV".</p></div></div>
   ${ui.confMerc2?modalConfMerc2(L,cls):''}</section>`;
}
function modalConfMerc2(L,cls){
  return `<div class="ov" style="align-items:flex-start;overflow:auto"><div class="card" role="dialog" aria-label="Confirmar alteração do PDV" style="width:100%;max-width:560px;margin:60px auto;gap:14px">
   <div style="display:flex;gap:12px;align-items:flex-start"><span class="insic warn" style="flex:none">!</span><div><h2 style="font-size:20px">Essa alteração vale para todas as marcas deste PDV</h2><p class="muted" style="margin-top:4px">${esc(L.nome)} atende ${cls.length} marcas. Os dados novos aparecem para todas elas.</p></div></div>
   <div style="border:1px solid #EAECF0;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:6px"><strong style="font-size:13px;color:#475467;text-transform:uppercase;letter-spacing:.04em">Marcas vinculadas</strong>${cls.map(c=>`<div style="font-size:15px">• ${esc(c.nome)} · ${esc(nomeMarca(c.id))}</div>`).join('')}</div>
   <div class="row"><button class="btn" data-a="salvarDadosMercOk">Sim, alterar para todas</button><button class="btn ghost" data-a="confMerc2Fechar">Voltar e revisar</button></div></div></div>`;
}
function lerNlDeLoja(l){const cid=(l.cidade||'').split('/');return {nome:l.nome,rede:l.rede,cidade:cid[0],uf:l.uf||cid[1]||'',raio:String(l.raio),lat:String(l.lat),lng:String(l.lng)};}
function validaNl(n){const req=['nome','rede','cidade','uf','raio','lat','lng'];const falta=req.filter(k=>!String(n[k]||'').trim());if(falta.length)return 'Preencha: '+falta.map(k=>({nome:'nome',rede:'rede/bandeira',cidade:'cidade',uf:'UF',raio:'raio',lat:'latitude',lng:'longitude'}[k])).join(', ')+'.';
  const la=parseFloat(String(n.lat).replace(',','.')),ln=parseFloat(String(n.lng).replace(',','.'));if(!isFinite(la)||!isFinite(ln)||Math.abs(la)>90||Math.abs(ln)>180)return 'Latitude/longitude inválidas.';return '';}
function aplicaNl(l,n){const uf=String(n.uf).trim().toUpperCase();Object.assign(l,{nome:n.nome.trim(),rede:n.rede.trim(),cidade:`${n.cidade.trim()}/${uf}`,uf,lat:parseFloat(String(n.lat).replace(',','.')),lng:parseFloat(String(n.lng).replace(',','.')),raio:+n.raio||150});}

/* ---------- CADASTRO › PDVs: PDV → clientes → itens ---------- */
function telaPdvs(){
  const q=(ui.pdvQ||'').toLowerCase(), op=ui.pdvOpen||{}, cls=S.clientes.filter(c=>c.ativo);
  const ls=S.lojas.filter(l=>(ui.pdvSt==='inativos'?!l.ativo:l.ativo)&&(!q||(l.nome+' '+l.rede+' '+l.cidade).toLowerCase().includes(q))).sort((a,b)=>a.nome.localeCompare(b.nome));
  const nl=ui.nl||{}, inp=(k,lb,extra)=>`<label class="f" style="flex:1 1 180px">${lb}<input data-nl="${k}" value="${esc(nl[k]??(k==='raio'?'150':''))}" ${extra||''}></label>`;
  const novo=ui.novaMerc?`<div class="addbox"><strong>Cadastrar PDV</strong>
     <div class="row">${inp('nome','Nome do PDV')}${inp('rede','Rede / bandeira')}</div>
     <div class="row">${inp('cidade','Cidade')}<label class="f" style="flex:0 1 100px">UF<input data-nl="uf" maxlength="2" value="${esc(nl.uf||'')}" style="text-transform:uppercase"></label>${inp('raio','Raio do check-in (m)','type="number" min="30"')}</div>
     <div class="row" style="align-items:flex-end">${inp('lat','Latitude','id="lojaLat"')}${inp('lng','Longitude','id="lojaLng"')}<button type="button" class="btn ghost" data-a="minhaPos">Usar minha localização</button></div><span id="geoMsg" class="muted"></span>
     <div class="row"><button class="btn" data-a="pdvSalvar">Salvar PDV</button><button class="lnk" data-a="novaMercTog">cancelar</button></div></div>`:'';
  const bloco=l=>{const ab=!!op[l.id],ex=S.mix[l.id]||[],ov=S.minLoja[l.id]||{};
    const dentro=cls.filter(c=>(marcaDoCli(c.id).lojas||[]).includes(l.id)), fora=cls.filter(c=>!dentro.includes(c));
    const linhaC=c=>{const m=marcaDoCli(c.id),sk=S.skus.filter(s=>s.marcaId===m.id),n=sk.filter(s=>s.ativo&&!ex.includes(s.id)).length,k=l.id+'|'+c.id,aj=ui.aj===k;
      const item=s=>{const off=!s.ativo,offL=s.ativo&&ex.includes(s.id),o=ov[s.id];
        return `<div class="ajit ${off||offL?'off':''}">${s.img?`<img src="${s.img}" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:8px;border:1px solid #EAECF0;flex:none">`:`<span class="ini" style="background:#F2F4F7;color:#98A2B3;width:48px;height:48px;font-size:10px;font-weight:500">sem foto</span>`}<span style="flex:1 1 240px"><strong>${esc(s.nome)}</strong><span class="muted" style="display:block;font-size:13px">EAN ${esc(s.ean||'—')}${s.cat?' · '+esc(s.cat):''}</span>${off?' <span class="pill gray">Inativo em todos os PDVs</span>':offL?' <span class="pill gray">Inativo neste PDV</span>':''}</span>
         ${off||offL?'':`<label style="display:flex;align-items:center;gap:6px;font-size:14px">Mín. aqui <input type="number" min="0" value="${o!=null?o:s.min}" data-b="minLoja" data-id="${s.id}" data-l="${l.id}" style="width:76px;height:38px"></label>`}
         ${off?`<button class="lnk" data-a="skuAtivo" data-id="${s.id}">reativar</button>`:offL?`<button class="lnk" data-a="pdvItemReat" data-id="${s.id}" data-l="${l.id}">reativar</button>`:`<button class="lnk" style="color:#B42318" data-a="inatAbrir" data-id="${s.id}" data-l="${l.id}">inativar</button>`}<button class="lnk" data-a="itemEditar" data-id="${s.id}" data-cli="${c.id}">editar</button></div>`;};
      return `<div class="pdvm"><div class="row" style="gap:12px">${ini(c.nome)}<strong style="flex:1;font-size:16px">${esc(c.nome)}</strong><span style="min-width:80px;color:#475467">${n} SKU${n!==1?'s':''}</span><button class="btn ghost" style="min-height:38px" data-a="ajTog" data-k="${k}" data-l="${l.id}">${aj?'Fechar ▴':'Ajustar'}</button></div>
       ${aj?`<div class="ajbox">${sk.filter(s=>!(s.ativo&&ex.includes(s.id))).map(item).join('')||'<span class="muted">Nenhum item deste cliente neste PDV ainda. Escolha itens já cadastrados ou adicione um item novo.</span>'}${(()=>{const fal=sk.filter(s=>s.ativo&&ex.includes(s.id));if(!fal.length)return '';const k=`${l.id}|${c.id}`;return ui.esc===k?`<div class="escbox"><div class="row between"><strong>Itens do cliente que este PDV ainda não tem</strong><button class="lnk" data-a="escTog" data-k="">fechar</button></div>${fal.map(s=>`<label class="chk" style="gap:12px"><input type="checkbox" data-a="pdvItemAdd" data-id="${s.id}" data-l="${l.id}">${s.img?`<img src="${s.img}" alt="" style="width:36px;height:36px;object-fit:cover;border-radius:6px">`:''}<span>${esc(s.nome)} <span class="muted">· EAN ${esc(s.ean||'—')}</span></span></label>`).join('')}</div>`:`<button class="lnk" style="align-self:flex-start" data-a="escTog" data-k="${k}">+ Escolher itens já cadastrados (${fal.length})</button>`;})()}
        <div class="row" style="justify-content:space-between;margin-top:6px"><button class="btn ghost" data-a="itemNovo" data-m="${m.id}" data-cli="${c.id}" data-l="${l.id}">+ Adicionar item novo</button><button class="lnk" style="color:#B42318" data-a="marcaTiraPdv" data-id="${l.id}" data-m="${m.id}">tirar este cliente do PDV</button></div></div>`:''}</div>`;};
    return `<div class="pdvcard ${ab?'on':''}"><button type="button" class="pdvhead" data-a="pdvTog" data-id="${l.id}" aria-expanded="${ab}"><span class="ini" style="background:#F2F4F7;color:#475467">${ICO_PDV}</span><span style="flex:1"><strong style="font-size:17px">${esc(l.nome)}</strong> <span class="muted">· ${esc(l.rede)} · ${esc(l.cidade)}</span></span><span style="color:#475467">${dentro.length} cliente${dentro.length!==1?'s':''}</span><span style="font-size:18px;color:#667085">${ab?'▾':'▸'}</span></button>
     ${ab?`<div class="pdvbody">${dentro.map(linhaC).join('')||'<span class="muted">Nenhum cliente neste PDV ainda.</span>'}
      <div class="row" style="gap:16px;align-items:center;margin-top:4px">
       ${ui.pdvNovoCli===l.id?`<form data-f="pdvNovoCli" data-l="${l.id}" class="row" style="gap:8px"><input name="nome" required placeholder="Nome do cliente novo" style="width:260px" aria-label="Nome do cliente novo"><button class="btn">Salvar cliente</button><button type="button" class="lnk" data-a="pdvNovoCliTog" data-id="">cancelar</button></form>`
        :`<button class="btn ghost" data-a="pdvNovoCliTog" data-id="${l.id}">+ Cadastrar cliente novo</button>`}
       ${fora.length?`<label style="display:flex;align-items:center;gap:8px;font-size:15px">ou vincular um já cadastrado <select data-a="pdvVincMarca" data-l="${l.id}" style="width:auto;height:40px"><option value="">Escolha…</option>${fora.map(c=>`<option value="${marcaDoCli(c.id).id}">${esc(c.nome)}</option>`).join('')}</select></label>`:''}</div>
      <div class="row" style="justify-content:flex-end"><button class="lnk" style="color:#B42318" data-a="lojaAtivo" data-id="${l.id}">${l.ativo?'inativar PDV':'reativar PDV'}</button></div></div>`:''}</div>`;};
  return `<section class="col" style="flex-basis:100%;gap:18px">
   <div class="row between"><div><h1>PDVs</h1><p class="muted" style="font-size:16px;margin-top:6px">Clique num PDV para ver os clientes atendidos nele e os itens de cada um.</p></div><button class="btn" data-a="novaMercTog">+ Cadastrar PDV</button></div>${msgs()}
   ${novo}
   <div class="row"><input placeholder="Buscar PDV, rede ou cidade" value="${esc(ui.pdvQ||'')}" data-a="pdvQ" style="flex:3 1 260px;width:auto" aria-label="Buscar PDV"><select data-a="pdvSt" style="flex:1 1 140px;width:auto" aria-label="Situação"><option value="ativos">Ativos</option><option value="inativos" ${ui.pdvSt==='inativos'?'selected':''}>Inativos</option></select></div>
   ${ls.map(bloco).join('')||'<p class="muted">Nenhum PDV encontrado.</p>'}
   ${ui.inat?modalInat():''}${ui.itemModal?modalItem(get('clientes',ui.cliSel)||S.clientes[0]):''}</section>`;
}
