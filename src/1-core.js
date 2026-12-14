const KEY='proxvi-demo-v11';
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const hoje=()=>iso(new Date());
const addDias=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d);};
const br=s=>s?s.split('-').reverse().join('/'):'';
const agora=()=>Date.now();
const hhmm=t=>{const d=new Date(t);return `${pad(d.getDate())}/${pad(d.getMonth()+1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;};
const DIAS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const FOTOS={};
const fotoSrc=id=>!id?'':(id.startsWith('data:')?id:(FOTOS[id]||(id.startsWith('sb:')&&typeof nvFoto==='function'?nvFoto(id):'')));
function fotoDemo(txt,cor){const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='600'><rect width='800' height='600' fill='${cor}'/><rect x='80' y='120' width='640' height='22' fill='#ffffff55'/><rect x='80' y='300' width='640' height='22' fill='#ffffff55'/><rect x='80' y='480' width='640' height='22' fill='#ffffff55'/><text x='400' y='250' font-family='sans-serif' font-size='44' fill='white' text-anchor='middle'>${txt}</text><text x='400' y='420' font-family='sans-serif' font-size='22' fill='white' text-anchor='middle'>foto de exemplo</text></svg>`;return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);}
function distM(a,b,c,d){const R=6371000,r=x=>x*Math.PI/180;const dl=r(c-a),dn=r(d-b);const h=Math.sin(dl/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(dn/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(h)));}

