var HH_DB_KEY='HortaHeroDB',HH_BACKUP_KEY='HortaHeroDB_backup',HH_DB_VERSION=3;
var gardenTab='ativos';
var _colheitaUid=null,_manutUid=null;

function hhDefaultDB(){return{version:HH_DB_VERSION,user:{name:null,createdAt:null},plantings:[],history:[],stats:{xp:0,coins:0,co2:0},meta:{migratedAt:null,lastSavedAt:null}}}
function hhSafeParse(raw,fb){try{return raw?JSON.parse(raw):fb}catch(e){return fb}}
function hhBackupLegacy(){var snap={hortaHeroUser:localStorage.getItem('hortaHeroUser'),minhaHorta:localStorage.getItem('minhaHorta'),userXP:localStorage.getItem('userXP'),userCoins:localStorage.getItem('userCoins'),userCO2:localStorage.getItem('userCO2'),HortaHeroDB:localStorage.getItem(HH_DB_KEY),at:new Date().toISOString()};try{localStorage.setItem(HH_BACKUP_KEY,JSON.stringify(snap))}catch(e){}return snap}
function normalizePlanting(p,i){
  return{
    uid:p.uid||('p_'+Date.now()+'_'+i),
    id:p.id,nome:p.nome,emoji:p.emoji||'\ud83c\udf31',tipo:p.tipo||'',
    dataPlantio:p.dataPlantio||null,cicloDias:p.cicloDias||60,
    dataColheitaEstimada:p.dataColheitaEstimada||null,
    jaAdulta:!!p.jaAdulta,progresso:p.progresso||0,
    status:p.status||'ativo',
    colheitas:Array.isArray(p.colheitas)?p.colheitas:[],
    cuidados:Array.isArray(p.cuidados)?p.cuidados:[],
    encerradoEm:p.encerradoEm||null,motivoEncerramento:p.motivoEncerramento||null
  };
}
function hhMigrateIfNeeded(){
  var existing=hhSafeParse(localStorage.getItem(HH_DB_KEY),null);
  if(existing&&existing.version>=HH_DB_VERSION&&Array.isArray(existing.plantings)){
    existing.plantings=existing.plantings.map(normalizePlanting);
    return existing;
  }
  hhBackupLegacy();
  var db=(existing&&typeof existing==='object')?existing:hhDefaultDB();
  db.version=HH_DB_VERSION;
  if(!db.user)db.user={name:null,createdAt:null};
  if(!Array.isArray(db.plantings))db.plantings=[];
  if(!Array.isArray(db.history))db.history=[];
  if(!db.stats)db.stats={xp:0,coins:0,co2:0};
  if(!db.meta)db.meta={migratedAt:null,lastSavedAt:null};
  var legUser=hhSafeParse(localStorage.getItem('hortaHeroUser'),null);
  if(legUser&&legUser.name&&!db.user.name){db.user.name=legUser.name;db.user.createdAt=db.user.createdAt||new Date().toISOString()}
  var legHorta=hhSafeParse(localStorage.getItem('minhaHorta'),[]);
  if(Array.isArray(legHorta)&&legHorta.length&&db.plantings.length===0){
    db.plantings=legHorta.map(normalizePlanting);
  } else {
    db.plantings=(db.plantings||[]).map(normalizePlanting);
  }
  var legXP=+localStorage.getItem('userXP'),legCoins=+localStorage.getItem('userCoins'),legCO2=+localStorage.getItem('userCO2');
  if(!isNaN(legXP)&&legXP>(db.stats.xp||0))db.stats.xp=legXP;
  if(!isNaN(legCoins)&&legCoins>(db.stats.coins||0))db.stats.coins=legCoins;
  if(!isNaN(legCO2)&&legCO2>(db.stats.co2||0))db.stats.co2=legCO2;
  db.meta.migratedAt=db.meta.migratedAt||new Date().toISOString();
  hhSaveDB(db);return db;
}
function hhLoadDB(){var db=hhSafeParse(localStorage.getItem(HH_DB_KEY),null);if(!db||!db.version)return hhMigrateIfNeeded();db.plantings=(db.plantings||[]).map(normalizePlanting);return db}
function hhSaveDB(db){db.meta=db.meta||{};db.meta.lastSavedAt=new Date().toISOString();try{localStorage.setItem(HH_DB_KEY,JSON.stringify(db))}catch(e){console.error(e)}try{if(db.user&&db.user.name)localStorage.setItem('hortaHeroUser',JSON.stringify({name:db.user.name}));localStorage.setItem('minhaHorta',JSON.stringify(db.plantings||[]));localStorage.setItem('userXP',String((db.stats&&db.stats.xp)||0));localStorage.setItem('userCoins',String((db.stats&&db.stats.coins)||0));localStorage.setItem('userCO2',String((db.stats&&db.stats.co2)||0))}catch(e2){}return db}
function hhPushHistory(db,type,payload){db.history=db.history||[];db.history.push({type:type,at:new Date().toISOString(),payload:payload||{}});if(db.history.length>300)db.history=db.history.slice(-300)}
function hhFindByUid(uid){syncGlobalsFromDB();return minhaHorta.find(function(p){return p.uid===uid})}

