/* ---------- NUVEM (Supabase): login real, dados compartilhados, tempo real ---------- */
const SB_URL='https://fjhalcxkmyzvrpyfkuog.supabase.co';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZqaGFsY3hrbXl6dnJweWZrdW9nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MzIxNTUsImV4cCI6MjExMjQwODE1NX0.JNtepiMukMoX7KWbRbZpPd5b4YWbycuM9i1FyRW58qU';
var NV={sb:null,ag:null,agNome:'',papel:null,snap:{},timer:null,status:'',ch:null,carregando:false,vazio:false};
try{if(window.supabase&&window.supabase.createClient)NV.sb=window.supabase.createClient(SB_URL,SB_KEY);}catch(e){NV.sb=null;}
function vazio(){return {agencias:[{id:'ag1',nome:NV.agNome||'Minha agência',plano:'Piloto',limite:30,status:'Ativa'}],clientes:[],marcas:[],skus:[],lojas:[],mix:{},minLoja:{},forms:[],promotores:[],usuarios:[],grupos:[],rotinas:[],visitas:[],audit:[]};}
function nvLinhas(){const out=[];
  Object.keys(S).forEach(k=>{const v=S[k];
    if(Array.isArray(v)&&v.every(x=>x&&typeof x==='object')){v.forEach(x=>{if(!x.id)x.id=uid();out.push([k,String(x.id),x]);});}
    else out.push(['obj',k,v]);});
  return out;}
function nvSalvar(){if(!NV.ag)return;clearTimeout(NV.timer);NV.timer=setTimeout(nvFlush,600);}
async function nvFlush(){if(!NV.ag||!NV.sb)return;
  const rows=[];nvLinhas().forEach(([t,id,d])=>{const j=JSON.stringify(d),k=t+'|'+id;if(NV.snap[k]!==j){rows.push({agencia_id:NV.ag,tipo:t,id,dados:d,atualizado_em:new Date().toISOString(),_k:k,_j:j});}});
  if(!rows.length)return;nvStatus('Salvando…');
  for(let i=0;i<rows.length;i+=400){const lote=rows.slice(i,i+400);
    const {error}=await NV.sb.from('registros').upsert(lote.map(({_k,_j,...r})=>r));
    if(error){nvStatus('Erro ao salvar — verifique a internet');return;}
    lote.forEach(r=>{NV.snap[r._k]=r._j;});}
  nvStatus('Salvo na nuvem ✓');}
function nvStatus(t){NV.status=t;const el=document.getElementById('nvst');if(el)el.textContent=t;}
async function nvCarregar(){
  const rows=[];for(let de=0;;de+=1000){const {data,error}=await NV.sb.from('registros').select('tipo,id,dados').eq('agencia_id',NV.ag).range(de,de+999);if(error)throw error;rows.push(...data);if(data.length<1000)break;}
  NV.snap={};const s=vazio();
  rows.forEach(r=>{NV.snap[r.tipo+'|'+r.id]=JSON.stringify(r.dados);if(r.tipo==='obj')s[r.id]=r.dados;else (s[r.tipo]=s[r.tipo]||[]).push(r.dados);});
  return [s,rows.length];}
function nvAplicar(r){const k=r.tipo+'|'+r.id,j=JSON.stringify(r.dados);if(NV.snap[k]===j)return;NV.snap[k]=j;
  if(r.tipo==='obj')S[r.id]=r.dados;else{const a=S[r.tipo]=S[r.tipo]||[];const i=a.findIndex(x=>String(x.id)===r.id);if(i>=0)a[i]=r.dados;else a.push(r.dados);}
  if(!document.activeElement||!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))render();}
function nvTempoReal(){if(NV.ch)NV.sb.removeChannel(NV.ch);
  NV.ch=NV.sb.channel('reg-'+NV.ag).on('postgres_changes',{event:'*',schema:'public',table:'registros',filter:'agencia_id=eq.'+NV.ag},p=>{if(p.new&&p.new.tipo)nvAplicar(p.new);}).subscribe();}
async function nvEntrar(){
  const {data:u}=await NV.sb.auth.getUser();if(!u||!u.user)return false;
  const {data:m,error}=await NV.sb.from('membros').select('agencia_id,papel,nome,agencias(nome)').eq('user_id',u.user.id).maybeSingle();
  if(error||!m){ui.erro='Seu e-mail ainda não está liberado. Peça ao gestor para conferir o seu cadastro de promotor (o e-mail precisa ser o mesmo).';await NV.sb.auth.signOut();return false;}
  NV.ag=m.agencia_id;NV.papel=m.papel;NV.email=u.user.email;NV.agNome=(m.agencias&&m.agencias.nome)||'Minha agência';NV.nome=m.nome||u.user.email;
  NV.carregando=true;render();
  try{const [s,n]=await nvCarregar();S=s;NV.vazio=n===0;}catch(e){NV.carregando=false;ui.erro='Não consegui carregar os dados da nuvem.';render();return false;}
  NV.carregando=false;if(NV.papel!=='gestor')NV.vazio=false;ui.perfil=NV.papel==='gestor'?'gestor':NV.papel;ui.tela='inicio';nvTempoReal();nvStatus('Conectado ✓');render();return true;}
