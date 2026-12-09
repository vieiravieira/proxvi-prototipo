/* ---------- GESTOR: cadastros ---------- */
function telaCarteira(){
  const st0=ui.carSt||'ativos', q=(ui.carQ||'').toLowerCase();
  const lojasF=ui.carLoja.filter(x=>x!=='__nenhum');
  let cs=S.clientes.filter(c=>(st0==='todos'||(st0==='ativos'?c.ativo:!c.ativo))&&(!q||c.nome.toLowerCase().includes(q)||(c.cnpj||'').includes(q)));
  if(ui.carLoja.length)cs=cs.filter(c=>c.lojas.some(l=>lojasF.includes(l)));
  const linhas=cs.map(c=>{const catA=marcasDoCli(c.id).filter(m=>m.ativo),sk=S.skus.filter(s=>s.ativo&&catA.some(m=>m.id===s.marcaId));const lj=c.lojas.filter(l=>!ui.carLoja.length||lojasF.includes(l));
    return {c,cats:catA,sk,lj,proms:S.promotores.filter(p=>p.ativo&&p.marcas.includes(c.id)).length,us:S.usuarios.filter(u=>u.clienteId===c.id&&u.status!=='Inativo').length};}).sort((a,b)=>a.c.nome.localeCompare(b.c.nome));
  const merc=new Set(linhas.flatMap(x=>x.lj)).size;
  return `<section class="col" style="flex-basis:100%;gap:16px">
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px">
   <div class="bigcard"><span class="bl">Clientes</span><span class="bign">${linhas.length}</span></div>
   ${(()=>{const soma=linhas.reduce((t,x)=>t+x.lj.length,0),rep=soma-merc;const info=['Cada PDV conta 1 vez, mesmo se atender mais de um cliente.'].concat(rep>0?[`Somando cliente por cliente dariam ${soma}, mas ${rep} ${rep>1?'se repetem':'se repete'}.`]:[]);
    return `<div class="bigcard"><span class="bl" style="display:flex;align-items:center;gap:6px">PDVs atendidos <span tabindex="0" role="img" aria-label="Informação" data-tip="${esc(JSON.stringify({t:'Como é contado',i:info,h:1}))}" style="width:18px;height:18px;border-radius:50%;border:1.5px solid #98A2B3;color:#667085;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:help;font-style:italic;font-family:Georgia,serif">i</span></span><span class="bign">${merc}</span></div>`;})()}
   <div class="bigcard"><span class="bl">Marcas</span><span class="bign">${linhas.reduce((a,x)=>a+x.cats.length,0)}</span></div>
   <div class="bigcard"><span class="bl">Produtos ativos</span><span class="bign">${linhas.reduce((a,x)=>a+x.sk.length,0)}</span></div></div>
  <div class="card"><div class="row" style="align-items:flex-end">
   <label class="f" style="flex:2 1 220px">Buscar cliente<input placeholder="Nome ou CNPJ" value="${esc(ui.carQ||'')}" data-a="carQ"></label>
   ${ddMulti('carLoja','Atende no PDV','Todos os PDVs',S.lojas.map(l=>[l.id,l.nome]))}
   <label class="f" style="flex:1 1 130px">Situação<select data-a="carSt"><option value="ativos" ${st0==='ativos'?'selected':''}>Ativos</option><option value="inativos" ${st0==='inativos'?'selected':''}>Inativos</option><option value="todos" ${st0==='todos'?'selected':''}>Todos</option></select></label></div></div>
  <div class="card" style="padding:0"><div class="tbl"><table><thead><tr><th>Cliente</th><th>Contato</th><th>PDVs</th><th>Marcas</th><th>Produtos</th><th>Promotores</th><th>Acesso ao portal</th><th>Situação</th></tr></thead><tbody>
   ${linhas.map(x=>{const tip=(tit,arr)=>arr.length?`<span class="tipn" tabindex="0" data-tip="${esc(JSON.stringify({t:tit,i:arr}))}">${arr.length}</span>`:'<span class="muted">0</span>';
    const pr=S.promotores.filter(p=>p.ativo&&p.marcas.includes(x.c.id));
    return `<tr class="click ${x.c.ativo?'':'off'}" data-a="carAbrir" data-id="${x.c.id}"><td><strong>${esc(x.c.nome)}</strong><div class="muted">${esc(x.c.cnpj||'sem CNPJ')}</div></td><td>${esc(x.c.contato||'—')}<div class="muted">${esc(x.c.telefone||'')}</div></td><td>${tip('Mercados',x.lj.map(l=>{const L=get('lojas',l);return L.nome+' · '+L.cidade;}))}</td><td>${tip('Categorias',x.cats.map(m=>m.nome+' ('+x.sk.filter(k=>k.marcaId===m.id).length+')'))}</td><td>${tip('Produtos',x.sk.map(k=>k.nome))}</td><td>${tip('Promotores',pr.map(p=>p.nome+(p.vinculo?' · '+p.vinculo:'')))}</td><td>${tip('Acesso ao portal',S.usuarios.filter(u=>u.clienteId===x.c.id&&u.status!=='Inativo').map(u=>u.nome+' · '+u.email))}</td><td>${st(x.c.ativo)}</tr>`;}).join('')||'<tr><td colspan="8" class="muted">Nenhum cliente com esses filtros.</td></tr>'}
  </tbody></table></div></div>
  <p class="muted">Passe o mouse sobre um número para ver a lista. Clique num cliente para abrir a ficha dele. Contratado × entregue e conformidade por período ficam em Relatório dos clientes.</p>
  </section>`;
}
function telaClientes(){
  const c=get('clientes',ui.cliSel); if(!c)return '';
  const ms=marcasDoCli(c.id), msA=ms.filter(m=>m.ativo), ativos=S.skus.filter(s=>s.ativo&&msA.some(m=>m.id===s.marcaId));
  const lojasAt=S.lojas.filter(l=>c.lojas.includes(l.id)), proms=S.promotores.filter(p=>p.ativo&&p.marcas.includes(c.id));
  const sec=(id,tit,extra,body,resumo)=>{if(resumo===undefined)return `<div class="card" id="sec-${id}" style="gap:14px"><div class="row between"><h2 style="font-size:20px">${tit}</h2>${extra||''}</div>${body}</div>`;
    const ab=!!(ui.secAberta||{})[id];return `<div class="card" id="sec-${id}" style="gap:14px"><button type="button" data-a="secTog" data-k="${id}" aria-expanded="${ab}" style="all:unset;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px"><span><span style="font-size:22px;font-weight:700">${tit}</span>${resumo?`<span style="display:block;font-size:16px;color:#475467;margin-top:2px">${resumo}</span>`:''}</span><span class="btn ghost" style="display:inline-flex;align-items:center;min-height:42px">${ab?'Minimizar ▴':'Abrir ▾'}</span></button>${ab?body:''}</div>`;};
  // 1. dados
  const campos=[['cnpj','CNPJ'],['endereco','Endereço'],['contato','Contato'],['telefone','Telefone'],['email','E-mail']];
  const dados=ui.editDados?`<form data-f="dadosCliente" style="display:flex;flex-direction:column;gap:12px">
     <div class="row">${[['nome','Nome / razão social'],...campos,['visitasMes','Visitas contratadas por mês','number'],['valorMes','Valor mensal do contrato (R$)','number']].map(([k,lb,tp])=>`<label class="f" style="flex:1 1 240px">${lb}<input name="${k}" value="${esc(c[k]||'')}" ${tp?`type="${tp}"`:''}></label>`).join('')}</div>
     <div class="row"><button class="btn">Salvar</button><button type="button" class="lnk" data-a="editDados">cancelar</button></div></form>`
   :`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px 20px;font-size:16px">${campos.map(([k,lb])=>`<div><span class="muted">${lb}</span><div>${esc(c[k])||'<span class="muted">—</span>'}</div></div>`).join('')}<div><span class="muted">Contrato</span><div>${c.visitasMes?c.visitasMes+' visitas/mês':'—'}${c.valorMes?' · '+brl(c.valorMes):''}</div></div></div>`;
  // 2. produtos
  const thumb=x=>x.img?`<img src="${x.img}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #EAECF0">`:'<span style="width:44px;height:44px;border-radius:6px;background:#F2F4F7;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#667085">sem foto</span>';
  let prod;
  if(ui.formEd){prod=`<div style="border:2px solid #0B6E4F;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px;max-width:640px">${formEditor()}</div>`;}
  else{
    const fs=S.forms.filter(f=>f.ativo&&!f.geral);
    prod=`<div class="row"><button class="btn" data-a="itemNovo">+ Cadastrar novo item</button></div>
     <form data-f="novaMarca" class="row"><input name="nome" placeholder="Nova marca (ex.: Energético)" required style="flex:0 1 300px;width:auto" aria-label="Nova marca"><button class="btn ghost">+ Criar marca</button></form>
     ${ms.map(m=>{const sk=S.skus.filter(s=>s.marcaId===m.id);return `<div style="border:1px solid #EAECF0;border-radius:12px;overflow:hidden;${m.ativo?'':'opacity:.65'}"><div class="row between" style="background:#F9FAFB;padding:10px 14px"><strong style="font-size:18px">${esc(m.nome)} <span class="muted" style="font-weight:400">· ${sk.filter(s=>s.ativo).length} produto${sk.filter(s=>s.ativo).length!==1?'s':''}</span></strong>
       <span class="row" style="font-size:15px"><label style="display:flex;align-items:center;gap:6px">Formulário <select data-a="catForm" data-id="${m.id}" style="width:auto;height:38px"><option value="">Nenhum</option>${fs.map(f=>`<option value="${f.id}" ${m.formId===f.id?'selected':''}>${esc(f.nome)}</option>`).join('')}</select></label>${m.formId?`<button class="lnk" data-a="editForm" data-id="${m.formId}">editar</button>`:''}<button class="lnk" data-a="novoFormCat" data-id="${m.id}">+ novo</button><button class="lnk" data-a="marcaAtivo" data-id="${m.id}">${m.ativo?'inativar':'reativar'}</button></span></div>
       <div class="tbl"><table><tbody>${sk.map(s=>`<tr class="${s.ativo?'':'off'}"><td style="width:56px">${thumb(s)}</td><td>${esc(s.nome)}<div class="muted">EAN ${esc(s.ean||'—')}${s.dun?' · DUN '+esc(s.dun):''}${s.pallet?' · '+esc(s.pallet)+' por pallet':''}</div></td><td style="width:170px"><input type="number" min="0" value="${s.min}" data-b="skuMin" data-id="${s.id}" style="width:76px;height:36px" aria-label="Estoque mínimo"> un. mín.</td><td style="width:90px"><button class="lnk" data-a="skuAtivo" data-id="${s.id}">${s.ativo?'inativar':'reativar'}</button></td></tr>`).join('')||'<tr><td class="muted">Nenhum produto ainda.</td></tr>'}</tbody></table></div></div>`;}).join('')||'<p class="muted">Crie a primeira marca (ex.: Energético, Cerveja) e depois adicione os produtos.</p>'}
     <p class="muted">Mínimo = vale para todos os PDVs (ajuste por PDV). Contou menos que o mínimo = Ruptura. Formulário geral (todas as visitas): ${S.forms.filter(f=>f.ativo&&f.geral).map(f=>`<button class="lnk" data-a="editForm" data-id="${f.id}">${esc(f.nome)}</button>`).join(', ')||'nenhum'}.</p>`;
  }
  // 3. PDVs
  const todasL=S.lojas.filter(l=>l.ativo||c.lojas.includes(l.id)), q=(ui.lojaQ||'').toLowerCase(), vis=todasL.filter(l=>!q||(l.nome+' '+l.rede+' '+l.cidade).toLowerCase().includes(q));
  const txt=!lojasAt.length?'Selecionar PDVs…':lojasAt.length===todasL.length?`Todos os PDVs (${lojasAt.length})`:lojasAt.length<=2?lojasAt.map(l=>l.nome).join(', '):`${lojasAt.length} PDVs selecionados`;
  const dd=`<div class="dd" style="position:relative;flex:1 1 320px;max-width:460px"><button type="button" data-a="ddToggle" data-k="lojasCli" aria-expanded="${ui.dd==='lojasCli'}" style="all:unset;box-sizing:border-box;width:100%;cursor:pointer;min-height:46px;border:2px solid #0B6E4F;border-radius:10px;padding:0 14px;background:#fff;display:flex;align-items:center;justify-content:space-between;font-size:16px"><span>${esc(txt)}</span><span aria-hidden="true">▾</span></button>
   ${ui.dd==='lojasCli'?`<div style="position:absolute;top:52px;left:0;right:0;z-index:20;background:#fff;border:1px solid #D0D5DD;border-radius:10px;box-shadow:0 8px 24px rgba(15,27,45,.15);padding:10px;display:flex;flex-direction:column;gap:4px;max-height:340px;overflow:auto">
    <input placeholder="Buscar PDV, rede ou cidade" value="${esc(ui.lojaQ||'')}" data-a="lojaQ" aria-label="Buscar PDV">
    <label class="chk" style="font-weight:700;font-size:16px;border-bottom:1px solid #F2F4F7;padding:6px 2px"><input type="checkbox" data-a="cliLojaAll" ${lojasAt.length===todasL.length&&todasL.length?'checked':''}>Selecionar todos</label>
    ${vis.map(l=>`<label class="chk" style="font-size:16px;padding:6px 2px"><input type="checkbox" data-a="cliLoja" data-id="${l.id}" ${c.lojas.includes(l.id)?'checked':''}><span>${esc(l.nome)} <span class="muted">· ${esc(l.rede)} · ${esc(l.cidade)}</span></span></label>`).join('')||'<span class="muted">Nenhum PDV encontrado.</span>'}</div>`:''}</div>`;
  const nl=ui.nl||{};
  const cats=S.marcas.filter(m=>m.clienteId===c.id&&m.ativo), selS=new Set(ui.nlSel||[]), qq=(ui.nlQ||'').toLowerCase();
  const AC=ui.marcaCtx?ativos.filter(x=>x.marcaId===ui.marcaCtx):ativos;const filtrados=AC.filter(x=>(!ui.nlCat||x.marcaId===ui.nlCat)&&(!qq||(x.nome+' '+(x.ean||'')+' '+(x.dun||'')+' '+nomeCat(x.marcaId)).toLowerCase().includes(qq)));
  const mostrar=(ui.nlTodos||ui.nlCat||qq)?filtrados:AC.filter(x=>selS.has(x.id));
  const thumbX=x=>x.img?`<img src="${x.img}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #EAECF0">`:'<span style="width:44px;height:44px;border-radius:6px;background:#F2F4F7;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#667085">sem foto</span>';
  const inp=(k,lb,extra)=>`<label class="f" style="flex:1 1 200px">${lb}<input data-nl="${k}" value="${esc(nl[k]??(k==='raio'?'150':''))}" ${extra||''}></label>`;
  const EL=get('lojas',ui.editLoja), ovE=EL?(S.minLoja[EL.id]||{}):{};
  const novaL=(ui.novaLoja||EL)?`<div style="border:2px solid #0B6E4F;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px"><h3 style="font-size:20px">${EL?'Dados do PDV':'Cadastrar PDV'}</h3>${EL?(()=>{const cls=S.clientes.filter(x=>x.lojas.includes(EL.id));return cls.length>1?`<p class="muted">Este PDV também atende: ${cls.filter(x=>x.id!==c.id).map(x=>esc(x.nome)).join(', ')}. Mudar nome, endereço ou raio vale para todos; produtos e mínimos são só de ${esc(c.nome)}.</p>`:'';})():''}
     <div class="row">${inp('nome','Nome do PDV')}${inp('rede','Rede / bandeira')}</div>
     <div class="row">${inp('cidade','Cidade')}<label class="f" style="flex:0 1 110px">UF<input data-nl="uf" maxlength="2" value="${esc(nl.uf||'')}" placeholder="SC" style="text-transform:uppercase"></label>${inp('raio','Raio do check-in (m)','type="number" min="30"')}</div>
     <div class="row" style="align-items:flex-end">${inp('lat','Latitude','id="lojaLat"')}${inp('lng','Longitude','id="lojaLng"')}<button type="button" class="btn ghost" data-a="minhaPos">Usar minha localização</button></div><span id="geoMsg" class="muted"></span>
     <div style="border-top:1px solid #F2F4F7;padding-top:12px;display:flex;flex-direction:column;gap:10px">
      <div class="row between"><strong style="font-size:18px">${ui.marcaCtx?'Produtos de '+esc(nomeCat(ui.marcaCtx))+' neste PDV':'Selecionar produtos'} <span class="pill ${selS.size?'ok':'gray'}" style="margin-left:6px">${selS.size} selecionado${selS.size!==1?'s':''}</span></strong><button type="button" class="btn" data-a="itemNovo">+ Cadastrar novo item</button></div>
      <div class="row" style="align-items:flex-end"><label class="f" style="flex:2 1 240px">Buscar por nome, EAN ou DUN<input data-a="nlQ" value="${esc(ui.nlQ||'')}" placeholder="Digite e aperte Enter"></label>
       <label class="f" style="flex:1 1 170px;${ui.marcaCtx?'display:none':''}">Marca<select data-a="nlCat"><option value="">Todas</option>${cats.map(m=>`<option value="${m.id}" ${ui.nlCat===m.id?'selected':''}>${esc(m.nome)}</option>`).join('')}</select></label>
       <label class="chk" style="font-size:16px;flex:0 0 auto"><input type="checkbox" data-a="nlTodos" ${ui.nlTodos?'checked':''}>Visualizar todos</label></div>
      ${mostrar.length?`<div class="row" style="gap:14px"><button type="button" class="lnk" data-a="nlMarcar" data-v="1">marcar todos da lista (${mostrar.length})</button><button type="button" class="lnk" data-a="nlMarcar" data-v="0">desmarcar da lista</button></div>
      <div style="display:flex;flex-direction:column;gap:6px;max-height:380px;overflow:auto">${mostrar.map(x=>`<label class="chk" style="border:1px solid ${selS.has(x.id)?'#0B6E4F':'#EAECF0'};background:${selS.has(x.id)?'#F2FAF6':'#fff'};border-radius:10px;padding:8px 12px;gap:12px;cursor:pointer"><input type="checkbox" data-a="nlItem" data-id="${x.id}" ${selS.has(x.id)?'checked':''}>${thumb(x)}<span style="flex:1"><strong style="font-size:16px">${esc(x.nome)}</strong><br><span class="muted">${esc(nomeCat(x.marcaId))} · EAN ${esc(x.ean||'—')}${x.dun?' · DUN '+esc(x.dun):''}</span></span>${EL&&selS.has(x.id)?`<span style="display:flex;align-items:center;gap:6px;font-size:14px" onclick="event.preventDefault()">Mín. aqui <input type="number" min="0" value="${ovE[x.id]!=null?ovE[x.id]:x.min}" data-b="minLoja" data-id="${x.id}" style="width:72px;height:36px" aria-label="Estoque mínimo neste PDV">${ovE[x.id]!=null?'<span class="pill warn">só aqui</span>':''}</span>`:''}</label>`).join('')}</div>`
       :`<p class="muted">${AC.length?'Busque um produto ou marque "Visualizar todos".':'Esta marca ainda não tem produtos. Use "+ Cadastrar novo item".'}</p>`}
     </div>
     <div class="row between"><span class="row"><button type="button" class="btn" data-a="salvarMercado">${EL?'Salvar alterações':'Salvar PDV'}</button><button type="button" class="lnk" data-a="${EL?'lojaEditarSair':'novaLojaTog'}">cancelar</button></span>${EL?`<span class="row"><button type="button" class="lnk" data-a="tirarLoja" data-id="${EL.id}">${ui.marcaCtx?'tirar este PDV da marca':'tirar este PDV do cliente'}</button><button type="button" class="lnk" style="color:#B42318" data-a="lojaAtivo" data-id="${EL.id}">${EL.ativo?'inativar PDV':'reativar PDV'}</button></span>`:''}</div></div>`:'';
  const lojaLinha=l=>{const ex=S.mix[l.id]||[],ov=S.minLoja[l.id]||{};const vende=ativos.filter(s=>!ex.includes(s.id)).length,esp=ativos.filter(s=>ov[s.id]!=null).length,open=false;
    return `<div style="border:1px solid ${open?'#0B6E4F':'#EAECF0'};border-radius:12px;overflow:hidden"><div class="row" style="padding:12px 14px;gap:14px"><div style="flex:1 1 260px"><strong style="font-size:17px">${esc(l.nome)}</strong> <span class="muted">${esc(l.rede)} · ${esc(l.cidade)}</span><div style="font-size:15px;color:#475467">Vende ${vende} de ${ativos.length} produtos${esp?` · <span style="color:#8A4B00;font-weight:600">${esp} mínimo(s) especial(is)</span>`:''}</div></div>
     <button class="btn ghost" data-a="lojaEditar" data-id="${l.id}">Editar</button></div>
     ${open?`<div style="border-top:1px solid #F2F4F7;padding:12px 14px;display:flex;flex-direction:column;gap:10px;background:#F9FAFB">
      ${msA.map(m=>{const sk=ativos.filter(s=>s.marcaId===m.id);return `<div class="row between"><strong>${esc(m.nome)}</strong><span class="row"><button class="lnk" data-a="catTudo" data-id="${m.id}" data-v="1">vende tudo</button><button class="lnk" data-a="catTudo" data-id="${m.id}" data-v="0">não vende nada</button></span></div>
       ${sk.map(s=>{const tem=!ex.includes(s.id),o=ov[s.id];return `<div class="row" style="padding:6px 0;gap:12px"><button class="pill ${tem?'ok':'gray'}" style="border:0;cursor:pointer;font-size:14px;padding:8px 12px;min-width:110px" data-a="mixToggle" data-id="${s.id}">${tem?'✓ Vende':'Não vende'}</button><span style="flex:1 1 200px;${tem?'':'color:#667085'}">${esc(s.nome)}</span>
        ${tem?`<label style="display:flex;align-items:center;gap:6px;font-size:14px">Mínimo aqui <input type="number" min="0" value="${o!=null?o:s.min}" data-b="minLoja" data-id="${s.id}" style="width:72px;height:36px"></label><span style="font-size:13px;min-width:170px">${o!=null?`<span class="pill warn">só neste PDV</span> <button class="lnk" style="font-size:13px" data-a="minPadrao" data-id="${s.id}">padrão (${s.min})</button> · <button class="lnk" style="font-size:13px" data-a="minTodas" data-id="${s.id}">usar ${o} em todas</button>`:'<span class="muted">mínimo padrão</span>'}</span>`:''}</div>`;}).join('')}`;}).join('')}
      ${lojasAt.length>1?`<button class="btn ghost" style="align-self:flex-start" data-a="mixTodas">Copiar este ajuste para os outros PDVs</button>`:''}</div>`:''}</div>`;};
  const lojas=`<div style="display:flex;flex-direction:column;gap:8px"><strong style="font-size:16px">Vincular PDV</strong><div class="row" style="align-items:flex-start">${dd}</div>
   ${ui.novaLoja?'':`<span style="font-size:15px;color:#475467">O PDV não está na lista? <button class="lnk" data-a="novaLojaTog">Cadastrar novo PDV</button></span>`}</div>${novaL}
   ${lojasAt.length?`<p class="muted">Clique em "Editar" para mudar os dados, os produtos ou o estoque mínimo de um PDV.</p>${lojasAt.map(lojaLinha).join('')}`:'<p class="muted">Escolha na lista os PDVs onde a agência atende este cliente, ou cadastre um novo.</p>'}`;
  // 4. portal
  const us=S.usuarios.filter(u=>u.clienteId===c.id);
  const portal=`<form data-f="novoUsuario" class="row"><input name="nome" placeholder="Nome" required style="flex:1 1 160px;width:auto" aria-label="Nome"><input name="email" type="email" placeholder="E-mail" required style="flex:2 1 200px;width:auto" aria-label="E-mail"><button class="btn ghost">+ Convidar</button></form>
   ${us.map(u=>`<div class="row between" style="font-size:16px;${u.status==='Inativo'?'color:#667085':''}"><span><strong>${esc(u.nome)}</strong> · ${esc(u.email)}</span><span class="row">${u.status==='Convite pendente'?'<span class="pill warn">Convite pendente</span>':st(u.status==='Ativo')}<button class="lnk" data-a="usuarioAtivo" data-id="${u.id}">${u.status==='Inativo'?'reativar':'desativar'}</button></span></div>`).join('')||'<p class="muted">Ninguém com acesso ainda.</p>'}`;
  const idx=S.clientes.findIndex(x=>x.id===c.id), prox=S.clientes[idx+1];
  const chip=(n,lb,href)=>`<button type="button" data-a="secIr" data-k="${href}" style="all:unset;cursor:pointer;background:#fff;border:1px solid #EAECF0;border-radius:12px;padding:10px 16px;display:flex;flex-direction:column"><b style="font-size:26px;line-height:1.1">${n}</b><span style="font-size:14px;color:#475467">${lb}</span></button>`;
  if(EL)return `<section class="col" style="flex-basis:100%;gap:16px"><button class="lnk" style="font-size:17px;align-self:flex-start" data-a="lojaEditarSair">‹ Voltar para ${esc(c.nome)}</button><div><h1 style="font-size:28px">${esc(EL.nome)}</h1>${EL.ativo?'':'<span class="pill gray">Inativo</span>'}</div>${msgs()}${novaL}${ui.itemModal?modalItem(c):''}${ui.confMerc?modalConfMercado():''}</section>`;
  return `<section class="col" style="flex-basis:100%;gap:16px">
   <div class="row between"><button class="lnk" style="font-size:17px" data-a="cliVoltar">‹ Todos os clientes</button>${prox?`<button class="lnk" style="font-size:17px" data-a="cli" data-id="${prox.id}">Próximo cliente: ${esc(prox.nome)} ›</button>`:''}</div>
   <div class="row between"><div><h1 style="font-size:28px">${esc(c.nome)}</h1>${c.ativo?'':'<span class="pill gray">Inativo</span>'}</div><button class="lnk" data-a="cliAtivo" data-id="${c.id}">${c.ativo?'Inativar cliente':'Reativar cliente'}</button></div>
   ${dashCliente(c,lojasAt,msA,ativos,proms,us)}
   ${msgs()}
   ${sec('dados','Dados do cliente','',(ui.editDados?'':'<button class="btn ghost" style="align-self:flex-start" data-a="editDados">Editar dados</button>')+dados,[c.cnpj,c.contato,c.visitasMes?c.visitasMes+' visitas/mês':''].filter(Boolean).map(esc).join(' · ')||'Sem dados preenchidos')}
   ${sec('marcas',ui.cliVista==='marcas'?'Marcas e produtos':'PDVs e marcas',`<span class="muted">${lojasAt.length} PDV${lojasAt.length!==1?'s':''} · ${msA.length} marca${msA.length!==1?'s':''} · ${ativos.length} SKU${ativos.length!==1?'s':''}</span>`,ui.cliVista==='marcas'?`<button class="lnk" style="align-self:flex-start;font-size:16px" data-a="cliVista" data-k="pdvs">‹ Voltar para PDVs e marcas</button>`+marcasDoCliLista(c):pdvsDoCli(c))}
   ${ui.itemModal?modalItem(c):''}
   ${sec('portal','Acesso ao portal do cliente','','<p class="muted">Só leitura · só visitas aprovadas.</p>'+portal,(()=>{const n=us.filter(u=>u.status!=='Inativo').length;return n?`${n} pessoa${n!==1?'s':''} com acesso`:'Ninguém com acesso ainda';})())}
  </section>`;
}