var HH=hhMigrateIfNeeded();
var minhaHorta=HH.plantings;
var userXP=HH.stats.xp||0,userCoins=HH.stats.coins||0,userCO2=HH.stats.co2||0;
function syncGlobalsFromDB(){HH=hhLoadDB();minhaHorta=HH.plantings;userXP=HH.stats.xp||0;userCoins=HH.stats.coins||0;userCO2=HH.stats.co2||0}

var plantas=[{id:1,nome:"Tomate",tipo:"Fruto",emoji:"\ud83c\udf45",descricao:"Rico em licopeno.",plantio:"Setembro a Novembro",colheita:"60-90 dias",dicas:"Sol pleno, tutoramento.",regiao:"Subtropical (SC)",consorcio:["Manjeric\u00e3o","Alface"],biodinamica:"Dias de Fruto."},{id:2,nome:"Alface",tipo:"Folha",emoji:"\ud83e\udd6c",descricao:"Folhas crocantes.",plantio:"Mar\u00e7o a Setembro",colheita:"30-60 dias",dicas:"Meia-sombra no calor.",regiao:"Todas; SC o ano todo",consorcio:["Cenoura","Tomate"],biodinamica:"Dias de Folha."},{id:3,nome:"Cenoura",tipo:"Raiz",emoji:"\ud83e\udd55",descricao:"Rica em beta-caroteno.",plantio:"Mar\u00e7o a Setembro",colheita:"70-100 dias",dicas:"Solo solto e profundo.",regiao:"Subtropical (SC)",consorcio:["Alface","Cebola"],biodinamica:"Dias de Raiz."},{id:4,nome:"Manjeric\u00e3o",tipo:"Folha",emoji:"\ud83c\udf3f",descricao:"Erva arom\u00e1tica.",plantio:"Setembro a Mar\u00e7o",colheita:"30-40 dias",dicas:"Sol pleno, pin\u00e7ar topo.",regiao:"Subtropical",consorcio:["Tomate"],biodinamica:"Dias de Flor."},{id:5,nome:"Morango",tipo:"Fruto",emoji:"\ud83c\udf53",descricao:"Doce e vitamina C.",plantio:"Mar\u00e7o a Maio",colheita:"30-40 dias",dicas:"Solo org\u00e2nico, mulch.",regiao:"Subtropical (SC)",consorcio:["Alface"],biodinamica:"Dias de Fruto."},{id:6,nome:"Couve",tipo:"Folha",emoji:"\ud83e\udd6c",descricao:"Rica em c\u00e1lcio.",plantio:"Mar\u00e7o a Setembro",colheita:"60-90 dias",dicas:"Clima ameno.",regiao:"Subtropical (SC)",consorcio:["Alface","Cebola"],biodinamica:"Dias de Folha."},{id:7,nome:"Beterraba",tipo:"Raiz",emoji:"\ud83d\udfE3",descricao:"Rica em ferro.",plantio:"Mar\u00e7o a Setembro",colheita:"60-80 dias",dicas:"Solo preparado.",regiao:"Subtropical (SC)",consorcio:["Alface"],biodinamica:"Dias de Raiz."},{id:8,nome:"Cebola",tipo:"Raiz",emoji:"\ud83e\uddc5",descricao:"Essencial na cozinha.",plantio:"Mar\u00e7o a Setembro",colheita:"100-120 dias",dicas:"Rega moderada.",regiao:"Todas",consorcio:["Cenoura","Tomate"],biodinamica:"Dias de Raiz."},{id:9,nome:"Alho",tipo:"Raiz",emoji:"\ud83e\uddc4",descricao:"Antif\u00fangico.",plantio:"Mar\u00e7o a Maio",colheita:"150-180 dias",dicas:"Solo drenado.",regiao:"Subtropical (SC)",consorcio:["Tomate"],biodinamica:"Dias de Raiz."},{id:10,nome:"R\u00facula",tipo:"Folha",emoji:"\ud83e\udd6c",descricao:"Folhas picantes.",plantio:"Mar\u00e7o a Setembro",colheita:"30-40 dias",dicas:"Meia-sombra no calor.",regiao:"Todas",consorcio:["Alface"],biodinamica:"Dias de Folha."},{id:11,nome:"Br\u00f3colis",tipo:"Flor",emoji:"\ud83e\udd66",descricao:"Muito nutritivo.",plantio:"Mar\u00e7o a Setembro",colheita:"60-90 dias",dicas:"Clima ameno.",regiao:"Subtropical (SC)",consorcio:["Alface"],biodinamica:"Dias de Flor."},{id:12,nome:"Hortel\u00e3",tipo:"Folha",emoji:"\ud83c\udf3f",descricao:"Refrescante.",plantio:"Ano todo",colheita:"30-45 dias",dicas:"Controlar expans\u00e3o.",regiao:"Todas",consorcio:["Tomate"],biodinamica:"Dias de Folha."}];
var aulas=[{titulo:"Solo Vivo",emoji:"\ud83c\udf0d",html:"<p class='aula-p'><strong>O solo \u00e9 vivo.</strong> Compostagem + cobertura morta + canteiros permanentes.</p>"},{titulo:"Biodin\u00e2mica",emoji:"\ud83c\udf19",html:"<p class='aula-p'><strong>Raiz, Folha, Flor, Fruto.</strong> Use o guia do Dashboard.</p>"},{titulo:"Cons\u00f3rcios",emoji:"\ud83e\udd1d",html:"<p class='aula-p'><strong>Tomate+Manjeric\u00e3o</strong>, <strong>Alface+Cenoura</strong>.</p>"},{titulo:"Horta Comunit\u00e1ria",emoji:"\ud83c\udfd8\ufe0f",html:"<p class='aula-p'>Comece com 50\u2013100 m\u00b2, mutir\u00e3o e registro no app.</p>"}];

