/* Horta Hero EDU — extensão do HortaHeroDB (sem segundo banco, sem sync falso) */
var EDU_CONTENT = null;
var EDU_CONTENT_KEY = 'HortaHeroEduContent_v1';
var _aulaAtual = null;
var _projetoAtualId = null;

function eduEnsure() {
  /* Estado canônico em escrita: objeto HH em memória.
     Só carrega do disco se HH ainda não existir (boot / aba nova).
     NÃO chamar syncGlobalsFromDB aqui — isso sobrescrevia HH.edu antes do save. */
  if (typeof HH === 'undefined' || !HH) {
    if (typeof syncGlobalsFromDB === 'function') {
      syncGlobalsFromDB();
    } else if (typeof hhLoadDB === 'function') {
      try { HH = hhLoadDB(); } catch (e) { HH = {}; }
    } else {
      HH = {};
    }
  }
  HH.edu = HH.edu || {};
  if (!HH.edu.institution) HH.edu.institution = { nome: null, cidade: null, professor: null, updatedAt: null };
  if (!Array.isArray(HH.edu.turmas)) HH.edu.turmas = [];
  if (!Array.isArray(HH.edu.projetos)) HH.edu.projetos = [];
  if (!Array.isArray(HH.edu.atividades)) HH.edu.atividades = [];
  if (!HH.edu.aulasFeitas) HH.edu.aulasFeitas = {};
  if (!HH.edu.missoes) HH.edu.missoes = {};
  if (!HH.edu.meta) HH.edu.meta = { demoHermon: false };
  return HH.edu;
}

function eduEsc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function eduSave() {
  /* Grava HH atual em memória. Não recarregar do localStorage antes do save. */
  if (typeof HH === 'undefined' || !HH) {
    if (typeof syncGlobalsFromDB === 'function') syncGlobalsFromDB();
    else if (typeof hhLoadDB === 'function') {
      try { HH = hhLoadDB(); } catch (e) { HH = {}; }
    } else {
      HH = {};
    }
  }
  HH.edu = HH.edu || {};
  if (!HH.edu.institution) HH.edu.institution = { nome: null, cidade: null, professor: null, updatedAt: null };
  if (!Array.isArray(HH.edu.turmas)) HH.edu.turmas = [];
  if (!Array.isArray(HH.edu.projetos)) HH.edu.projetos = [];
  if (!Array.isArray(HH.edu.atividades)) HH.edu.atividades = [];
  if (!HH.edu.aulasFeitas) HH.edu.aulasFeitas = {};
  if (!HH.edu.missoes) HH.edu.missoes = {};
  if (!HH.edu.meta) HH.edu.meta = { demoHermon: false };
  HH.meta = HH.meta || {};
  HH.meta.lastSavedAt = new Date().toISOString();
  hhSaveDB(HH);
}

function loadEduContent() {
  try {
    var c = JSON.parse(localStorage.getItem(EDU_CONTENT_KEY) || 'null');
    if (c && c.modulos) EDU_CONTENT = c;
  } catch (e) {}
  fetch('edu.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      EDU_CONTENT = data;
      try { localStorage.setItem(EDU_CONTENT_KEY, JSON.stringify(data)); } catch (e) {}
      if (document.getElementById('sala-modulos')) renderSalaRaiz();
      if (document.getElementById('edu-missoes-list')) renderMissoesEdu();
    })
    .catch(function () {});
}

var _showScreenBase = typeof showScreen === 'function' ? showScreen : null;
showScreen = function (id) {
  if (_showScreenBase) _showScreenBase(id);
  if (id === 'screen-edu-prof') renderPainelProfessor();
  if (id === 'screen-sala-raiz') renderSalaRaiz();
  if (id === 'screen-edu-missoes') renderMissoesEdu();
  if (id === 'screen-edu-relatorio') renderRelatorioEdu();
  if (id === 'screen-edu-projeto') renderProjetoEdu();
};

function saveInstituicao() {
  var edu = eduEnsure();
  var elN = document.getElementById('edu-inst-nome');
  var elC = document.getElementById('edu-inst-cidade');
  var elP = document.getElementById('edu-prof-nome');
  var elS = document.getElementById('edu-inst-status');
  edu.institution.nome = (elN && elN.value || '').trim();
  edu.institution.cidade = (elC && elC.value || '').trim();
  edu.institution.professor = (elP && elP.value || '').trim();
  edu.institution.updatedAt = new Date().toISOString();
  eduSave();
  if (elS) {
    elS.textContent = edu.institution.nome
      ? 'Salvo: ' + edu.institution.nome + (edu.institution.cidade ? ' · ' + edu.institution.cidade : '')
      : 'Preencha ao menos o nome da instituição.';
  }
  renderPainelProfessor();
}

