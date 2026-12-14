/* ---------- IMPORTAR PDVs POR PLANILHA ---------- */
const UFS=['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
const IMP_COLS=['codigo','cnpj','nome','rede','endereco','bairro','cidade','uf','cep','latitude','longitude','raio_m','clientes'];
const IMP_ITENS=['pdv','cliente','ean','minimo'];
function impNorm(k){return String(k||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');}
function impDig(x){return String(x||'').replace(/\D/g,'');}
function impLinhas(ws){const rows=XLSX.utils.sheet_to_json(ws,{defval:'',raw:false});return rows.map(r=>{const o={};Object.keys(r).forEach(k=>{let n=impNorm(k);if(n.startsWith('codigo_ou_cnpj')||n==='pdv'||n.startsWith('pdv_'))n='pdv';if(n==='raio'||n==='raio_m_')n='raio_m';if(n==='lat')n='latitude';if(n==='lng'||n==='long'||n==='lon')n='longitude';o[n]=String(r[k]).trim();});return o;}).filter(o=>Object.values(o).some(v=>v!==''));}
function impModelo(){
  const wb=XLSX.utils.book_new();
  const pdvs=[IMP_COLS,['FORT-001','12.345.678/0001-90','Fort Atacadista Itajaí Centro','Fort','Rua Blumenau, 1500','Centro','Itajaí','SC','88302-000','-26.9078','-48.6619','150','Opa Bier'],
    ['FORT-002','','Fort Atacadista Joinville Norte','Fort','Rua XV de Novembro, 4000','Glória','Joinville','SC','','','','','Opa Bier; Cliente Teste 1']];
  const itens=[['codigo ou cnpj do pdv','cliente','ean','minimo'],['FORT-001','Opa Bier','7891234567890','100']];
  const inst=[['Como preencher'],['Aba PDVs: uma linha por loja. Obrigatórios: nome, rede, endereco, cidade, uf.'],['codigo ou cnpj: se o PDV já existir com o mesmo código/CNPJ, ele é atualizado (não duplica).'],['latitude/longitude: se vazias, o sistema busca pelo endereço depois (marcado "conferir localização").'],['raio_m: distância máxima do check-in em metros (padrão 150).'],['clientes: nomes exatamente como cadastrados no sistema, separados por ;'],['Aba Itens por PDV (opcional): uma linha por item em cada PDV. O item precisa estar cadastrado no cliente (busca pelo EAN).'],['Nada é apagado: PDVs que não estão na planilha continuam como estão.']];
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(pdvs),'PDVs');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(itens),'Itens por PDV');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(inst),'Instruções');
  XLSX.writeFile(wb,'modelo-importar-pdvs.xlsx');
}
function impAcharPdv(ref,novos){const r=String(ref||'').trim();if(!r)return null;const d=impDig(r);
  const lista=S.lojas.concat(novos||[]);
  return lista.find(l=>l.codigo&&l.codigo.toLowerCase()===r.toLowerCase())||(d.length>=8?lista.find(l=>l.cnpj&&impDig(l.cnpj)===d):null)||null;}