function parseCicloDias(s){var n=(s+'').match(/\d+/g);if(!n)return 60;return n.length>1?Math.round((+n[0]+ +n[1])/2):+n[0]}
function todayISO(){return new Date().toISOString().slice(0,10)}
function addDaysISO(iso,d){var x=new Date(iso+'T12:00:00');x.setDate(x.getDate()+d);return x.toISOString().slice(0,10)}
function fmtDate(iso){if(!iso)return'-';var p=(iso+'').slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:iso}
function daysBetween(a,b){return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/86400000)}
function calcProgresso(it){if(it.status==='colhido'||it.status==='encerrado')return 100;if(it.jaAdulta)return 100;if(!it.dataPlantio||!it.cicloDias)return it.progresso||0;return Math.min(100,Math.max(0,Math.round(daysBetween(it.dataPlantio,todayISO())/it.cicloDias*100)))}
function statusColheita(it){if(it.status==='colhido')return{txt:'Colhida',cls:'text-blue-600'};if(it.status==='encerrado')return{txt:'Encerrada',cls:'text-gray-500'};if(it.jaAdulta)return{txt:'Em produ\u00e7\u00e3o',cls:'text-emerald-600'};if(!it.dataColheitaEstimada)return{txt:'Sem data',cls:'text-gray-400'};var d=daysBetween(todayISO(),it.dataColheitaEstimada);if(d<0)return{txt:'Atrasada '+Math.abs(d)+'d',cls:'text-amber-600'};if(d===0)return{txt:'Colheita hoje!',cls:'text-emerald-700 font-bold'};return{txt:'Colheita em '+d+' dias',cls:'text-gray-600'}}