function criarTurma() {
  var edu = eduEnsure();
  var nome = (document.getElementById('edu-turma-nome').value || '').trim();
  var cod = (document.getElementById('edu-turma-cod').value || '').trim() || ('T' + (edu.turmas.length + 1));
  if (!nome) { alert('Informe o nome/código da turma.'); return; }
  edu.turmas.push({ id: 'turma_' + Date.now(), nome: nome, codigo: cod, createdAt: new Date().toISOString() });
  eduSave();
  document.getElementById('edu-turma-nome').value = '';
  document.getElementById('edu-turma-cod').value = '';
  renderPainelProfessor();
}

function criarProjeto() {
  var edu = eduEnsure();
  var tid = (document.getElementById('edu-proj-turma').value || '');
  var nome = (document.getElementById('edu-proj-nome').value || '').trim();
  var obj = (document.getElementById('edu-proj-obj').value || '').trim();
  var esp = (document.getElementById('edu-proj-espaco').value || '').trim();
  if (!tid) { alert('Crie e selecione uma turma.'); return; }
  if (!nome) { alert('Informe o nome do projeto.'); return; }
  var proj = {
    id: 'proj_' + Date.now(),
    turmaId: tid,
    nome: nome,
    objetivo: obj,
    espaco: esp,
    especies: [],
    createdAt: new Date().toISOString()
  };
  edu.projetos.push(proj);
  eduSave();
  document.getElementById('edu-proj-nome').value = '';
  document.getElementById('edu-proj-obj').value = '';
  document.getElementById('edu-proj-espaco').value = '';
  renderPainelProfessor();
  openProjeto(proj.id);
}

function renderPainelProfessor() {
  var edu = eduEnsure();
  var inst = edu.institution || {};
  var n = document.getElementById('edu-inst-nome');
  if (n && !n.value) n.value = inst.nome || '';
  var c = document.getElementById('edu-inst-cidade');
  if (c && !c.value) c.value = inst.cidade || '';
  var p = document.getElementById('edu-prof-nome');
  if (p && !p.value) p.value = inst.professor || '';
  var st = document.getElementById('edu-inst-status');
  if (st && inst.nome) st.textContent = 'Instituição: ' + inst.nome;

  var sel = document.getElementById('edu-proj-turma');
  if (sel) {
    sel.innerHTML = edu.turmas.length
      ? edu.turmas.map(function (t) { return '<option value="' + t.id + '">' + eduEsc(t.codigo) + ' — ' + eduEsc(t.nome) + '</option>'; }).join('')
      : '<option value="">Crie uma turma primeiro</option>';
  }

  var box = document.getElementById('edu-lista-turmas');
  if (!box) return;
  if (!edu.turmas.length) {
    box.innerHTML = '<p class="text-sm text-gray-400">Nenhuma turma ainda.</p>';
    return;
  }
  box.innerHTML = edu.turmas.map(function (t) {
    var projs = edu.projetos.filter(function (x) { return x.turmaId === t.id; });
    var plist = projs.map(function (pr) {
      return '<button onclick="openProjeto(\'' + pr.id + '\')" class="text-left w-full mt-1 min-h-[44px] px-3 py-3 rounded-xl bg-emerald-50 text-sm font-semibold text-emerald-800">' + eduEsc(pr.nome) + '</button>';
    }).join('') || '<p class="text-xs text-gray-400 mt-1">Sem projetos</p>';
    return '<div class="bg-white rounded-2xl p-4 premium-shadow"><div class="font-bold">' + eduEsc(t.nome) + ' <span class="text-xs text-gray-400">(' + eduEsc(t.codigo) + ')</span></div>' + plist + '</div>';
  }).join('');
}

function openProjeto(id) {
  _projetoAtualId = id;
  showScreen('screen-edu-projeto');
}