/* ---------- dados de exemplo ---------- */
function seed(){
  const c1=uid(),c2=uid(),c3=uid(),mC=uid(),mA=uid(),mD=mA,mB=uid(),a1=uid(),a2=uid(),b1=uid(),l1=uid(),l2=uid(),p1=uid(),p2=uid(),p3=uid(),p4=uid();
  const S={
    agencias:[{id:uid(),nome:'Agência Exemplo',cnpj:'00.000.000/0001-00',plano:'Profissional',limite:10,valor:'',status:'Ativa',gestor:'gestor@agenciaexemplo.com.br'}],
    clientes:[{id:c1,visitasMes:16,valorMes:3500,nome:'Cliente Exemplo 1',cnpj:'00.000.000/0001-01',endereco:'Rua Exemplo, 10 — Itajaí/SC',contato:'Contato Exemplo 1',telefone:'(47) 90000-1001',email:'trade@cliente1.com.br',ativo:true,lojas:[l1,l2]},{id:c2,visitasMes:12,valorMes:2400,nome:'Cliente Exemplo 2',cnpj:'00.000.000/0001-02',endereco:'Av. Exemplo, 200 — Blumenau/SC',contato:'Contato Exemplo 2',telefone:'(47) 90000-1002',email:'trade@cliente2.com.br',ativo:true,lojas:[l1,l2]},{id:c3,visitasMes:4,valorMes:900,nome:'Cliente Exemplo 3',cnpj:'00.000.000/0001-03',endereco:'Rua Exemplo, 30 — Itajaí/SC',contato:'Contato Exemplo 3',telefone:'(47) 90000-1003',email:'trade@cliente3.com.br',ativo:true,lojas:[l2]}],
    mix:{[l2]:[a2]},minLoja:{},
    marcas:[{id:mA,clienteId:c1,nome:'Cliente Exemplo 1',formId:'fpos',ativo:true,lojas:[l1,l2]},{id:mB,clienteId:c2,nome:'Cliente Exemplo 2',ativo:true,lojas:[l1,l2]},{id:mC,clienteId:c3,nome:'Cliente Exemplo 3',ativo:true,lojas:[l2]}],
    skus:[{id:a1,marcaId:mA,ean:'7890000000001',cat:'Energético',nome:'Energético Tradicional 473 ml',min:12,ativo:true},{id:a2,marcaId:mA,ean:'7890000000002',cat:'Energético',nome:'Energético Tropical 473 ml',min:6,ativo:true},{id:b1,marcaId:mB,ean:'7890000000101',cat:'Cerveja',nome:'Cerveja Pilsen 350 ml',min:20,ativo:true},{id:uid(),marcaId:mD,ean:'7890000000301',cat:'Isotônico',nome:'Isotônico Limão 500 ml',min:8,ativo:true},{id:uid(),marcaId:mC,ean:'7890000000201',cat:'Água',nome:'Água Mineral 500 ml',min:10,ativo:true}],
    usuarios:[{id:uid(),clienteId:c1,nome:'Contato Cliente 1',email:'contato@cliente1.com.br',status:'Ativo'},{id:uid(),clienteId:c2,nome:'Contato Cliente 2',email:'contato@cliente2.com.br',status:'Convite pendente'}],
    promotores:[{id:p1,nome:'Promotor Exemplo 1',cel:'(47) 90000-0001',email:'promotor1@email.com',marcas:[c1,c2],ativo:true,sexo:'F',nasc:'1995-03-10',vinculo:'CLT',valor:0,entrada:'2025-02-01'},{id:p2,nome:'Promotor Exemplo 2',cel:'(47) 90000-0002',email:'promotor2@email.com',marcas:[c1],ativo:true,sexo:'M',nasc:'2003-07-22',vinculo:'Diarista',valor:80,entrada:'2026-06-15'},{id:p3,nome:'Promotor Avulso 3',cel:'(47) 90000-0003',email:'promotor3@email.com',marcas:[c1,c2,c3],ativo:true,sexo:'F',nasc:'1988-11-02',vinculo:'MEI',cnpj:'00.000.000/0001-33',valor:95,entrada:'2026-01-10'},{id:p4,nome:'Promotor Exemplo 4',cel:'(47) 90000-0004',email:'promotor4@email.com',marcas:[c2],ativo:false,sexo:'M',nasc:'1979-05-30',vinculo:'Freelancer',valor:70,entrada:'2025-08-01',inativoEm:'2026-10-31',motivo:'Pediu desligamento'}],
    lojas:[{id:l1,nome:'PDV Exemplo Centro',rede:'Rede X',cidade:'Itajaí/SC',lat:-26.9078,lng:-48.6619,raio:150,ativo:true},{id:l2,nome:'PDV Exemplo Bairro',rede:'Rede Y',cidade:'Itajaí/SC',lat:-26.9160,lng:-48.6700,raio:200,ativo:true}],
    forms:[
      {id:'fchk',nome:'Checklist de exposição',geral:true,ativo:true,campos:[{id:uid(),label:'Ponto extra montado?',tipo:'simnao',opcional:false},{id:uid(),label:'Preço na etiqueta está correto?',tipo:'simnao',opcional:false},{id:uid(),label:'Observações',tipo:'texto',opcional:true}]},
      {id:'fpos',nome:'Posicionamento na gôndola',geral:false,ativo:true,campos:[{id:uid(),label:'Posição na gôndola',tipo:'opcoes',opcoes:['Altura dos olhos','Superior','Inferior'],opcional:false},{id:uid(),label:'Nº de frentes',tipo:'numero',opcional:false}]}
    ],
    grupos:[{id:'g1',nome:'Itajaí - Centro',inicio:addDias(hoje(),-28),ativo:true}],rotinas:[],visitas:[],audit:[]
  };
  const H=hoje();
  S.rotinas.push({id:uid(),grupoId:'g1',promotorId:p2,lojaId:l2,marcas:[mA],dias:[2,4],hora:'10:00',inicio:addDias(H,-28),fim:addDias(H,30)});
  S.rotinas.push({id:uid(),grupoId:'g1',promotorId:p1,lojaId:l1,marcas:[mA,mB],dias:[1,3,5],hora:'09:00',inicio:addDias(H,-21),fim:addDias(H,30)});
  S.rotinas.forEach(rot=>{for(let d=rot.inicio;d<=rot.fim;d=addDias(d,1)){if(rot.dias.includes(new Date(d+'T12:00').getDay()))S.visitas.push(novaVisita(rot.promotorId,rot.lojaId,rot.marcas,d,rot.hora,rot.id));}});
  S.visitas.push(novaVisita(p1,l2,[mA,mB],H,'14:00'));
  S.visitas.push(novaVisita(p2,l2,[mA],H,'10:00'));
  // execuções passadas
  const passadas=S.visitas.filter(v=>v.data<H).sort((x,y)=>x.data<y.data?-1:1);
  const cnt={};
  passadas.forEach((v,i)=>{
    const pi=(cnt[v.promotorId]=(cnt[v.promotorId]||0)+1),e2=v.promotorId===p2;
    if(e2?pi%5===3:pi%8===3)return; // não feita
    if(e2&&pi%4===0)v.executorId=p3; // substituto
    let atraso=(e2?pi%3===1:pi%6===2)?1:0;if(addDias(v.data,atraso)>=H)atraso=0;
    const fin=new Date(addDias(v.data,atraso)+'T'+v.hora).getTime()+50*60000;
    v.checkin={t:fin-(25+(i%5)*12)*60000,dist:20+i%9*3,demo:false};
    v.skus={};
    S.skus.filter(s=>v.marcas.includes(s.marcaId)&&!(S.mix[v.lojaId]||[]).includes(s.id)).forEach((s,j)=>{
      const rupt=(i+j)%5===3;
      const linhas=rupt?[]:[{qtd:String(4+((i*3+j*5)%9)),val:addDias(v.data,15+((i+j)%4)*20),lote:'L'+(100+i)},{qtd:String(3+((i+j)%6)),val:addDias(v.data,90),lote:''}];
      v.skus[s.id]={tipo:rupt?'rupt':'disp',linhas,fotos:{antes:fotoDemo('ANTES · '+s.nome,'#7A8794'),depois:fotoDemo('DEPOIS · '+s.nome,'#1F7A5A')},review:{st:'ok',obs:''}};
    });
    v.respostas={};
    S.forms.filter(f=>formOk(f,v.marcas,S)).forEach(f=>{v.respostas[f.id]={};f.campos.forEach(c=>{v.respostas[f.id][c.id]=c.tipo==='simnao'?(i%4?'Sim':'Não'):c.tipo==='opcoes'?c.opcoes[i%3]:c.tipo==='numero'?String(2+i%4):'';});});
    v.finalizadaEm=fin;v.analiseDesde=fin;v.status='Aprovada';v.aprovadaEm=fin+3*3600000;
    v.hist=[{t:v.checkin.t,txt:'Check-in dentro do raio'+(atraso?` (fora da data: era ${br(v.data)})`:'')},{t:fin,txt:'Visita finalizada → Em análise'},{t:v.aprovadaEm,txt:'Aprovada pelo gestor'}];
  });
  const fe=passadas.filter(v=>v.status==='Aprovada'&&v.promotorId===p1);const ult=fe[fe.length-1], penult=fe[fe.length-2];
  if(ult&&ult.skus){ult.status='Em análise';ult.analiseDesde=agora()-30*3600000;ult.finalizadaEm=ult.analiseDesde;Object.values(ult.skus).forEach(x=>x.review=null);ult.hist=ult.hist.slice(0,2);delete ult.aprovadaEm;}
  if(penult&&penult.skus){penult.status='Refazer';const k=Object.keys(penult.skus)[0];penult.skus[k].review={st:'rep',obs:'Foto do depois sem mostrar a gôndola inteira.'};penult.refazer=[k];penult.hist=penult.hist.slice(0,2).concat([{t:penult.finalizadaEm+5*3600000,txt:'Reprovada: 1 SKU para refazer'}]);delete penult.aprovadaEm;}
  return S;
}
function novaVisita(promotorId,lojaId,marcas,data,hora,rotinaId){return {id:uid(),promotorId,lojaId,marcas:[...marcas],data,hora,rotinaId:rotinaId||null,status:'Planejada',checkin:null,skus:{},respostas:{},hist:[],refazer:[]};}