function showScreen(id){document.querySelectorAll('.screen').forEach(function(s){s.classList.remove('active')});var el=document.getElementById(id);if(el)el.classList.add('active');var nav=document.getElementById('bottom-nav');var mains=['screen-dashboard','screen-catalog','screen-mygarden','screen-planner','screen-livro','screen-saberes','screen-receitas'];if(nav){if(mains.indexOf(id)!==-1){nav.classList.remove('hidden');document.querySelectorAll('.nav-item').forEach(function(n){n.classList.remove('active')});var map={'screen-dashboard':0,'screen-catalog':1,'screen-mygarden':2,'screen-saberes':3};var items=document.querySelectorAll('.nav-item');if(map[id]!==undefined&&items[map[id]])items[map[id]].classList.add('active')}else nav.classList.add('hidden')}if(id==='screen-catalog')renderPlants();if(id==='screen-mygarden')renderMyHorta();if(id==='screen-dashboard')updateDash()}
function openAula(i){var a=aulas[i];if(!a)return;document.getElementById('aula-titulo').textContent=a.titulo;document.getElementById('aula-emoji').textContent=a.emoji;document.getElementById('aula-conteudo').innerHTML=a.html;showScreen('screen-aula')}
function finishRegistration(){var n=(document.getElementById('user-name').value||'Guardi\u00e3o').trim();HH.user=HH.user||{};HH.user.name=n;HH.user.createdAt=HH.user.createdAt||new Date().toISOString();hhPushHistory(HH,'cadastro',{name:n});hhSaveDB(HH);document.getElementById('display-name').textContent=n;showScreen('screen-dashboard');updateBiodynamic();updateDash()}

function updateDash(){
  syncGlobalsFromDB();
  document.getElementById('stat-coins').textContent=userCoins;
  document.getElementById('stat-co2').textContent=Number(userCO2).toFixed(1);
  var ativos=(minhaHorta||[]).filter(function(p){return p.status==='ativo'}).length;
  var colhidos=(minhaHorta||[]).filter(function(p){return p.status==='colhido'}).length;
  var nColheitas=0;var byUnit={};
  (minhaHorta||[]).forEach(function(p){(p.colheitas||[]).forEach(function(c){nColheitas++;var u=c.unidade||'unidades';byUnit[u]=(byUnit[u]||0)+(+c.quantidade||0)})});
  document.getElementById('stat-plants').textContent=ativos;
  document.getElementById('stat-colhidas').textContent=colhidos;
  document.getElementById('stat-n-colheitas').textContent=nColheitas;
  var box=document.getElementById('dash-harvest-units');
  var units=Object.keys(byUnit);
  if(units.length){
    box.classList.remove('hidden');
    box.innerHTML='<p class="font-semibold text-gray-700 mb-1">Totais colhidos (por unidade)</p>'+units.map(function(u){return '<span class="inline-block mr-2">'+byUnit[u]+' '+u+'</span>'}).join('');
  } else { box.classList.add('hidden'); box.innerHTML=''; }
  if(HH.user&&HH.user.name){var dn=document.getElementById('display-name');if(dn)dn.textContent=HH.user.name}
}