function nvTelaCarregando(){return `<div class="login"><div class="r" style="flex:1"><div class="card" style="max-width:420px;padding:28px;gap:12px;text-align:center"><div class="lvlogo" style="color:#10231C">PROX<span>VI</span></div><p>Carregando os dados da ${esc(NV.agNome||'agência')}…</p></div></div></div>`;}
function nvTelaVazio(){return `<div class="login"><div class="r" style="flex:1"><div class="card" style="max-width:520px;padding:28px;gap:14px"><div class="lvlogo" style="color:#10231C">PROX<span>VI</span></div>
  <h2 style="font-size:22px">Bem-vinda, ${esc(NV.nome||'')}!</h2><p>A <strong>${esc(NV.agNome)}</strong> ainda não tem nenhum dado. Como quer começar?</p>
  <button class="btn" data-a="nvVazio">Começar do zero (cadastro real)</button>
  <button class="btn ghost" data-a="nvExemplo">Carregar dados de exemplo para conhecer</button>
  <p class="muted">Os dados de exemplo ficam salvos na nuvem como se fossem reais. Use só para testar.</p></div></div></div>`;}
async function nvSair(){try{if(NV.sb)await NV.sb.auth.signOut();}catch(e){}location.reload();}

if(NV.sb){NV.sb.auth.getSession().then(({data})=>{if(data&&data.session)nvEntrar();}).catch(()=>{});}

/* fotos na nuvem (bucket privado "fotos") */
NV.fotoPend={};NV.fila=[];
try{NV.fila=JSON.parse(localStorage.getItem('proxvi-fila-fotos')||'[]');NV.fila.forEach(f=>{FOTOS[f.id]=f.url;});}catch(e){NV.fila=[];}
function nvFoto(id){if(!NV.sb||NV.fotoPend[id])return '';NV.fotoPend[id]=1;
  NV.sb.storage.from('fotos').createSignedUrl(id.slice(3),3600).then(({data})=>{if(data&&data.signedUrl){FOTOS[id]=data.signedUrl;render();}else NV.fotoPend[id]=0;}).catch(()=>{NV.fotoPend[id]=0;});return '';}
function nvGuardaFila(){try{localStorage.setItem('proxvi-fila-fotos',JSON.stringify(NV.fila));}catch(e){}}
function nvFilaFoto(id,url){NV.fila.push({id,url});nvGuardaFila();nvEnviaFotos();}
let nvEnviando=false;
async function nvEnviaFotos(){if(nvEnviando||!NV.sb||!NV.ag||!NV.fila.length)return;nvEnviando=true;
  while(NV.fila.length){const f=NV.fila[0];
    try{const blob=await (await fetch(f.url)).blob();const {error}=await NV.sb.storage.from('fotos').upload(f.id.slice(3),blob,{contentType:'image/jpeg',upsert:true});if(error)break;NV.fila.shift();nvGuardaFila();}catch(e){break;}}
  nvEnviando=false;nvStatus(NV.fila.length?`${NV.fila.length} foto(s) aguardando internet`:'Salvo na nuvem ✓');}
window.addEventListener('online',()=>{nvEnviaFotos();nvFlush();});
setInterval(()=>{if(NV.fila.length)nvEnviaFotos();},30000);
async function nvCriarConta(email,senha){
  const {data,error}=await NV.sb.auth.signUp({email,password:senha,options:{emailRedirectTo:location.origin}});
  if(error){const m=error.message||'';ui.erro=/registered|exists/i.test(m)?'Esse e-mail já tem senha. Use “Entrar”.':/security purposes|after \d+ seconds|rate limit/i.test(m)?'Você já pediu isso agora há pouco. Veja se chegou um e-mail de confirmação; se não chegou, espere 1 minuto e tente de novo.':/password/i.test(m)?'A senha precisa ter pelo menos 6 caracteres.':'Não consegui criar a senha: '+m;render();return;}
  if(data&&data.session){ui.lgNovo=false;ui.erro='';ui.msgLogin='✅ Senha criada com sucesso! Entrando…';ui.lgEmail=email;render();setTimeout(()=>nvEntrar(),1200);return;}
  ui.lgNovo=false;ui.lgEmail=email;ui.msgLogin='✅ Senha criada! Falta só confirmar: abra o e-mail que enviamos (veja também o spam), toque no link e depois volte aqui e toque em Entrar.';render();}