function renderProjetoEdu() {
  var edu = eduEnsure();
  var pr = edu.projetos.find(function (x) { return x.id === _projetoAtualId; });
  if (!pr) {
    document.getElementById('edu-proj-titulo').textContent = 'Projeto';
    document.getElementById('edu-proj-meta').textContent = 'Selecione um projeto.';
    return;
  }
  var turma = edu.turmas.find(function (t) { return t.id === pr.turmaId; });
  document.getElementById('edu-proj-titulo').textContent = pr.nome;
  document.getElementById('edu-proj-meta').textContent =
    (turma ? turma.nome + ' · ' : '') + (pr.espaco || 'Espaço não definido') + (pr.objetivo ? ' · ' + pr.objetivo : '');
  var atvs = edu.atividades.filter(function (a) { return a.projetoId === pr.id; }).slice().reverse();
  var box = document.getElementById('edu-proj-atividades');
  if (!box) return;
  box.innerHTML = atvs.length
    ? atvs.map(function (a) {
        return '<div class="bg-white rounded-xl p-3 premium-shadow text-sm"><b>' + eduEsc(a.tipo) + '</b> · ' + eduEsc((a.data || '').slice(0, 10)) +
          '<p class="text-xs text-gray-600">' + eduEsc(a.descricao || '') + (a.quantidade ? ' · ' + eduEsc(a.quantidade) : '') + '</p></div>';
      }).join('')
    : '<p class="text-sm text-gray-400">Nenhuma atividade coletiva ainda.</p>';
}

function registrarAtividadeColetiva() {
  var edu = eduEnsure();
  if (!_projetoAtualId) { alert('Abra um projeto.'); return; }
  var tipo = document.getElementById('edu-ativ-tipo').value;
  var desc = (document.getElementById('edu-ativ-desc').value || '').trim();
  var qtd = (document.getElementById('edu-ativ-qtd').value || '').trim();
  if (!desc) { alert('Descreva a atividade.'); return; }
  edu.atividades.push({
    id: 'atv_' + Date.now(),
    projetoId: _projetoAtualId,
    tipo: tipo,
    descricao: desc,
    quantidade: qtd || null,
    data: new Date().toISOString(),
    escopo: 'coletivo'
  });
  if (tipo === 'plantio') edu.missoes['miss_plantar'] = { done: true, at: new Date().toISOString(), evidencia: 'atividade coletiva' };
  if (tipo === 'compostagem') edu.missoes['miss_compost'] = { done: true, at: new Date().toISOString(), evidencia: 'atividade coletiva' };
  if (tipo === 'colheita') edu.missoes['miss_colheita'] = { done: true, at: new Date().toISOString(), evidencia: 'atividade coletiva' };
  if (tipo === 'observacao') edu.missoes['miss_poliniz'] = edu.missoes['miss_poliniz'] || { done: true, at: new Date().toISOString(), evidencia: 'observação coletiva' };
  eduSave();
  document.getElementById('edu-ativ-desc').value = '';
  document.getElementById('edu-ativ-qtd').value = '';
  renderProjetoEdu();
}

function vincularPlantioAoProjeto() {
  var edu = eduEnsure();
  if (!_projetoAtualId) { alert('Abra um projeto.'); return; }
  syncGlobalsFromDB();
  var ativos = (minhaHorta || []).filter(function (p) { return p.status === 'ativo'; });
  if (!ativos.length) { alert('Não há plantios ativos em Minha Horta.'); return; }
  var nomes = ativos.slice(0, 8).map(function (p) { return p.nome; }).join(', ');
  if (!confirm('Vincular ' + ativos.length + ' plantio(s) ativo(s) ao projeto?\n' + nomes)) return;
  var existentes = {};
  (edu.atividades || []).forEach(function (a) {
    if (a.projetoId === _projetoAtualId && a.plantingUid) existentes[a.plantingUid] = true;
  });
  var novos = 0;
  ativos.forEach(function (p) {
    if (!p.uid || existentes[p.uid]) return;
    edu.atividades.push({
      id: 'atv_' + Date.now() + '_' + p.uid,
      projetoId: _projetoAtualId,
      tipo: 'plantio',
      descricao: 'Vinculado de Minha Horta: ' + p.nome + ' (plantio ' + (p.dataPlantio || '') + ')',
      data: new Date().toISOString(),
      escopo: 'coletivo',
      plantingUid: p.uid
    });
    existentes[p.uid] = true;
    novos++;
  });
  if (novos > 0) {
    edu.missoes['miss_plantar'] = { done: true, at: new Date().toISOString(), evidencia: 'vínculo Minha Horta' };
  }
  eduSave();
  renderProjetoEdu();
  alert(novos ? (novos + ' plantio(s) vinculado(s) ao projeto coletivo.') : 'Nenhum plantio novo para vincular (já vinculados).');
}