function updateBiodynamic(){var d=new Date();document.getElementById('data-biodinamica').textContent=d.toLocaleDateString('pt-BR',{day:'numeric',month:'long'});var phases=[{e:'\ud83c\udf11',n:'Nova',t:'Ideal para ra\u00edzes'},{e:'\ud83c\udf13',n:'Crescente',t:'Bom para folhas'},{e:'\ud83c\udf15',n:'Cheia',t:'Dia de frutos'},{e:'\ud83c\udf17',n:'Minguante',t:'Bom para flores'}];var p=phases[d.getDate()%4];document.getElementById('lua-desenho').textContent=p.e;document.getElementById('fase-lunar').textContent=p.n;document.getElementById('dica-biodinamica').textContent=p.t}
function renderPlants(list){var el=document.getElementById('plant-list');if(!el)return;el.innerHTML='';(list||plantas).forEach(function(p){el.innerHTML+='<div class="bg-white rounded-2xl overflow-hidden premium-shadow" onclick="openPlant('+p.id+')"><div class="h-24 bg-emerald-50 flex items-center justify-center text-5xl">'+p.emoji+'</div><div class="p-3"><h3 class="font-bold text-sm">'+p.nome+'</h3><p class="text-xs text-gray-500">'+p.tipo+'</p><p class="text-[10px] text-emerald-700 mt-1">'+p.plantio+'</p></div></div>'})}
function filterPlants(){var t=(document.getElementById('search-plants').value||'').toLowerCase();renderPlants(plantas.filter(function(p){return p.nome.toLowerCase().indexOf(t)!==-1}))}
function openPlant(id){var p=plantas.find(function(x){return x.id===id});if(!p)return;document.getElementById('detail-nome').textContent=p.nome;document.getElementById('detail-emoji').textContent=p.emoji;document.getElementById('detail-tipo').textContent=p.tipo;document.getElementById('detail-desc').textContent=p.descricao;document.getElementById('detail-plantio').textContent=p.plantio;document.getElementById('detail-regiao').textContent=p.regiao;document.getElementById('detail-dicas').textContent=p.dicas;document.getElementById('detail-biodinamica').textContent=p.biodinamica;document.getElementById('detail-colheita').textContent=p.colheita;var cons=document.getElementById('detail-consorcio');cons.innerHTML='';(p.consorcio||[]).forEach(function(c){cons.innerHTML+='<span class="tag">'+c+'</span>'});var ciclo=parseCicloDias(p.colheita);var dp=document.getElementById('add-data-plantio');if(dp)dp.value=todayISO();var cd=document.getElementById('add-ciclo-dias');if(cd)cd.value=ciclo;var ja=document.getElementById('add-ja-adulta');if(ja){ja.checked=false;ja.onchange=function(){var w=document.getElementById('add-colheita-wrap');if(w)w.classList.toggle('hidden',!ja.checked)}}var wrap=document.getElementById('add-colheita-wrap');if(wrap)wrap.classList.add('hidden');var dc=document.getElementById('add-data-colheita');if(dc)dc.value=addDaysISO(todayISO(),ciclo);document.getElementById('detail-add-btn').onclick=function(){addToHorta(id)};showScreen('screen-plant-detail')}

function addToHorta(id){
  var p=plantas.find(function(x){return x.id===id});if(!p)return;
  var dataPlantio=(document.getElementById('add-data-plantio')||{}).value||todayISO();
  var ciclo=+(document.getElementById('add-ciclo-dias')||{}).value||parseCicloDias(p.colheita);
  var jaAdulta=!!(document.getElementById('add-ja-adulta')||{}).checked;
  var dataColheita=(document.getElementById('add-data-colheita')||{}).value;
  if(!jaAdulta) dataColheita=addDaysISO(dataPlantio,ciclo);
  var item=normalizePlanting({uid:'p_'+Date.now()+'_'+Math.floor(Math.random()*1000),id:p.id,nome:p.nome,emoji:p.emoji,tipo:p.tipo,dataPlantio:dataPlantio,cicloDias:ciclo,dataColheitaEstimada:dataColheita,jaAdulta:jaAdulta,progresso:0,status:'ativo'},0);
  item.progresso=calcProgresso(item);
  syncGlobalsFromDB();
  minhaHorta.push(item);
  userXP+=10;userCoins+=5;userCO2=+(Number(userCO2)+0.3).toFixed(2);
  HH.plantings=minhaHorta;HH.stats.xp=userXP;HH.stats.coins=userCoins;HH.stats.co2=userCO2;
  hhPushHistory(HH,'plantio',{uid:item.uid,nome:item.nome,dataPlantio:item.dataPlantio});
  hhSaveDB(HH);
  alert('\ud83c\udf31 '+p.nome+'\nPlantio: '+fmtDate(dataPlantio)+'\nColheita prev.: '+fmtDate(dataColheita));
  updateDash();showScreen('screen-mygarden');renderMyHorta();
}

