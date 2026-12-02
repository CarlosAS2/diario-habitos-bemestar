"use strict";

/* ==========================================================================
   CONSTANTES E ESTADO GLOBAL DA APLICAÇÃO
   ========================================================================== */
const CHAVE_REGISTROS = "diario_bemestar_registros_v1";
const CHAVE_TEMA = "diario_bemestar_tema_v1";
const CHAVE_FILTRO = "diario_bemestar_filtro_v1";
const CHAVE_METAS = "diario_bemestar_metas_v1";
const MS_POR_DIA = 1000 * 60 * 60 * 24;

const METAS_PADRAO = {
  estudos: 4,
  sono: 8,
  agua: 2.5,
  exercicio: 30
};

let registros = [];
let metas = { ...METAS_PADRAO };
let filtroHumorAtual = "todos";
let termoBuscaAtual = "";

/* ==========================================================================
   SELEÇÃO DE ELEMENTOS DO DOM
   ========================================================================== */
const badgeHojeEl = document.getElementById("badge-hoje");
const btnTemaEl = document.getElementById("btn-tema");
const menuPaginasEl = document.getElementById("menu-paginas");
const paginasEls = document.querySelectorAll(".pagina");

const formHabitoEl = document.getElementById("form-habito");
const inputDataEl = document.getElementById("input-data");
const inputHumorEl = document.getElementById("input-humor");
const inputEstudosEl = document.getElementById("input-estudos");
const inputSonoEl = document.getElementById("input-sono");
const inputAguaEl = document.getElementById("input-agua");
const inputExercicioEl = document.getElementById("input-exercicio");
const inputAnotacaoEl = document.getElementById("input-anotacao");
const mensagemFormEl = document.getElementById("mensagem-form");
const btnExemplosEl = document.getElementById("btn-exemplos");

const secaoHistoricoEl = document.getElementById("secao-historico");
const listaRegistrosEl = document.getElementById("lista-registros");
const campoBuscaEl = document.getElementById("campo-busca");
const filtroHumorEl = document.getElementById("filtro-humor");
const btnLimparFiltrosEl = document.getElementById("btn-limpar-filtros");
const contadorExibidosEl = document.getElementById("contador-exibidos");
const statusListaEl = document.getElementById("status-lista");

const kpiSequenciaEl = document.getElementById("kpi-sequencia");
const kpiRecordeEl = document.getElementById("kpi-recorde");
const kpiEquilibrioEl = document.getElementById("kpi-equilibrio");
const kpiStatusEquilibrioEl = document.getElementById("kpi-status-equilibrio");
const kpiAguaEl = document.getElementById("kpi-agua");
const kpiTotalEl = document.getElementById("kpi-total");
const kpiHojeStatusEl = document.getElementById("kpi-hoje-status");

const calendario7DiasEl = document.getElementById("calendario-7dias");
const mediaEstudosValorEl = document.getElementById("media-estudos-valor");
const mediaSonoValorEl = document.getElementById("media-sono-valor");
const mediaAguaValorEl = document.getElementById("media-agua-valor");
const mediaExercicioValorEl = document.getElementById("media-exercicio-valor");
const progressoEstudosEl = document.getElementById("progresso-estudos");
const progressoSonoEl = document.getElementById("progresso-sono");
const progressoAguaEl = document.getElementById("progresso-agua");
const progressoExercicioEl = document.getElementById("progresso-exercicio");
const mediaEstudosMetaEl = document.getElementById("media-estudos-meta");
const mediaSonoMetaEl = document.getElementById("media-sono-meta");
const mediaAguaMetaEl = document.getElementById("media-agua-meta");
const mediaExercicioMetaEl = document.getElementById("media-exercicio-meta");
const textoMelhorDiaEl = document.getElementById("texto-melhor-dia");
const textoMenorDiaEl = document.getElementById("texto-menor-dia");
const textoDiagnosticoEl = document.getElementById("texto-diagnostico");

const formMetasEl = document.getElementById("form-metas");
const metaEstudosEl = document.getElementById("meta-estudos");
const metaSonoEl = document.getElementById("meta-sono");
const metaAguaEl = document.getElementById("meta-agua");
const metaExercicioEl = document.getElementById("meta-exercicio");
const mensagemMetasEl = document.getElementById("mensagem-metas");
const btnMetasPadraoEl = document.getElementById("btn-metas-padrao");
const btnLimparTudoEl = document.getElementById("btn-limpar-tudo");

