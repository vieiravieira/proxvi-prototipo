/* ---------- GESTOR: minha equipe ---------- */
function barrasH(itens,cor){const max=Math.max(1,...itens.map(x=>x[1]));return itens.map(([lb,n])=>`<div style="display:flex;align-items:center;gap:10px;font-size:16px"><span style="width:130px;flex:none">${esc(lb)}</span><div style="flex:1;background:#F2F4F7;border-radius:6px;height:22px"><div style="width:${n/max*100}%;height:22px;background:${cor};border-radius:6px"></div></div><strong style="width:28px;text-align:right">${n}</strong></div>`).join('');}
function periodoEq(){
  const H=hoje(),s0=segunda(H);
  if(ui.eqPer==='ant')return [addDias(s0,-7),addDias(s0,-1),'Semana passada'];
  if(ui.eqPer==='mes')return [H.slice(0,8)+'01',H,'Este mês'];
  if(ui.eqPer==='mesant'){const f=addDias(H.slice(0,8)+'01',-1);return [f.slice(0,8)+'01',f,'Mês passado'];}
  return [s0,addDias(s0,6),'Esta semana'];
}
function telaEquipe(){
  const [de,ate,rot]=periodoEq(),H=hoje();
  const ps=S.promotores, at=ps.filter(p=>p.ativo), in_=ps.filter(p=>!p.ativo);
  const cont=(arr,f,ordem)=>{const m={};arr.forEach(p=>{const k=f(p);m[k]=(m[k]||0)+1;});return (ordem||Object.keys(m)).filter(k=>m[k]).map(k=>[k,m[k]]);};
  const porSexo=cont(at,p=>({F:'Feminino',M:'Masculino'}[p.sexo]||'Não informado'),['Feminino','Masculino','Não informado']);
  const porIdade=cont(at,p=>faixa(idade(p.nasc)),['18 a 24','25 a 34','35 a 44','45 ou mais','Não informado']);
  const porVinc=cont(at,p=>p.vinculo||'Não informado',['CLT','Diarista','MEI','Freelancer','Não informado']);
  const vs=S.visitas.filter(v=>v.status!=='Cancelada'&&v.data>=de&&v.data<=ate&&(!ui.eqProms.length||ui.eqProms.includes(v.promotorId))&&(!ui.eqMarcas.length||v.marcas.some(m=>ui.eqMarcas.includes(cliDaMarca(m)?.id))));
  const R=arr=>{const r={conforme:0,atraso:0,subst:0,noshow:0,pendente:0};arr.forEach(v=>{r[resultado(v)]++;});r.tot=arr.length;r.fech=r.tot-r.pendente;r.pc=r.fech?Math.round(r.conforme/r.fech*100):null;return r;};
  const T=R(vs);
  const dias=[];for(let d=de;d<=ate&&d<=H;d=addDias(d,1))dias.push(d);
  const maxD=Math.max(1,...dias.map(d=>vs.filter(v=>v.data===d).length));
  const COR={conforme:'#0B6E4F',atraso:'#E0A030',subst:'#8C6BC8',noshow:'#C0392B',pendente:'#D0D5DD'};
  const gp=dias.length>10?6:14;
  const grafico=`<div class="tbl"><div style="display:flex;gap:${gp}px;align-items:flex-end;height:190px;min-width:${dias.length*30}px;border-bottom:2px solid #D0D5DD;padding:0 4px">${dias.map(d=>{const m=vs.filter(v=>v.data===d);return `<div style="flex:1;display:flex;flex-direction:column-reverse;height:${m.length/maxD*170}px;min-width:20px" title="${br(d)}: ${m.length} visitas">${['conforme','atraso','subst','noshow','pendente'].map(k=>{const n=m.filter(v=>resultado(v)===k).length;return n?`<div style="flex:${n};background:${COR[k]}"></div>`:'';}).join('')}</div>`;}).join('')}</div>
   <div style="display:flex;gap:${gp}px;min-width:${dias.length*30}px;padding:4px 4px 0;font-size:${dias.length>10?11:15}px;color:#475467">${dias.map(d=>`<span style="flex:1;min-width:20px;text-align:center">${dias.length>10?d.slice(8):DIAS[new Date(d+'T12:00').getDay()]}</span>`).join('')}</div></div>
   <div class="row" style="font-size:15px;color:#475467">${['conforme','atraso','subst','noshow','pendente'].map(k=>`<span><span style="display:inline-block;width:14px;height:14px;background:${COR[k]};border-radius:3px;vertical-align:middle"></span> ${RES[k][1]}</span>`).join('')}</div>`;
  const linhas=ps.filter(p=>vs.some(v=>v.promotorId===p.id||quem(v)===p.id)).map(p=>{const tit=vs.filter(v=>v.promotorId===p.id);const r=R(tit);const cob=vs.filter(v=>v.executorId===p.id&&v.promotorId!==p.id&&resultado(v)==='subst').length;const pm=vs.filter(v=>quem(v)===p.id).map(permMin).filter(x=>x!==null);return {p,r,cob,perm:pm.length?Math.round(pm.reduce((a,b)=>a+b,0)/pm.length):null};}).sort((a,b)=>(a.r.pc??101)-(b.r.pc??101));
  const maxNs=Math.max(0,...linhas.map(x=>x.r.noshow)),maxAt=Math.max(0,...linhas.map(x=>x.r.atraso+x.r.subst));
  const oc=vs.filter(v=>['atraso','subst','noshow'].includes(resultado(v))).sort((a,b)=>a.data<b.data?1:-1);
  const mIni=ate.slice(0,8)+'01', mFim=addDias(addDias(mIni,40).slice(0,8)+'01',-1);
  const fech=ps.filter(p=>p.vinculo&&p.vinculo!=='CLT').map(p=>{const n=S.visitas.filter(v=>quem(v)===p.id&&v.data>=mIni&&v.data<=mFim&&['conforme','atraso','subst'].includes(resultado(v))).length;return {p,n,tot:n*(+p.valor||0)};}).filter(x=>x.n||x.p.ativo);
  const mesNome=new Date(mIni+'T12:00').toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  const corPc=x=>x===null?'#667085':x>=90?'#08523B':x>=70?'#8A4B00':'#9B1C12';
  return `<section class="col" style="flex-basis:100%;gap:20px">
  <div class="row between"><div><h1>Minha equipe</h1><p style="margin:6px 0 0;font-size:16px;color:#475467">Uso interno da agência — o cliente não vê esta tela.</p></div><button class="btn" data-a="tela" data-k="promotor">Promotores · cadastrar e editar</button></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px">
   <div class="bigcard"><span class="bl">Promotores ativos</span><span class="bign" style="color:#08523B">${at.length}</span></div>
   <div class="bigcard"><span class="bl">Inativos</span><span class="bign" style="color:#667085">${in_.length}</span></div>
   ${porVinc.map(([k,n])=>`<div class="bigcard"><span class="bl">${esc(k)}</span><span class="bign">${n}</span></div>`).join('')}</div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">
   <div class="bigcard"><h2 style="font-size:20px">Por sexo</h2>${barrasH(porSexo,'#1E5AA8')}</div>
   <div class="bigcard"><h2 style="font-size:20px">Por faixa de idade</h2>${barrasH(porIdade,'#0B6E4F')}</div>
   <div class="bigcard"><h2 style="font-size:20px">Inativos e motivo</h2>${in_.length?in_.map(p=>`<div style="font-size:16px"><strong>${esc(p.nome)}</strong> <span class="muted">— ${esc(p.motivo||'Não informado')}${p.inativoEm?' em '+br(p.inativoEm):''}</span></div>`).join(''):'<p class="muted">Nenhum promotor inativo.</p>'}</div></div>
  <div class="row between"><h2 style="font-size:20px">Visitas: ${rot.toLowerCase()} <span class="muted" style="font-size:16px;font-weight:400">${br(de)} a ${br(ate)}</span></h2>
   <div class="perbtn" style="flex-wrap:wrap">${[['sem','Esta semana'],['ant','Semana passada'],['mes','Este mês'],['mesant','Mês passado']].map(([k,t])=>`<button class="${ui.eqPer===k?'on':''}" data-a="eqPer" data-k="${k}" style="font-size:15px;padding:0 14px">${t}</button>`).join('')}</div></div>
  <div class="row" style="align-items:flex-end">${ddMulti('eqProms','Promotores','Todos os promotores',ps.map(p=>[p.id,p.nome]))}${ddMulti('eqMarcas','Clientes','Todos os clientes',S.clientes.map(c=>[c.id,c.nome]))}</div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
   <div class="bigcard"><span class="bl">Combinadas</span><span class="bign">${T.tot}</span></div>
   <div class="bigcard"><span class="bl">Conforme</span><span class="bign" style="color:#08523B">${T.conforme}</span></div>
   <div class="bigcard"><span class="bl">Com atraso</span><span class="bign" style="color:#8A4B00">${T.atraso}</span></div>
   <div class="bigcard"><span class="bl">Por substituto</span><span class="bign" style="color:#6B4AA8">${T.subst}</span></div>
   <div class="bigcard"><span class="bl">No-show</span><span class="bign" style="color:#9B1C12">${T.noshow}</span></div>
   <div class="bigcard"><span class="bl">Conformidade</span><span class="bign" style="color:${corPc(T.pc)}">${T.pc===null?'—':T.pc+'%'}</span></div></div>
  <div class="bigcard"><h2 style="font-size:20px">Dia a dia</h2>${T.tot?grafico:'<p class="muted">Sem visitas no período.</p>'}<p class="muted">No-show = não feita até o fim da semana. "A fazer" = ainda dá tempo nesta semana. Conformidade = conforme ÷ visitas já fechadas.</p></div>
  <div class="bigcard"><h2 style="font-size:20px">Por promotor</h2><p class="muted">Conta as visitas em que ele era o titular. Do pior para o melhor.</p><div class="tbl"><table><thead><tr><th>Promotor</th><th>Combinadas</th><th>Conforme</th><th>Com atraso</th><th>Substituído</th><th>No-show</th><th>Cobriu outros</th><th>Tempo médio em PDV</th><th>Conformidade</th></tr></thead><tbody>
   ${linhas.map(({p,r,cob,perm})=>`<tr><td><strong>${esc(p.nome)}</strong> <span class="muted">${esc(p.vinculo||'')}</span><div>${r.noshow&&r.noshow===maxNs?'<span class="pill bad" style="margin-right:4px">Mais no-show</span>':''}${(r.atraso+r.subst)&&(r.atraso+r.subst)===maxAt?'<span class="pill warn">Mais não conformes</span>':''}</div></td><td>${r.tot}</td><td>${r.conforme}</td><td>${r.atraso}</td><td>${r.subst}</td><td>${r.noshow}</td><td>${cob||'—'}</td><td>${perm===null?'—':perm+' min'}</td><td><strong style="color:${corPc(r.pc)}">${r.pc===null?'—':r.pc+'%'}</strong></td></tr>`).join('')||'<tr><td colspan="9" class="muted">Sem dados.</td></tr>'}</tbody></table></div></div>
  <div class="bigcard"><h2 style="font-size:20px">Ocorrências (${oc.length})</h2><div class="tbl"><table><thead><tr><th>Resultado</th><th>Era para</th><th>Feita em</th><th>Titular</th><th>Quem fez</th><th>PDV</th><th>Clientes</th></tr></thead><tbody>
   ${oc.map(v=>{const r=resultado(v),e=execDia(v);return `<tr><td>${pillRes(r)}${r==='atraso'?` <span class="muted">${diasEntre(v.data,e)} dia(s)</span>`:''}</td><td>${br(v.data)} <span class="muted">${DIAS[new Date(v.data+'T12:00').getDay()]}</span></td><td>${e?br(e)+' <span class="muted">'+DIAS[new Date(e+'T12:00').getDay()]+'</span>':'—'}</td><td>${esc(nomeProm(v.promotorId))}</td><td>${r==='noshow'?'—':esc(nomeProm(quem(v)))}</td><td>${esc(nomeLoja(v.lojaId))}</td><td>${cliTags(v.marcas)}</td></tr>`;}).join('')||'<tr><td colspan="7" class="muted">Nenhuma ocorrência no período.</td></tr>'}</tbody></table></div></div>
  <div class="bigcard"><h2 style="font-size:20px">Fechamento de ${mesNome} — diaristas, MEI e freelancers</h2><p class="muted">Visitas feitas no mês (como titular ou substituto) × valor por visita.</p><div class="tbl"><table><thead><tr><th>Promotor</th><th>Vínculo</th><th>Visitas feitas</th><th>Valor por visita</th><th>A pagar</th></tr></thead><tbody>
   ${fech.map(x=>`<tr class="${x.p.ativo?'':'off'}"><td><strong>${esc(x.p.nome)}</strong>${x.p.cnpj?`<div class="muted">CNPJ ${esc(x.p.cnpj)}</div>`:''}</td><td>${esc(x.p.vinculo)}</td><td>${x.n}</td><td>${brl(x.p.valor)}</td><td><strong>${brl(x.tot)}</strong></td></tr>`).join('')||'<tr><td colspan="5" class="muted">Ninguém com esse vínculo.</td></tr>'}
   ${fech.length>1?`<tr style="font-weight:700"><td>Total</td><td></td><td>${fech.reduce((a,x)=>a+x.n,0)}</td><td></td><td>${brl(fech.reduce((a,x)=>a+x.tot,0))}</td></tr>`:''}</tbody></table></div></div>
  </section>`;
}