const INI_COR=[['#FEF3C7','#92400E'],['#DCFCE7','#166534'],['#DBEAFE','#1E40AF'],['#FCE7F3','#9D174D'],['#EDE9FE','#5B21B6'],['#FFEDD5','#9A3412']];
function ini(nome){const p=String(nome||'?').trim().split(/\s+/);const t=((p[0]||'')[0]||'')+((p[1]||p[0]||'')[p[1]?0:1]||'');let h=0;for(const ch of String(nome))h=(h*31+ch.charCodeAt(0))%997;const [bg,fg]=INI_COR[h%INI_COR.length];return `<span class="ini" style="background:${bg};color:${fg}">${esc(t.toUpperCase())}</span>`;}
function pdvsDoCli(c){
  const ms=marcasDoCli(c.id).filter(m=>m.ativo), ls=S.lojas.filter(l=>ms.some(m=>(m.lojas||[]).includes(l.id))), op=ui.pdvOpen||{};
  const nl=ui.nl||{}, inp=(k,lb,extra)=>`<label class="f" style="flex:1 1 180px">${lb}<input data-nl="${k}" value="${esc(nl[k]??(k==='raio'?'150':''))}" ${extra||''}></label>`;
  const selMarca=`<label class="f" style="flex:1 1 200px">Marca<select id="addPdvMarca">${ms.map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</select></label>`;
  const add=!ui.addPdv?'':ui.addPdv==='novo'?`<div class="addbox"><strong>Cadastrar PDV novo</strong>
     <div class="row">${inp('nome','Nome do PDV')}${inp('rede','Rede / bandeira')}</div>
     <div class="row">${inp('cidade','Cidade')}<label class="f" style="flex:0 1 100px">UF<input data-nl="uf" maxlength="2" value="${esc(nl.uf||'')}" style="text-transform:uppercase"></label>${inp('raio','Raio do check-in (m)','type="number" min="30"')}</div>
     <div class="row" style="align-items:flex-end">${inp('lat','Latitude','id="lojaLat"')}${inp('lng','Longitude','id="lojaLng"')}<button type="button" class="btn ghost" data-a="minhaPos">Usar minha localização</button></div><span id="geoMsg" class="muted"></span>
     <div class="row" style="align-items:flex-end">${selMarca}<button class="btn" data-a="pdvAddNovo">Salvar PDV</button><button class="lnk" data-a="addPdv" data-k="">cancelar</button></div></div>`
   :`<div class="addbox"><div class="row" style="align-items:flex-end"><label class="f" style="flex:2 1 260px">PDV<select id="addPdvId"><option value="">Escolha…</option>${S.lojas.filter(l=>l.ativo).map(l=>`<option value="${l.id}">${esc(l.nome)} · ${esc(l.cidade)}</option>`).join('')}</select></label>${selMarca}<button class="btn" data-a="pdvAdd">Adicionar</button><button class="lnk" data-a="addPdv" data-k="">cancelar</button></div>
     <span style="font-size:15px;color:#475467">O PDV não está na lista? <button class="lnk" data-a="addPdv" data-k="novo">Cadastrar PDV novo</button></span></div>`;
  const bloco=l=>{const mk=ms.filter(m=>(m.lojas||[]).includes(l.id)),ab=!!op[l.id],ex=S.mix[l.id]||[],ov=S.minLoja[l.id]||{};
    const linhaM=m=>{const sk=S.skus.filter(s=>s.marcaId===m.id),n=sk.filter(s=>s.ativo&&!ex.includes(s.id)).length,k=l.id+'|'+m.id,aj=ui.aj===k;
      const item=s=>{const off=!s.ativo,offL=s.ativo&&ex.includes(s.id),o=ov[s.id];
        return `<div class="ajit ${off||offL?'off':''}"><span style="flex:1 1 240px"><strong>${esc(s.nome)}</strong>${off?' <span class="pill gray">Inativo em todos os PDVs</span>':offL?' <span class="pill gray">Inativo neste PDV</span>':''}</span>
         ${off||offL?'':`<label style="display:flex;align-items:center;gap:6px;font-size:14px">Mín. aqui <input type="number" min="0" value="${o!=null?o:s.min}" data-b="minLoja" data-id="${s.id}" style="width:76px;height:38px"></label>`}
         ${off?`<button class="lnk" data-a="skuAtivo" data-id="${s.id}">reativar</button>`:offL?`<button class="lnk" data-a="pdvItemReat" data-id="${s.id}">reativar</button>`:`<button class="lnk" style="color:#B42318" data-a="inatAbrir" data-id="${s.id}" data-l="${l.id}">inativar</button>`}</div>`;};
      return `<div class="pdvm"><div class="row" style="gap:12px">${ini(m.nome)}<strong style="flex:1;font-size:16px">${esc(m.nome)}</strong><span style="min-width:80px;color:#475467">${n} SKU${n!==1?'s':''}</span><button class="btn ghost" style="min-height:38px" data-a="ajTog" data-k="${k}" data-l="${l.id}">${aj?'Fechar ▴':'Ajustar'}</button></div>
       ${aj?`<div class="ajbox">${sk.map(item).join('')||'<span class="muted">Nenhum item nesta marca.</span>'}
        <div class="row" style="justify-content:space-between;margin-top:6px"><button class="btn ghost" data-a="itemNovo" data-m="${m.id}">+ Adicionar item novo</button><button class="lnk" style="color:#B42318" data-a="marcaTiraPdv" data-id="${l.id}" data-m="${m.id}">tirar esta marca deste PDV</button></div></div>`:''}</div>`;};
    const fora=ms.filter(m=>!(m.lojas||[]).includes(l.id));
    return `<div class="pdvcard ${ab?'on':''}"><button type="button" class="pdvhead" data-a="pdvTog" data-id="${l.id}" aria-expanded="${ab}"><span class="ini" style="background:#F2F4F7;color:#475467">${ICO_PDV}</span><span style="flex:1"><strong style="font-size:17px">${esc(l.nome)}</strong> <span class="muted">· ${esc(l.rede)} · ${esc(l.cidade)}</span></span><span style="color:#475467">${mk.length} marca${mk.length!==1?'s':''}</span><span style="font-size:18px;color:#667085">${ab?'▾':'▸'}</span></button>
     ${ab?`<div class="pdvbody">${mk.map(linhaM).join('')}
      ${fora.length?`<label style="display:flex;align-items:center;gap:8px;font-size:15px;margin-top:4px">+ Vincular marca neste PDV <select data-a="pdvVincMarca" data-l="${l.id}" style="width:auto;height:40px"><option value="">Escolha…</option>${fora.map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</select></label>`:''}</div>`:''}</div>`;};
  return `<div class="row"><button class="btn" data-a="addPdv" data-k="existe">+ Adicionar PDV</button><button class="btn ghost" data-a="cliVista" data-k="marcas">Marcas e produtos</button></div>
   ${add}${ms.length?'':'<p class="muted">Cadastre primeiro uma marca em “Marcas e produtos”.</p>'}
   ${ls.map(bloco).join('')||(ms.length?'<p class="muted">Nenhum PDV ainda. Use “+ Adicionar PDV”.</p>':'')}
   ${ui.inat?modalInat():''}`;
}
function modalInat(){const x=ui.inat,s=get('skus',x.s),L=get('lojas',x.l),n=S.marcas.find(m=>m.id===s.marcaId).lojas.length;
  return `<div class="ov"><div class="card" role="dialog" aria-label="Inativar item" style="max-width:480px;width:100%;gap:14px;padding:24px"><h2 style="font-size:19px">Inativar “${esc(s.nome)}”</h2>
   <label class="chk" style="font-size:16px"><input type="radio" name="inatOp" data-a="inatOp" value="pdv" ${x.op!=='todos'?'checked':''}>Só neste PDV (${esc(L.nome)})</label>
   <label class="chk" style="font-size:16px"><input type="radio" name="inatOp" data-a="inatOp" value="todos" ${x.op==='todos'?'checked':''}>Em todos os PDVs onde ele aparece (${n})</label>
   <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-a="inatFechar">Cancelar</button><button class="btn" style="background:#B42318" data-a="inatOk">Inativar</button></div></div></div>`;}