/* ==========================================================================
   FRENTE B — DADOS, DATAS (GMT-3), CÁLCULOS (NUMBER / MATH / ARRAY)
   ========================================================================== */

// [IA #01] Converte "AAAA-MM-DD" com split("-") para evitar recuo de 1 dia em GMT-3.
function converterDataLocal(dataTexto) {
  const partes = dataTexto.split("-");
  const ano = Number(partes[0]);
  const mes = Number(partes[1]);
  const dia = Number(partes[2]);
  return new Date(ano, mes - 1, dia);
}

function obterDataHojeLocal() {
  const agora = new Date();
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
}

function converterDateParaISO(dataObj) {
  const ano = dataObj.getFullYear();
  const mes = String(dataObj.getMonth() + 1).padStart(2, "0");
  const dia = String(dataObj.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function obterDataHojeISO() {
  return converterDateParaISO(obterDataHojeLocal());
}

function formatarDataPtBR(dataTexto) {
  const data = converterDataLocal(dataTexto);
  return data.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}

const calcularDiferencaDias = (dataMaisRecente, dataMaisAntiga) =>
  Math.round((dataMaisRecente - dataMaisAntiga) / MS_POR_DIA);

function formatarNumeroBR(valor, casas = 1) {
  return Number(valor).toFixed(casas).replace(".", ",");
}

// Calcula pontuação de equilíbrio (0 a 100) dividindo 25 pontos por pilar
function calcularPontuacaoEquilibrio(registro, metasAtuais) {
  const pEstudos = Math.min(registro.estudos / metasAtuais.estudos, 1) * 25;
  const pSono = Math.min(registro.sono / metasAtuais.sono, 1) * 25;
  const pAgua = Math.min(registro.agua / metasAtuais.agua, 1) * 25;
  const pExercicio = Math.min(registro.exercicio / metasAtuais.exercicio, 1) * 25;
  return Math.round(pEstudos + pSono + pAgua + pExercicio);
}

// Contagem de sequência atual (streak) e recorde via Date
function calcularSequencia(lista) {
  if (lista.length === 0) {
    return { atual: 0, recorde: 0 };
  }

  // Extrai datas únicas e ordena da mais recente para a mais antiga
  const datasUnicas = [];
  lista.forEach((item) => {
    if (!datasUnicas.includes(item.data)) {
      datasUnicas.push(item.data);
    }
  });

  datasUnicas.sort((a, b) => converterDataLocal(b) - converterDataLocal(a));

  const hoje = obterDataHojeLocal();
  const primeiraData = converterDataLocal(datasUnicas[0]);
  const diasDesdeUltimo = calcularDiferencaDias(hoje, primeiraData);

  // Sequência atual só está ativa se o último registro foi hoje (0) ou ontem (1)
  let sequenciaAtual = 0;
  if (diasDesdeUltimo === 0 || diasDesdeUltimo === 1) {
    sequenciaAtual = 1;
    for (let i = 0; i < datasUnicas.length - 1; i += 1) {
      const atual = converterDataLocal(datasUnicas[i]);
      const anterior = converterDataLocal(datasUnicas[i + 1]);
      if (calcularDiferencaDias(atual, anterior) === 1) {
        sequenciaAtual += 1;
      } else {
        break;
      }
    }
  }

  // Recorde histórico de dias consecutivos
  let recorde = 1;
  let contadorTemp = 1;
  for (let i = 0; i < datasUnicas.length - 1; i += 1) {
    const atual = converterDataLocal(datasUnicas[i]);
    const anterior = converterDataLocal(datasUnicas[i + 1]);
    if (calcularDiferencaDias(atual, anterior) === 1) {
      contadorTemp += 1;
      recorde = Math.max(recorde, contadorTemp);
    } else {
      contadorTemp = 1;
    }
  }

  return { atual: sequenciaAtual, recorde };
}

// Calcula médias dos últimos 7 dias usando filter, reduce, map, Math.max e Math.min
function calcularResumoSemanal(lista, metasAtuais) {
  const hoje = obterDataHojeLocal();

  const registrosSemana = lista.filter((item) => {
    const dataItem = converterDataLocal(item.data);
    const diff = calcularDiferencaDias(hoje, dataItem);
    return diff >= 0 && diff <= 6;
  });

  if (registrosSemana.length === 0) {
    return {
      quantidade: 0,
      mediaEstudos: 0,
      mediaSono: 0,
      mediaAgua: 0,
      mediaExercicio: 0,
      mediaEquilibrio: 0,
      melhorRegistro: null,
      menorRegistro: null
    };
  }

  const totais = registrosSemana.reduce(
    (acumulador, item) => ({
      estudos: acumulador.estudos + item.estudos,
      sono: acumulador.sono + item.sono,
      agua: acumulador.agua + item.agua,
      exercicio: acumulador.exercicio + item.exercicio,
      equilibrio: acumulador.equilibrio + calcularPontuacaoEquilibrio(item, metasAtuais)
    }),
    { estudos: 0, sono: 0, agua: 0, exercicio: 0, equilibrio: 0 }
  );

  const qtd = registrosSemana.length;
  const pontuacoes = registrosSemana.map((item) => calcularPontuacaoEquilibrio(item, metasAtuais));
  const maiorNota = Math.max(...pontuacoes);
  const menorNota = Math.min(...pontuacoes);

  const melhorRegistro = registrosSemana.find(
    (item) => calcularPontuacaoEquilibrio(item, metasAtuais) === maiorNota
  );
  const menorRegistro = registrosSemana.find(
    (item) => calcularPontuacaoEquilibrio(item, metasAtuais) === menorNota
  );

  return {
    quantidade: qtd,
    mediaEstudos: totais.estudos / qtd,
    mediaSono: totais.sono / qtd,
    mediaAgua: totais.agua / qtd,
    mediaExercicio: totais.exercicio / qtd,
    mediaEquilibrio: Math.round(totais.equilibrio / qtd),
    melhorRegistro,
    menorRegistro
  };
}

function filtrarRegistros(lista, termoBusca, filtroHumor) {
  const buscaLimpa = termoBusca.trim().toLowerCase();

  return lista
    .filter((item) => {
      if (filtroHumor === "destaques" && !item.destacado) {
        return false;
      }
      if (filtroHumor !== "todos" && filtroHumor !== "destaques" && item.humor !== filtroHumor) {
        return false;
      }
      if (buscaLimpa === "") {
        return true;
      }
      const textoCombinado = `${item.anotacao} ${formatarDataPtBR(item.data)} ${item.humor}`.toLowerCase();
      return textoCombinado.includes(buscaLimpa);
    })
    .sort((a, b) => {
      const diffData = converterDataLocal(b.data) - converterDataLocal(a.data);
      return diffData !== 0 ? diffData : b.id - a.id;
    });
}

function gerarDicaDoDia(registro, metasAtuais) {
  const pendencias = [];
  if (registro.sono < metasAtuais.sono) pendencias.push("dormir mais cedo");
  if (registro.agua < metasAtuais.agua) pendencias.push("beber mais água");
  if (registro.exercicio < metasAtuais.exercicio) pendencias.push("incluir uma caminhada");
  if (registro.estudos < metasAtuais.estudos) pendencias.push("revisar um bloco extra de estudos");

  if (pendencias.length === 0) {
    return "Dia exemplar! Você atingiu todas as metas de equilíbrio propostas.";
  }
  return `Sugestão para equilibrar ainda mais: tente ${pendencias.join(", ")}.`;
}

/* ==========================================================================
   FRENTE A — SEGURANÇA (XSS), COMPONENTE E RENDERIZAÇÃO NO DOM
   ========================================================================== */

// [IA #02] Proteção contra XSS ao interpolar dados do usuário em template literals.
function escaparHTML(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function obterEmojiHumor(humor) {
  const mapa = {
    Energizado: "🚀",
    Equilibrado: "😊",
    Cansado: "😴",
    Estressado: "😵‍💫"
  };
  return mapa[humor] || "😊";
}

// Função-componente reutilizável para cada card de registro
function criarCardRegistro(registro) {
  const pontuacao = calcularPontuacaoEquilibrio(registro, metas);
  const dataFormatada = escaparHTML(formatarDataPtBR(registro.data));
  const anotacaoSegura = escaparHTML(registro.anotacao);
  const humorSeguro = escaparHTML(registro.humor);
  const dicaSegura = escaparHTML(gerarDicaDoDia(registro, metas));
  const classeDestaque = registro.destacado ? " destacado" : "";
  const classeBotaoFav = registro.destacado ? " ativo" : "";
  const textoBotaoFav = registro.destacado ? "⭐ Destaque" : "☆ Destacar";

  return `
    <article class="card-registro${classeDestaque}" data-id="${registro.id}">
      <div class="card-topo">
        <div class="card-data-grupo">
          <span class="card-data">📅 ${dataFormatada}</span>
          <span class="badge-humor">${obterEmojiHumor(registro.humor)} ${humorSeguro}</span>
          <span class="badge-pontuacao">Equilíbrio: ${pontuacao}%</span>
        </div>

        <div class="card-acoes">
          <button
            type="button"
            class="btn-icone btn-favoritar${classeBotaoFav}"
            data-acao="favoritar"
            data-id="${registro.id}"
          >
            ${textoBotaoFav}
          </button>
          <button
            type="button"
            class="btn-icone btn-excluir"
            data-acao="excluir"
            data-id="${registro.id}"
            aria-label="Excluir registro do dia ${dataFormatada}"
          >
            🗑️ Excluir
          </button>
        </div>
      </div>

      <p class="card-anotacao">${anotacaoSegura}</p>

      <div class="grade-metricas-card">
        <span class="pilula-metrica metrica-estudos">📚 ${formatarNumeroBR(registro.estudos)} h</span>
        <span class="pilula-metrica metrica-sono">🌙 ${formatarNumeroBR(registro.sono)} h</span>
        <span class="pilula-metrica metrica-agua">💧 ${formatarNumeroBR(registro.agua)} L</span>
        <span class="pilula-metrica metrica-exercicio">🏃 ${Math.round(registro.exercicio)} min</span>
      </div>

      <div class="card-detalhes">
        <strong>Análise do dia:</strong> ${dicaSegura}
      </div>
    </article>
  `;
}

function exibirFeedback(elemento, texto, tipo = "") {
  elemento.textContent = texto;
  elemento.classList.remove("erro", "sucesso");
  if (tipo !== "") {
    elemento.classList.add(tipo);
  }
}

function renderizarListaRegistros() {
  const filtrados = filtrarRegistros(registros, termoBuscaAtual, filtroHumorAtual);
  contadorExibidosEl.textContent = `${filtrados.length} ${filtrados.length === 1 ? "item" : "itens"}`;

  if (registros.length === 0) {
    listaRegistrosEl.innerHTML = "";
    const vazioEl = document.createElement("div");
    vazioEl.className = "estado-vazio";
    vazioEl.textContent =
      "Nenhum hábito lançado ainda. Preencha o formulário ao lado ou clique em 'Carregar 5 Exemplos'.";
    listaRegistrosEl.appendChild(vazioEl);
    return;
  }

  if (filtrados.length === 0) {
    listaRegistrosEl.innerHTML = "";
    const vazioEl = document.createElement("div");
    vazioEl.className = "estado-vazio";
    vazioEl.textContent =
      "Nenhum registro encontrado para essa busca ou filtro. Tente limpar os filtros.";
    listaRegistrosEl.appendChild(vazioEl);
    return;
  }

  listaRegistrosEl.innerHTML = filtrados.map((item) => criarCardRegistro(item)).join("");
}

function renderizarKPIs() {
  const { atual, recorde } = calcularSequencia(registros);
  const resumo = calcularResumoSemanal(registros, metas);
  const hojeISO = obterDataHojeISO();
  const registrouHoje = registros.some((item) => item.data === hojeISO);

  kpiSequenciaEl.textContent = `${atual} ${atual === 1 ? "dia" : "dias"}`;
  kpiRecordeEl.textContent = `Recorde: ${recorde} ${recorde === 1 ? "dia" : "dias"}`;

  kpiEquilibrioEl.textContent = `${resumo.mediaEquilibrio}%`;
  if (resumo.quantidade === 0) {
    kpiStatusEquilibrioEl.textContent = "Comece hoje!";
  } else if (resumo.mediaEquilibrio >= 80) {
    kpiStatusEquilibrioEl.textContent = "Ritmo excelente!";
  } else if (resumo.mediaEquilibrio >= 60) {
    kpiStatusEquilibrioEl.textContent = "Bom caminho!";
  } else {
    kpiStatusEquilibrioEl.textContent = "Hora de ajustar a rotina";
  }

  kpiAguaEl.textContent = `${formatarNumeroBR(resumo.mediaAgua)} L`;
  kpiTotalEl.textContent = String(registros.length);
  kpiHojeStatusEl.textContent = registrouHoje
    ? "Lançamento de hoje feito!"
    : "Ainda sem lançamento hoje";
}

function renderizarEstatisticasSemanais() {
  const resumo = calcularResumoSemanal(registros, metas);
  const hoje = obterDataHojeLocal();
  const datasRegistradas = registros.map((item) => item.data);

  // Renderiza o calendário visual dos últimos 7 dias usando createElement
  calendario7DiasEl.innerHTML = "";
  for (let i = 6; i >= 0; i -= 1) {
    const dataDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - i);
    const isoDia = converterDateParaISO(dataDia);
    const temRegistro = datasRegistradas.includes(isoDia);

    const cardDia = document.createElement("div");
    cardDia.className = temRegistro ? "dia-bolinha concluido" : "dia-bolinha";

    const nomeDia = document.createElement("span");
    nomeDia.className = "dia-bolinha-nome";
    nomeDia.textContent = dataDia.toLocaleDateString("pt-BR", { weekday: "short" });

    const numDia = document.createElement("span");
    numDia.className = "dia-bolinha-num";
    numDia.textContent = String(dataDia.getDate()).padStart(2, "0");

    const iconeDia = document.createElement("span");
    iconeDia.textContent = temRegistro ? "✓ Feito" : "•";

    cardDia.appendChild(nomeDia);
    cardDia.appendChild(numDia);
    cardDia.appendChild(iconeDia);
    calendario7DiasEl.appendChild(cardDia);
  }

  // Atualiza números e barras semânticas <progress>
  mediaEstudosValorEl.textContent = `${formatarNumeroBR(resumo.mediaEstudos)} h/dia`;
  mediaSonoValorEl.textContent = `${formatarNumeroBR(resumo.mediaSono)} h/dia`;
  mediaAguaValorEl.textContent = `${formatarNumeroBR(resumo.mediaAgua)} L/dia`;
  mediaExercicioValorEl.textContent = `${Math.round(resumo.mediaExercicio)} min/dia`;

  progressoEstudosEl.value = Math.min(Math.round((resumo.mediaEstudos / metas.estudos) * 100), 100);
  progressoSonoEl.value = Math.min(Math.round((resumo.mediaSono / metas.sono) * 100), 100);
  progressoAguaEl.value = Math.min(Math.round((resumo.mediaAgua / metas.agua) * 100), 100);
  progressoExercicioEl.value = Math.min(
    Math.round((resumo.mediaExercicio / metas.exercicio) * 100),
    100
  );

  mediaEstudosMetaEl.textContent = `Meta: ${formatarNumeroBR(metas.estudos)} h/dia (${progressoEstudosEl.value}%)`;
  mediaSonoMetaEl.textContent = `Meta: ${formatarNumeroBR(metas.sono)} h/dia (${progressoSonoEl.value}%)`;
  mediaAguaMetaEl.textContent = `Meta: ${formatarNumeroBR(metas.agua)} L/dia (${progressoAguaEl.value}%)`;
  mediaExercicioMetaEl.textContent = `Meta: ${Math.round(metas.exercicio)} min/dia (${progressoExercicioEl.value}%)`;

  if (resumo.quantidade === 0) {
    textoMelhorDiaEl.textContent = "Sem registros nos últimos 7 dias";
    textoMenorDiaEl.textContent = "Sem registros nos últimos 7 dias";
    textoDiagnosticoEl.textContent =
      "Adicione seus primeiros lançamentos no Diário para receber uma análise automática.";
    return;
  }

  const notaMelhor = calcularPontuacaoEquilibrio(resumo.melhorRegistro, metas);
  const notaMenor = calcularPontuacaoEquilibrio(resumo.menorRegistro, metas);

  textoMelhorDiaEl.textContent = `${formatarDataPtBR(resumo.melhorRegistro.data)} — ${notaMelhor}%`;
  textoMenorDiaEl.textContent = `${formatarDataPtBR(resumo.menorRegistro.data)} — ${notaMenor}%`;

  const alertas = [];
  if (resumo.mediaSono < metas.sono * 0.85) {
    alertas.push("seu sono está abaixo da meta (prejudica a memória nos estudos)");
  }
  if (resumo.mediaAgua < metas.agua * 0.85) {
    alertas.push("aumente a ingestão de água ao longo do dia");
  }
  if (resumo.mediaExercicio < metas.exercicio * 0.8) {
    alertas.push("reserve pelo menos 30 min para se movimentar");
  }
  if (resumo.mediaEstudos < metas.estudos * 0.8) {
    alertas.push("organize blocos menores de revisão diária");
  }

  textoDiagnosticoEl.textContent =
    alertas.length === 0
      ? "Parabéns! Sua média semanal está equilibrada nos 4 pilares. Mantenha a constância!"
      : `Foco para os próximos dias: ${alertas.join("; ")}.`;
}

function preencherFormularioMetas() {
  metaEstudosEl.value = metas.estudos;
  metaSonoEl.value = metas.sono;
  metaAguaEl.value = metas.agua;
  metaExercicioEl.value = metas.exercicio;
}

function atualizarInterfaceCompleta() {
  renderizarKPIs();
  renderizarListaRegistros();
  renderizarEstatisticasSemanais();
}

/* ==========================================================================
   FRENTE C — PERSISTÊNCIA (LOCALSTORAGE) E EVENTOS (DELEGAÇÃO + STOPPROPAGATION)
   ========================================================================== */

function carregarJSONSeguro(chave, valorPadrao) {
  try {
    const salvo = localStorage.getItem(chave);
    if (salvo === null) {
      return valorPadrao;
    }
    const convertido = JSON.parse(salvo);
    return convertido !== null ? convertido : valorPadrao;
  } catch (erro) {
    console.warn(`Dados corrompidos ou inválidos em ${chave}. Restaurando padrão.`, erro);
    return valorPadrao;
  }
}

function salvarRegistros() {
  localStorage.setItem(CHAVE_REGISTROS, JSON.stringify(registros));
}

function salvarMetas() {
  localStorage.setItem(CHAVE_METAS, JSON.stringify(metas));
}

function aplicarTema(tema) {
  const ehEscuro = tema === "escuro";
  document.body.classList.toggle("tema-escuro", ehEscuro);
  btnTemaEl.setAttribute("aria-pressed", String(ehEscuro));
  btnTemaEl.textContent = ehEscuro ? "☀️ Tema Claro" : "🌙 Tema Escuro";
  localStorage.setItem(CHAVE_TEMA, tema);
}

function alternarPagina(nomePagina) {
  paginasEls.forEach((secao) => {
    const ativa = secao.id === `pagina-${nomePagina}`;
    secao.classList.toggle("ativa", ativa);
  });

  const botoesMenu = menuPaginasEl.querySelectorAll(".nav-btn");
  botoesMenu.forEach((botao) => {
    botao.classList.toggle("ativo", botao.dataset.pagina === nomePagina);
  });
}

function removerRegistro(id) {
  registros = registros.filter((item) => item.id !== id);
  salvarRegistros();
  atualizarInterfaceCompleta();
  exibirFeedback(statusListaEl, "Registro removido com sucesso.", "sucesso");
}

function alternarDestaque(id) {
  const encontrado = registros.find((item) => item.id === id);
  if (!encontrado) return;

  encontrado.destacado = !encontrado.destacado;
  salvarRegistros();
  atualizarInterfaceCompleta();
}

function carregarDadosDeExemplo() {
  const hoje = obterDataHojeLocal();
  const criarDataPassada = (diasAtras) =>
    converterDateParaISO(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - diasAtras));

  const exemplos = [
    {
      id: Date.now() + 1,
      data: criarDataPassada(0),
      estudos: 4.5,
      sono: 8,
      agua: 2.8,
      exercicio: 40,
      humor: "Energizado",
      anotacao: "Revisei funções em JavaScript e fiz caminhada no açude",
      destacado: true
    },
    {
      id: Date.now() + 2,
      data: criarDataPassada(1),
      estudos: 5,
      sono: 7.5,
      agua: 2.5,
      exercicio: 30,
      humor: "Equilibrado",
      anotacao: "Simulado de Matemática e alongamento à noite",
      destacado: false
    },
    {
      id: Date.now() + 3,
      data: criarDataPassada(2),
      estudos: 3.5,
      sono: 6,
      agua: 1.8,
      exercicio: 15,
      humor: "Cansado",
      anotacao: "Muitas provas no campus, dormi um pouco mais tarde",
      destacado: false
    },
    {
      id: Date.now() + 4,
      data: criarDataPassada(3),
      estudos: 4,
      sono: 8,
      agua: 2.6,
      exercicio: 45,
      humor: "Equilibrado",
      anotacao: "Pratiquei redação nota 1000 e joguei vôlei na quadra",
      destacado: true
    },
    {
      id: Date.now() + 5,
      data: criarDataPassada(5),
      estudos: 2.5,
      sono: 6.5,
      agua: 2.0,
      exercicio: 20,
      humor: "Estressado",
      anotacao: "Dia corrido com trabalho de ALGW, mas consegui revisar Biologia",
      destacado: false
    }
  ];

  registros = [...exemplos, ...registros];
  salvarRegistros();
  atualizarInterfaceCompleta();
  exibirFeedback(mensagemFormEl, "5 registros de exemplo adicionados!", "sucesso");
}

/* ==========================================================================
   REGISTRO DE EVENTOS (EXCLUSIVAMENTE VIA addEventListener)
   ========================================================================== */

// 1. Alternância de tema claro/escuro
btnTemaEl.addEventListener("click", () => {
  const temaAtual = document.body.classList.contains("tema-escuro") ? "escuro" : "claro";
  aplicarTema(temaAtual === "escuro" ? "claro" : "escuro");
});

// 2. Navegação entre páginas com delegação de eventos
menuPaginasEl.addEventListener("click", (event) => {
  const botao = event.target.closest("button[data-pagina]");
  if (!botao) return;
  alternarPagina(botao.dataset.pagina);
});

// 3. Envio do formulário de hábitos com preventDefault() e validação completa
formHabitoEl.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = inputDataEl.value.trim();
  const humor = inputHumorEl.value;
  const estudos = Number(inputEstudosEl.value);
  const sono = Number(inputSonoEl.value);
  const agua = Number(inputAguaEl.value);
  const exercicio = Number(inputExercicioEl.value);
  const anotacao = inputAnotacaoEl.value.trim();

  if (data === "") {
    exibirFeedback(mensagemFormEl, "Informe a data do lançamento.", "erro");
    return;
  }

  if (converterDataLocal(data) > obterDataHojeLocal()) {
    exibirFeedback(mensagemFormEl, "Não é permitido registrar uma data futura.", "erro");
    return;
  }

  if (
    Number.isNaN(estudos) ||
    Number.isNaN(sono) ||
    Number.isNaN(agua) ||
    Number.isNaN(exercicio) ||
    estudos < 0 ||
    sono < 0 ||
    agua < 0 ||
    exercicio < 0
  ) {
    exibirFeedback(mensagemFormEl, "Preencha todos os valores numéricos corretamente.", "erro");
    return;
  }

  if (anotacao.length < 3) {
    exibirFeedback(
      mensagemFormEl,
      "Escreva um resumo do dia com pelo menos 3 caracteres úteis.",
      "erro"
    );
    return;
  }

  const novoRegistro = {
    id: Date.now(),
    data,
    estudos,
    sono,
    agua,
    exercicio,
    humor,
    anotacao,
    destacado: false
  };

  registros.push(novoRegistro);
  salvarRegistros();
  atualizarInterfaceCompleta();

  formHabitoEl.reset();
  inputDataEl.value = obterDataHojeISO();
  exibirFeedback(mensagemFormEl, "Lançamento salvo com sucesso!", "sucesso");
});