function setGardenTab(t){
  gardenTab=t;
  ['ativos','arquivo','historico'].forEach(function(k){
    var b=document.getElementById('tab-'+k);
    if(b) b.classList.toggle('active',k===t);
  });
  renderMyHorta();
}

function renderMyHorta(){
  syncGlobalsFromDB();
  var list=document.getElementById('my-garden-list');if(!list)return;
  if(gardenTab==='historico'){renderHistorico(list);return;}
  var ativos=(minhaHorta||[]).filter(function(p){return p.status==='ativo'});
  var arquivo=(minhaHorta||[]).filter(function(p){return p.status==='colhido'||p.status==='encerrado'});
  var items=gardenTab==='arquivo'?arquivo:ativos;
  if(!items.length){
    list.innerHTML='<div class="text-center py-12 text-gray-400"><div class="text-5xl mb-2">\ud83c\udf31</div><p>'+(gardenTab==='arquivo'?'Nenhum plantio arquivado':'Horta vazia')+'</p>'+(gardenTab==='ativos'?'<button onclick="showScreen(\'screen-catalog\')" class="mt-3 btn-primary px-5 py-2 rounded-xl text-sm">Ir ao Cat\u00e1logo</button>':'')+'</div>';
    return;
  }
  list.innerHTML=items.map(function(p){
    var prog=calcProgresso(p);p.progresso=prog;
    var st=statusColheita(p);
    var idade=p.dataPlantio?daysBetween(p.dataPlantio,todayISO()):0;
    var badge=p.status==='ativo'?'<span class="badge badge-ativo">Ativo</span>':(p.status==='colhido'?'<span class="badge badge-colhido">Colhido</span>':'<span class="badge badge-encerrado">Encerrado</span>');
    var acoes='';
    if(p.status==='ativo'){
      acoes='<div class="flex flex-wrap gap-2 mt-3">'+
        '<button onclick="openManutModal(\''+p.uid+'\')" class="text-xs px-3 py-2 rounded-lg bg-amber-50 text-amber-800 font-semibold">\ud83d\udca7 Cuidado</button>'+
        '<button onclick="openColheitaModal(\''+p.uid+'\')" class="text-xs px-3 py-2 rounded-lg bg-blue-50 text-blue-800 font-semibold">\ud83d\udd3a Colher</button>'+
        '<button onclick="editPlantDatesUid(\''+p.uid+'\')" class="text-xs px-3 py-2 rounded-lg bg-gray-50 text-gray-700 font-semibold">\u270f\ufe0f Editar</button>'+
        '<button onclick="encerrarPlantio(\''+p.uid+'\')" class="text-xs px-3 py-2 rounded-lg bg-gray-100 text-gray-500 font-semibold">Encerrar</button>'+
        '</div>';
    } else if(p.colheitas&&p.colheitas.length){
      acoes='<p class="text-xs text-blue-700 mt-2">'+p.colheitas.map(function(c){return fmtDate(c.data)+': '+c.quantidade+' '+c.unidade}).join(' \u00b7 ')+'</p>';
    }
    return '<div class="bg-white rounded-2xl p-4 premium-shadow mb-3"><div class="flex gap-3"><div class="text-3xl">'+(p.emoji||'\ud83c\udf31')+'</div><div class="flex-1"><div class="flex justify-between items-start"><div><h3 class="font-bold">'+p.nome+'</h3>'+badge+'</div></div><p class="text-xs text-gray-500 mt-1">Plantio: '+fmtDate(p.dataPlantio)+' \u00b7 '+idade+' dias</p><p class="text-xs '+st.cls+'">'+st.txt+(p.dataColheitaEstimada&&p.status==='ativo'?' \u00b7 prev. '+fmtDate(p.dataColheitaEstimada):'')+'</p>'+(p.status==='ativo'?'<div class="mt-2 bg-gray-100 rounded-full h-2"><div class="bg-emerald-500 h-2 rounded-full" style="width:'+prog+'%"></div></div><p class="text-[10px] text-gray-400">'+prog+'% do ciclo</p>':'')+acoes+'</div></div></div>';
  }).join('');
  HH.plantings=minhaHorta;hhSaveDB(HH);
}