function marcasDoCliLista(c){const ms=marcasDoCli(c.id);
  const chip=(t,m,k)=>`<button type="button" class="chipb" data-a="wzAbrir" data-id="${m}" data-k="${k}">${t}</button>`;
  return `${ms.map(m=>{const sk=S.skus.filter(s=>s.ativo&&s.marcaId===m.id),ls=S.lojas.filter(l=>(m.lojas||[]).includes(l.id));
   return `<div class="mkcard"><div class="row" style="gap:14px">${ini(m.nome)}<span style="flex:1"><strong style="font-size:18px">${esc(m.nome)}</strong>${m.ativo?'':' <span class="pill gray">Inativa</span>'}</span><button class="btn ghost" data-a="wzAbrir" data-id="${m.id}">Editar marca</button></div>
    <div class="mkline"><span class="mklb">Produtos (${sk.length})</span><span class="mkchips">${sk.map(s=>chip(esc(s.nome),m.id,2)).join('')||chip('+ cadastrar produtos',m.id,2)}</span></div>
    <div class="mkline"><span class="mklb">PDVs (${ls.length})</span><span class="mkchips">${ls.map(l=>`<button type="button" class="chipb" data-a="pdvIr" data-id="${l.id}">${esc(l.nome)} <span class="muted">· ${esc(l.cidade)}</span></button>`).join('')||'<span class="muted" style="padding-top:6px">Nenhum — vincule em PDVs e marcas.</span>'}</span></div></div>`;}).join('')||'<p class="muted">Este cliente ainda não tem marca.</p>'}
  <button class="btn ghost" style="align-self:flex-start" data-a="wzNovo" data-cli="${c.id}">+ Nova marca para este cliente</button>`;}