// 4. Botão para carregar 5 exemplos de demonstração
btnExemplosEl.addEventListener("click", carregarDadosDeExemplo);

// 5. Busca em tempo real (input) e atalho Escape (keydown — sem keypress!)
campoBuscaEl.addEventListener("input", (event) => {
  termoBuscaAtual = event.target.value;
  renderizarListaRegistros();
});

campoBuscaEl.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    campoBuscaEl.value = "";
    termoBuscaAtual = "";
    renderizarListaRegistros();
    exibirFeedback(statusListaEl, "Busca limpa com a tecla Esc.", "sucesso");
  }
});

// 6. Filtro por humor persistido no localStorage
filtroHumorEl.addEventListener("change", (event) => {
  filtroHumorAtual = event.target.value;
  localStorage.setItem(CHAVE_FILTRO, filtroHumorAtual);
  renderizarListaRegistros();
});

// 7. Botão limpar filtros
btnLimparFiltrosEl.addEventListener("click", () => {
  termoBuscaAtual = "";
  filtroHumorAtual = "todos";
  campoBuscaEl.value = "";
  filtroHumorEl.value = "todos";
  localStorage.setItem(CHAVE_FILTRO, filtroHumorAtual);
  renderizarListaRegistros();
  exibirFeedback(statusListaEl, "Filtros redefinidos.", "sucesso");
});

