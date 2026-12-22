import {firebaseConfig} from "./firebase-config.js";
import {sections,questions,labels} from "./questions.js";
const app=document.querySelector("#app"), login=document.querySelector("#login"), setup=document.querySelector("#setup");
const identity=document.querySelector("#identity"), signout=document.querySelector("#signout");
const params=new URLSearchParams(location.search), surveyId=params.get("survey"), wantResults=params.get("view")==="results";
const cleanId=id=>typeof id==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let auth,db,api,user,isAdmin=false,epoch=0;
const $=s=>document.querySelector(s);
const toast=msg=>{const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,4800)};
const link=(id,result=false)=>{let u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("survey",id);if(result)u.searchParams.set("view","results");return u.toString()};
const read=(...p)=>api.getDoc(api.doc(db,...p));
const date=t=>t?.toDate?.().toLocaleString("pt-BR")||"—";
const heading=(title,sub,action="")=>'<div class="toolbar"><div><div class="eyebrow">SAGA SENAI · PESQUISA COM STAKEHOLDERS</div><h1>'+esc(title)+'</h1><div class="muted">'+esc(sub)+'</div></div>'+action+'</div>';
const error=(msg)=>{app.innerHTML=heading("Não foi possível acessar esta coleta","Confira o link ou solicite acesso ao professor.")+'<div class="card"><p>'+esc(msg)+'</p><a class="secondary" href="./">Voltar ao início</a></div>'};
const safeVideo=s=>{try{let u=new URL(s);return u.protocol==="https:"?u.href:""}catch{return ""}};
const userCode=()=>'<div class="card"><h3>Seu código de acesso</h3><p class="muted">Compartilhe este identificador com o professor caso precise consultar resultados de uma equipe.</p><input id="uid" type="text" value="'+esc(user.uid)+'" readonly><div class="actions"><button class="ghost" id="copyuid">Copiar código</button></div></div>';
function bindUID(){if($("#copyuid"))$("#copyuid").onclick=()=>copy(user.uid)}
async function copy(s){try{await navigator.clipboard.writeText(s);toast("Copiado!")}catch{prompt("Copie o texto:",s)}}
function qsFor(s){
 const clone=structuredClone(sections);
 if(s.template==="geral"){
  const replacements={
  q04:{label:"Qual é a sua relação com o problema?",options:["Executo o processo","Planejo ou coordeno","Aprovo decisões","Acompanho os resultados","Presto suporte","Outra","Não se aplica"]},
  q05:{label:"Quais ferramentas são utilizadas no processo atual?",options:["Excel / planilhas","ERP ou sistema interno","Aplicativo ou site","Documentos em papel","Comunicação verbal","Outra","Não sei avaliar"]},
  q06:{label:"Quanto tempo, aproximadamente, é necessário para realizar o processo?"},
  q07:{options:["Dependência de planilhas","Demora","Retrabalho","Falta de informações","Conflitos de recursos","Mudanças inesperadas","Dificuldade de acompanhamento","Nenhuma","Outras"]},
  q08:{label:"Com que frequência é necessário refazer ou ajustar o processo?"},
  q09:{options:["Atrasos","Retrabalho","Desperdícios","Ociosidade","Horas extras","Erros de informação","Nenhuma","Outras / não sei avaliar"]},
  q10:{label:"Descreva uma situação real de dificuldade no processo (opcional)."},
  q11:{label:"Quais são as etapas do processo e suas durações?"},
  q12:{label:"Há horários ou janelas específicas para executar atividades?"},
  q13:{label:"Como são distribuídas as responsabilidades e atividades?"},
  q14:{label:"Quais prazos ou antecedências devem ser considerados?"},
  q15:{label:"Como são definidas as prioridades?"},
  q16:{label:"Quais regras, recursos e restrições precisam ser considerados?"},
  q17:{label:"Quem aprova ou altera decisões no processo?"},
  q20:{label:"A solução proposta pode facilitar a execução do processo."},
  q21:{label:"A visualização das informações pode apoiar a tomada de decisão."}};
  clone.flatMap(x=>x.questions).forEach(q=>Object.assign(q,replacements[q.id]||{}));
 }
 return clone;
}
const flat=s=>qsFor(s).flatMap(x=>x.questions);
const campaignTitle=s=>s.project+" · "+s.company;
function surveyCard(id,s){return '<article class="card"><span class="pill '+(s.status==="closed"?"closed":"")+'">'+(s.status==="open"?"Aberta":"Encerrada")+'</span><h2 style="margin-top:13px">'+esc(s.title)+'</h2><p class="muted">'+esc(campaignTitle(s))+'</p><div class="actions"><a class="primary" href="'+esc(link(id,true))+'">Ver respostas</a><button class="ghost copy-link" data-id="'+esc(id)+'">Copiar link da pesquisa</button></div></article>'}
async function route(){
 const current=++epoch;
 identity.textContent=user?.displayName||user?.email||"";
 signout.hidden=!user;
 if(!user){location.reload();return}
 app.innerHTML='<div class="card">Carregando coletas…</div>';
 try{
  isAdmin=(await read("admins",user.uid)).exists();
  if(current!==epoch)return;
  if(surveyId){
   if(!cleanId(surveyId)){error("Identificador inválido.");return}
   const doc=await read("surveys",surveyId);
   if(!doc.exists()){error("Coleta não localizada.");return}
   const s=doc.data();
   const reviewer=isAdmin||(await read("surveys",surveyId,"reviewers",user.uid)).exists();
   if(current!==epoch)return;
   if(wantResults){if(reviewer)await showResults(surveyId,s);else error("Você não possui autorização para visualizar as respostas.");}
   else await showSurvey(surveyId,s,reviewer);
  }else if(isAdmin)await dashboard();
  else{app.innerHTML=heading("Olá, "+(user.displayName?.split(" ")[0]||"participante"),"Use o link da pesquisa ou dos resultados fornecido pelo professor.")+userCode()+'<div class="card"><h2>Acessar uma coleta</h2><label for="surveyurl">Link compartilhado</label><input id="surveyurl" type="url" placeholder="https://…?survey=…"><div class="actions"><button id="openlink" class="primary">Abrir coleta</button></div></div>';bindUID();$("#openlink").onclick=()=>{try{const u=new URL($("#surveyurl").value);const id=u.searchParams.get("survey");if(!cleanId(id))throw Error();location.href=link(id,u.searchParams.get("view")==="results")}catch{toast("Link inválido.")}}}
 }catch(e){console.error(e);error("Confira a configuração do Firebase e as permissões da conta.")}
}
async function dashboard(){
 const snap=await api.getDocs(api.query(api.collection(db,"surveys"),api.orderBy("createdAt","desc")));
 app.innerHTML=heading("Painel do professor","Crie e acompanhe as pesquisas por equipe e empresa.",'<button class="primary" id="new">+ Nova coleta</button>')+'<div class="grid" id="campaigns">'+(snap.empty?'<div class="card"><h2>Nenhuma coleta criada</h2><p class="muted">Comece pelo AutoInject APS da equipe Makko.</p><button class="primary" id="first">Criar pesquisa Ferplast</button></div>':snap.docs.map(d=>surveyCard(d.id,d.data())).join(""))+'</div>'+userCode();
 $("#new").onclick=()=>newSurvey(false);if($("#first"))$("#first").onclick=()=>newSurvey(true);
 document.querySelectorAll(".copy-link").forEach(b=>b.onclick=()=>copy(link(b.dataset.id)));bindUID()
}
function newSurvey(first){
 app.innerHTML=heading("Nova coleta","O questionário ficará disponível apenas por link.",'<button class="ghost" id="back">Voltar</button>')+'<form class="card" id="create"><label>Nome da pesquisa<input name="title" type="text" required maxlength="120" value="'+(first?"Pesquisa e Validação de Stakeholders":"")+'"></label><div class="grid"><div class="field"><label>Projeto<input name="project" type="text" required maxlength="100" value="'+(first?"AutoInject APS — Makko":"")+'"></label></div><div class="field"><label>Empresa<input name="company" type="text" required maxlength="100" value="'+(first?"Ferplast":"")+'"></label></div></div><div class="field"><label>Modelo de questionário<select name="template"><option value="ferplast">AutoInject APS · PCP e produção</option><option value="geral">Avaliação geral de processo e solução</option></select></label></div><div class="field"><label>Link HTTPS do pitch ou demonstração (opcional)<input name="video" type="url" maxlength="500"></label></div><button class="primary">Criar coleta</button></form>';
 $("#back").onclick=dashboard;
 $("#create").onsubmit=async ev=>{ev.preventDefault();const form=ev.currentTarget,fd=new FormData(form);const b=form.querySelector("button");const video=String(fd.get("video")).trim();if(video&&!safeVideo(video)){toast("O vídeo precisa ter um link HTTPS.");return}const title=String(fd.get("title")).trim(),project=String(fd.get("project")).trim(),company=String(fd.get("company")).trim();if(!title||!project||!company){toast("Preencha os campos obrigatórios.");return}b.disabled=true;try{const d=await api.addDoc(api.collection(db,"surveys"),{title,project,company,template:String(fd.get("template")),video,formVersion:1,status:"open",createdAt:api.serverTimestamp(),updatedAt:api.serverTimestamp()});location.href=link(d.id,true)}catch(e){console.error(e);toast("Não foi possível criar a coleta.");b.disabled=false}}
}
async function showSurvey(id,s,reviewer){
 const exists=await read("surveys",id,"responses",user.uid);
 const resLink=reviewer?'<a class="ghost" href="'+esc(link(id,true))+'">Painel de respostas</a>':"";
 if(exists.exists()){
  app.innerHTML=heading("Resposta registrada",campaignTitle(s),resLink)+'<section class="card form-shell"><span class="pill">Recebida</span><h2 style="margin-top:15px">Obrigado pela sua participação!</h2><p>Seu formulário foi salvo no Firebase em '+esc(date(exists.data().submittedAt))+'. Uma resposta por conta Google por coleta.</p><a class="secondary" href="./">Voltar</a></section>';return
 }
 if(s.status!=="open"){app.innerHTML=heading("Coleta encerrada",campaignTitle(s),resLink)+'<div class="card">O formulário não está mais recebendo respostas.</div>';return}
 const blocks=qsFor(s),answers={};let step=0;
 const controls=q=>{
  const value=answers[q.id]??"",req=q.optional?"":'required';
  if(q.type==="text")return '<input type="text" id="'+q.id+'" name="'+q.id+'" maxlength="250" value="'+esc(value)+'" '+req+'>';
  if(q.type==="long")return '<textarea id="'+q.id+'" name="'+q.id+'" maxlength="1800" '+req+'>'+esc(value)+'</textarea>';
  if(q.type==="consent")return '<label class="choice"><input type="checkbox" id="'+q.id+'" name="'+q.id+'" value="Sim" '+(value==="Sim"?"checked":"")+' required> Sim, autorizo.</label><p class="muted small">Se não autorizar, não envie. Nenhuma resposta será armazenada antes do envio.</p>';
  const opts=q.type==="rating"?["1","2","3","4","5","NA"]:q.options;
  const multiple=q.type==="multi";const selected=multiple?String(value).split(" | "):[value];
  return '<div class="'+(q.type==="rating"?"rating":"")+'">'+opts.map(o=>'<label class="choice"><input type="'+(multiple?"checkbox":"radio")+'" name="'+q.id+'" value="'+esc(o)+'" '+(!multiple?req:"")+' '+(selected.includes(o)?"checked":"")+'><span>'+(q.type==="rating"?esc(o==="NA"?"Não sei avaliar":o):esc(o))+'</span></label>').join("")+'</div>'
 };
 function draw(){
  const block=blocks[step],last=step===blocks.length-1,video=safeVideo(s.video);
  app.innerHTML='<div class="form-shell">'+heading(s.title,campaignTitle(s),resLink)+'<div class="card"><p>Esta pesquisa tem finalidade acadêmica. A sua conta Google identifica uma única submissão por coleta. O nome é opcional; o sistema guarda as respostas e o identificador técnico da conta, não o e-mail. Não inclua informações comerciais confidenciais.</p>'+(video?'<a class="secondary" href="'+esc(video)+'" target="_blank" rel="noopener">Assistir à apresentação da solução ↗</a>':'')+'</div><p class="small muted">Etapa '+(step+1)+' de '+blocks.length+'</p><div class="progress-track"><div style="width:'+((step+1)/blocks.length*100)+'%"></div></div><form id="wizard" class="card"><div class="section-label">Etapa '+(step+1)+'</div><h2>'+esc(block.title)+'</h2>'+(step===2?'<p class="muted">Se a pergunta estiver fora de sua área, informe “Não se aplica”.</p>':step===3?'<p class="muted">1 = Discordo totalmente; 5 = Concordo totalmente. Avalie somente o que conhece.</p>':'')+block.questions.map(q=>'<fieldset class="field"><legend>'+esc(q.label)+(q.optional?'':' <span class="req">*</span>')+'</legend>'+(q.help?'<p class="muted small">'+esc(q.help)+'</p>':'')+controls(q)+'</fieldset>').join("")+'<div class="form-nav"><button type="button" class="ghost" id="prev" '+(step===0?'disabled':'')+'>Anterior</button><button class="primary" id="next">'+(last?'Enviar resposta':'Próxima etapa')+'</button></div></form></div>';
  const form=$("#wizard");
  function save(){const fd=new FormData(form);for(const q of block.questions)answers[q.id]=q.type==="multi"?fd.getAll(q.id).join(" | "):String(fd.get(q.id)??"").trim()}
  $("#prev").onclick=()=>{save();step--;draw();window.scrollTo(0,0)};
  form.onsubmit=async ev=>{ev.preventDefault();save();const miss=block.questions.find(q=>!q.optional&&!answers[q.id]);if(miss){toast("Preencha: "+miss.label);return}if(!last){step++;draw();window.scrollTo(0,0);return}if(answers.q26!=="Sim"){toast("A autorização é necessária.");return}const b=$("#next");b.disabled=true;try{const ref=api.doc(db,"surveys",id,"responses",user.uid);await api.runTransaction(db,async tx=>{if((await tx.get(ref)).exists())throw new Error("already submitted");tx.set(ref,{answers,consent:true,formVersion:1,submittedAt:api.serverTimestamp()})});await showSurvey(id,s,reviewer);window.scrollTo(0,0)}catch(e){console.error(e);toast("Não foi possível salvar. Verifique a conexão ou se já enviou sua resposta.");b.disabled=false}}
 }
 draw()
}
function csvCell(v){let s=String(v??"");if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
function downloadCSV(s,docs){const qs=flat(s);const rows=[["Data",...qs.map(q=>q.label)],...docs.map(d=>[date(d.data().submittedAt),...qs.map(q=>d.data().answers[q.id]||"")])];const url=URL.createObjectURL(new Blob(["\uFEFF"+rows.map(r=>r.map(csvCell).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="respostas-saga.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),500)}
async function showResults(id,s){
 const snap=await api.getDocs(api.query(api.collection(db,"surveys",id,"responses"),api.orderBy("submittedAt","desc")));
 const docs=snap.docs,qs=flat(s),ratingQs=qs.filter(q=>q.type==="rating");
 const valid=docs.flatMap(d=>ratingQs.map(q=>Number(d.data().answers[q.id])).filter(n=>n>=1&&n<=5));
 const avg=valid.length?(valid.reduce((a,b)=>a+b,0)/valid.length).toFixed(1).replace(".",","):"—";
 const yes=docs.filter(d=>d.data().answers.q25==="Sim").length;
 app.innerHTML=heading(s.title,campaignTitle(s),'<a class="ghost" href="./">Início</a>')+'<div class="card"><span class="pill '+(s.status==="closed"?"closed":"")+'">'+(s.status==="open"?"Aberta":"Encerrada")+'</span><div class="actions"><button class="primary" id="copyform">Copiar link do formulário</button><button class="ghost" id="copyresults">Copiar link dos resultados</button><button class="secondary" id="export" '+(!docs.length?"disabled":"")+'>Exportar CSV</button><a class="ghost" href="'+esc(link(id))+'">Visualizar formulário</a>'+(isAdmin?'<button class="danger" id="toggle">'+(s.status==="open"?"Encerrar coleta":"Reabrir coleta")+'</button>':'')+'</div></div><div class="metrics"><div class="card"><div class="muted">Respostas recebidas</div><div class="metric">'+docs.length+'</div></div><div class="card"><div class="muted">Média da avaliação (1–5)</div><div class="metric">'+avg+'</div></div><div class="card"><div class="muted">Apoiam a continuidade</div><div class="metric">'+yes+'</div></div></div><div class="card"><h2>Avaliação por pergunta</h2>'+ratingQs.map(q=>{const values=docs.map(d=>Number(d.data().answers[q.id])).filter(n=>n>=1&&n<=5);const n=values.length;const a=n?values.reduce((x,y)=>x+y,0)/n:0;return '<div>'+esc(q.label)+'</div><div class="small muted">'+(n?a.toFixed(1).replace(".",",")+' / 5 · '+n+' avaliações válidas':'Sem avaliações válidas')+'</div><div class="bar"><span style="width:'+a*20+'%"></span></div>'}).join("")+'</div><div class="card"><h2>Respostas individuais</h2><p class="small muted">Dados acadêmicos reservados; não compartilhe identificações sem autorização.</p>'+(docs.length?docs.map((d,i)=>'<details><summary>Resposta '+(docs.length-i)+' · '+esc(date(d.data().submittedAt))+' · '+esc(d.data().answers.q03)+'</summary><dl>'+qs.map(q=>'<dt><strong>'+esc(q.label)+'</strong></dt><dd style="margin:0 0 13px;white-space:pre-wrap">'+esc(q.type==="rating"?labels[d.data().answers[q.id]]:d.data().answers[q.id]||"Não informado")+'</dd>').join("")+'</dl></details>').join(""):'<p>As respostas aparecerão aqui após o primeiro envio.</p>')+'</div>'+(isAdmin?'<div class="card"><h2>Equipe autorizada</h2><p class="muted">Adicione o código UID de um aluno após ele entrar com Google. A permissão é exclusiva desta coleta.</p><form id="grant"><label for="reviewer">Código UID do aluno</label><input id="reviewer" required type="text" maxlength="128"><div class="actions"><button class="primary">Autorizar acesso</button></div></form><div id="reviewers"></div></div>':'');
 $("#copyform").onclick=()=>copy(link(id));$("#copyresults").onclick=()=>copy(link(id,true));$("#export").onclick=()=>downloadCSV(s,docs);
 if(isAdmin){
  $("#toggle").onclick=async()=>{if(!confirm(s.status==="open"?"Encerrar novos envios?":"Reabrir esta coleta?"))return;try{await api.updateDoc(api.doc(db,"surveys",id),{status:s.status==="open"?"closed":"open",updatedAt:api.serverTimestamp()});await route()}catch{toast("Não foi possível alterar o status.")}};
  $("#grant").onsubmit=async e=>{e.preventDefault();const uid=$("#reviewer").value.trim();if(!/^[A-Za-z0-9_-]{1,128}$/.test(uid)){toast("Código UID inválido.");return}try{await api.setDoc(api.doc(db,"surveys",id,"reviewers",uid),{grantedAt:api.serverTimestamp()});$("#reviewer").value="";await reviewers(id);toast("Acesso autorizado.")}catch{toast("Não foi possível autorizar.")}};
  await reviewers(id)
 }
}
async function reviewers(id){const docs=(await api.getDocs(api.collection(db,"surveys",id,"reviewers"))).docs;$("#reviewers").innerHTML=docs.length?'<div class="table-wrap"><table><thead><tr><th>UID autorizado</th><th>Ação</th></tr></thead><tbody>'+docs.map(d=>'<tr><td>'+esc(d.id)+'</td><td><button class="danger revoke" data-id="'+esc(d.id)+'">Revogar</button></td></tr>').join("")+'</tbody></table></div>':'<p class="muted">Nenhum aluno autorizado ainda.</p>';document.querySelectorAll(".revoke").forEach(b=>b.onclick=async()=>{if(!confirm("Revogar acesso deste aluno?"))return;try{await api.deleteDoc(api.doc(db,"surveys",id,"reviewers",b.dataset.id));await reviewers(id);toast("Acesso revogado.")}catch{toast("Falha ao revogar.")}})}
async function init(){
 if(!firebaseConfig.apiKey||!firebaseConfig.projectId){setup.hidden=false;setup.textContent="O sistema está preparado. Falta conectar a configuração pública do projeto Firebase para habilitar o login e a coleta real.";return}
 try{
  const version="11.10.0";const base="https://www.gstatic.com/firebasejs/"+version+"/";
  const [core,a,f]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
  api={...f,...a};const fb=core.initializeApp(firebaseConfig);auth=a.getAuth(fb);db=f.getFirestore(fb);
  login.disabled=false;
  login.onclick=async()=>{login.disabled=true;try{const provider=new a.GoogleAuthProvider();provider.setCustomParameters({prompt:"select_account"});await a.signInWithPopup(auth,provider)}catch(e){console.error(e);toast("Não foi possível entrar. Confira o domínio autorizado e se o navegador permite pop-ups.");login.disabled=false}}
  signout.onclick=async()=>{await a.signOut(auth);location.href="./"};
  a.onAuthStateChanged(auth,u=>{user=u;if(u)route();else if(!$("#login"))location.href="./"});
 }catch(e){console.error(e);setup.hidden=false;setup.textContent="Falha ao carregar o Firebase. Confira a conexão e a configuração."}
}
init();