function renderSalaRaiz() {
  var box = document.getElementById('sala-modulos');
  if (!box) return;
  if (!EDU_CONTENT) {
    box.innerHTML = '<p class="text-sm text-gray-400">Carregando conteúdo educativo...</p>';
    loadEduContent();
    return;
  }
  var html = '';
  EDU_CONTENT.modulos.forEach(function (m) {
    html += '<div class="bg-white rounded-2xl p-4 premium-shadow"><div class="font-bold text-lg mb-1">' + m.emoji + ' ' + m.titulo + '</div>';
    html += '<p class="text-xs text-gray-500 mb-2">' + (m.objetivos || []).join(' · ') + '</p>';
    (m.aulas || []).forEach(function (a) {
      var done = eduEnsure().aulasFeitas[a.id];
      html += '<button onclick="openSalaAula(\'' + m.id + '\',\'' + a.id + '\')" class="w-full text-left min-h-[44px] px-3 py-3 rounded-xl mb-1 ' +
        (done ? 'bg-emerald-50' : 'bg-gray-50') + ' text-sm"><b>' + a.titulo + '</b>' + (done ? ' ✓' : '') + '</button>';
    });
    html += '</div>';
  });
  html += '<div class="bg-white rounded-2xl p-4 premium-shadow"><div class="font-bold text-lg mb-2">📚 Pensadores e conhecimentos</div>';
  (EDU_CONTENT.pensadores || []).forEach(function (pe) {
    var done = eduEnsure().aulasFeitas[pe.id];
    html += '<button onclick="openPensador(\'' + pe.id + '\')" class="w-full text-left min-h-[44px] px-3 py-3 rounded-xl mb-1 ' +
      (done ? 'bg-emerald-50' : 'bg-gray-50') + ' text-sm">' + pe.emoji + ' <b>' + pe.nome + '</b>' + (done ? ' ✓' : '') + '</button>';
  });
  html += '</div>';
  box.innerHTML = html;
}

function openSalaAula(mid, aid) {
  if (!EDU_CONTENT) return;
  var mod = EDU_CONTENT.modulos.find(function (m) { return m.id === mid; });
  var aula = mod && (mod.aulas || []).find(function (a) { return a.id === aid; });
  if (!aula) return;
  _aulaAtual = { id: aula.id, kind: 'aula' };
  document.getElementById('sala-aula-titulo').textContent = aula.titulo;
  document.getElementById('sala-aula-texto').textContent = aula.texto || '';
  document.getElementById('sala-aula-ativ').textContent = aula.atividade || '';
  document.getElementById('sala-aula-missao').textContent = aula.missaoHorta || '';
  document.getElementById('sala-aula-ref').textContent = aula.reflexao || '';
  document.getElementById('sala-aula-fontes').textContent = 'Fontes: ' + (aula.fontes || []).join('; ');
  document.getElementById('sala-aula-tipo').textContent = 'Tipo de conhecimento: ' + (aula.tipo || '');
  showScreen('screen-sala-aula');
}

function openPensador(pid) {
  if (!EDU_CONTENT) return;
  var pe = (EDU_CONTENT.pensadores || []).find(function (x) { return x.id === pid; });
  if (!pe) return;
  _aulaAtual = { id: pe.id, kind: 'pensador' };
  document.getElementById('sala-aula-titulo').textContent = pe.nome;
  document.getElementById('sala-aula-texto').textContent =
    (pe.contexto || '') + '\n\nIdeias: ' + (pe.ideias || '') + '\n\nContribuições: ' + (pe.contribuicoes || '') +
    '\n\nAplicação: ' + (pe.aplicacao || '') + (pe.nota ? '\n\nNota: ' + pe.nota : '');
  document.getElementById('sala-aula-ativ').textContent = pe.atividade || '';
  document.getElementById('sala-aula-missao').textContent = pe.missaoHorta || '';
  document.getElementById('sala-aula-ref').textContent = pe.reflexao || '';
  document.getElementById('sala-aula-fontes').textContent = 'Fontes: ' + (pe.fontes || []).join('; ');
  document.getElementById('sala-aula-tipo').textContent = 'Tipo: ' + (pe.tipo || '');
  showScreen('screen-sala-aula');
}

function marcarAulaConcluida() {
  if (!_aulaAtual) return;
  var edu = eduEnsure();
  edu.aulasFeitas[_aulaAtual.id] = { at: new Date().toISOString() };
  if (_aulaAtual.kind === 'aula' && (_aulaAtual.id || '').indexOf('m2a2') === 0) {
    edu.missoes['miss_partes'] = { done: true, at: new Date().toISOString(), evidencia: 'aula Sala Raiz' };
  }
  eduSave();
  alert('Registrado neste dispositivo.');
  showScreen('screen-sala-raiz');
}