function renderHistorico(list){
  var hist=(HH.history||[]).slice().reverse();
  if(!hist.length){list.innerHTML='<div class="text-center py-10 text-gray-400"><p>Nenhum evento ainda</p></div>';return;}
  var labels={plantio:'\ud83c\udf31 Plantio',edicao:'\u270f\ufe0f Edi\u00e7\u00e3o',manutencao:'\ud83d\udca7 Cuidado',colheita:'\ud83d\udd3a Colheita',encerramento:'\ud83d\udccb Encerramento',remocao:'\ud83d\uddd1\ufe0f Remo\u00e7\u00e3o',cadastro:'\ud83d\udc64 Cadastro'};
  list.innerHTML=hist.map(function(h){
    var pl=h.payload||{};
    var extra='';
    if(h.type==='colheita') extra=(pl.quantidade!=null?pl.quantidade+' '+(pl.unidade||''):'')+(pl.obs?' \u2014 '+pl.obs:'');
    else if(h.type==='manutencao') extra=(pl.tipo||'')+(pl.obs?' \u2014 '+pl.obs:'');
    else if(h.type==='plantio') extra=pl.nome||'';
    else if(h.type==='encerramento') extra=(pl.nome||'')+(pl.motivo?' ('+pl.motivo+')':'');
    else if(h.type==='edicao') extra=pl.nome||'';
    else extra=pl.nome||pl.name||'';
    return '<div class="bg-white rounded-2xl p-3 premium-shadow mb-2"><div class="flex justify-between"><span class="text-sm font-semibold">'+(labels[h.type]||h.type)+'</span><span class="text-[10px] text-gray-400">'+fmtDate((h.at||'').slice(0,10))+'</span></div><p class="text-xs text-gray-600 mt-1">'+extra+'</p></div>';
  }).join('');
}

function openColheitaModal(uid){
  var p=hhFindByUid(uid);if(!p||p.status!=='ativo')return;
  _colheitaUid=uid;
  document.getElementById('colheita-nome').textContent=p.nome;
  document.getElementById('colheita-data').value=todayISO();
  document.getElementById('colheita-qtd').value='';
  document.getElementById('colheita-un').value='unidades';
  document.getElementById('colheita-obs').value='';
  var m=document.getElementById('modal-colheita');m.style.display='flex';m.classList.remove('hidden');
}
function closeColheitaModal(){var m=document.getElementById('modal-colheita');m.style.display='none';m.classList.add('hidden');_colheitaUid=null}
function confirmColheita(){
  if(!_colheitaUid)return;
  var p=hhFindByUid(_colheitaUid);if(!p)return;
  var data=document.getElementById('colheita-data').value||todayISO();
  var qtd=+document.getElementById('colheita-qtd').value;
  if(!qtd||qtd<=0){alert('Informe a quantidade colhida.');return;}
  var un=document.getElementById('colheita-un').value||'unidades';
  var obs=(document.getElementById('colheita-obs').value||'').trim();
  p.colheitas=p.colheitas||[];
  p.colheitas.push({data:data,quantidade:qtd,unidade:un,obs:obs});
  p.status='colhido';
  p.progresso=100;
  HH.plantings=minhaHorta;
  hhPushHistory(HH,'colheita',{uid:p.uid,nome:p.nome,data:data,quantidade:qtd,unidade:un,obs:obs});
  hhSaveDB(HH);
  closeColheitaModal();
  renderMyHorta();updateDash();
}