function secMarcas(c,novaL){
  if(ui.formEd)return `<div style="border:2px solid #0B6E4F;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px;max-width:640px">${formEditor()}</div>`;
  const ms=marcasDoCli(c.id), fs=S.forms.filter(f=>f.ativo&&!f.geral);
  const thumb=x=>x.img?`<img src="${x.img}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid #EAECF0">`:'<span style="width:44px;height:44px;border-radius:6px;background:#F2F4F7;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#667085">sem foto</span>';
  const passo=(n,t,extra)=>`<div class="row between" style="margin-top:4px"><strong style="font-size:17px;display:flex;align-items:center;gap:10px"><span class="passo">${n}</span>${t}</strong>${extra||''}</div>`;
  const bloco=m=>{
    const sk=S.skus.filter(s=>s.marcaId===m.id), skA=sk.filter(s=>s.ativo), ls=S.lojas.filter(l=>(m.lojas||[]).includes(l.id)), ab=ui.marcaOpen===m.id;
    const head=`<button type="button" data-a="marcaTog" data-id="${m.id}" aria-expanded="${ab}" style="all:unset;cursor:pointer;display:flex;align-items:center;gap:14px;padding:14px 16px;box-sizing:border-box;width:100%">${ini(m.nome)}<span style="flex:1"><strong style="font-size:18px">${esc(m.nome)}</strong>${m.ativo?'':' <span class="pill gray">Inativa</span>'}<span style="display:block;font-size:14px;color:#475467">${skA.length} produto${skA.length!==1?'s':''} · ${ls.length} PDV${ls.length!==1?'s':''}</span></span><span class="btn ghost" style="display:inline-flex;align-items:center;min-height:40px">${ab?'Fechar ▴':'Abrir ▾'}</span></button>`;
    if(!ab)return `<div style="border:1px solid #EAECF0;border-radius:12px;background:#fff;${m.ativo?'':'opacity:.7'}">${head}</div>`;
    const prods=`<div class="tbl" style="border:1px solid #EAECF0;border-radius:10px"><table><tbody>${sk.map(s=>`<tr class="${s.ativo?'':'off'}"><td style="width:56px">${thumb(s)}</td><td>${esc(s.nome)}<div class="muted">${s.cat?esc(s.cat)+' · ':''}EAN ${esc(s.ean||'—')}${s.dun?' · DUN '+esc(s.dun):''}</div></td><td style="width:170px"><input type="number" min="0" value="${s.min}" data-b="skuMin" data-id="${s.id}" style="width:76px;height:36px" aria-label="Estoque mínimo"> un. mín.</td><td style="width:90px"><button class="lnk" data-a="skuAtivo" data-id="${s.id}">${s.ativo?'inativar':'reativar'}</button></td></tr>`).join('')||'<tr><td class="muted">Nenhum produto ainda. Comece cadastrando os produtos desta marca.</td></tr>'}</tbody></table></div>`;
    const todas=S.lojas.filter(l=>l.ativo||(m.lojas||[]).includes(l.id)), q=(ui.lojaQ||'').toLowerCase(), vis=todas.filter(l=>!q||(l.nome+' '+l.rede+' '+l.cidade).toLowerCase().includes(q)), k='pdv'+m.id;
    const txt=!ls.length?'Selecionar PDVs…':ls.length===todas.length?`Todos os PDVs (${ls.length})`:ls.length<=2?ls.map(l=>l.nome).join(', '):`${ls.length} PDVs selecionados`;
    const dd=`<div class="dd" style="position:relative;flex:1 1 320px;max-width:460px"><button type="button" data-a="ddToggle" data-k="${k}" aria-expanded="${ui.dd===k}" style="all:unset;box-sizing:border-box;width:100%;cursor:pointer;min-height:46px;border:1px solid #D0D5DD;border-radius:8px;padding:0 14px;background:#fff;display:flex;align-items:center;justify-content:space-between;font-size:15.5px"><span>${esc(txt)}</span><span aria-hidden="true">▾</span></button>
     ${ui.dd===k?`<div style="position:absolute;top:52px;left:0;right:0;z-index:20;background:#fff;border:1px solid #D0D5DD;border-radius:10px;box-shadow:0 8px 24px rgba(15,27,45,.15);padding:10px;display:flex;flex-direction:column;gap:4px;max-height:340px;overflow:auto">
      <input placeholder="Buscar PDV, rede ou cidade" value="${esc(ui.lojaQ||'')}" data-a="lojaQ" aria-label="Buscar PDV">
      <label class="chk" style="font-weight:700;border-bottom:1px solid #F2F4F7;padding:6px 2px"><input type="checkbox" data-a="marcaPdvAll" data-m="${m.id}" ${ls.length===todas.length&&todas.length?'checked':''}>Selecionar todos</label>
      ${vis.map(l=>`<label class="chk" style="padding:6px 2px"><input type="checkbox" data-a="marcaPdv" data-m="${m.id}" data-id="${l.id}" ${(m.lojas||[]).includes(l.id)?'checked':''}><span>${esc(l.nome)} <span class="muted">· ${esc(l.rede)} · ${esc(l.cidade)}</span></span></label>`).join('')||'<span class="muted">Nenhum PDV encontrado.</span>'}</div>`:''}</div>`;
    const linhaPDV=l=>{const ex=S.mix[l.id]||[],ov=S.minLoja[l.id]||{},v=skA.filter(s=>!ex.includes(s.id)).length,esp=skA.filter(s=>ov[s.id]!=null).length;
      return `<div class="row" style="border:1px solid #EAECF0;border-radius:10px;padding:10px 14px;gap:12px;background:#fff"><span class="ini" style="background:#F2F4F7;color:#475467">${ICO_PDV}</span><div style="flex:1 1 240px"><strong>${esc(l.nome)}</strong> <span class="muted">${esc(l.rede)} · ${esc(l.cidade)}</span><div style="font-size:14px;color:#475467"><strong style="color:#101828">${v}</strong> de ${skA.length} produtos vendidos aqui${esp?` · <span style="color:#8A4B00;font-weight:600">${esp} mínimo(s) especial(is)</span>`:''}</div></div><button class="btn ghost" data-a="lojaEditar" data-id="${l.id}" data-m="${m.id}">Editar</button><button class="lnk" style="color:#B42318" data-a="marcaTiraPdv" data-id="${l.id}" data-m="${m.id}">tirar</button></div>`;};
    return `<div style="border:1px solid #0B6E4F;border-radius:12px;background:#fff;box-shadow:0 0 0 3px rgba(14,107,71,.08)">${head}
     <div style="border-top:1px solid #EAECF0;padding:16px;display:flex;flex-direction:column;gap:12px;background:#FAFBFA">
      ${passo(1,'Produtos da marca',`<button class="btn" data-a="itemNovo" data-m="${m.id}">+ Cadastrar produto</button>`)}
      ${prods}
      <div class="row" style="font-size:14.5px;gap:14px"><label style="display:flex;align-items:center;gap:6px">Formulário da marca <select data-a="catForm" data-id="${m.id}" style="width:auto;height:38px"><option value="">Nenhum</option>${fs.map(f=>`<option value="${f.id}" ${m.formId===f.id?'selected':''}>${esc(f.nome)}</option>`).join('')}</select></label>${m.formId?`<button class="lnk" data-a="editForm" data-id="${m.formId}">editar</button>`:''}<button class="lnk" data-a="novoFormCat" data-id="${m.id}">+ novo formulário</button><span style="flex:1"></span><button class="lnk" style="color:#B42318" data-a="marcaAtivo" data-id="${m.id}">${m.ativo?'inativar marca':'reativar marca'}</button></div>
      ${passo(2,'PDVs onde a marca é atendida')}
      ${skA.length?`<div class="row" style="align-items:center">${dd}${ui.novaLoja&&ui.marcaCtx===m.id?'':`<span style="font-size:15px;color:#475467">Não está na lista? <button class="lnk" data-a="novaLojaTog" data-m="${m.id}">Cadastrar novo PDV</button></span>`}</div>
       ${ui.novaLoja&&ui.marcaCtx===m.id?novaL:''}
       ${ls.map(linhaPDV).join('')||'<p class="muted">Escolha na lista os PDVs onde a agência atende esta marca. Todos os produtos já entram marcados; em "Editar" você desmarca o que o PDV não vende.</p>'}`
      :'<p class="muted">Cadastre pelo menos um produto antes de vincular os PDVs.</p>'}
     </div></div>`;};
  return `<form data-f="novaMarca" class="row"><input name="nome" placeholder="Nome da marca (ex.: Opa Bier)" required style="flex:0 1 320px;width:auto" aria-label="Nome da nova marca"><button class="btn">+ Adicionar marca</button></form>
   ${ms.map(bloco).join('')||'<p class="muted">Adicione a primeira marca deste cliente.</p>'}
   <p class="muted">Ordem: 1) cadastre os produtos da marca, 2) escolha os PDVs. Contou menos que o mínimo = Ruptura. Formulário geral (todas as visitas): ${S.forms.filter(f=>f.ativo&&f.geral).map(f=>`<button class="lnk" data-a="editForm" data-id="${f.id}">${esc(f.nome)}</button>`).join(', ')||'nenhum'}.</p>`;
}
const ICO_PDV='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6"/></svg>';
function modalItem(c){
  const it=ui.it||{}, cats=S.marcas.filter(m=>m.clienteId===c.id&&m.ativo);
  const f=(k,lb,extra,ph)=>`<label class="f" style="flex:1 1 200px">${lb}<input data-it="${k}" value="${esc(it[k]||'')}" ${extra||''} ${ph?`placeholder="${ph}"`:''}></label>`;
  return `<div class="ov" style="align-items:flex-start;overflow:auto"><div class="card" role="dialog" aria-label="${it.id?'Editar item':'Cadastrar novo item'}" style="width:100%;max-width:640px;margin:30px auto;gap:14px">
   <div class="row between"><h2 style="font-size:20px">${it.id?'Editar item':'Cadastrar novo item'}</h2><button class="lnk" data-a="itFechar">fechar</button></div>${ui.itErro?`<div class="err">${esc(ui.itErro)}</div>`:''}
   <div class="row">${f('nome','Nome do item','','ex.: Pilsen 350 ml')}</div>
   <div class="row">${f('ean','EAN-13 (unidade)','inputmode="numeric" maxlength="13"','13 números')}${f('dun','DUN-14 (caixa)','inputmode="numeric" maxlength="14"','14 números')}</div>
   <div class="row">${f('pallet','Qtd no pallet (opcional)','type="number" min="0"')}${f('min','Estoque mínimo (un.)','type="number" min="0"')}</div>
   <div class="row" style="align-items:flex-end"><label class="f" style="flex:1 1 200px">Marca<select data-it="cat">${cats.map(m=>`<option value="${m.id}" ${it.cat===m.id?'selected':''}>${esc(m.nome)}</option>`).join('')}<option value="__nova" ${it.cat==='__nova'||!cats.length?'selected':''}>+ Nova marca…</option></select></label>
    ${it.cat==='__nova'||!cats.length?f('novaCat','Nome da nova marca','','ex.: Opa Bier'):''}
    <label class="f" style="flex:1 1 200px">Categoria (opcional)<input data-it="catTxt" value="${esc(it.catTxt||'')}" list="catsLista" placeholder="ex.: Cerveja"><datalist id="catsLista">${[...new Set(S.skus.map(x=>x.cat).filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}</datalist></label></div>
   <div class="row" style="align-items:center;gap:14px">${it.img?`<img src="${it.img}" alt="Foto do item" style="width:90px;height:90px;object-fit:cover;border-radius:8px;border:1px solid #EAECF0">`:''}<label class="f" style="flex:1 1 260px">Foto do item<input type="file" accept="image/*" data-a="itImg" style="padding:8px"></label></div>
   ${ui.novaLoja||ui.editLoja?'<p class="muted">O item fica marcado só para este PDV (nos outros PDVs da marca você marca depois, se quiser).</p>':'<p class="muted">O item entra na lista de produtos da marca e já fica marcado em todos os PDVs dela.</p>'}
   <div class="row"><button class="btn" data-a="itSalvar">Salvar item</button><button class="lnk" data-a="itFechar">cancelar</button></div></div></div>`;
}
function dashCliente(c,lojasAt,msA,ativos,proms,us){
  const H=hoje(),mIni=H.slice(0,8)+'01',cats=marcasDoCli(c.id).map(m=>m.id);
  const vs=S.visitas.filter(v=>v.status!=='Cancelada'&&v.data>=mIni&&v.data<=H&&v.marcas.some(m=>cats.includes(m)));
  const r={conforme:0,atraso:0,subst:0,noshow:0,pendente:0};vs.forEach(v=>{r[resultado(v)]++;});
  const feitas=r.conforme+r.atraso+r.subst, contr=+c.visitasMes||0, fech=feitas+r.noshow;
  const pEnt=contr?Math.round(feitas/contr*100):null, pConf=fech?Math.round(r.conforme/fech*100):null;
  const diaM=+H.slice(8), diasM=+addDias(addDias(mIni,40).slice(0,8)+'01',-1).slice(8), esperado=contr?Math.round(contr*diaM/diasM):0;
  const est=ultimoEstado().filter(e=>{const s=get('skus',e.sid);return s&&s.ativo&&cats.includes(s.marcaId)&&c.lojas.includes(e.lojaId);});
  const rupt=est.filter(e=>emRupt(e.x,get('skus',e.sid))), skR=new Set(rupt.map(e=>e.sid)).size, ljR=new Set(rupt.map(e=>e.lojaId)).size;
  const cor=x=>x===null?'#667085':x>=90?'#0B6E4F':x>=70?'#B7791F':'#B42318';
  const ic=(path,bg,fg)=>`<span style="width:40px;height:40px;border-radius:10px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;flex:none"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${path}</svg></span>`;
  const tile=(icon,lb,val,sub,extra)=>`<div style="background:#fff;border:1px solid #EAECF0;border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(15,27,45,.04)"><div style="display:flex;align-items:center;gap:10px">${icon}<span style="font-size:13px;font-weight:600;letter-spacing:.5px;text-transform:uppercase;color:#475467">${lb}</span></div><div style="font-size:36px;font-weight:700;line-height:1">${val}</div>${extra||''}<div style="font-size:14px;color:#475467">${sub}</div></div>`;
  const barra=(p,c2)=>`<div style="height:8px;background:#F2F4F7;border-radius:4px;overflow:hidden"><div style="width:${Math.min(100,p||0)}%;height:8px;background:${c2}"></div></div>`;
  const mini=(n,lb,k,path)=>`<button type="button" data-a="secIr" data-k="${k}" style="all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px 14px;border-right:1px solid #F2F4F7"><span style="color:#0B6E4F;display:flex"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${path}</svg></span><span><strong style="font-size:20px">${n}</strong> <span style="font-size:14px;color:#475467">${lb}</span></span></button>`;
  const mesNome=new Date(H+'T12:00').toLocaleDateString('pt-BR',{month:'long'});
  return `<div style="display:flex;flex-direction:column;gap:12px">
   <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px">
    ${tile(ic('<path d="M5 12l5 5L20 7"/>','#E3F3EC','#0B6E4F'),`Visitas em ${mesNome}`,`${feitas}<span style="font-size:18px;color:#667085;font-weight:500"> / ${contr||'—'}</span>`,contr?`${pEnt}% do contratado · ${feitas>=esperado?'<span style="color:#0B6E4F;font-weight:600">no ritmo</span>':`<span style="color:#B42318;font-weight:600">${esperado-feitas} abaixo do ritmo</span>`} (esperado até hoje: ${esperado})`:'Contrato sem nº de visitas — preencha em Dados',contr?barra(pEnt,esperado&&feitas>=esperado?'#0B6E4F':cor(esperado?Math.round(feitas/esperado*100):null)):'')}
    ${tile(ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>','#E8EEF6','#1E3A5F'),'Conformidade',`<span style="color:${cor(pConf)}">${pConf===null?'—':pConf+'%'}</span>`,`${r.conforme} conforme · ${r.atraso+r.subst} não conforme · <span style="color:${r.noshow?'#B42318':'inherit'}">${r.noshow} no-show</span>`,fech?barra(pConf,cor(pConf)):'')}
    ${tile(ic('<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',skR?'#FDE5E3':'#E3F3EC',skR?'#B42318':'#0B6E4F'),'Rupturas agora',`<span style="color:${skR?'#B42318':'#0B6E4F'}">${skR}</span>`,skR?`produto${skR>1?'s':''} em falta em ${ljR} PDV${ljR>1?'s':''}`:'nenhum produto em falta')}
    ${tile(ic('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>','#FFF1DB','#8A4B00'),'Contrato mensal',c.valorMes?brl(c.valorMes).replace(',00',''):'—',contr&&c.valorMes?`${brl(c.valorMes/contr)} por visita contratada`:'Preencha em Dados do cliente')}
   </div>
   <div style="display:flex;flex-wrap:wrap;background:#fff;border:1px solid #EAECF0;border-radius:14px;overflow:hidden">
    ${mini(lojasAt.length,lojasAt.length===1?'PDV':'PDVs','marcas','<path d="M3 9l2-5h14l2 5M4 9v11h16V9M9 20v-6h6v6"/>')}
    ${mini(msA.length,msA.length===1?'marca':'marcas','marcas','<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>')}
    ${mini(ativos.length,ativos.length===1?'produto':'produtos','marcas','<path d="M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8"/>')}
    ${mini(proms.length,proms.length===1?'promotor':'promotores','marcas','<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/>')}
    ${mini(us.filter(u=>u.status!=='Inativo').length,us.filter(u=>u.status!=='Inativo').length===1?'acesso ao portal':'acessos ao portal','portal','<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>')}
   </div></div>`;
}
function modalConfMercado(){
  const l=get('lojas',ui.editLoja), cls=S.clientes.filter(c=>c.lojas.includes(l.id)), n=ui.nl||{};
  const mud=[['nome','Nome'],['rede','Rede / bandeira'],['cidade','Cidade'],['uf','UF'],['raio','Raio do check-in'],['lat','Latitude'],['lng','Longitude']].filter(([k])=>{const atual=k==='cidade'?(l.cidade||'').split('/')[0]:k==='uf'?(l.uf||(l.cidade||'').split('/')[1]||''):String(l[k]);return String(n[k]??'').trim().toUpperCase()!==String(atual).trim().toUpperCase();});
  return `<div class="ov" style="align-items:flex-start;overflow:auto"><div class="card" role="dialog" aria-label="Confirmar alteração do PDV" style="width:100%;max-width:560px;margin:60px auto;gap:14px">
   <div style="display:flex;gap:12px;align-items:flex-start"><span class="insic warn" style="flex:none">!</span><div><h2 style="font-size:20px">Essa alteração vale para todos os clientes deste PDV</h2><p class="muted" style="margin-top:4px">${esc(l.nome)} é usado por ${cls.length} clientes. Mudar ${mud.map(m=>m[1].toLowerCase()).join(', ')} muda para todos eles.</p></div></div>
   <div style="border:1px solid #EAECF0;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:6px"><strong style="font-size:13px;color:#475467;text-transform:uppercase;letter-spacing:.04em">Clientes vinculados</strong>${cls.map(c=>`<div style="font-size:15px">• ${esc(c.nome)}${c.id===ui.cliSel?' <span class="muted">(este cliente)</span>':''}</div>`).join('')}</div>
   <p class="muted">Os produtos e mínimos que você marcou valem só para ${esc(get('clientes',ui.cliSel).nome)}.</p>
   <div class="row"><button class="btn" data-a="salvarMercadoOk">Sim, alterar para todos</button><button class="btn ghost" data-a="confMercFechar">Voltar e revisar</button></div></div></div>`;
}
const VINC=['CLT','Diarista','MEI','Freelancer'];
const MOTIVOS=['Pediu desligamento','Desligado pela agência','Fim de contrato','Faltas','Outro'];
function telaPromotores(){
  const ag=(S.agencias||[])[0]||{limite:30}, ativos=S.promotores.filter(p=>p.ativo).length;
  const ed=get('promotores',ui.editProm);
  const sel=(n,ops,v)=>`<select name="${n}">${ops.map(o=>`<option ${v===o?'selected':''}>${o}</option>`).join('')}</select>`;
  return `<section class="col"><div><p class="muted" style="font-size:16px">${ativos} ativos de ${ag.limite} do plano · ${S.promotores.length-ativos} inativos. Só o promotor ativo conta na cobrança.</p></div>
  <div class="card tbl" style="padding:0"><table><thead><tr><th>Promotor</th><th>Vínculo</th><th>Idade</th><th>Clientes</th><th>Situação</th><th></th></tr></thead><tbody>
  ${S.promotores.map(p=>`<tr class="${p.ativo?'':'off'}"><td><strong>${esc(p.nome)}</strong><div style="font-size:13px;color:#667085">${esc(p.cel)} · ${{F:'Feminino',M:'Masculino'}[p.sexo]||'Sexo não informado'}</div></td><td>${esc(p.vinculo||'—')}${p.valor?`<div class="muted">${brl(p.valor)}/visita</div>`:''}</td><td>${idade(p.nasc)??'—'}</td><td style="white-space:normal">${p.marcas.map(id=>`<span class="tag">${esc(get('clientes',id)?.nome||'—')}</span>`).join('')||'—'}</td><td>${p.ativo?st(true):`<span class="pill gray">Inativo</span><div class="muted">${esc(p.motivo||'')}${p.inativoEm?' · '+br(p.inativoEm):''}</div>`}</td>
  <td><button class="lnk" data-a="editProm" data-id="${p.id}">Editar</button>${p.ativo?'':` · <button class="lnk" data-a="promAtivo" data-id="${p.id}">Reativar</button>`}</td></tr>`).join('')}
  </tbody></table></div></section>
  <aside class="card"><h2 style="font-size:19px">${ed?'Editar promotor':'Novo promotor'}</h2>${msgs()}
  <form data-f="salvarProm" style="display:flex;flex-direction:column;gap:12px">
  <label class="f">Nome completo<input name="nome" required value="${esc(ed?.nome)}"></label>
  <div class="row"><label class="f">Sexo<select name="sexo"><option value="">Não informar</option><option value="F" ${ed?.sexo==='F'?'selected':''}>Feminino</option><option value="M" ${ed?.sexo==='M'?'selected':''}>Masculino</option></select></label><label class="f">Nascimento<input type="date" name="nasc" value="${esc(ed?.nasc)}"></label></div>
  <div class="row"><label class="f">Vínculo${sel('vinculo',VINC,ed?.vinculo||'CLT')}</label><label class="f">Valor por visita (R$)<input type="number" step="0.01" min="0" name="valor" value="${esc(ed?.valor||'')}" placeholder="diarista/MEI"></label></div>
  <label class="f">CNPJ (se MEI)<input name="cnpj" value="${esc(ed?.cnpj)}"></label>
  <label class="f">Celular (WhatsApp)<input name="cel" required value="${esc(ed?.cel)}"></label>
  <label class="f">E-mail (login)<input name="email" type="email" required value="${esc(ed?.email)}"></label>
  <fieldset style="border:1px solid #EAECF0;border-radius:8px;padding:12px;margin:0;display:flex;flex-direction:column;gap:6px"><legend style="font-size:13px;font-weight:600;padding:0 4px">Clientes que atende</legend>
  ${S.clientes.filter(c=>c.ativo).map(c=>`<label class="chk"><input type="checkbox" name="marcas" value="${c.id}" ${ed&&ed.marcas.includes(c.id)?'checked':''}>${esc(c.nome)}</label>`).join('')||'<span class="muted" style="font-size:14px">Nenhum cliente cadastrado ainda. Pode salvar assim e marcar depois, quando cadastrar os clientes em Cadastro › Clientes.</span>'}</fieldset>
  ${ed?`<div class="row"><label class="f">Situação<select name="ativo"><option value="1" ${ed.ativo?'selected':''}>Ativo</option><option value="0" ${ed.ativo?'':'selected'}>Inativo</option></select></label><label class="f">Motivo (se inativo)${sel('motivo',[''].concat(MOTIVOS),ed.motivo||'')}</label></div>`:''}
  <button class="btn">${ed?'Salvar alterações':'Salvar e enviar convite'}</button>${ed?'<button type="button" class="lnk" data-a="cancelEdit">Cancelar edição</button>':''}</form>
  <p class="muted" style="font-size:12px">Sexo e idade são usados só nos indicadores da equipe; o cliente nunca vê.</p></aside>`;
}
function telaLojas(){
  return `<section class="col"><div><h1 style="font-size:26px">PDVs</h1><p class="muted">O check-in só é aceito dentro do raio do PDV. PDV nunca é excluído, só inativada.</p></div>
  <div class="card tbl" style="padding:0"><table><thead><tr><th>PDV</th><th>Rede</th><th>Cidade/UF</th><th>Coordenadas</th><th>Raio</th><th>Status</th><th></th></tr></thead><tbody>
  ${S.lojas.map(l=>`<tr class="${l.ativo?'':'off'}"><td><strong>${esc(l.nome)}</strong></td><td>${esc(l.rede)}</td><td>${esc(l.cidade)}</td><td style="font-size:12px">${(+l.lat).toFixed(5)}, ${(+l.lng).toFixed(5)}</td><td>${l.raio} m</td><td>${st(l.ativo,'Ativa','Inativa')}</td><td><button class="lnk" data-a="lojaAtivo" data-id="${l.id}">${l.ativo?'Inativar':'Reativar'}</button></td></tr>`).join('')}
  </tbody></table></div></section>
  <aside class="card"><h2 style="font-size:19px">Novo PDV</h2>${msgs()}
  <form data-f="novaLoja" style="display:flex;flex-direction:column;gap:12px">
  <label class="f">Nome do PDV<input name="nome" required></label>
  <label class="f">Rede / bandeira<input name="rede" required></label>
  <label class="f">Cidade/UF<input name="cidade" required placeholder="Itajaí/SC"></label>
  <div class="row"><label class="f">Latitude<input name="lat" id="lojaLat" required></label><label class="f">Longitude<input name="lng" id="lojaLng" required></label></div>
  <button type="button" class="btn ghost" data-a="minhaPos">Usar minha localização atual</button>
  <p class="muted" style="font-size:12px">No sistema real: mapa para arrastar o pino até a porta do PDV.</p>
  <label class="f">Raio permitido para check-in (m)<input name="raio" type="number" min="30" value="150" required></label>
  <button class="btn">Salvar PDV</button></form></aside>`;
}
const TIPOS={simnao:'Sim / Não',texto:'Texto',numero:'Número',opcoes:'Lista de opções'};
function formEditor(){const fe=ui.formEd;return `<h2 style="font-size:19px">${fe.id?'Editar formulário':'Novo formulário'}</h2>${msgs()}
  <label class="f">Nome<input data-fe="nome" value="${esc(fe.nome)}"></label>
  <label class="chk" style="font-size:15px"><input type="checkbox" data-fe="geral" ${fe.geral?'checked':''}>Formulário geral (aparece em todas as visitas)</label>
  
  ${fe.campos.map((c,i)=>`<div style="border:1px solid #EAECF0;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px">
    <div class="row between"><strong style="font-size:13px">Campo ${i+1}</strong><button class="lnk" data-a="rmCampo" data-i="${i}">Remover</button></div>
    <input data-fe="campo:${i}:label" value="${esc(c.label)}" placeholder="Pergunta" aria-label="Pergunta">
    <div class="row"><select data-fe="campo:${i}:tipo" style="flex:1" aria-label="Tipo">${Object.entries(TIPOS).map(([k,t])=>`<option value="${k}" ${c.tipo===k?'selected':''}>${t}</option>`).join('')}</select>
    <label class="chk"><input type="checkbox" data-fe="campo:${i}:opcional" ${c.opcional?'checked':''}>Opcional</label></div>
    ${c.tipo==='opcoes'?`<input data-fe="campo:${i}:opcoes" value="${esc((c.opcoes||[]).join(', '))}" placeholder="Opções separadas por vírgula" aria-label="Opções">`:''}
  </div>`).join('')}
  <button class="btn ghost" data-a="addCampo">+ Adicionar campo</button>
  <div class="row"><button class="btn" data-a="salvarForm">Salvar formulário</button><button class="lnk" data-a="cancelForm">Cancelar</button></div>`;}