// 8. Delegação de eventos nos botões de ação com uso REAL de event.stopPropagation()
listaRegistrosEl.addEventListener("click", (event) => {
  const botaoAcao = event.target.closest("button[data-acao]");
  if (!botaoAcao) return;

  // Impede que o clique no botão suba (bubbling) até #secao-historico
  // e dispare a expansão/recolhimento do card!
  event.stopPropagation();

  const acao = botaoAcao.dataset.acao;
  const id = Number(botaoAcao.dataset.id);

  if (acao === "excluir") {
    removerRegistro(id);
  } else if (acao === "favoritar") {
    alternarDestaque(id);
  }
});

// 9. Listener no contêiner pai (#secao-historico) para expandir detalhes ao clicar no card
secaoHistoricoEl.addEventListener("click", (event) => {
  const card = event.target.closest(".card-registro");
  if (!card) return;

  card.classList.toggle("expandido");
  console.log(
    `[Card] Detalhes do registro #${card.dataset.id} alternados (expandido: ${card.classList.contains("expandido")}).`
  );
});

// 10. Formulário de metas personalizadas
formMetasEl.addEventListener("submit", (event) => {
  event.preventDefault();

  const novaEstudos = Number(metaEstudosEl.value);
  const novaSono = Number(metaSonoEl.value);
  const novaAgua = Number(metaAguaEl.value);
  const novaExercicio = Number(metaExercicioEl.value);

  if (novaEstudos <= 0 || novaSono <= 0 || novaAgua <= 0 || novaExercicio <= 0) {
    exibirFeedback(mensagemMetasEl, "Todas as metas devem ser maiores que zero.", "erro");
    return;
  }

  metas = {
    estudos: novaEstudos,
    sono: novaSono,
    agua: novaAgua,
    exercicio: novaExercicio
  };

  salvarMetas();
  atualizarInterfaceCompleta();
  exibirFeedback(mensagemMetasEl, "Metas salvas e índices recalculados!", "sucesso");
});