function impCli(nome){const n=impNorm(nome);return S.clientes.find(c=>impNorm(c.nome)===n);}
function impConferir(pdvs,itens){
  const vistos={},out=[],refs=[];
  pdvs.forEach((r,i)=>{const er=[],av=[];
    ['nome','rede','endereco','cidade','uf'].forEach(k=>{if(!r[k])er.push(`falta ${k}`);});
    const uf=String(r.uf||'').toUpperCase();if(r.uf&&!UFS.includes(uf))er.push('UF inválida');
    const lat=r.latitude?Number(String(r.latitude).replace(',','.')):null,lng=r.longitude?Number(String(r.longitude).replace(',','.')):null;
    if((r.latitude&&(isNaN(lat)||lat<-35||lat>6))||(r.longitude&&(isNaN(lng)||lng<-75||lng>-30)))er.push('coordenada inválida');
    else if(lat==null||lng==null)av.push('sem coordenadas — conferir localização');
    const raio=r.raio_m?Number(r.raio_m):150;if(r.raio_m&&(isNaN(raio)||raio<30))er.push('raio_m deve ser 30 ou mais');
    const cls=String(r.clientes||'').split(/[;,]/).map(x=>x.trim()).filter(Boolean),clObj=[];
    cls.forEach(n=>{const c=impCli(n);if(!c)er.push(`cliente "${n}" não cadastrado`);else clObj.push(c);});
    const chave=(r.codigo||'').toLowerCase()||impDig(r.cnpj)||'';if(chave){if(vistos[chave])er.push(`repetido na planilha (linha ${vistos[chave]})`);else vistos[chave]=i+2;}
    let ex=impAcharPdv(r.codigo,[])||impAcharPdv(r.cnpj,[]),acao=ex?'atualizar':'novo';
    if(!ex&&r.nome&&r.cidade){const m=S.lojas.find(l=>impNorm(l.nome)===impNorm(r.nome)&&impNorm((l.cidade||'').split('/')[0])===impNorm(r.cidade));if(m){ex=m;acao='atualizar';av.push('já existe PDV com o mesmo nome e cidade — será atualizado');}}
    out.push({lin:i+2,r,er,av,acao,ex,lat,lng,raio,uf,clObj});
    if(!er.length)refs.push({codigo:r.codigo,cnpj:r.cnpj,_lin:i+2});
  });
  const its=itens.map((r,i)=>{const er=[];const ref=r.pdv;
    const pdvOk=impAcharPdv(ref,refs)||null;if(!ref)er.push('falta o código/CNPJ do PDV');else if(!pdvOk)er.push(`PDV "${ref}" não encontrado`);
    const c=impCli(r.cliente);if(!r.cliente)er.push('falta cliente');else if(!c)er.push(`cliente "${r.cliente}" não cadastrado`);
    let sku=null;if(c){const m=marcaDoCli(c.id);sku=S.skus.find(s=>s.marcaId===m.id&&impDig(s.ean)===impDig(r.ean));if(!sku)er.push(`EAN ${r.ean||'(vazio)'} não cadastrado em ${c.nome}`);}
    if(r.minimo&&(isNaN(Number(r.minimo))||Number(r.minimo)<0))er.push('mínimo inválido');
    return {lin:i+2,r,er,c,sku,ref};});
  return {pdvs:out,itens:its};
}
function impLer(file){
  if(typeof XLSX==='undefined'){ui.erro='Não consegui carregar o leitor de planilhas. Verifique a internet e tente de novo.';render();return;}
  const fr=new FileReader();fr.onload=()=>{try{
    const wb=XLSX.read(new Uint8Array(fr.result),{type:'array'});
    const nome=n=>wb.SheetNames.find(s=>impNorm(s)===n);
    const abaP=nome('pdvs')||wb.SheetNames[0], abaI=nome('itens_por_pdv')||wb.SheetNames.find(s=>impNorm(s).startsWith('itens'));
    const pdvs=impLinhas(wb.Sheets[abaP]), itens=abaI?impLinhas(wb.Sheets[abaI]):[];
    if(!pdvs.length&&!itens.length){ui.erro='A planilha está vazia.';render();return;}
    ui.imp={etapa:'conferir',arquivo:file.name,...impConferir(pdvs,itens)};render();
  }catch(e){ui.erro='Não consegui ler esse arquivo. Use o modelo (.xlsx) ou um .csv.';render();}};
  fr.readAsArrayBuffer(file);
}
function impAplicar(){
  const im=ui.imp,novos=[];let cri=0,atu=0,vin=0,itn=0;
  im.pdvs.filter(x=>!x.er.length).forEach(x=>{const r=x.r;let l=x.ex;
    const dados={nome:r.nome,rede:r.rede,endereco:r.endereco,bairro:r.bairro||'',cep:r.cep||'',cidade:`${r.cidade}/${x.uf}`,uf:x.uf,raio:x.raio,codigo:r.codigo||(l&&l.codigo)||'',cnpj:r.cnpj||(l&&l.cnpj)||''};
    if(x.lat!=null&&x.lng!=null){dados.lat=x.lat;dados.lng=x.lng;dados.semGeo=false;}
    if(l){Object.assign(l,dados);atu++;}else{l={id:uid(),ativo:true,lat:null,lng:null,semGeo:true,...dados};if(x.lat!=null){l.lat=x.lat;l.lng=x.lng;l.semGeo=false;}S.lojas.push(l);novos.push(l);cri++;}
    x.r._id=l.id;
    x.clObj.forEach(c=>{const m=marcaDoCli(c.id);if(!(m.lojas||[]).includes(l.id)){m.lojas=(m.lojas||[]).concat(l.id);pdvVazio(l.id,m);vin++;}});
  });
  im.itens.filter(x=>!x.er.length).forEach(x=>{const l=impAcharPdv(x.ref,novos);if(!l)return;const m=marcaDoCli(x.c.id);
    if(!(m.lojas||[]).includes(l.id)){m.lojas=(m.lojas||[]).concat(l.id);pdvVazio(l.id,m);vin++;}
    S.mix[l.id]=(S.mix[l.id]||[]).filter(s=>s!==x.sku.id);
    if(x.r.minimo!==''&&x.r.minimo!=null){(S.minLoja[l.id]=S.minLoja[l.id]||{})[x.sku.id]=Number(x.r.minimo);}itn++;});
  const errP=im.pdvs.filter(x=>x.er.length).length,errI=im.itens.filter(x=>x.er.length).length;
  log(`Importou planilha ${im.arquivo}: ${cri} PDVs novos, ${atu} atualizados, ${vin} vínculos com clientes, ${itn} itens`);
  ui.imp={etapa:'fim',cri,atu,vin,itn,errP,errI,erros:im};
}
function impBaixarErros(){const im=ui.imp.erros,wb=XLSX.utils.book_new();
  const p=im.pdvs.filter(x=>x.er.length).map(x=>({linha:x.lin,motivo:x.er.join('; '),...Object.fromEntries(IMP_COLS.map(k=>[k,x.r[k]||'']))}));
  const i=im.itens.filter(x=>x.er.length).map(x=>({linha:x.lin,motivo:x.er.join('; '),'codigo ou cnpj do pdv':x.r.pdv||'',cliente:x.r.cliente||'',ean:x.r.ean||'',minimo:x.r.minimo||''}));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(p.length?p:[{linha:'',motivo:'sem erros'}]),'PDVs');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(i.length?i:[{linha:'',motivo:'sem erros'}]),'Itens por PDV');
  XLSX.writeFile(wb,'linhas-com-erro.xlsx');}
