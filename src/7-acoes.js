/* ---------- AÇÕES ---------- */
function geo(ok,falha){
  if(!navigator.geolocation){falha('GPS indisponível neste aparelho.');return;}
  navigator.geolocation.getCurrentPosition(p=>ok(p.coords.latitude,p.coords.longitude),e=>falha('Não consegui obter sua localização ('+(e.message||e.code)+').'),{enableHighAccuracy:true,timeout:15000,maximumAge:0});
}
function gerarRotina(r){
  let n=0;const H=hoje();
  for(let d=r.inicio<H?H:r.inicio;d<=r.fim;d=addDias(d,1)){if(r.dias.includes(new Date(d+'T12:00').getDay())){S.visitas.push(novaVisita(r.promotorId,r.lojaId,r.marcas,d,r.hora,r.id));n++;}}
  return n;
}
function wzSalvar1(){const d=ui.wzd||{},nome=String(d.nome||'').trim();if(!nome)return 'Digite o nome da marca.';if(!d.cli)return 'Escolha de qual cliente é a marca.';
  let cid=d.cli;if(cid==='__novo'){const cn=String(d.cliNome||'').trim();if(!cn)return 'Digite o nome do cliente novo.';cid=uid();S.clientes.push({id:cid,nome:cn,cnpj:'',endereco:'',contato:'',telefone:'',email:'',ativo:true,lojas:[]});log(`Cadastrou o cliente ${cn}`);ui.wzd.cli=cid;}
  if(ui.wz.id){const m=get('marcas',ui.wz.id);if(m.nome!==nome||m.clienteId!==cid){m.nome=nome;m.clienteId=cid;log(`Editou a marca ${nome}`);}}
  else{const id=uid();S.marcas.push({id,clienteId:cid,nome,ativo:true,lojas:[]});ui.wz.id=id;log(`Cadastrou a marca ${nome} (${nomeMarca(id)})`);}
  ui.cliSel=cid;ui.marcaCtx=ui.wz.id;return '';}