btnMetasPadraoEl.addEventListener("click", () => {
  metas = { ...METAS_PADRAO };
  salvarMetas();
  preencherFormularioMetas();
  atualizarInterfaceCompleta();
  exibirFeedback(mensagemMetasEl, "Metas restauradas para o padrão recomendado.", "sucesso");
});

// 11. Limpar todos os registros salvos
btnLimparTudoEl.addEventListener("click", () => {
  registros = [];
  salvarRegistros();
  atualizarInterfaceCompleta();
  alternarPagina("diario");
  exibirFeedback(statusListaEl, "Todos os registros locais foram apagados.", "sucesso");
});

/* ==========================================================================
   INICIALIZAÇÃO DA APLICAÇÃO
   ========================================================================== */
function inicializarAplicacao() {
  const hoje = obterDataHojeLocal();
  badgeHojeEl.textContent = `Hoje: ${hoje.toLocaleDateString("pt-BR")}`;
  inputDataEl.value = obterDataHojeISO();

  const temaSalvo = localStorage.getItem(CHAVE_TEMA) || "claro";
  aplicarTema(temaSalvo);

  registros = carregarJSONSeguro(CHAVE_REGISTROS, []);
  if (!Array.isArray(registros)) {
    registros = [];
  }

  const metasSalvas = carregarJSONSeguro(CHAVE_METAS, METAS_PADRAO);
  metas = { ...METAS_PADRAO, ...metasSalvas };
  preencherFormularioMetas();

  filtroHumorAtual = localStorage.getItem(CHAVE_FILTRO) || "todos";
  filtroHumorEl.value = filtroHumorAtual;

  atualizarInterfaceCompleta();
}

inicializarAplicacao();