function renderMissoesEdu() {
  var box = document.getElementById('edu-missoes-list');
  if (!box) return;
  var list = (EDU_CONTENT && EDU_CONTENT.missoesBase) || [];
  var edu = eduEnsure();
  if (!list.length) {
    box.innerHTML = '<p class="text-sm text-gray-400">Carregando...</p>';
    loadEduContent();
    return;
  }
  box.innerHTML = list.map(function (m) {
    var st = edu.missoes[m.id];
    var done = st && st.done;
    return '<div class="bg-white rounded-2xl p-4 premium-shadow"><div class="flex justify-between items-start"><div><b>' + m.titulo + '</b>' +
      (done ? ' <span class="text-emerald-600 text-xs">Concluída</span>' : '') +
      '</div></div><p class="text-xs text-gray-600 mt-1">' + m.objetivo + '</p>' +
      '<p class="text-[10px] text-gray-400">Critério: ' + m.criterio + '</p>' +
      (done ? '<p class="text-[10px] text-emerald-700 mt-1">Evidência: ' + eduEsc(st.evidencia || '') + '</p>' :
        '<button onclick="concluirMissaoManual(\'' + m.id + '\')" class="mt-2 w-full min-h-[44px] text-sm px-3 py-3 rounded-xl bg-emerald-50 text-emerald-800 font-semibold">Concluir com evidência real</button>') +
      '</div>';
  }).join('');
}

function concluirMissaoManual(mid) {
  var evid = prompt('Descreva a evidência real (ex.: data da atividade coletiva, observação). Não invente.');
  if (evid === null) return;
  evid = (evid || '').trim();
  if (evid.length < 5) { alert('Descreva uma evidência mínima.'); return; }
  var edu = eduEnsure();
  edu.missoes[mid] = { done: true, at: new Date().toISOString(), evidencia: evid };
  eduSave();
  renderMissoesEdu();
}

function renderRelatorioEdu() {
  var edu = eduEnsure();
  var box = document.getElementById('edu-relatorio');
  if (!box) return;
  var aulasN = Object.keys(edu.aulasFeitas || {}).length;
  var missN = Object.keys(edu.missoes || {}).filter(function (k) { return edu.missoes[k] && edu.missoes[k].done; }).length;
  var atvN = (edu.atividades || []).length;
  box.innerHTML =
    '<p><b>Instituição:</b> ' + eduEsc(edu.institution.nome || '—') + '</p>' +
    '<p><b>Professor(a):</b> ' + eduEsc(edu.institution.professor || '—') + '</p>' +
    '<p><b>Turmas:</b> ' + edu.turmas.length + ' · <b>Projetos:</b> ' + edu.projetos.length + '</p>' +
    '<p><b>Atividades coletivas:</b> ' + atvN + '</p>' +
    '<p><b>Aulas Sala Raiz estudadas:</b> ' + aulasN + '</p>' +
    '<p><b>Missões concluídas:</b> ' + missN + '</p>' +
    '<p class="text-[10px] text-gray-400 mt-2">Dados apenas neste dispositivo. Sincronização multi-professor exige backend institucional (não simulado).</p>' +
    (edu.meta && edu.meta.demoHermon ? '<p class="text-xs text-emerald-700 mt-2">Demo Laguna/SC carregada (proposta de piloto).</p>' : '');
}

function loadDemoHermon() {
  var edu = eduEnsure();
  edu.institution = {
    nome: 'Fundação Hermon (proposta de piloto)',
    cidade: 'Laguna/SC',
    professor: edu.institution.professor || 'Professor(a) responsável',
    updatedAt: new Date().toISOString()
  };
  edu.meta.demoHermon = true;
  if (!edu.turmas.some(function (t) { return t.codigo === 'HERMON1'; })) {
    var tid = 'turma_hermon_demo';
    edu.turmas.push({ id: tid, nome: 'Turma piloto demo', codigo: 'HERMON1', createdAt: new Date().toISOString() });
    edu.projetos.push({
      id: 'proj_hermon_demo',
      turmaId: tid,
      nome: 'Horta educativa Laguna (demo)',
      objetivo: 'Educação agroecológica prática — proposta de implantação',
      espaco: 'Canteiros / vasos conforme espaço disponível',
      createdAt: new Date().toISOString()
    });
  }
  eduSave();
  alert('Demo carregada: Fundação Hermon — Laguna/SC.\nIsto NÃO é parceria confirmada; é configuração de proposta de piloto.');
  showScreen('screen-edu-prof');
}

// boot
try { loadEduContent(); } catch (e) {}
document.addEventListener('DOMContentLoaded', function () {
  try { loadEduContent(); eduEnsure(); } catch (e) {}
});