function telaForms(){
  const fe=ui.formEd;
  return `<section class="col"><div class="row between"><div><h1 style="font-size:26px">Formulários</h1><p class="muted">Todos os campos são obrigatórios, exceto os marcados como opcionais.</p></div><button class="btn" data-a="novoForm">+ Novo formulário</button></div>
  <div class="card tbl" style="padding:0"><table><thead><tr><th>Formulário</th><th>Onde aparece</th><th>Campos</th><th>Status</th><th></th></tr></thead><tbody>
  ${S.forms.map(f=>`<tr class="${f.ativo?'':'off'}"><td><strong>${esc(f.nome)}</strong></td><td style="white-space:normal">${f.geral?'Em todas as visitas':(S.marcas.filter(m=>m.formId===f.id).map(m=>`<span class="tag">${esc(nomeCM(m.id))}</span>`).join('')||'<span class="muted">Nenhuma marca usa ainda</span>')}</td><td>${f.campos.length} (${f.campos.filter(c=>c.opcional).length} opcionais)</td><td>${st(f.ativo)}</td><td><button class="lnk" data-a="editForm" data-id="${f.id}">Editar</button> · <button class="lnk" data-a="formAtivo" data-id="${f.id}">${f.ativo?'Inativar':'Reativar'}</button></td></tr>`).join('')}
  </tbody></table></div></section>
  ${fe?`<aside class="card" style="max-width:420px;flex-basis:380px">${formEditor()}</aside>`:''}`;
}