function skusCtx(cid){return S.skus.filter(x=>x.ativo&&(ui.marcaCtx?x.marcaId===ui.marcaCtx:marcasDoCli(cid).some(m=>m.ativo&&m.id===x.marcaId))).map(x=>x.id);}
function marcasOk(promotorId,marcas,lojaId){const p=get('promotores',promotorId);const fora=cliNomes(marcas.filter(m=>!p.marcas.includes(cliDaMarca(m)?.id)));if(fora.length)return `${p.nome} não atende: ${fora.join(', ')}.`;const semLoja=[...new Set(marcas.map(m=>cliDaMarca(m)).filter(c=>c&&!c.lojas.includes(lojaId)).map(c=>c.nome))];return semLoja.length?`${semLoja.join(', ')} não é atendido na ${nomeLoja(lojaId)}. Ajuste em Cadastro › Cliente.`:'';}
document.addEventListener('click',e=>{
  if(ui.dd&&!e.target.closest('.dd')){ui.dd=null;render();}
  const b=e.target.closest('[data-a]');if(!b||b.tagName==='SELECT'||b.tagName==='INPUT')return;
  const a=b.dataset.a,id=b.dataset.id;
  ui.erro='';ui.msg='';
  switch(a){
    case 'entrar':ui.perfil=b.dataset.p;ui.tela=null;ui.execId=null;ui.valId=null;ui.relSku=null;break;
    case 'nvVazio':S=vazio();NV.vazio=false;ui.perfil='gestor';ui.tela='inicio';break;
    case 'nvExemplo':S=seed();NV.vazio=false;ui.perfil='gestor';ui.tela='inicio';break;
    case 'sair':if(NV.ag){nvSair();return;}ui.perfil=null;ui.editProm=null;ui.formEd=null;break;
    case 'resetar':S=seed();break;
    case 'tela':ui.tela=b.dataset.k;ui.wz=null;ui.marcaCtx=null;ui.itemModal=false;if(b.dataset.k==='cliente'){ui.cliOpen=null;ui.formEd=null;}if(b.dataset.k==='mercado'){ui.mercOpen=null;ui.lojaCfg=null;ui.novaMerc=false;}if(b.dataset.k==='relatorios'){ui.relMarcas=[];ui.relCats=[];}if(b.dataset.k==='equipe')ui.eqProms=[];ui.editProm=null;ui.valId=null;ui.formEd=null;break;
    case 'marca':ui.marcaSel=id;break;
    case 'agStatus':{const x=get('agencias',id);x.status=b.dataset.v;log(`${b.dataset.v==='Suspensa'?'Suspendeu':'Reativou'} a agência ${x.nome}`);break;}
    case 'marcaAtivo':{const x=get('marcas',id);x.ativo=!x.ativo;log(`${x.ativo?'Reativou':'Inativou'} a marca ${nomeCM(x.id)}`);break;}
    case 'skuAtivo':{const x=get('skus',id);x.ativo=!x.ativo;log(`${x.ativo?'Reativou':'Inativou'} o SKU ${x.nome}`);break;}
    case 'usuarioAtivo':{const x=get('usuarios',id);x.status=x.status==='Inativo'?'Ativo':'Inativo';log(`${x.status==='Ativo'?'Reativou':'Desativou'} o usuário ${x.email}`);break;}
    case 'lojaAtivo':{const x=get('lojas',id);x.ativo=!x.ativo;log(`${x.ativo?'Reativou':'Inativou'} o PDV ${x.nome}`);break;}
    case 'promAtivo':{const x=get('promotores',id);
      if(!x.ativo&&S.promotores.filter(p=>p.ativo).length>=((S.agencias||[])[0]||{limite:30}).limite){ui.erro='Limite de promotores ativos do plano atingido.';break;}
      x.ativo=!x.ativo;if(x.ativo)x.motivo='';else{x.inativoEm=hoje();x.motivo=x.motivo||'Não informado';}log(`${x.ativo?'Reativou':'Inativou'} o promotor ${x.nome}`);break;}
    case 'editProm':ui.editProm=id;break;
    case 'cancelEdit':ui.editProm=null;break;
    case 'minhaPos':geo((la,ln)=>{$('lojaLat').value=la.toFixed(6);$('lojaLng').value=ln.toFixed(6);ui.nl=ui.nl||{};ui.nl.lat=la.toFixed(6);ui.nl.lng=ln.toFixed(6);},m=>{const g=$('geoMsg');if(g)g.textContent=m+' Digite a latitude e a longitude.';else alertMsg(m);});return;
    case 'novoForm':ui.tela='perguntas';ui.formEd={id:null,nome:'',geral:false,marcas:[],campos:[{id:uid(),label:'',tipo:'simnao',opcional:false}]};window.scrollTo(0,0);break;
    case 'editForm':{ui.tela='perguntas';const f=get('forms',id);ui.formEd=JSON.parse(JSON.stringify(f));ui.formEd.marcas=[...new Set((f.marcas||[]).concat(S.marcas.filter(m=>m.formId===f.id).map(m=>m.id)))];window.scrollTo(0,0);break;}
    case 'formAtivo':{const x=get('forms',id);x.ativo=!x.ativo;log(`${x.ativo?'Reativou':'Inativou'} o formulário ${x.nome}`);break;}
    case 'addCampo':ui.formEd.campos.push({id:uid(),label:'',tipo:'simnao',opcional:false});break;
    case 'rmCampo':ui.formEd.campos.splice(+b.dataset.i,1);break;
    case 'cancelForm':ui.formEd=null;ui.formCat=null;break;
    case 'salvarForm':{const fe=ui.formEd;
      if(!fe.nome.trim()){ui.erro='Dê um nome ao formulário.';break;}
      if(!fe.campos.length||fe.campos.some(c=>!c.label.trim())){ui.erro='Todo campo precisa de uma pergunta.';break;}
      if(fe.campos.some(c=>c.tipo==='opcoes'&&!(c.opcoes||[]).length)){ui.erro='Listas de opções precisam de pelo menos uma opção.';break;}
      if(!fe.geral&&!(fe.marcas||[]).length){ui.erro='Escolha em quais clientes esse forms aparece, ou marque “Todas as visitas”.';break;}
      if(fe.id)S.marcas.forEach(m=>{if(m.formId===fe.id)m.formId=null;});
      if(fe.id){Object.assign(get('forms',fe.id),fe);log(`Editou o formulário ${fe.nome}`);}else{fe.id=uid();fe.ativo=true;S.forms.push(fe);log(`Criou o formulário ${fe.nome}`);if(ui.formCat&&get('marcas',ui.formCat)&&!fe.geral)get('marcas',ui.formCat).formId=fe.id;}
      ui.formEd=null;ui.formCat=null;ui.msg='Perguntas salvas.';break;}
    case 'relPer':ui.rel.per=b.dataset.k;if(b.dataset.k==='custom'){ui.rel.de=ui.rel.de||addDias(hoje(),-29);ui.rel.ate=ui.rel.ate||hoje();}ui.relSku=null;break;
    case 'ctab':ui.ctab=b.dataset.k;break;
    case 'aprovarTudo':{const v=get('visitas',ui.valId);skusDaVisita(v).filter(s=>v.skus[s.id]&&!v.skus[s.id].review).forEach(s=>{const k=v.id+s.id;if(!(dec[k]&&dec[k].st))dec[k]=Object.assign(dec[k]||{},{st:'ok'});});concluirVal(v);break;}
    case 'cli':ui.cliSel=id;ui.cliOpen=id;ui.cliVista='pdvs';ui.aj=null;ui.addPdv=null;ui.marcaOpen=null;ui.marcaCtx=null;ui.editLoja=null;ui.editDados=false;ui.novaLoja=false;ui.catSel=null;ui.lojaCfg=null;ui.cliTab='dados';window.scrollTo(0,0);break;
    case 'cliTab':ui.cliTab=b.dataset.k;break;
    case 'catSel':ui.catSel=id;break;
    case 'cliAtivo':{const x=get('clientes',id);x.ativo=!x.ativo;marcasDoCli(x.id).forEach(m=>{m.ativo=x.ativo;});log(`${x.ativo?'Reativou':'Inativou'} o cliente ${x.nome}`);break;}
    case 'carMes':ui.carMes=b.dataset.k;break;
    case 'eqPer':ui.eqPer=b.dataset.k;break;
    case 'troca':ui.trocaId=ui.trocaId===id?null:id;break;
    case 'carSel':ui.carSel=id||null;break;
    case 'carAbrir':ui.tela='cliente';ui.cliOpen=id;ui.cliSel=id;ui.cliVista='pdvs';ui.aj=null;ui.addPdv=null;ui.marcaOpen=b.dataset.m||null;ui.marcaCtx=ui.marcaOpen;ui.cliTab='dados';ui.lojaCfg=null;ui.formEd=null;ui.novaLoja=false;ui.editDados=false;ui.dd=null;window.scrollTo(0,0);break;
    case 'cliVoltar':ui.cliOpen=null;ui.editLoja=null;ui.formEd=null;ui.lojaCfg=null;break;
    case 'navCad':ui.navCad=!ui.navCad;break;
    case 'secIr':{ui.secAberta=Object.assign(ui.secAberta||{},{[b.dataset.k]:true});const k=b.dataset.k;setTimeout(()=>{const el=document.getElementById('sec-'+k);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});},60);break;}
    case 'marcaTog':ui.marcaOpen=ui.marcaOpen===id?null:id;ui.marcaCtx=ui.marcaOpen;ui.novaLoja=false;ui.dd=null;break;
    case 'marcaTiraPdv':{const m=get('marcas',b.dataset.m);m.lojas=(m.lojas||[]).filter(x=>x!==id);log(`Tirou o PDV ${nomeLoja(id)} da marca ${m.nome}`);ui.msg=`${nomeLoja(id)} não atende mais ${m.nome}.`;break;}
    case 'wzNovo':ui.tela='cliente';ui.cliVista='marcas';ui.cliOpen=b.dataset.cli||ui.cliOpen;ui.cliSel=ui.cliOpen;ui.wz={id:null,passo:1};ui.wzd={cli:ui.cliOpen};ui.itemModal=false;ui.marcaCtx=null;window.scrollTo(0,0);break;
    case 'wzAbrir':{const m=get('marcas',id);ui.tela='cliente';ui.cliOpen=m.clienteId;ui.wz={id,passo:+b.dataset.k||1};ui.wzd={nome:m.nome,cli:m.clienteId};ui.cliSel=m.clienteId;ui.marcaCtx=id;ui.itemModal=false;window.scrollTo(0,0);break;}
    case 'wzFechar':ui.wz=null;ui.marcaCtx=null;ui.itemModal=false;break;
    case 'wzVoltar':ui.wz.passo=Math.max(1,ui.wz.passo-1);break;
    case 'wzIr':case 'wzProx':{const alvo=a==='wzIr'?+b.dataset.k:ui.wz.passo+1;if(ui.wz.passo===1){const er=wzSalvar1();if(er){ui.erro=er;break;}}ui.wz.passo=alvo;window.scrollTo(0,0);break;}
    case 'wzFim':{const m=get('marcas',ui.wz.id);ui.msg='Produtos salvos.';ui.wz=null;ui.marcaCtx=null;break;}
    case 'formAtivo':{const f=get('forms',id);f.ativo=!f.ativo;ui.formEd=null;log(`${f.ativo?'Reativou':'Inativou'} as perguntas ${f.nome}`);break;}
    case 'agAba':ui.agAba=b.dataset.k;ui.grp=null;break;
    case 'grpAbrir':ui.grp=id;ui.vn={};window.scrollTo(0,0);break;
    case 'grpVoltar':ui.grp=null;break;
    case 'audDias':ui.audDias=+b.dataset.k;break;
    case 'vnSalvar':{const vn=ui.vn||{},g=get('grupos',ui.grp),H=hoje();if(!vn.prom||!vn.loja||!vn.marca||!(vn.dias||[]).length){ui.erro='Preencha os 4 passos.';break;}
      const er=marcasOk(vn.prom,[vn.marca],vn.loja);if(er){ui.erro=er;break;}
      const ini=g.inicio>H?g.inicio:H,r={id:uid(),grupoId:g.id,promotorId:vn.prom,lojaId:vn.loja,marcas:[vn.marca],dias:[...vn.dias].sort(),hora:'08:00',inicio:ini,fim:addDias(ini,59)};
      S.rotinas.push(r);const n=gerarRotina(r);log(`Rota ${g.nome}: vinculou ${nomeProm(r.promotorId)} em ${nomeLoja(r.lojaId)} (${nomeCat(vn.marca)}), ${r.dias.map(x=>DIAS[x]).join(', ')}`);
      ui.msg=`${nomeProm(r.promotorId)} adicionado à rota: ${n} visitas geradas.`;ui.vn={prom:vn.prom};break;}
    case 'cliVista':ui.cliVista=b.dataset.k;ui.addPdv=null;break;
    case 'pdvIr':ui.cliVista='pdvs';ui.pdvOpen=Object.assign(ui.pdvOpen||{},{[id]:true});break;
    case 'pdvTog':ui.pdvOpen=ui.pdvOpen||{};ui.pdvOpen[id]=!ui.pdvOpen[id];break;
    case 'addPdv':ui.addPdv=b.dataset.k||null;ui.nl={raio:'150'};break;
    case 'ajTog':ui.aj=ui.aj===b.dataset.k?null:b.dataset.k;ui.lojaCfg=b.dataset.l;break;
    case 'pdvItemReat':{const L=b.dataset.l||ui.lojaCfg;S.mix[L]=(S.mix[L]||[]).filter(x=>x!==id);log(`Reativou ${get('skus',id).nome} na ${nomeLoja(L)}`);break;}
    case 'inatAbrir':ui.inat={s:id,l:b.dataset.l,op:'pdv'};break;
    case 'inatFechar':ui.inat=null;break;
    case 'inatOk':{const x=ui.inat,s=get('skus',x.s);if(x.op==='todos'){s.ativo=false;log(`Inativou ${s.nome} em todos os PDVs`);ui.msg=`${s.nome} inativado em todos os PDVs.`;}else{(S.mix[x.l]=S.mix[x.l]||[]).push(s.id);log(`Inativou ${s.nome} só na ${nomeLoja(x.l)}`);ui.msg=`${s.nome} inativado só neste PDV.`;}ui.inat=null;break;}
    case 'pdvAdd':{const l=$('addPdvId').value,m=get('marcas',$('addPdvMarca').value);if(!l){ui.erro='Escolha o PDV.';break;}if(!m){ui.erro='Escolha a marca.';break;}if((m.lojas||[]).includes(l)){ui.erro=`${m.nome} já está neste PDV.`;break;}
      m.lojas=(m.lojas||[]).concat(l);pdvVazio(l,m);log(`Vinculou ${m.nome} ao PDV ${nomeLoja(l)}`);ui.addPdv=null;ui.esc=l;ui.pdvOpen=Object.assign(ui.pdvOpen||{},{[l]:true});ui.msg=`${nomeLoja(l)} adicionado com ${m.nome}.`;break;}
    case 'pdvAddNovo':{const n=ui.nl||{},er=validaNl(n),m=get('marcas',$('addPdvMarca').value);if(er){ui.erro=er;break;}if(!m){ui.erro='Escolha a marca.';break;}const nid=uid(),l={id:nid,ativo:true};aplicaNl(l,n);S.lojas.push(l);m.lojas=(m.lojas||[]).concat(nid);pdvVazio(nid,m);ui.esc=nid;log(`Cadastrou o PDV ${l.nome} com a marca ${m.nome}`);ui.addPdv=null;ui.pdvOpen=Object.assign(ui.pdvOpen||{},{[nid]:true});ui.msg=`“${l.nome}” cadastrado com ${m.nome}.`;break;}
    case 'dCard':ui.dCard=ui.dCard===b.dataset.k?null:b.dataset.k;break;
    case 'pdvSalvar':{const n=ui.nl||{},er=validaNl(n);if(er){ui.erro=er;break;}const nid=uid(),l={id:nid,ativo:true};aplicaNl(l,n);S.lojas.push(l);log(`Cadastrou o PDV ${l.nome}`);ui.novaMerc=false;ui.pdvOpen=Object.assign(ui.pdvOpen||{},{[nid]:true});ui.msg=`“${l.nome}” cadastrado. Agora vincule os clientes atendidos nele.`;break;}
    case 'pdvNovoCliTog':ui.pdvNovoCli=id||null;break;
    case 'escTog':ui.esc=b.dataset.k||null;break;
    case 'impAbrir':ui.imp={etapa:'arquivo'};ui.novaMerc=false;break;
    case 'impFechar':ui.imp=null;break;
    case 'impModelo':impModelo();return;
    case 'impOk':impAplicar();break;
    case 'impErros':impBaixarErros();return;
    case 'geoBuscar':geoBuscar();return;
    case 'exCli':ui.exCli=id;ui.exSku=null;window.scrollTo(0,0);break;
    case 'exItem':ui.exSku=id;ui.erro='';window.scrollTo(0,0);break;
    case 'exVoltarCli':ui.exSku=null;ui.erro='';break;
    case 'exVoltarPdv':ui.exCli=null;ui.exSku=null;ui.erro='';break;
    case 'exSalvarItem':{const v=get('visitas',ui.execId),f=faltaItem(v,b.dataset.sku);if(f.length){ui.erro='Falta: '+f.join(', ')+'.';break;}ui.exSku=null;ui.msg=`${get('skus',b.dataset.sku).nome} salvo.`;window.scrollTo(0,0);break;}
    case 'verSenha':{const i=b.parentElement.querySelector('input');const on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'🙈 ocultar':'👁 mostrar';return;}
    case 'lgNovo':ui.lgNovo=!ui.lgNovo;ui.erro='';ui.msgLogin='';break;
    case 'secTog':{ui.secAberta=ui.secAberta||{};ui.secAberta[b.dataset.k]=!ui.secAberta[b.dataset.k];break;}
    case 'editDados':ui.editDados=!ui.editDados;break;
    case 'novaLojaTog':ui.novaLoja=!ui.novaLoja;if(b.dataset.m)ui.marcaCtx=b.dataset.m;ui.nl={raio:'150'};ui.nlSel=[];ui.nlQ='';ui.nlCat='';ui.nlTodos=false;break;
    case 'itemNovo':{if(b.dataset.cli)ui.cliSel=b.dataset.cli;ui.itPdv=b.dataset.l||null;const cats=S.marcas.filter(m=>m.clienteId===ui.cliSel&&m.ativo);ui.it={cat:b.dataset.m||ui.marcaCtx||ui.nlCat||(cats[0]||{}).id||'__nova'};ui.itErro='';ui.itemModal=true;break;}
    case 'itFechar':ui.itemModal=false;break;
    case 'itemEditar':{if(b.dataset.cli)ui.cliSel=b.dataset.cli;const x=get('skus',id);ui.it={id:x.id,nome:x.nome,ean:x.ean,dun:x.dun,min:String(x.min),pallet:x.pallet?String(x.pallet):'',img:x.img,cat:x.marcaId,catTxt:x.cat||''};ui.itErro='';ui.itemModal=true;break;}
    case 'wzPdv':ui.wzPdv=ui.wzPdv===id?null:id;ui.lojaCfg=ui.wzPdv;break;
    case 'itSalvar':{const it=ui.it||{},nome=String(it.nome||'').trim(),ean=String(it.ean||'').trim(),dun=String(it.dun||'').trim();
      if(!nome){ui.itErro='Informe o nome do item.';break;}
      if(!/^\d{13}$/.test(ean)){ui.itErro='O EAN-13 precisa ter 13 números.';break;}
      if((dun||!it.id)&&!/^\d{14}$/.test(dun)){ui.itErro='O DUN-14 precisa ter 14 números.';break;}
      if(S.skus.some(x=>x.ean===ean&&x.id!==it.id)){ui.itErro='Já existe um item com esse EAN.';break;}
      if(it.min===undefined||it.min===''){ui.itErro='Informe o estoque mínimo.';break;}
      let cat=it.cat;if(!cat||cat==='__nova'){const n=String(it.novaCat||'').trim();if(!n){ui.itErro='Escolha ou crie a marca.';break;}cat=uid();S.marcas.push({id:cat,clienteId:ui.cliSel,nome:n,ativo:true,lojas:[]});}
      if(it.id){const x=get('skus',it.id);Object.assign(x,{marcaId:cat,cat:String(it.catTxt||'').trim()||null,ean,dun,pallet:it.pallet?+it.pallet:null,img:it.img||null,nome,min:+it.min||0});log(`Editou o item ${nome} (${nomeCM(cat)})`);ui.itemModal=false;ui.msg=`Item ${nome} atualizado.`;break;}
      const nid=uid();S.skus.push({id:nid,marcaId:cat,cat:String(it.catTxt||'').trim()||null,ean,dun,pallet:it.pallet?+it.pallet:null,img:it.img||null,nome,min:+it.min||0,ativo:true});
      {const mk=get('marcas',cat);((mk&&mk.lojas)||[]).filter(l=>l!==ui.itPdv).forEach(l=>{const a=S.mix[l]=S.mix[l]||[];if(!a.includes(nid))a.push(nid);});}
      if(ui.novaLoja||ui.editLoja){ui.nlSel=(ui.nlSel||[]).concat(nid);((get('marcas',cat)||{}).lojas||[]).filter(l=>l!==ui.editLoja).forEach(l=>{(S.mix[l]=S.mix[l]||[]).push(nid);});}
      log(`Cadastrou o item ${nome} (${nomeCM(cat)})`);ui.itemModal=false;ui.msg=`Item ${nome} cadastrado.`;break;}
    case 'nlMarcar':{const ids=[...document.querySelectorAll('[data-a=nlItem]')].map(e=>e.dataset.id);ui.nlSel=b.dataset.v==='1'?[...new Set((ui.nlSel||[]).concat(ids))]:(ui.nlSel||[]).filter(x=>!ids.includes(x));break;}
    case 'lojaEditar':{if(b.dataset.m)ui.marcaCtx=b.dataset.m;ui.confMerc=false;ui.confMercOk=false;const l=get('lojas',id),c=get('clientes',ui.cliSel);const cid=(l.cidade||'').split('/');ui.editLoja=id;ui.lojaCfg=id;ui.novaLoja=false;
      ui.nl={nome:l.nome,rede:l.rede,cidade:cid[0],uf:l.uf||cid[1]||'',raio:String(l.raio),lat:String(l.lat),lng:String(l.lng)};
      const idsC=skusCtx(c.id);ui.nlSel=idsC.filter(x=>!(S.mix[id]||[]).includes(x));ui.nlTodos=true;ui.nlQ='';ui.nlCat='';window.scrollTo(0,0);break;}
    case 'lojaEditarSair':ui.editLoja=null;ui.lojaCfg=null;ui.nl={};ui.nlSel=[];ui.nlTodos=false;break;
    case 'tirarLoja':{const ms=ui.marcaCtx?[get('marcas',ui.marcaCtx)]:marcasDoCli(ui.cliSel);ms.forEach(m=>{m.lojas=(m.lojas||[]).filter(x=>x!==id);});log(`Retirou o PDV ${nomeLoja(id)} de ${ms.map(m=>m.nome).join(', ')}`);ui.msg=`${nomeLoja(id)} não atende mais ${ms.map(m=>m.nome).join(', ')}.`;ui.editLoja=null;ui.lojaCfg=null;break;}
    case 'mercAbrir':{const l=get('lojas',id);ui.mercOpen=id;ui.lojaCfg=id;ui.mercCli=null;ui.nl=lerNlDeLoja(l);ui.confMerc2=false;window.scrollTo(0,0);break;}
    case 'mercVoltar':ui.mercOpen=null;ui.lojaCfg=null;ui.nl={};break;
    case 'novaMercTog':ui.novaMerc=!ui.novaMerc;ui.nl={raio:'150'};break;
    case 'mercCli':ui.mercCli=ui.mercCli===id?null:id;break;
    case 'salvarMercSolo':{const n=ui.nl||{},er=validaNl(n);if(er){ui.erro=er;break;}const nid=uid(),l={id:nid,ativo:true};aplicaNl(l,n);S.lojas.push(l);log(`Cadastrou o PDV ${l.nome}`);ui.novaMerc=false;if(ui.wz&&ui.wz.id){const m=get('marcas',ui.wz.id);m.lojas=(m.lojas||[]).concat(nid);ui.msg=`“${l.nome}” cadastrado e marcado para ${m.nome}.`;break;}ui.mercOpen=nid;ui.lojaCfg=nid;ui.nl=lerNlDeLoja(l);ui.msg=`“${l.nome}” cadastrado. Agora vincule as marcas atendidas.`;break;}
    case 'confMerc2Fechar':ui.confMerc2=false;break;
    case 'salvarDadosMercOk':
    case 'salvarDadosMerc':{const l=get('lojas',ui.mercOpen),n=ui.nl||{},er=validaNl(n);if(er){ui.erro=er;break;}
      const cls=S.clientes.filter(c=>c.lojas.includes(l.id));const atual=lerNlDeLoja(l);const dif=Object.keys(atual).some(k=>String(n[k]??'').trim().toUpperCase()!==String(atual[k]).trim().toUpperCase());
      if(!dif){ui.msg='Nada mudou nos dados do PDV.';break;}
      if(a==='salvarDadosMerc'&&cls.length>1){ui.confMerc2=true;break;}
      ui.confMerc2=false;aplicaNl(l,n);log(`Editou os dados do PDV ${l.nome}`);ui.msg=`Dados de “${l.nome}” salvos${cls.length>1?' para todas as marcas':''}.`;break;}
    case 'mercDesvincular':{const c=get('marcas',id);c.lojas=(c.lojas||[]).filter(x=>x!==ui.mercOpen);log(`Desvinculou a marca ${c.nome} do PDV ${nomeLoja(ui.mercOpen)}`);ui.msg=`${c.nome} não é mais atendida neste PDV.`;if(ui.mercCli===id)ui.mercCli=null;break;}
    case 'mercVincular':{const cid=$('mercVinc').value;if(!cid){ui.erro='Escolha a marca para vincular.';break;}const c=get('marcas',cid);c.lojas=(c.lojas||[]).concat(ui.mercOpen);const ids=S.skus.filter(x=>x.marcaId===c.id).map(x=>x.id);S.mix[ui.mercOpen]=(S.mix[ui.mercOpen]||[]).filter(x=>!ids.includes(x));log(`Vinculou a marca ${c.nome} ao PDV ${nomeLoja(ui.mercOpen)}`);ui.msg=`${c.nome} agora é atendida neste PDV.`;ui.mercCli=c.id;break;}
    case 'mercNovaMarca':{const nome=String($('mercNovaMarca').value||'').trim();if(!nome){ui.erro='Digite o nome da marca nova.';break;}const id2=uid();S.clientes.push({id:id2,nome,cnpj:'',endereco:'',contato:'',telefone:'',email:'',ativo:true,lojas:[]});const mid=uid();S.marcas.push({id:mid,clienteId:id2,nome,ativo:true,lojas:[ui.mercOpen]});ui.mercCli=mid;log(`Cadastrou a marca ${nome} e vinculou ao PDV ${nomeLoja(ui.mercOpen)}`);ui.msg=`${nome} cadastrada e vinculada. Use "Editar marca" para completar os dados e cadastrar os produtos.`;break;}
    case 'confMercFechar':ui.confMerc=false;break;
    case 'salvarMercadoOk':ui.confMerc=false;ui.confMercOk=true;/* segue */
    case 'salvarMercado':{if(ui.editLoja&&!ui.confMercOk){const l=get('lojas',ui.editLoja),n=ui.nl||{};const cls=S.marcas.filter(x=>(x.lojas||[]).includes(l.id));
        const dif=['nome','rede','cidade','uf','raio','lat','lng'].some(k=>{const atual=k==='cidade'?(l.cidade||'').split('/')[0]:k==='uf'?(l.uf||(l.cidade||'').split('/')[1]||''):String(l[k]);return String(n[k]??'').trim().toUpperCase()!==String(atual).trim().toUpperCase();});
        if(cls.length>1&&dif){ui.confMerc=true;break;}}
      ui.confMercOk=false;
      const n=ui.nl||{},c=get('clientes',ui.cliSel),req=['nome','rede','cidade','uf','raio','lat','lng'];
      const falta=req.filter(k=>!String(n[k]||'').trim());if(falta.length){ui.erro='Preencha: '+falta.map(k=>({nome:'nome',rede:'rede/bandeira',cidade:'cidade',uf:'UF',raio:'raio',lat:'latitude',lng:'longitude'}[k])).join(', ')+'.';break;}
      const la=parseFloat(String(n.lat).replace(',','.')),ln=parseFloat(String(n.lng).replace(',','.'));if(!isFinite(la)||!isFinite(ln)||Math.abs(la)>90||Math.abs(ln)>180){ui.erro='Latitude/longitude inválidas.';break;}
      if(!(ui.nlSel||[]).length){ui.erro='Selecione pelo menos um produto para este PDV.';break;}
      if(ui.editLoja){const l=get('lojas',ui.editLoja),c2=get('clientes',ui.cliSel),uf=String(n.uf).trim().toUpperCase();Object.assign(l,{nome:n.nome.trim(),rede:n.rede.trim(),cidade:`${n.cidade.trim()}/${uf}`,uf,lat:la,lng:ln,raio:+n.raio||150});
        const idsC=skusCtx(c2.id);S.mix[l.id]=(S.mix[l.id]||[]).filter(x=>!idsC.includes(x)).concat(idsC.filter(x=>!ui.nlSel.includes(x)));
        log(`Editou o PDV ${l.nome} (${c2.nome}: ${ui.nlSel.length} produto(s))`);ui.msg=`“${l.nome}” salvo.`;ui.editLoja=null;ui.lojaCfg=null;ui.nl={};ui.nlSel=[];ui.nlTodos=false;break;}
      const uf=String(n.uf).trim().toUpperCase(),nid=uid();S.lojas.push({id:nid,nome:n.nome.trim(),rede:n.rede.trim(),cidade:`${n.cidade.trim()}/${uf}`,uf,lat:la,lng:ln,raio:+n.raio||150,ativo:true});
      (ui.marcaCtx?[get('marcas',ui.marcaCtx)]:marcasDoCli(c.id)).forEach(m=>{m.lojas=(m.lojas||[]).concat(nid);});const idsC=skusCtx(c.id);S.mix[nid]=idsC.filter(x=>!ui.nlSel.includes(x));
      log(`Cadastrou o PDV ${n.nome} para ${c.nome} com ${ui.nlSel.length} produto(s)`);ui.msg=`“${n.nome}” cadastrado com ${ui.nlSel.length} produto(s).`;ui.novaLoja=false;ui.nl={};ui.nlSel=[];ui.lojaCfg=nid;break;}
    case 'novoFormCat':ui.secAberta=Object.assign(ui.secAberta||{},{produtos:true});ui.formEd={id:null,nome:'',geral:false,campos:[{id:uid(),label:'',tipo:'simnao',opcional:false}]};ui.formCat=id||ui.catSel;break;
    case 'lojaCfgAbrir':ui.lojaCfg=ui.lojaCfg===id?null:id;break;
    case 'lojaCfgSair':ui.lojaCfg=null;break;
    case 'mixToggle':{const L=ui.lojaCfg,ex=S.mix[L]=S.mix[L]||[],s=get('skus',id);const tem=!ex.includes(id);if(tem)ex.push(id);else S.mix[L]=ex.filter(x=>x!==id);log(`${tem?'Retirou':'Incluiu'} ${s.nome} ${tem?'da':'na'} ${nomeLoja(L)}`);break;}
    case 'catTudo':{const L=ui.lojaCfg,ids=S.skus.filter(s=>s.marcaId===id).map(s=>s.id);S.mix[L]=(S.mix[L]||[]).filter(x=>!ids.includes(x)).concat(b.dataset.v==='1'?[]:ids);log(`${nomeLoja(L)}: ${b.dataset.v==='1'?'vende':'não vende'} ${nomeCM(id)}`);break;}
    case 'mixTodas':{const c=get('clientes',ui.cliSel);const ids=S.skus.filter(s=>marcasDoCli(c.id).some(m=>m.id===s.marcaId)).map(s=>s.id);const ex=(S.mix[ui.lojaCfg]||[]).filter(x=>ids.includes(x)),ov=S.minLoja[ui.lojaCfg]||{};
      c.lojas.filter(l=>l!==ui.lojaCfg).forEach(l=>{S.mix[l]=(S.mix[l]||[]).filter(x=>!ids.includes(x)).concat(ex);const o=S.minLoja[l]=S.minLoja[l]||{};ids.forEach(id=>{if(ov[id]!=null)o[id]=ov[id];else delete o[id];});});
      log(`Aplicou o mix e os mínimos da ${nomeLoja(ui.lojaCfg)} em todos os PDVs de ${c.nome}`);ui.msg='Configuração copiada para os outros PDVs deste cliente.';break;}
    case 'minTodas':{const s=get('skus',id),o=S.minLoja[ui.lojaCfg][id];s.min=o;Object.values(S.minLoja).forEach(m=>{delete m[id];});log(`Estoque mínimo de ${s.nome} = ${o} un. em todos os PDVs`);ui.msg=`${s.nome}: mínimo ${o} un. em todos os PDVs.`;break;}
    case 'minPadrao':{delete S.minLoja[ui.lojaCfg][id];log(`${get('skus',id).nome} voltou ao mínimo padrão na ${nomeLoja(ui.lojaCfg)}`);break;}
    case 'mixTodos':{const c=get('clientes',ui.cliSel);const ids=S.skus.filter(s=>marcasDoCli(c.id).some(m=>m.id===s.marcaId)).map(s=>s.id);S.mix[ui.mixLoja]=(S.mix[ui.mixLoja]||[]).filter(x=>!ids.includes(x));log(`Marcou todos os produtos de ${c.nome} na ${nomeLoja(ui.mixLoja)}`);break;}
    case 'mixCopiar':{const de=$('mixDe').value,c=get('clientes',ui.cliSel);ui.mixLoja=ui.lojaCfg;const ids=S.skus.filter(s=>marcasDoCli(c.id).some(m=>m.id===s.marcaId)).map(s=>s.id);S.mix[ui.mixLoja]=(S.mix[ui.mixLoja]||[]).filter(x=>!ids.includes(x)).concat((S.mix[de]||[]).filter(x=>ids.includes(x)));log(`Copiou o mix de ${c.nome} da ${nomeLoja(de)} para a ${nomeLoja(ui.mixLoja)}`);ui.msg='Mix copiado.';break;}
    case 'per':ui.per=b.dataset.k;break;
    case 'cad':ui.cad=b.dataset.k;ui.editProm=null;ui.formEd=null;break;
    case 'ir':ui.tela=b.dataset.k;ui.valId=null;if(b.dataset.marca){ui.relMarcas=b.dataset.marca.split(',');ui.relCats=[];ui.rel.tab='sku';}ui.relSku=b.dataset.sku||null;if(b.dataset.prom)ui.eqProms=[b.dataset.prom];window.scrollTo(0,0);break;
    case 'agTab':ui.agTab=b.dataset.k;break;
    case 'encerrarRotina':{const r=get('rotinas',id);const H=hoje();r.fim=addDias(H,-1);let n=0;S.visitas.forEach(v=>{if(v.rotinaId===r.id&&v.data>=H&&v.status==='Planejada'){v.status='Cancelada';n++;}});log(`Encerrou a rotina de ${nomeProm(r.promotorId)} em ${nomeLoja(r.lojaId)} (${n} visitas futuras canceladas)`);ui.msg=`Rotina encerrada. ${n} visitas futuras canceladas.`;break;}
    case 'cancelarVisita':{const v=get('visitas',id);v.status='Cancelada';log(`Cancelou a visita de ${nomeProm(v.promotorId)} em ${nomeLoja(v.lojaId)} (${br(v.data)})`);break;}
    case 'sem':ui.semana=addDias(ui.semana,+b.dataset.n);break;
    case 'valTab':ui.valTab=b.dataset.k;break;
    case 'abrirVal':ui.valId=id;ui.valMarcas=[];ui.valSts=[];ui.valQ='';ui.dd=null;break;
    case 'ddToggle':ui.dd=ui.dd===b.dataset.k?null:b.dataset.k;break;
    case 'aprovarVisiveis':{const v=get('visitas',ui.valId);skusDaVisita(v).filter(s=>v.skus[s.id]&&!v.skus[s.id].review&&(!ui.valMarcas.length||ui.valMarcas.includes(s.marcaId))&&(!ui.valQ||(s.nome+' '+s.ean).toLowerCase().includes(ui.valQ.toLowerCase()))).forEach(s=>{const k=v.id+s.id;if(!(dec[k]&&dec[k].st))dec[k]=Object.assign(dec[k]||{},{st:'ok'});});break;}
    case 'fecharVal':ui.valId=null;break;
    case 'dec':{const k=b.dataset.k;dec[k]=Object.assign(dec[k]||{},{st:b.dataset.v});break;}
    case 'concluirVal':concluirVal(get('visitas',ui.valId));break;
    case 'abrirVisita':ui.execId=id;ui.histRO=false;ui.exCli=null;ui.exSku=null;break;
    case 'abrirHist':ui.execId=id;ui.histRO=true;break;
    case 'voltarLista':ui.execId=null;ui.exCli=null;ui.exSku=null;break;
    case 'promTab':ui.promTab=b.dataset.k;ui.execId=null;break;
    case 'relVis':ui.relVis=ui.relVis===id?null:id;break;
    case 'checkin':{const v=get('visitas',ui.execId),l=get('lojas',v.lojaId);b.disabled=true;b.textContent='Obtendo GPS…';
      if(l.lat==null||l.lng==null){ui.erro='Este PDV ainda não tem localização cadastrada. Avise o gestor.';b.disabled=false;b.textContent='Fazer check-in (GPS)';render();return;}
      geo((la,ln)=>{const dist=distM(la,ln,l.lat,l.lng);if(dist<=l.raio){fazerCheckin(v,dist,false);}else{ui.erro=`Você está a ${dist} m do PDV. O check-in só é aceito dentro de ${l.raio} m.`;}save();render();},m=>{ui.erro=m;render();});return;}
    case 'checkinDemo':{const v=get('visitas',ui.execId);fazerCheckin(v,Math.round(get('lojas',v.lojaId).raio/4),true);break;}
    case 'tipo':{const x=get('visitas',ui.execId).skus[b.dataset.sku];x.tipo=b.dataset.v;if(x.tipo==='disp'&&!x.linhas.length)x.linhas=[{qtd:'',val:'',lote:''}];break;}
    case 'addLinha':get('visitas',ui.execId).skus[b.dataset.sku].linhas.push({qtd:'',val:'',lote:''});break;
    case 'rmLinha':get('visitas',ui.execId).skus[b.dataset.sku].linhas.splice(+b.dataset.i,1);break;
    case 'foto':abrirCam({v:ui.execId,sku:b.dataset.sku,slot:b.dataset.slot});return;
    case 'finalizar':finalizar(get('visitas',ui.execId));break;
    case 'verFoto':ui.foto=fotoSrc(b.dataset.src);break;
    case 'fecharFoto':ui.foto=null;break;
    case 'relSku':ui.relSku=id||null;break;
    case 'relTab':ui.rel.tab=b.dataset.k;break;
    case 'exportPdf':exportPdf(ui.perfil==='cliente'?'marca':'gestor');log('Exportou relatório em PDF');save();return;
    case 'exportXls':exportXls(ui.perfil==='cliente'?'marca':'gestor');log('Exportou relatório em Excel');save();return;
    default:return;
  }
  save();render();
});
function atualizaLinha(t){const sk=t.dataset.sku,x=get('visitas',ui.execId).skus[sk];x.linhas[+t.dataset.i][t.dataset.k]=t.value;
  const tt=$('tot-'+sk),si=$('sit-'+sk);if(tt)tt.textContent=`Total: ${totalSku(x)} un.`;if(si)si.innerHTML=situacao(x,get('skus',sk));save();}