let S; try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){} if(!S||!S.visitas)S=seed();
function save(){if(typeof NV!=='undefined'&&NV&&NV.ag){nvSalvar();return;}try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
const ui={perfil:null,tela:null,marcaSel:null,editProm:null,erro:'',msg:'',promLogin:null,marcaLogin:null,agTab:'avulsa',semana:null,fMarca:'',fProm:'',valId:null,valTab:'fila',execId:null,foto:null,relTab:'sku',eqPer:'sem',carMes:'atual',trocaId:null,carCli:[],carLoja:[],carSt:'ativos',carQ:'',carSel:null,catSel:null,lojaCfg:null,relCats:[],cliSel:null,cliTab:'dados',mixLoja:null,cliLogin:null,relMarcas:[],eq:{},eqProms:[],eqMarcas:[],valMarcas:[],valSts:[],valQ:'',dd:null,relSku:null,rel:{},formEd:null};
const QUEM={admin:'Super Admin',gestor:'Gestor (Agência Exemplo)'};
function log(acao){S.audit.unshift({t:new Date().toLocaleString('pt-BR'),quem:ui.perfil==='promotor'?(get('promotores',ui.promLogin)?.nome||'Promotor'):(QUEM[ui.perfil]||ui.perfil),acao});}
const get=(arr,id)=>S[arr].find(x=>x.id===id);
const cliDaMarca=id=>get('clientes',get('marcas',id)?.clienteId);
const nomeMarca=id=>cliDaMarca(id)?.nome||'—';
const nomeCat=id=>get('marcas',id)?.nome||'—';
const nomeCM=id=>{const a=nomeMarca(id),b=nomeCat(id);return a===b?a:a+' · '+b;};
function pdvVazio(l,m){const ids=S.skus.filter(x=>x.marcaId===m.id).map(x=>x.id);S.mix[l]=[...new Set((S.mix[l]||[]).concat(ids))];}
function marcaDoCli(cid){let m=S.marcas.find(x=>x.clienteId===cid&&x.ativo)||S.marcas.find(x=>x.clienteId===cid);if(!m){const c=get('clientes',cid);m={id:uid(),clienteId:cid,nome:c?c.nome:'',ativo:true,lojas:[]};S.marcas.push(m);}return m;}
const cliNomes=arr=>[...new Set(arr.map(nomeMarca))];
const cliTags=arr=>cliNomes(arr).map(n=>`<span class="tag">${esc(n)}</span>`).join('');
const marcasDoCli=cid=>S.marcas.filter(m=>m.clienteId===cid);
const nomeLoja=id=>get('lojas',id)?.nome||'—';
const nomeProm=id=>get('promotores',id)?.nome||'—';
const st=(on,a='Ativo',b='Inativo')=>`<span class="pill ${on?'ok':'gray'}">${on?a:b}</span>`;
const footer=`<footer>Via sistema <strong style="color:#101828">Proxvi</strong></footer>`;
const msgs=()=>(ui.erro?`<div class="err">${ui.erro}</div>`:'')+(ui.msg?`<div class="okmsg">${ui.msg}</div>`:'');
const STCOR={Planejada:'gray','Em andamento':'blue','Em análise':'warn',Aprovada:'ok',Refazer:'bad',Cancelada:'gray'};
const pillSt=s=>`<span class="pill ${STCOR[s]||'gray'}">${s==='Refazer'?'Reprovada · Refazer':s}</span>`;
const FEITA=['Em análise','Aprovada','Refazer'];
const quem=v=>v.executorId||v.promotorId;
function resultado(v){if(v.status==='Cancelada')return null;const feita=FEITA.includes(v.status)||v.status==='Em andamento';
  if(feita){if(v.executorId&&v.executorId!==v.promotorId)return 'subst';return execDia(v)===v.data?'conforme':'atraso';}
  return addDias(segunda(v.data),6)<hoje()?'noshow':'pendente';}
const RES={conforme:['ok','Conforme'],atraso:['warn','Com atraso'],subst:['warn','Por substituto'],noshow:['bad','No-show'],pendente:['gray','A fazer']};
const pillRes=r=>r?`<span class="pill ${RES[r][0]}">${RES[r][1]}</span>`:'';
const idade=n=>{if(!n)return null;const d=new Date(n+'T12:00'),h=new Date();let a=h.getFullYear()-d.getFullYear();if(h<new Date(h.getFullYear(),d.getMonth(),d.getDate()))a--;return a;};
const faixa=a=>a===null?'Não informado':a<25?'18 a 24':a<35?'25 a 34':a<45?'35 a 44':'45 ou mais';
const permMin=v=>v.checkin&&v.finalizadaEm?Math.round((v.finalizadaEm-v.checkin.t)/60000):null;
const brl=n=>'R$ '+(+n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const execDia=v=>v.checkin?iso(new Date(v.checkin.t)):null;
const diasEntre=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/86400000);
function totalSku(x){return (x.linhas||[]).reduce((a,l)=>a+(+l.qtd||0),0);}
const minDe=(s,lojaId)=>{const o=(S.minLoja||{})[lojaId];return o&&o[s.id]!=null?o[s.id]:s.min;};
const minX=(x,s)=>x&&x.min!=null?x.min:s.min;
function formOk(f,marcas,SS){SS=SS||S;return f.ativo&&(f.geral||marcas.some(m=>(f.marcas||[]).includes(m)||(SS.marcas.find(k=>k.id===m)||{}).formId===f.id));}
const emRupt=(x,s)=>!!x&&(x.tipo==='rupt'||(x.tipo==='disp'&&totalSku(x)<minX(x,s)));
function situacao(x,sku){if(!x||!x.tipo)return '';if(x.tipo==='rupt')return '<span class="pill bad">Ruptura · zerado</span>';const t=totalSku(x),mn=minX(x,sku);return t<mn?`<span class="pill bad">Ruptura · ${t} un. (mín. ${mn})</span>`:`<span class="pill ok">Disponível · ${t} un.</span>`;}

let rq=false;
function render(){if(rq)return;rq=true;setTimeout(()=>{rq=false;doRender();},0);}
function syncLojas(){S.clientes.forEach(c=>{S.marcas.filter(m=>m.clienteId===c.id).forEach((m,i)=>{if(i===0)m.nome=c.nome;});});S.marcas.forEach(m=>{if(!m.lojas)m.lojas=[...((get('clientes',m.clienteId)||{}).lojas||[])];});S.clientes.forEach(c=>{c.lojas=[...new Set(S.marcas.filter(m=>m.clienteId===c.id).flatMap(m=>m.lojas))];});}
function doRender(){
  if(typeof S!=='undefined'&&S&&S.marcas)syncLojas();
  const r=document.getElementById('root');
  const tela=NV.carregando?nvTelaCarregando():NV.ag&&NV.vazio?nvTelaVazio():!ui.perfil?login():({admin,gestor,promotor,cliente}[ui.perfil]||login)();
  r.innerHTML=`<div class="app">${tela}${footer}</div>`+(ui.foto?`<div class="ov" data-a="fecharFoto"><img src="${ui.foto}" alt="Foto ampliada"></div>`:'');
  if(ui.restore){const k=ui.restore;ui.restore=null;const fm=r.querySelector(`form[data-f="${k.f}"]`);if(fm){const seen={};k.vals.forEach(([n,val])=>{const els=[...fm.querySelectorAll(`[name="${n}"]`)];if(!els.length)return;const t=els[0].type;if(t==='checkbox'||t==='radio'){els.forEach(el=>{if(el.value===val)el.checked=true;});if(t==='checkbox'&&!seen[n]){seen[n]=1;}}else if(t!=='password'&&t!=='file'){els[0].value=val;}});fm.querySelectorAll('input[type=checkbox]').forEach(el=>{if(seen[el.name]===undefined&&k.vals.length)el.checked=k.vals.some(([n,val])=>n===el.name&&val===el.value);});}}
}
function login(){
  return `<div class="login"><div class="l"><div class="brand"><div class="mark">P</div>PROXVI</div>
  <div style="max-width:460px;display:flex;flex-direction:column;gap:14px"><h1 style="font-size:28px;line-height:1.1">Gestão de promotores para agências de trade marketing</h1>
  <p style="margin:0;color:#C5D0DC;font-size:17px;line-height:1.5">Agenda, execução no PDV, validação e relatórios por cliente — num só lugar.</p><ul style="list-style:none;padding:0;margin:8px 0 0;display:flex;flex-direction:column;gap:12px"><li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg><span>Check-in por GPS e fotos só pela câmera ao vivo: fim das visitas “de fachada”.</span></li><li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg><span>Validação por produto antes do cliente ver — a imagem da sua agência protegida.</span></li><li><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg><span>Conformidade, no-show e ruptura em tempo real, por cliente e por promotor.</span></li></ul></div>
  <p style="margin:0;font-size:13px;color:#9FB0C2">App de exemplo · dados salvos só neste navegador · <button class="lnk" style="color:#9FB0C2" data-a="resetar">restaurar dados de exemplo</button></p></div>
  <div class="r"><div class="card" style="width:100%;max-width:420px;padding:28px;gap:16px">
  <h2 style="font-size:20px">Entrar</h2>${ui.erro?`<div class="err">${esc(ui.erro)}</div>`:''}
  ${NV.sb?`<form data-f="nvLogin" ${ui.lgNovo?'hidden':''} style="display:flex;flex-direction:column;gap:12px"><label class="f">E-mail<input type="email" name="email" required autocomplete="username" placeholder="voce@agencia.com.br" value="${esc(ui.lgEmail||'')}"></label>
  <label class="f">Senha<span class="pwbox"><input type="password" name="senha" required autocomplete="current-password" placeholder="••••••••"><button type="button" class="pwver" data-a="verSenha" aria-label="Mostrar senha">👁 mostrar</button></span></label><button class="btn">Entrar</button></form>
  ${ui.msgLogin?`<div class="okmsg">${esc(ui.msgLogin)}</div>`:''}
  ${ui.lgNovo?`<form data-f="nvCriar" style="display:flex;flex-direction:column;gap:10px;border-top:1px solid #E6EBE8;padding-top:12px"><strong>Primeiro acesso: crie sua senha</strong><span class="muted" style="font-size:14px">Use o e-mail que a agência cadastrou para você.</span><label class="f">E-mail<input type="email" name="email" required></label><label class="f">Nova senha (mínimo 6)<span class="pwbox"><input type="password" name="senha" minlength="6" required autocomplete="new-password"><button type="button" class="pwver" data-a="verSenha" aria-label="Mostrar senha">👁 mostrar</button></span></label><label class="f">Repita a senha<span class="pwbox"><input type="password" name="senha2" minlength="6" required autocomplete="new-password"><button type="button" class="pwver" data-a="verSenha" aria-label="Mostrar senha">👁 mostrar</button></span></label><div id="pwchk" class="pwchk"><span>○ pelo menos 6 caracteres</span><span>○ as duas senhas iguais</span></div><button class="btn">Criar senha</button><button type="button" class="lnk" data-a="lgNovo">cancelar</button></form>`:`<button class="lnk" data-a="lgNovo">Primeiro acesso? Criar senha</button>`}`:'<p class="muted">Sem conexão com o servidor agora.</p>'}
  <p class="muted" style="border-top:1px solid #E6EBE8;padding-top:12px">Só quer conhecer? Veja a demonstração (não salva na nuvem):</p>
  <div class="demo">
   <button data-a="entrar" data-p="admin"><strong>Super Admin</strong><small>dona da plataforma</small></button>
   <button data-a="entrar" data-p="gestor"><strong>Gestor</strong><small>Agência Exemplo</small></button>
   <button data-a="entrar" data-p="promotor"><strong>Promotor</strong><small>app no celular</small></button>
   <button data-a="entrar" data-p="cliente"><strong>Cliente</strong><small>portal de leitura</small></button>
  </div>
  <div style="border-top:1px solid #E6EBE8;padding-top:14px;font-size:14px;color:#475467">É uma agência e ainda não usa? <a href="#" onclick="return false">Agendar demonstração</a></div>
  </div></div></div>`;
}
function topbar(dark,label){
  if(dark)return `<div class="top dark"><div class="brand"><div class="mark">P</div>PROXVI<span class="pill" style="background:#24344A">${label}</span></div><button class="lnk" style="color:#C5D0DC" data-a="sair">Sair</button></div>`;
  return `<div class="top"><div class="row"><div class="logo-ag">[LOGO DA AGÊNCIA]</div><strong style="font-size:15px">Agência Exemplo</strong></div><div class="row"><span class="muted">${label}</span><button class="lnk" data-a="sair">Sair</button></div></div>`;
}
function sideNav(items){return `<nav class="side">${items.map(i=>i.sub?`<div class="sub">${i.sub}</div>`:`<button class="${ui.tela===i.k?'on':''}" data-a="tela" data-k="${i.k}"><span>${i.t}</span>${i.b?`<span class="badge">${i.b}</span>`:''}</button>`).join('')}</nav>`;}
function emBreve(){return `<section class="col"><div class="card"><h2 style="font-size:20px">Fora do escopo deste exemplo</h2><p class="muted">Esta tela não faz parte das fases 1 a 5.</p></div></section>`;}

/* ---------- SUPER ADMIN ---------- */
function admin(){
  ui.tela=ui.tela||'agencias';
  let m='';
  if(ui.tela==='agencias'){
    const cls={Ativa:'ok','Em teste':'warn',Suspensa:'bad'};
    m=`<section class="col"><h1 style="font-size:26px">Agências</h1>
    <div class="card tbl" style="padding:0"><table><thead><tr><th>Agência</th><th>Plano</th><th>Promotores ativos</th><th>Clientes</th><th>Status</th><th></th></tr></thead><tbody>
    ${S.agencias.map((a,i)=>{const ativos=i===0?S.promotores.filter(p=>p.ativo).length:0;const marcas=i===0?S.clientes.filter(x=>x.ativo).length:0;
      return `<tr><td><strong>${esc(a.nome)}</strong><div style="font-size:12px;color:#667085">${esc(a.cnpj)}</div></td><td>${esc(a.plano)}</td><td>${ativos} / ${esc(a.limite)}</td><td>${marcas}</td><td><span class="pill ${cls[a.status]}">${a.status}</span></td>
      <td>${a.status==='Suspensa'?`<button class="lnk" data-a="agStatus" data-id="${a.id}" data-v="Ativa">Reativar</button>`:`<button class="lnk" data-a="agStatus" data-id="${a.id}" data-v="Suspensa">Suspender</button>`}</td></tr>`;}).join('')}
    </tbody></table></div><p class="muted">Agência nunca é excluída, só suspensa. Cobrança por promotor ativo/mês.</p></section>
    <aside class="card"><h2 style="font-size:19px">Nova agência</h2>${msgs()}
    <form data-f="novaAgencia" style="display:flex;flex-direction:column;gap:12px">
    <label class="f">Razão social / nome<input name="nome" required></label>
    <label class="f">CNPJ<input name="cnpj" required></label>
    <div class="row"><label class="f">Plano<select name="plano"><option>Essencial</option><option>Profissional</option></select></label><label class="f">Limite promotores<input name="limite" type="number" min="1" required></label></div>
    <div class="row"><label class="f">Status<select name="status"><option>Em teste</option><option>Ativa</option></select></label><label class="f">R$ / promotor<input name="valor" placeholder="da proposta"></label></div>
    <p class="muted" style="font-weight:600;color:#475467">Primeiro gestor (recebe convite)</p>
    <label class="f">E-mail do gestor<input name="gestor" type="email" required></label>
    <button class="btn">Criar agência e enviar convite</button></form></aside>`;
  } else if(ui.tela==='auditoria') m=auditoria(true);
  else m=emBreve();
  return topbar(true,'Super Admin')+`<div class="body">${sideNav([{k:'agencias',t:'Agências'},{k:'planos',t:'Planos'},{k:'assinaturas',t:'Assinaturas'},{k:'demos',t:'Demonstrações'},{k:'auditoria',t:'Auditoria global'}])}<main>${m}</main></div>`;
}
function auditoria(global){
  return `<section class="col"><div><h1 style="font-size:26px">${global?'Auditoria global':'Auditoria'}</h1><p class="muted">Registro de quem fez o quê. Não pode ser editado nem excluído.</p></div>
  <div class="card tbl" style="padding:0"><table><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th></tr></thead><tbody>
  ${S.audit.length?S.audit.map(a=>`<tr><td>${esc(a.t)}</td><td>${esc(a.quem)}</td><td style="white-space:normal">${esc(a.acao)}</td></tr>`).join(''):`<tr><td colspan="3" class="muted">Nada registrado ainda. Faça alguma ação e volte aqui.</td></tr>`}
  </tbody></table></div></section>`;
}

/* ---------- GESTOR: estrutura ---------- */
function gestor(){
  ui.tela=ui.tela||'inicio';
  const m={inicio:telaInicio,painel:telaPainel,agenda:telaAgendaRotas,validacao:telaValidacao,relatorios:()=>relatorio('gestor'),equipe:telaEquipe,cliente:telaCliente,mercado:telaPdvs,marca:telaMarca,perguntas:telaPerguntas,promotor:telaPromotor,historico:()=>auditoria(false)}[ui.tela]||telaInicio;
  return `<div class="body lv">${navGestor()}<div class="mainwrap">${crumb()}<main>${m()}</main></div></div>`;
}