function openManutModal(uid){
  var p=hhFindByUid(uid);if(!p||p.status!=='ativo')return;
  _manutUid=uid;
  document.getElementById('manut-nome').textContent=p.nome;
  document.getElementById('manut-tipo').value='rega';
  document.getElementById('manut-obs').value='';
  var m=document.getElementById('modal-manut');m.style.display='block';m.classList.remove('hidden');
}
function closeManutModal(){var m=document.getElementById('modal-manut');m.style.display='none';m.classList.add('hidden');_manutUid=null}
function confirmManut(){
  if(!_manutUid)return;
  var p=hhFindByUid(_manutUid);if(!p)return;
  var tipo=document.getElementById('manut-tipo').value;
  var obs=(document.getElementById('manut-obs').value||'').trim();
  p.cuidados=p.cuidados||[];
  p.cuidados.push({at:new Date().toISOString(),tipo:tipo,obs:obs});
  HH.plantings=minhaHorta;
  hhPushHistory(HH,'manutencao',{uid:p.uid,nome:p.nome,tipo:tipo,obs:obs});
  hhSaveDB(HH);
  closeManutModal();
  renderMyHorta();
}

function encerrarPlantio(uid){
  var p=hhFindByUid(uid);if(!p||p.status!=='ativo')return;
  if(!confirm('Encerrar este plantio sem registrar colheita?'))return;
  p.status='encerrado';
  p.encerradoEm=todayISO();
  p.motivoEncerramento='sem_colheita';
  p.progresso=100;
  HH.plantings=minhaHorta;
  hhPushHistory(HH,'encerramento',{uid:p.uid,nome:p.nome,motivo:'sem_colheita'});
  hhSaveDB(HH);
  renderMyHorta();updateDash();
}

function editPlantDatesUid(uid){
  var p=hhFindByUid(uid);if(!p||p.status!=='ativo')return;
  var np=prompt('Data plantio (AAAA-MM-DD):',p.dataPlantio||todayISO());if(np===null)return;
  p.dataPlantio=np||p.dataPlantio;
  var nc=prompt('Ciclo em dias:',p.cicloDias||60);if(nc!==null&&nc!=='')p.cicloDias=+nc||p.cicloDias;
  p.jaAdulta=confirm('J\u00e1 adulta / em produ\u00e7\u00e3o?');
  if(p.jaAdulta){var nd=prompt('Pr\u00f3xima colheita (AAAA-MM-DD):',p.dataColheitaEstimada||todayISO());if(nd)p.dataColheitaEstimada=nd}
  else{p.dataColheitaEstimada=addDaysISO(p.dataPlantio,p.cicloDias||60)}
  p.progresso=calcProgresso(p);
  HH.plantings=minhaHorta;
  hhPushHistory(HH,'edicao',{uid:p.uid,nome:p.nome});
  hhSaveDB(HH);
  renderMyHorta();
}

function generatePlan(){var s=document.getElementById('horta-size').value||10;var c=document.getElementById('climate-select').value;var r=plantas.slice(0,5).map(function(p){return p.nome}).join(', ');document.getElementById('plan-result').innerHTML='<div class="bg-emerald-50 p-4 rounded-xl mt-3"><p><b>\u00c1rea:</b> '+s+' m\u00b2</p><p><b>Clima:</b> '+c+'</p><p class="mt-2"><b>Sugest\u00e3o:</b> '+r+'</p></div>'}

window.addEventListener('DOMContentLoaded',function(){
  HH=hhMigrateIfNeeded();
  syncGlobalsFromDB();
  updateBiodynamic();
  if(HH.user&&HH.user.name){
    document.getElementById('display-name').textContent=HH.user.name;
    showScreen('screen-dashboard');
    updateDash();
  }
});