document.addEventListener('input',e=>{const t=e.target;if(t.form&&t.form.dataset.f==='nvCriar'){const a=t.form.elements.senha.value,b2=t.form.elements.senha2.value,el=document.getElementById('pwchk');if(el)el.innerHTML=`<span class="${a.length>=6?'ok':''}">${a.length>=6?'✓':'○'} pelo menos 6 caracteres</span><span class="${a&&a===b2?'ok':''}">${a&&a===b2?'✓':'○'} as duas senhas iguais</span>`;return;}if(t.dataset.b==='ln')atualizaLinha(t);else if(t.dataset.nl){ui.nl=ui.nl||{};ui.nl[t.dataset.nl]=t.value;}else if(t.dataset.it&&t.tagName==='INPUT'){ui.it=ui.it||{};ui.it[t.dataset.it]=t.value;}else if(t.dataset.wz&&t.tagName==='INPUT'){ui.wzd=ui.wzd||{};ui.wzd[t.dataset.wz]=t.value;}});
function alertMsg(m){ui.erro=m;render();}
document.addEventListener('change',e=>{
  const t=e.target,a=t.dataset.a,bnd=t.dataset.b,fe=t.dataset.fe;
  if(a==='promLogin'){ui.promLogin=t.value;ui.execId=null;}
  else if(a==='cliLogin'){ui.cliLogin=t.value;ui.relSku=null;}
  else if(a==='mixLoja'){ui.mixLoja=t.value;}
  else if(a==='lojaCfg'){ui.lojaCfg=t.value;}
  else if(a==='lojaQ'){ui.lojaQ=t.value;}
  else if(a==='mkQ'){ui.mkQ=t.value;}
  else if(a==='impArq'){const f=t.files&&t.files[0];if(f)impLer(f);t.value='';return;}
  else if(a==='pdvItemAdd'){const L=t.dataset.l;S.mix[L]=(S.mix[L]||[]).filter(x=>x!==t.dataset.id);log(`Incluiu ${get('skus',t.dataset.id).nome} na ${nomeLoja(L)}`);}
  else if(a==='pdvQ'){ui.pdvQ=t.value;}
  else if(a==='pdvSt'){ui.pdvSt=t.value;}
  else if(a==='inatOp'){ui.inat.op=t.value;}
  else if(a==='pdvVincMarca'){const m=get('marcas',t.value),l=t.dataset.l;if(m){m.lojas=(m.lojas||[]).concat(l);pdvVazio(l,m);ui.aj=l+'|'+m.clienteId;ui.esc=l+'|'+m.clienteId;ui.lojaCfg=l;log(`Vinculou ${m.nome} ao PDV ${nomeLoja(l)}`);}}
  else if(t.dataset.vn){const k=t.dataset.vn;ui.vn=ui.vn||{};ui.vn[k]=t.value;if(k==='prom'){ui.vn.loja='';ui.vn.marca='';}if(k==='loja')ui.vn.marca='';}
  else if(t.dataset.vnd!=null){ui.vn=ui.vn||{};const d=+t.dataset.vnd,ds=ui.vn.dias||[];ui.vn.dias=t.checked?[...new Set(ds.concat(d))]:ds.filter(x=>x!==d);}
  else if(a==='mkSt'){ui.mkSt=t.value;}
  else if(t.dataset.wz){ui.wzd=ui.wzd||{};ui.wzd[t.dataset.wz]=t.value;}
  else if(a==='marcaPdv'){const m=get('marcas',t.dataset.m),l=t.dataset.id;if(t.checked){m.lojas=[...new Set((m.lojas||[]).concat(l))];const ids=S.skus.filter(x=>x.marcaId===m.id).map(x=>x.id);S.mix[l]=(S.mix[l]||[]).filter(x=>!ids.includes(x));}else m.lojas=(m.lojas||[]).filter(x=>x!==l);log(`${t.checked?'Incluiu':'Retirou'} o PDV ${nomeLoja(l)} ${t.checked?'na':'da'} marca ${m.nome}`);}
  else if(a==='marcaPdvAll'){const m=get('marcas',t.dataset.m);const ids=S.skus.filter(x=>x.marcaId===m.id).map(x=>x.id);m.lojas=t.checked?S.lojas.filter(l=>l.ativo).map(l=>l.id):[];if(t.checked)m.lojas.forEach(l=>{S.mix[l]=(S.mix[l]||[]).filter(x=>!ids.includes(x));});log(`${t.checked?'Marcou todos os PDVs':'Desmarcou todos os PDVs'} da marca ${m.nome}`);}
  else if(a==='carQ'){ui.carQ=t.value;}
  else if(a==='mercQ'){ui.mercQ=t.value;}
  else if(a==='mercSt'){ui.mercSt=t.value;}
  else if(t.dataset.nl){ui.nl=ui.nl||{};ui.nl[t.dataset.nl]=t.value;return;}
  else if(t.dataset.it){ui.it=ui.it||{};ui.it[t.dataset.it]=t.value;if(t.dataset.it!=='cat')return;}
  else if(a==='nlQ'){ui.nlQ=t.value;}
  else if(a==='nlCat'){ui.nlCat=t.value;}
  else if(a==='nlTodos'){ui.nlTodos=t.checked;}
  else if(a==='nlItem'){const id=t.dataset.id;ui.nlSel=t.checked?[...new Set((ui.nlSel||[]).concat(id))]:(ui.nlSel||[]).filter(x=>x!==id);}
  else if(a==='itImg'){const f=t.files&&t.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,600/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);ui.it=ui.it||{};ui.it.img=cv.toDataURL('image/jpeg',0.85);render();};im.src=r.result;};r.readAsDataURL(f);return;}
  else if(a==='trocaSel'){if(!t.value)return;const v=get('visitas',t.dataset.id);const ant=quem(v);v.executorId=t.value===v.promotorId?null:t.value;v.hist.push({t:agora(),txt:`Promotor trocado: ${nomeProm(ant)} → ${nomeProm(t.value)}`});log(`Trocou o promotor da visita de ${br(v.data)} em ${nomeLoja(v.lojaId)}: ${nomeProm(ant)} → ${nomeProm(t.value)}`);ui.trocaId=null;ui.msg=`${nomeProm(t.value)} vai fazer a visita de ${br(v.data)} no lugar de ${nomeProm(v.promotorId)}.`;}
  else if(a==='carSt'){ui.carSt=t.value;}
  else if(a==='cliLojaAll'){const c=get('clientes',ui.cliSel);c.lojas=t.checked?S.lojas.filter(l=>l.ativo).map(l=>l.id):[];log(`${t.checked?'Marcou todos os PDVs':'Desmarcou todos os PDVs'} para ${c.nome}`);}
  else if(a==='catForm'){const m=get('marcas',t.dataset.id||ui.catSel);m.formId=t.value||null;log(`Marca ${nomeCM(m.id)}: formulário ${t.value?get('forms',t.value).nome:'nenhum'}`);}
  else if(a==='mixCat'){const L=ui.lojaCfg,ids=S.skus.filter(s=>s.marcaId===t.dataset.id).map(s=>s.id);S.mix[L]=(S.mix[L]||[]).filter(x=>!ids.includes(x)).concat(t.checked?[]:ids);log(`${t.checked?'Incluiu':'Retirou'} a marca ${nomeCM(t.dataset.id)} ${t.checked?'na':'da'} ${nomeLoja(L)}`);}
  else if(bnd==='minLoja'){const L=t.dataset.l||ui.lojaCfg,s=get('skus',t.dataset.id),n=Math.max(0,+t.value||0);const o=S.minLoja[L]=S.minLoja[L]||{};if(n===s.min)delete o[s.id];else o[s.id]=n;log(`Estoque mínimo de ${s.nome} na ${nomeLoja(L)}: ${n} un.`);}
  else if(a==='cliLoja'){const c=get('clientes',ui.cliSel);c.lojas=t.checked?[...new Set(c.lojas.concat(t.dataset.id))]:c.lojas.filter(x=>x!==t.dataset.id);log(`${t.checked?'Incluiu':'Retirou'} o PDV ${nomeLoja(t.dataset.id)} ${t.checked?'no':'do'} atendimento de ${c.nome}`);}
  else if(a==='mixSku'){const L=ui.lojaCfg||ui.mixLoja,ex=S.mix[L]=S.mix[L]||[];if(t.checked)S.mix[L]=ex.filter(x=>x!==t.dataset.id);else ex.push(t.dataset.id);log(`${t.checked?'Incluiu':'Retirou'} ${get('skus',t.dataset.id).nome} ${t.checked?'no':'do'} mix da ${nomeLoja(L)}`);}
  else if(a==='valQ')ui.valQ=t.value;
  else if(a==='ddAll'){ui[t.dataset.k]=[];ui.relSku=null;if(t.dataset.k==='relMarcas')ui.relCats=[];}
  else if(a==='ddOpt'){const k=t.dataset.k,ids=t.dataset.ids.split(',');let sel=ui[k].length?ui[k].slice():ids.slice();sel=t.checked?[...new Set(sel.concat(t.dataset.id))]:sel.filter(x=>x!==t.dataset.id);ui[k]=sel.length===ids.length?[]:sel;if(!sel.length)ui[k]=['__nenhum'];if(k==='relMarcas')ui.relCats=[];}
  else if(a==='fMarca')ui.fMarca=t.value;
  else if(a==='fProm')ui.fProm=t.value;
  else if(a==='eqF'){ui.eq[t.dataset.k]=t.value;}
  else if(a==='relF'){ui.rel[t.dataset.k]=t.value;ui.relSku=null;}
  else if(bnd==='skuMin'){const s=get('skus',t.dataset.id);s.min=Math.max(0,+t.value||0);log(`Alterou o estoque mínimo de ${s.nome} para ${s.min} un.`);}
  else if(bnd==='ln'){atualizaLinha(t);return;}
  else if(bnd==='resp'){const v=get('visitas',ui.execId);if(t.dataset.sku){const x=v.skus[t.dataset.sku];x.resp=x.resp||{};(x.resp[t.dataset.form]=x.resp[t.dataset.form]||{})[t.dataset.campo]=t.value;save();return;}(v.respostas[t.dataset.form]=v.respostas[t.dataset.form]||{})[t.dataset.campo]=t.value;save();return;}
  else if(bnd==='decObs'){const k=t.dataset.k;dec[k]=Object.assign(dec[k]||{},{obs:t.value});return;}
  else if(fe){const p=fe.split(':');const val=t.type==='checkbox'?t.checked:t.value;
    if(p[0]==='nome')ui.formEd.nome=val;else if(p[0]==='geral')ui.formEd.geral=!!val;else if(p[0]==='vale')ui.formEd.geral=val==='todas';else if(p[0]==='mk'){const mk=ui.formEd.marcas=ui.formEd.marcas||[];ui.formEd.marcas=val?[...new Set(mk.concat(p[1]))]:mk.filter(x=>x!==p[1]);}
    else{const c=ui.formEd.campos[+p[1]];if(p[2]==='opcoes')c.opcoes=String(val).split(',').map(x=>x.trim()).filter(Boolean);else c[p[2]]=val;if(p[2]!=='tipo')return;}}
  else return;
  save();render();
});
document.addEventListener('submit',e=>{
  const f=e.target.closest('form[data-f]');if(!f)return;e.preventDefault();
  const d=new FormData(f),v=k=>String(d.get(k)||'').trim();ui.erro='';ui.msg='';const fKeep={f:f.dataset.f,vals:[...d.entries()].filter(([,x])=>typeof x==='string')};
  switch(f.dataset.f){
    case 'nvCriar':{const bt=f.querySelector('button.btn');if(bt){bt.disabled=true;bt.textContent='Criando…';}const em=v('email'),se=String(d.get('senha')||''),se2=String(d.get('senha2')||'');if(se!==se2){ui.erro='As duas senhas não são iguais.';ui.restore={f:'nvCriar',vals:[['email',em]]};break;}if(se.length<6){ui.erro='A senha precisa ter pelo menos 6 caracteres.';ui.restore={f:'nvCriar',vals:[['email',em]]};break;}nvCriarConta(em,se);return;}
    case 'pdvNovoCli':{const l=f.dataset.l,nome=v('nome');const id=uid();S.clientes.push({id,nome,cnpj:'',endereco:'',contato:'',telefone:'',email:'',ativo:true,lojas:[]});const mid=uid();S.marcas.push({id:mid,clienteId:id,nome,ativo:true,lojas:[l]});log(`Cadastrou o cliente ${nome} no PDV ${nomeLoja(l)}`);ui.pdvNovoCli=null;ui.aj=l+'|'+id;ui.lojaCfg=l;ui.cliSel=id;ui.msg=`${nome} cadastrado neste PDV. Agora adicione os itens dele.`;break;}
    case 'nvLogin':{const em=v('email');ui.lgEmail=em;const se=String(d.get('senha')||'');(async()=>{const {error}=await NV.sb.auth.signInWithPassword({email:em,password:se});if(error){const m=error.message||'';ui.erro=/not confirmed/i.test(m)?'Este e-mail ainda não foi confirmado. Abra o e-mail de confirmação (veja o spam) ou peça ao gestor para liberar.':/invalid login|credentials/i.test(m)?'E-mail ou senha incorretos.':'Não consegui entrar: '+m;render();return;}ui.erro='';await nvEntrar();})();return;}
    case 'novoGrupo':{const id=uid();S.grupos=S.grupos||[];S.grupos.push({id,nome:v('nome'),inicio:v('inicio'),ativo:true});log(`Criou o grupo de rota ${v('nome')}`);ui.grp=id;ui.vn={};ui.msg='Grupo criado. Agora adicione os promotores.';break;}
    case 'novaAgencia':S.agencias.push({id:uid(),nome:v('nome'),cnpj:v('cnpj'),plano:v('plano'),limite:+v('limite'),valor:v('valor'),status:v('status'),gestor:v('gestor')});log(`Criou a agência ${v('nome')} e convidou ${v('gestor')}`);ui.msg='Agência criada.';break;
    case 'novoCliente':{const id=uid();S.clientes.push({id,nome:v('nome'),cnpj:'',endereco:'',contato:'',telefone:'',email:'',ativo:true,lojas:[]});const mid=uid();S.marcas.push({id:mid,clienteId:id,nome:v('nome'),ativo:true,lojas:[]});ui.marcaOpen=mid;ui.cliSel=id;ui.cliOpen=id;ui.tela='cliente';ui.cliTab='dados';log(`Cadastrou o cliente ${v('nome')}`);break;}
    case 'dadosCliente':{const c=get('clientes',ui.cliSel);['nome','cnpj','endereco','contato','telefone','email','visitasMes','valorMes'].forEach(k=>{c[k]=v(k);});if(!c.nome){ui.erro='Informe o nome do cliente.';break;}log(`Atualizou os dados do cliente ${c.nome}`);ui.msg='Dados salvos.';ui.editDados=false;break;}
    case 'novaMarca':{const id=uid();S.marcas.push({id,clienteId:ui.cliSel,nome:v('nome'),ativo:true,lojas:[]});ui.catSel=id;ui.marcaOpen=id;log(`Cadastrou a marca ${v('nome')} no cliente ${get('clientes',ui.cliSel).nome}`);break;}
    case 'novoSku':
      if(S.skus.some(s=>s.ean===v('ean'))){ui.erro='Já existe um SKU com esse código.';break;}
      ui.catSel=v('marcaId');S.skus.push({id:uid(),marcaId:v('marcaId'),ean:v('ean'),nome:v('nome'),min:+v('min'),ativo:true});log(`Cadastrou o SKU ${v('nome')} (${nomeCM(v('marcaId'))}, mínimo ${v('min')} un.)`);break;
    case 'novoUsuario':S.usuarios.push({id:uid(),clienteId:ui.cliSel,nome:v('nome'),email:v('email'),status:'Convite pendente'});log(`Convidou ${v('email')} para o portal de ${get('clientes',ui.cliSel).nome}`);break;
    case 'novaLoja':{const la=parseFloat(v('lat').replace(',','.')),ln=parseFloat(v('lng').replace(',','.'));
      if(!isFinite(la)||!isFinite(ln)||Math.abs(la)>90||Math.abs(ln)>180){ui.erro='Latitude/longitude inválidas.';break;}
      const nid=uid();S.lojas.push({id:nid,nome:v('nome'),rede:v('rede'),cidade:v('cidade'),lat:la,lng:ln,raio:+v('raio'),ativo:true});log(`Cadastrou o PDV ${v('nome')} (raio ${v('raio')} m)`);if(ui.tela==='cliente'&&get('clientes',ui.cliSel)){const c=get('clientes',ui.cliSel);c.lojas.push(nid);ui.novaLoja=false;const vende=d.getAll('vende').map(String);const idsC=S.skus.filter(x=>x.ativo&&marcasDoCli(c.id).some(m=>m.ativo&&m.id===x.marcaId)).map(x=>x.id);S.mix[nid]=idsC.filter(x=>!vende.includes(x));ui.lojaCfg=nid;ui.msg=`PDV ${v('nome')} cadastrado e incluída em ${c.nome}.`;}else ui.msg='Loja salva.';break;}
    case 'salvarProm':{
      const marcas=d.getAll('marcas').map(String);
      if(!marcas.length&&S.clientes.some(c=>c.ativo)){ui.erro='Marque pelo menos um cliente que o promotor atende.';break;}
      const ed=get('promotores',ui.editProm);
      const extra={sexo:v('sexo'),nasc:v('nasc'),vinculo:v('vinculo'),valor:+v('valor')||0,cnpj:v('cnpj')};
      if(ed){const at=v('ativo')!=='0';if(!at&&ed.ativo){ed.inativoEm=hoje();}if(at)ed.motivo='';else ed.motivo=v('motivo')||ed.motivo||'Não informado';if(at&&!ed.ativo&&S.promotores.filter(p=>p.ativo).length>=((S.agencias||[])[0]||{limite:30}).limite){ui.erro='Limite de promotores ativos do plano atingido.';break;}Object.assign(ed,{nome:v('nome'),cel:v('cel'),email:v('email'),marcas,ativo:at},extra);log(`Editou o promotor ${ed.nome} (clientes: ${marcas.map(id=>get('clientes',id)?.nome).join(', ')})`);ui.editProm=null;}
      else{
        if(S.promotores.filter(p=>p.ativo).length>=((S.agencias||[])[0]||{limite:30}).limite){ui.erro='Limite de promotores ativos do plano atingido.';break;}
        S.promotores.push(Object.assign({id:uid(),nome:v('nome'),cel:v('cel'),email:v('email'),marcas,ativo:true,entrada:hoje()},extra));log(`Cadastrou o promotor ${v('nome')} (clientes: ${marcas.map(id=>get('clientes',id)?.nome).join(', ')})`);}
      break;}
    case 'novaAvulsa':{
      const marcas=S.marcas.filter(m=>m.ativo&&d.getAll('clientes').map(String).includes(m.clienteId)).map(m=>m.id);
      if(!marcas.length){ui.erro='Escolha pelo menos um cliente.';break;}
      const er=marcasOk(v('promotorId'),marcas,v('lojaId'));if(er){ui.erro=er;break;}
      S.visitas.push(novaVisita(v('promotorId'),v('lojaId'),marcas,v('data'),v('hora')));
      log(`Agendou visita avulsa: ${nomeProm(v('promotorId'))} em ${nomeLoja(v('lojaId'))}, ${br(v('data'))} ${v('hora')}`);ui.msg='Visita agendada.';break;}
    case 'novaRotina':{
      const marcas=S.marcas.filter(m=>m.ativo&&d.getAll('clientes').map(String).includes(m.clienteId)).map(m=>m.id),dias=d.getAll('dias').map(Number);
      if(!marcas.length){ui.erro='Escolha pelo menos um cliente.';break;}
      if(!dias.length){ui.erro='Escolha pelo menos um dia da semana.';break;}
      if(v('fim')<v('inicio')){ui.erro='A data final é antes da inicial.';break;}
      const er=marcasOk(v('promotorId'),marcas,v('lojaId'));if(er){ui.erro=er;break;}
      const r={id:uid(),promotorId:v('promotorId'),lojaId:v('lojaId'),marcas,dias,hora:v('hora'),inicio:v('inicio'),fim:v('fim')};
      S.rotinas.push(r);const n=gerarRotina(r);
      log(`Criou rotina: ${nomeProm(r.promotorId)} em ${nomeLoja(r.lojaId)} (${dias.map(x=>DIAS[x]).join(', ')} ${r.hora}), ${n} visitas geradas`);ui.msg=`Rotina criada: ${n} visitas geradas.`;break;}
  }
  if(ui.erro)ui.restore=fKeep;
  save();render();
});
function tipShow(el){let d;try{d=JSON.parse(el.dataset.tip);}catch(e){return;}let f=$('tipf');if(!f){f=document.createElement('div');f.id='tipf';document.body.appendChild(f);}
  const max=15;f.innerHTML=`<b>${esc(d.t)}${d.h?'':' ('+d.i.length+')'}</b>`+d.i.slice(0,max).map(x=>`<div>${esc(x)}</div>`).join('')+(d.i.length>max?`<div style="color:#98A2B3">e mais ${d.i.length-max}…</div>`:'');
  f.style.display='block';const r=el.getBoundingClientRect();let top=r.bottom+6,left=r.left;const fh=f.offsetHeight,fw=f.offsetWidth;if(top+fh>innerHeight-8)top=Math.max(8,r.top-fh-6);if(left+fw>innerWidth-8)left=innerWidth-fw-8;f.style.top=top+'px';f.style.left=left+'px';}
function tipHide(){const f=$('tipf');if(f)f.style.display='none';}
document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(el)tipShow(el);else tipHide();});
document.addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');if(el)tipShow(el);});
document.addEventListener('focusout',tipHide);document.addEventListener('scroll',tipHide,true);
render();