async function geoBuscar(){
  const fila=S.lojas.filter(l=>l.ativo&&(l.lat==null||l.lng==null));if(!fila.length)return;
  ui.geoRodando={feitos:0,total:fila.length,ok:0};render();
  for(const l of fila){
    try{const q=encodeURIComponent([l.endereco,l.bairro,(l.cidade||'').split('/')[0],l.uf,'Brasil'].filter(Boolean).join(', '));
      const r=await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${q}`,{headers:{'Accept-Language':'pt-BR'}});
      const j=await r.json();if(j&&j[0]){l.lat=Number(j[0].lat);l.lng=Number(j[0].lon);l.semGeo=true;l.geoAprox=true;ui.geoRodando.ok++;}}catch(e){}
    ui.geoRodando.feitos++;render();await new Promise(res=>setTimeout(res,1100));}
  log(`Buscou localização pelo endereço de ${ui.geoRodando.ok} PDVs`);ui.msg=`Localização encontrada para ${ui.geoRodando.ok} de ${ui.geoRodando.total} PDVs. Confira no mapa antes de usar no check-in.`;ui.geoRodando=null;save();render();}
function impPainel(){
  const im=ui.imp;if(!im)return '';
  const fechar=`<button class="lnk" data-a="impFechar">fechar</button>`;
  if(im.etapa==='arquivo')return `<div class="addbox"><div class="row between"><strong style="font-size:17px">Importar PDVs por planilha</strong>${fechar}</div>
    <div class="row" style="gap:20px;align-items:flex-start"><div style="flex:1 1 260px;display:flex;flex-direction:column;gap:8px"><span><strong>1.</strong> Baixe o modelo e preencha (aba <em>PDVs</em> e, se quiser, <em>Itens por PDV</em>).</span><button class="btn ghost" style="align-self:flex-start" data-a="impModelo">Baixar modelo (.xlsx)</button></div>
    <div style="flex:1 1 260px;display:flex;flex-direction:column;gap:8px"><span><strong>2.</strong> Envie o arquivo preenchido. Nada é gravado antes da conferência.</span><label class="btn" style="align-self:flex-start;display:inline-flex;align-items:center;cursor:pointer">Escolher arquivo<input type="file" accept=".xlsx,.xls,.csv" data-a="impArq" style="display:none"></label></div></div></div>`;
  if(im.etapa==='conferir'){const ok=im.pdvs.filter(x=>!x.er.length),av=ok.filter(x=>x.av.length),err=im.pdvs.filter(x=>x.er.length),iok=im.itens.filter(x=>!x.er.length),ierr=im.itens.filter(x=>x.er.length);
    const st=x=>x.er.length?`<span class="pill bad">Erro</span>`:x.av&&x.av.length?`<span class="pill warn">Aviso</span>`:`<span class="pill ok">Pronto</span>`;
    const lst=(arr,f)=>arr.slice(0,300).map(f).join('')+(arr.length>300?`<tr><td colspan="6" class="muted">… e mais ${arr.length-300} linhas</td></tr>`:'');
    return `<div class="addbox"><div class="row between"><strong style="font-size:17px">Conferência · ${esc(im.arquivo)}</strong>${fechar}</div>
     <div class="row" style="gap:10px"><span class="pill ok">✅ ${ok.length-av.length} prontos</span><span class="pill warn">⚠️ ${av.length} com aviso</span><span class="pill bad">❌ ${err.length} com erro</span>${im.itens.length?`<span class="muted">· Itens: ${iok.length} prontos, ${ierr.length} com erro</span>`:''}</div>
     <div class="tbl" style="border:1px solid #EAECF0;border-radius:10px;max-height:420px;overflow:auto"><table><thead><tr><th>Linha</th><th>Situação</th><th>PDV</th><th>Cidade</th><th>O que vai acontecer</th><th>Motivo</th></tr></thead><tbody>
      ${lst(im.pdvs,x=>`<tr><td>${x.lin}</td><td>${st(x)}</td><td><strong>${esc(x.r.nome||'—')}</strong><div class="muted">${esc(x.r.rede||'')}${x.clObj.length?' · '+x.clObj.map(c=>esc(c.nome)).join(', '):''}</div></td><td>${esc(x.r.cidade||'')}${x.r.uf?'/'+esc(String(x.r.uf).toUpperCase()):''}</td><td>${x.er.length?'não entra':x.acao==='novo'?'cadastrar':'atualizar'}</td><td style="white-space:normal;font-size:14px">${esc(x.er.concat(x.av).join('; '))}</td></tr>`)}
     </tbody></table></div>
     ${im.itens.length?`<details${ierr.length?' open':''}><summary style="cursor:pointer;font-weight:600">Itens por PDV (${im.itens.length})</summary><div class="tbl" style="border:1px solid #EAECF0;border-radius:10px;max-height:300px;overflow:auto;margin-top:8px"><table><thead><tr><th>Linha</th><th>Situação</th><th>PDV</th><th>Cliente</th><th>Item</th><th>Motivo</th></tr></thead><tbody>
      ${lst(im.itens,x=>`<tr><td>${x.lin}</td><td>${st(x)}</td><td>${esc(x.r.pdv||'')}</td><td>${esc(x.r.cliente||'')}</td><td>${x.sku?esc(x.sku.nome):esc(x.r.ean||'')}${x.r.minimo?` · mín. ${esc(x.r.minimo)}`:''}</td><td style="white-space:normal;font-size:14px">${esc(x.er.join('; '))}</td></tr>`)}</tbody></table></div></details>`:''}
     <div class="row"><button class="btn" data-a="impOk" ${ok.length||iok.length?'':'disabled'}>Importar ${ok.length} PDV${ok.length!==1?'s':''}${iok.length?` e ${iok.length} ite${iok.length!==1?'ns':'m'}`:''}</button><button class="lnk" data-a="impFechar">cancelar</button><span class="muted">As linhas com erro não entram. Corrija e envie de novo depois.</span></div></div>`;}
  if(im.etapa==='fim')return `<div class="addbox"><div class="row between"><strong style="font-size:17px">Importação concluída</strong>${fechar}</div>
    <div class="row" style="gap:10px"><span class="pill ok">${im.cri} PDVs novos</span><span class="pill ok">${im.atu} atualizados</span><span class="pill ok">${im.vin} vínculos com clientes</span><span class="pill ok">${im.itn} itens</span>${im.errP+im.errI?`<span class="pill bad">${im.errP+im.errI} linhas não entraram</span>`:''}</div>
    ${im.errP+im.errI?`<button class="btn ghost" style="align-self:flex-start" data-a="impErros">Baixar linhas com erro (.xlsx)</button>`:''}</div>`;
  return '';
}
