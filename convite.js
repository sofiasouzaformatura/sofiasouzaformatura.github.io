'use strict';

// ==========================================
// FORMATURA — SOFIA SOUZA
// VALIDAÇÃO PROGRESSIVA DO TAISAN
// ==========================================

const CONFIG_CONVITE = {
  endpoint: 'https://script.google.com/macros/s/AKfycbzaJMKPzFM2nwlzthwDqkCyugmeP8dfzAyqI9splL1HLx_2jcHumaI0BjsZeLZ09VDFdQ/exec',
  pastaColacao: 'colacao-taisan/',
  pastaTaisan: 'somente-taisan/',
  pastaFotos: 'fotos/',
  fotoPadrao: 'sofia-beca.JPG',
  pix: '585bd3f2-d569-48de-afa8-780875b02e2b',
  beneficiaria: 'SOFIA DE SOUZA CERQUEIRA',
  banco: 'Banco do Brasil'
};

// ==========================================
// 1. FOTOGRAFIAS
// ==========================================

const FOTOS = {
  'aroldo mendes': 'aroldo-mendes.JPG',
  'cezar': 'cezar.JPG',
  'fernanda dias': 'fernanda-dias.JPG',
  'luana sousi': 'luana-sousi.JPG',
  'lucas souza': 'lucas-souza.JPG',
  'maria denise ferreira': 'maria-denise.JPG',
  'maria denise': 'maria-denise.JPG',
  'neyla andrade': 'neyla-andrade.jpg',
  'pericles ferreira': 'pericles-celeste.jpg',
  'celeste maria ribeiro': 'pericles-celeste.jpg',
  'pericles e celeste': 'pericles-celeste.jpg',
  'rogerio sousa': 'rogerio-sousa.jpg',
  'sarah santiago': 'sarah.jpg',
  'sarah': 'sarah.jpg'
};

const FOTOS_PENDENTES = {
  'izzaura almeida': 'izzaura-almeida',
  'andrea almeida': 'andrea-almeida',
  'jose almeida': 'jose-almeida',
  'beatriz amorim': 'beatriz-amorim',
  'milena maia': 'milena-maia',
  'juliana oliveira': 'juliana-oliveira',
  'isabelle souza': 'isabelle-souza',
  'rivanda mendonca': 'rivanda-mendonca',
  'patricia anastacia': 'patricia-anastacia'
};

// ==========================================
// 2. PRESENTES
// ==========================================

const PRESENTES = [
  ['Habeas corpus contra a pobreza da recém-formada', 75],
  ['Energético para sobreviver aos prazos processuais', 80],
  ['Auxílio psicológico pós-faculdade de Direito', 100],
  ['Indenização pelas noites mal dormidas', 120],
  ['Alvará de soltura dos boletos', 150],
  ['Danos morais pelos cinco anos de graduação', 180],
  ['Tutela de urgência para renovar o guarda-roupa jurídico', 200],
  ['Auxílio para a primeira audiência', 250],
  ['Patrocínio da futura advogada tributarista', 300],
  ['Capital inicial do futuro escritório', 350],
  ['Recurso contra a fatura do cartão', 400],
  ['Acordo extrajudicial para financiar minhas férias', 500],
  ['Imunidade tributária por um dia', 550],
  ['Honorários advocatícios antecipados', 600],
  ['Sentença favorável à minha independência financeira', 1000],
  ['Contribuição a critério de Vossa Excelência', null]
];

// ==========================================
// 3. VARIÁVEIS
// ==========================================

const modalidade =
  document.documentElement.dataset.modalidade;

const token = (
  new URLSearchParams(location.search).get('token') || ''
).trim();

const root = document.getElementById('convite');

const $ = id => document.getElementById(id);

const reduzido = matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

const TEMPO_TRANSICAO = reduzido ? 0 : 350;
const TEMPO_ABERTURA = reduzido ? 0 : 650;

let dadosColacao = null;
let dadosTaisan = null;
let convidado = null;

// Controle da validação progressiva.

let jantarPrevisto = false;
let consultaJantarPendente = null;

let paginas = [];
let elementos = [];
let carregamentos = [];

let palco = null;
let navegacao = null;

let paginaAtual = 0;
let autorizado = false;
let emTransicao = false;
let iniciando = false;
let ocupado = false;

let sequencia = 0;
let geracao = 0;

let presenteSelecionado = null;
let eventoConfirmacao = 'colacao';

let toqueX = 0;
let toqueY = 0;
let toqueValido = false;
let ultimoDeslize = 0;

const cacheImagens = new Map();

// ==========================================
// 4. FUNÇÕES AUXILIARES
// ==========================================

function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s*[—-]\s*teste.*$/i, '');
}

function tokenValido() {
  return /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
    .test(token);
}

function moeda(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function aguardar(ms) {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

function quadro() {
  return new Promise(resolve => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });
}

function popupAberto() {
  return Boolean(
    document.querySelector('dialog[open]')
  );
}

function podeNavegar() {
  return autorizado &&
    !emTransicao &&
    !popupAberto() &&
    Date.now() - ultimoDeslize > 350;
}

// ==========================================
// 5. COMUNICAÇÃO COM APPS SCRIPT
// ==========================================

function consultar(evento) {

  return new Promise((resolve, reject) => {

    const callback =
      'conviteCallback' + (++sequencia);

    const script =
      document.createElement('script');

    let terminou = false;

    function finalizar(erro, dados) {

      if (terminou) return;

      terminou = true;

      clearTimeout(timer);

      script.remove();

      delete window[callback];

      erro ? reject(erro) : resolve(dados);

    }

    const timer = setTimeout(() => {

      finalizar(
        Error('Tempo de conexão excedido.')
      );

    }, 15000);

    window[callback] = dados => {
      finalizar(null, dados);
    };

    script.onerror = () => {

      finalizar(
        Error('Falha na conexão.')
      );

    };

    const url = new URL(
      CONFIG_CONVITE.endpoint
    );

    url.searchParams.set('token', token);
    url.searchParams.set('callback', callback);
    url.searchParams.set('_', Date.now());

    if (evento === 'taisan') {

      url.searchParams.set(
        'evento',
        'taisan'
      );

    }

    script.src = url.toString();

    document.head.appendChild(script);

  });

}

// ==========================================
// 6. NOVA VALIDAÇÃO PROGRESSIVA DO TAISAN
// ==========================================

function paginaExigeValidacaoTaisan(pagina) {

  if (!pagina) return false;

  return [

    'local-taisan',
    'cortesia',
    'rsvp-taisan'

  ].includes(pagina.tipo);

}

function iniciarConsultaJantar() {

  if (dadosTaisan) {

    return Promise.resolve(dadosTaisan);

  }

  if (!jantarPrevisto) {

    return Promise.resolve(null);

  }

  // Não cria duas consultas simultâneas
  // para o mesmo jantar.

  if (consultaJantarPendente) {

    return consultaJantarPendente;

  }

  const geracaoAtual = geracao;

  const nomeEsperado = convidado.nome;

  const promessa = (async () => {

    try {

      const jantar =
        await consultar('taisan');

      if (geracaoAtual !== geracao) {

        return null;

      }

      if (

        !jantar ||

        !jantar.ok ||

        jantar.grupo !== 'Colação + Taisan' ||

        normalizar(jantar.nome) !==
        normalizar(nomeEsperado)

      ) {

        return null;

      }

      // O jantar somente é autorizado
      // após resposta válida do servidor.

      dadosTaisan = jantar;

      // Atualiza os botões do restaurante
      // sem reconstruir o convite.

      paginas.forEach((pagina, indice) => {

        if (

          pagina.tipo === 'local-taisan' ||

          pagina.tipo === 'rsvp-taisan'

        ) {

          atualizarControlesPagina(indice);

        }

      });

      return dadosTaisan;

    } catch (erro) {

      console.error(
        'Falha na consulta do Taisan:',
        erro
      );

      return null;

    }

  })();

  consultaJantarPendente = promessa;

  promessa.finally(() => {

    if (

      geracaoAtual === geracao &&

      consultaJantarPendente === promessa

    ) {

      consultaJantarPendente = null;

    }

  });

  return promessa;

}

// ==========================================
// 7. CACHE DE IMAGENS
// ==========================================

function obterImagem(
  caminho,
  prioridade = 'auto'
) {

  if (cacheImagens.has(caminho)) {

    return cacheImagens.get(caminho);

  }

  const promessa = new Promise(
    (resolve, reject) => {

      const img = new Image();

      img.decoding = 'async';

      if ('fetchPriority' in img) {

        img.fetchPriority = prioridade;

      }

      let terminou = false;

      function finalizar(erro) {

        if (terminou) return;

        terminou = true;

        clearTimeout(timer);

        img.onload = null;
        img.onerror = null;

        erro ? reject(erro) : resolve(img);

      }

      const timer = setTimeout(() => {

        finalizar(
          Error('Imagem demorou para carregar.')
        );

      }, 12000);

      img.onload = async () => {

        try {

          if (img.decode) await img.decode();

        } catch (_) {}

        finalizar(null);

      };

      img.onerror = () => {

        finalizar(
          Error('Imagem não encontrada: ' + caminho)
        );

      };

      img.src = caminho;

    }
  );

  cacheImagens.set(caminho, promessa);

  promessa.catch(() => {

    if (
      cacheImagens.get(caminho) === promessa
    ) {

      cacheImagens.delete(caminho);

    }

  });

  return promessa;

}

async function resolverImagem(
  caminhos,
  prioridade = 'auto'
) {

  for (
    const caminho of [...new Set(caminhos)]
  ) {

    try {

      return await obterImagem(
        caminho,
        prioridade
      );

    } catch (_) {}

  }

  throw Error('Imagem indisponível.');

}

function caminhosArte(numero) {

  const p = CONFIG_CONVITE.pastaColacao;

  return [

    p + numero + '.webp',
    p + numero + '.png',
    p + numero + '.PNG',
    p + numero + '.jpg',
    p + numero + '.JPG'

  ];

}

function caminhosFotoPadrao() {

  const p = CONFIG_CONVITE.pastaFotos;

  return [

    p + 'sofia-beca.webp',
    p + CONFIG_CONVITE.fotoPadrao,
    p + 'sofia-beca.jpg',
    p + 'sofia-beca.png'

  ];

}

function caminhosFotoIndividual(nome) {

  const chave = normalizar(nome);

  const p = CONFIG_CONVITE.pastaFotos;

  if (FOTOS[chave]) {

    const arquivo = FOTOS[chave];

    const base = arquivo.replace(
      /\.[^.]+$/,
      ''
    );

    return [

      p + base + '.webp',
      p + arquivo,
      p + base + '.jpg',
      p + base + '.JPG'

    ];

  }

  if (FOTOS_PENDENTES[chave]) {

    const base = FOTOS_PENDENTES[chave];

    return [

      p + base + '.webp',
      p + base + '.JPG',
      p + base + '.jpg',
      p + base + '.png'

    ];

  }

  return [];

}

async function obterFoto(nome) {

  const individual =
    caminhosFotoIndividual(nome);

  if (individual.length) {

    try {

      return await resolverImagem(
        individual,
        'high'
      );

    } catch (_) {}

  }

  return resolverImagem(
    caminhosFotoPadrao(),
    'high'
  );

}

// ==========================================
// 8. PRÉ-CARREGAMENTO IMEDIATO
// ==========================================

resolverImagem(
  caminhosArte(1),
  'high'
).catch(() => null);

resolverImagem(
  caminhosArte(2),
  'high'
).catch(() => null);

resolverImagem(
  caminhosFotoPadrao(),
  'low'
).catch(() => null);

// ==========================================
// 9. ORDEM DAS PÁGINAS
// ==========================================

function montarPaginas() {

  const dia21 =
    convidado.data === '21/01/2027';

  paginas = [

    { tipo: 'capa', arte: 1 },

    { tipo: 'foto' },

    { tipo: 'mensagem', arte: 2 }

  ];

  if (modalidade === 'colacao') {

    paginas.push(

      {

        tipo: 'data-colacao',

        arte: dia21 ? 4 : 3

      },

      {

        tipo: 'rsvp-colacao',

        arte: 5

      }

    );

  }

  // A ordem do convite é definida com
  // a modalidade retornada pela colação.
  //
  // Não precisa aguardar a segunda consulta.

  if (dadosTaisan || jantarPrevisto) {

    if (modalidade === 'colacao') {

      paginas.push({

        tipo: 'transicao-jantar',

        arte: 6

      });

    }

    paginas.push(

      { tipo: 'local-taisan', arte: 7 },

      { tipo: 'cortesia', arte: 8 },

      { tipo: 'rsvp-taisan', arte: 9 }

    );

  }

  paginas.push(

    { tipo: 'presentes-1', arte: 10 },

    { tipo: 'presentes-2', arte: 11 },

    { tipo: 'agradecimento', arte: 12 }

  );

}

// ==========================================
// 10. BOTÕES TRANSPARENTES
// ==========================================

function posicionar(
  el,
  x,
  y,
  largura,
  altura
) {

  el.style.left = x + '%';
  el.style.top = y + '%';
  el.style.width = largura + '%';
  el.style.height = altura + '%';

}

function botao(
  secao,
  nome,
  area,
  acao
) {

  const b =
    document.createElement('button');

  b.className = 'hot';

  b.type = 'button';

  b.setAttribute(
    'aria-label',
    nome
  );

  posicionar(b, ...area);

  b.addEventListener('click', e => {

    e.preventDefault();

    e.stopPropagation();

    if (!podeNavegar()) return;

    acao();

  });

  secao.appendChild(b);

  return b;

}

function localizacao(
  secao,
  url,
  area
) {

  let destino;

  try {

    destino = new URL(url);

    if (destino.protocol !== 'https:') {

      return;

    }

  } catch (_) {

    return;

  }

  const a =
    document.createElement('a');

  a.className = 'hot';

  a.href = destino.href;

  a.target = '_blank';

  a.rel = 'noopener noreferrer';

  a.setAttribute(
    'aria-label',
    'Ver localização'
  );

  posicionar(a, ...area);

  a.addEventListener('click', e => {

    e.stopPropagation();

    if (!podeNavegar()) {

      e.preventDefault();

    }

  });

  secao.appendChild(a);

}

// ==========================================
// 11. BOTÕES DE CONFIRMAÇÃO
// ==========================================

function botaoConfirmacao(
  secao,
  evento,
  area
) {

  const dados = evento === 'taisan'

    ? dadosTaisan

    : dadosColacao;

  if (!dados) return;

  if (

    dados.podeConfirmar &&

    dados.situacao === 'Pendente'

  ) {

    botao(

      secao,

      'Confirmar presença',

      area,

      () => abrirConfirmacao(evento)

    );

    return;

  }

  const status =
    document.createElement('div');

  status.className = 'status-rsvp';

  posicionar(status, ...area);

  status.textContent =

    dados.situacao === 'Confirmado'

      ? 'PRESENÇA CONFIRMADA'

      : dados.situacao === 'Não comparecerá'

        ? 'RESPOSTA REGISTRADA'

        : 'CONFIRMAÇÕES ENCERRADAS';

  secao.appendChild(status);

}

// ==========================================
// 12. BOTÕES DOS PRESENTES
// ==========================================

function montarBotoesPresentes(
  secao,
  parte
) {

  const numeros = parte === 1

    ? [1, 2, 5, 6, 9, 10, 13, 14]

    : [3, 4, 7, 8, 11, 12, 15, 16];

  const xs = parte === 1

    ? [10.4, 52.4]

    : [9, 51.1];

  const ys = parte === 1

    ? [30.3, 42, 53.7, 65.2]

    : [29.3, 41, 52.6, 64.2];

  numeros.forEach((numero, i) => {

    const linha = Math.floor(i / 2);

    const coluna = i % 2;

    botao(

      secao,

      'Deferir pedido ' + numero,

      [
        xs[coluna],
        ys[linha],
        40,
        10.9
      ],

      () => abrirPresente(numero - 1)

    );

  });

}

// ==========================================
// 13. CONTROLES DAS PÁGINAS
// ==========================================

function adicionarControles(
  secao,
  pagina
) {

  switch (pagina.tipo) {

    case 'capa': {

      const brilho =
        document.createElement('div');

      brilho.className = 'selo-pronto';

      brilho.setAttribute(
        'aria-hidden',
        'true'
      );

      posicionar(
        brilho,
        31,
        66,
        38,
        18
      );

      secao.appendChild(brilho);

      botao(

        secao,

        'Abrir convite',

        [30, 66, 40, 18],

        () => mostrarPagina(1)

      );

      break;

    }

    case 'data-colacao':

      localizacao(

        secao,

        dadosColacao.localizacao,

        [10, 63, 81, 8.5]

      );

      break;

    case 'rsvp-colacao':

      botaoConfirmacao(

        secao,

        'colacao',

        [15, 58.4, 70, 6.3]

      );

      break;

    case 'local-taisan':

      // Aguarda a validação real do jantar.

      if (dadosTaisan) {

        localizacao(

          secao,

          dadosTaisan.localizacao,

          [10, 61.7, 80, 7.5]

        );

      }

      break;

    case 'rsvp-taisan':

      if (dadosTaisan) {

        botaoConfirmacao(

          secao,

          'taisan',

          [15, 69.8, 70, 6.5]

        );

      }

      break;

    case 'presentes-1':

      montarBotoesPresentes(
        secao,
        1
      );

      break;

    case 'presentes-2':

      montarBotoesPresentes(
        secao,
        2
      );

      break;

  }

}

function definirAtiva(
  secao,
  ativa
) {

  secao.classList.toggle(
    'ativa',
    ativa
  );

  secao.setAttribute(

    'aria-hidden',

    ativa ? 'false' : 'true'

  );

  secao.querySelectorAll(
    'button,a'
  ).forEach(el => {

    el.tabIndex = ativa ? 0 : -1;

  });

}

function atualizarControlesPagina(indice) {

  const pagina = paginas[indice];

  const secao = elementos[indice];

  if (!pagina || !secao) return;

  if (![

    'rsvp-colacao',

    'rsvp-taisan',

    'local-taisan'

  ].includes(pagina.tipo)) {

    return;

  }

  secao.querySelectorAll(
    '.hot,.status-rsvp'
  ).forEach(el => el.remove());

  adicionarControles(
    secao,
    pagina
  );

  definirAtiva(
    secao,
    indice === paginaAtual
  );

}

// ==========================================
// 14. NAVEGAÇÃO ORIGINAL
// ==========================================

function criarNavegacao() {

  const nav =
    document.createElement('div');

  nav.className = 'navegacao';

  nav.innerHTML = `

    <button

      type="button"

      class="seta-nav voltar"

      id="nav-voltar"

      aria-label="Voltar página">

      &#8249;

    </button>

    <button

      type="button"

      class="seta-nav avancar"

      id="nav-avancar"

      aria-label="Avançar página">

      &#8250;

    </button>

    <div

      class="contador-paginas"

      id="nav-contador">

    </div>

  `;

  const voltar =
    nav.querySelector('#nav-voltar');

  const avancar =
    nav.querySelector('#nav-avancar');

  voltar.addEventListener(
    'click',
    e => {

      e.stopPropagation();

      if (podeNavegar()) {

        mostrarPagina(
          paginaAtual - 1
        );

      }

    }
  );

  avancar.addEventListener(
    'click',
    e => {

      e.stopPropagation();

      if (podeNavegar()) {

        mostrarPagina(
          paginaAtual + 1
        );

      }

    }
  );

  return nav;

}

function atualizarNavegacao() {

  if (!navegacao) return;

  const voltar =
    navegacao.querySelector('#nav-voltar');

  const avancar =
    navegacao.querySelector('#nav-avancar');

  const contador =
    navegacao.querySelector('#nav-contador');

  navegacao.hidden =
    paginaAtual === 0;

  voltar.disabled =
    paginaAtual === 0;

  avancar.disabled =
    paginaAtual === paginas.length - 1;

  voltar.hidden =
    paginaAtual === 0;

  avancar.hidden =
    paginaAtual === paginas.length - 1;

  contador.textContent =

    (paginaAtual + 1) +

    ' / ' +

    paginas.length;

}

// ==========================================
// 15. CONSTRUÇÃO DO PALCO
// ==========================================

function construirPalco() {

  elementos = [];

  carregamentos = [];

  palco =
    document.createElement('div');

  palco.className = 'palco';

  paginas.forEach((pagina, indice) => {

    const secao =
      document.createElement('section');

    secao.className = 'pagina';

    secao.dataset.indice = indice;

    secao.dataset.tipo = pagina.tipo;

    if (pagina.tipo === 'foto') {

      secao.classList.add(
        'fotografia'
      );

    }

    if (pagina.tipo === 'mensagem') {

      secao.classList.add(
        'frase-sobreposta'
      );

    }

    const img =
      document.createElement('img');

    img.alt = pagina.tipo === 'foto'

      ? 'Fotografia de formatura'

      : 'Convite de formatura';

    img.draggable = false;

    img.decoding = 'async';

    secao.appendChild(img);

    adicionarControles(
      secao,
      pagina
    );

    definirAtiva(
      secao,
      false
    );

    palco.appendChild(secao);

    elementos.push(secao);

  });

  navegacao = criarNavegacao();

  palco.appendChild(navegacao);

  palco.addEventListener(
    'click',
    e => {

      if (!podeNavegar()) return;

      if (

        e.target.closest(
          'button,a,input,textarea,label'
        )

      ) {

        return;

      }

      if (paginaAtual === 0) {

        mostrarPagina(1);

        return;

      }

      const rect =
        palco.getBoundingClientRect();

      const x =

        (e.clientX - rect.left) /

        rect.width;

      if (x < .5) {

        mostrarPagina(
          paginaAtual - 1
        );

      } else {

        mostrarPagina(
          paginaAtual + 1
        );

      }

    }
  );

  return palco;

}

// ==========================================
// 16. PRÉ-CARREGAMENTO DAS PÁGINAS
// ==========================================

function prepararPagina(indice) {

  if (

    indice < 0 ||

    indice >= paginas.length

  ) {

    return Promise.resolve(null);

  }

  if (carregamentos[indice]) {

    return carregamentos[indice];

  }

  const geracaoAtual = geracao;

  const pagina = paginas[indice];

  const secao = elementos[indice];

  const img =
    secao.querySelector('img');

  const origem = pagina.tipo === 'foto'

    ? obterFoto(convidado.nome)

    : resolverImagem(

        caminhosArte(pagina.arte),

        indice <= 2 ? 'high' : 'auto'

      );

  const promessa = origem.then(
    async imagem => {

      if (geracaoAtual !== geracao) {

        throw Error(
          'Carregamento substituído.'
        );

      }

      img.src = imagem.src;

      try {

        if (img.decode) {

          await img.decode();

        }

      } catch (_) {}

      if (

        indice === 0 &&

        imagem.naturalWidth &&

        imagem.naturalHeight

      ) {

        palco.style.aspectRatio =

          imagem.naturalWidth +

          ' / ' +

          imagem.naturalHeight;

      }

      return secao;

    }
  );

  carregamentos[indice] = promessa;

  promessa.catch(() => {

    if (

      geracaoAtual === geracao &&

      carregamentos[indice] === promessa

    ) {

      carregamentos[indice] = null;

    }

  });

  return promessa;

}

async function carregarRestantes(
  geracaoAtual
) {

  await Promise.allSettled([

    prepararPagina(1),

    prepararPagina(2)

  ]);

  for (

    let i = 3;

    i < paginas.length;

    i += 2

  ) {

    if (geracaoAtual !== geracao) {

      return;

    }

    await Promise.allSettled([

      prepararPagina(i),

      prepararPagina(i + 1)

    ]);

  }

}

// ==========================================
// 17. AVISOS DE CARREGAMENTO
// ==========================================

function exibirCarregamento(

  mostrar,

  mensagem = 'Carregando…'

) {

  if (!palco) return;

  let aviso = palco.querySelector(
    '.carregando-pagina'
  );

  if (!mostrar) {

    if (aviso) aviso.remove();

    return;

  }

  if (!aviso) {

    aviso =
      document.createElement('div');

    aviso.className =
      'carregando-pagina';

    aviso.setAttribute(
      'role',
      'status'
    );

    palco.appendChild(aviso);

  }

  aviso.textContent = mensagem;

}

// ==========================================
// 18. TRANSIÇÕES NOS DOIS SENTIDOS
// ==========================================

async function mostrarPagina(indice) {

  if (

    !autorizado ||

    emTransicao ||

    popupAberto()

  ) return;

  if (

    indice < 0 ||

    indice >= paginas.length

  ) return;

  if (indice === paginaAtual) {

    atualizarControlesPagina(indice);

    return;

  }

  const anterior =
    elementos[paginaAtual];

  const destino =
    elementos[indice];

  const palcoAtual = palco;

  const geracaoAtual = geracao;

  if (!anterior || !destino) return;

  emTransicao = true;

  palcoAtual.classList.add(
    'em-transicao'
  );

  // Verifica se o convidado chegou
  // ao jantar antes da validação terminar.

  const aguardandoJantar =

    paginaExigeValidacaoTaisan(
      paginas[indice]
    ) &&

    !dadosTaisan;

  const timer = setTimeout(() => {

    exibirCarregamento(

      true,

      aguardandoJantar

        ? 'Preparando o jantar...'

        : 'Carregando…'

    );

  }, 650);

  let falhou = false;

  let falhaJantar = false;

  try {

    // A consulta ao jantar só bloqueia
    // a navegação quando necessária.

    if (aguardandoJantar) {

      const jantar =
        await iniciarConsultaJantar();

      if (geracaoAtual !== geracao) {

        return;

      }

      if (!jantar) {

        falhaJantar = true;

        throw Error(
          'Não foi possível validar o jantar.'
        );

      }

    }

    await prepararPagina(indice);

    if (geracaoAtual !== geracao) {

      return;

    }

    clearTimeout(timer);

    exibirCarregamento(false);

    const abertura =

      paginas[paginaAtual].tipo === 'capa' &&

      paginas[indice].tipo === 'foto';

    const sobreposicao =

      (

        paginas[paginaAtual].tipo === 'foto' &&

        paginas[indice].tipo === 'mensagem'

      ) ||

      (

        paginas[paginaAtual].tipo === 'mensagem' &&

        paginas[indice].tipo === 'foto'

      );

    definirAtiva(
      anterior,
      false
    );

    destino.style.zIndex = '3';

    anterior.style.zIndex = '2';

    destino.classList.remove(
      'capa-saindo'
    );

    destino.style.transform = '';

    destino.style.transitionDuration = '';

    if (abertura) {

      destino.style.zIndex = '2';

      anterior.style.zIndex = '4';

      destino.style.transition = 'none';

      destino.classList.add(
        'visivel'
      );

      await quadro();

      destino.style.transition = '';

      anterior.classList.add(
        'capa-saindo'
      );

      await aguardar(
        TEMPO_ABERTURA
      );

    } else {

      destino.style.transition = 'none';

      destino.style.visibility = 'visible';

      destino.classList.remove(
        'visivel'
      );

      await quadro();

      destino.style.transition = '';

      if (sobreposicao) {

        destino.style.transitionDuration =

          TEMPO_ABERTURA + 'ms';

      }

      destino.classList.add(
        'visivel'
      );

      await aguardar(

        sobreposicao

          ? TEMPO_ABERTURA

          : TEMPO_TRANSICAO

      );

    }

    if (geracaoAtual !== geracao) {

      return;

    }

    elementos.forEach(el => {

      if (el === destino) return;

      el.classList.remove(

        'visivel',

        'ativa',

        'capa-saindo'

      );

      el.style.visibility = '';

      el.style.transition = '';

      el.style.transitionDuration = '';

      el.style.transform = '';

      el.style.zIndex = '0';

      definirAtiva(
        el,
        false
      );

    });

    destino.style.visibility = '';

    destino.style.transition = '';

    destino.style.transitionDuration = '';

    destino.style.transform = '';

    destino.style.zIndex = '2';

    destino.classList.add(
      'visivel'
    );

    paginaAtual = indice;

    definirAtiva(
      destino,
      true
    );

    atualizarControlesPagina(indice);

    atualizarNavegacao();

    [

      indice - 1,

      indice + 1,

      indice + 2

    ].forEach(i => {

      prepararPagina(i)
        .catch(() => null);

    });

  } catch (erro) {

    console.error(erro);

    falhou = true;

    destino.classList.remove(

      'visivel',

      'ativa',

      'capa-saindo'

    );

    destino.style.visibility = '';

    destino.style.transition = '';

    destino.style.transitionDuration = '';

    destino.style.zIndex = '0';

    definirAtiva(
      destino,
      false
    );

    anterior.classList.remove(
      'capa-saindo'
    );

    anterior.classList.add(
      'visivel'
    );

    anterior.style.zIndex = '2';

    definirAtiva(
      anterior,
      true
    );

    exibirCarregamento(

      true,

      falhaJantar

        ? 'Jantar indisponível. Toque novamente.'

        : 'Toque novamente para continuar.'

    );

  } finally {

    clearTimeout(timer);

    palcoAtual.classList.remove(
      'em-transicao'
    );

    if (geracaoAtual === geracao) {

      emTransicao = false;

      if (!falhou) {

        exibirCarregamento(false);

      }

      atualizarNavegacao();

    }

  }

}

// ==========================================
// 19. POP-UP DOS PRESENTES
// ==========================================

function criarPopupPresentes() {

  const dialog =
    document.createElement('dialog');

  dialog.id = 'gift-dialog';

  dialog.innerHTML = `

    <button

      class="fechar"

      id="gift-close"

      type="button"

      aria-label="Fechar">

      ✕

    </button>

    <div class="monograma">⚖</div>

    <h2>PEDIDO DEFERIDO</h2>

    <p id="gift-number"></p>

    <p id="gift-name"></p>

    <hr>

    <p>Valor da contribuição voluntária</p>

    <p id="gift-amount"></p>

    <div id="gift-free" hidden>

      <label for="gift-value">

        Escolha o valor (mínimo R$ 50,00)

      </label>

      <input

        id="gift-value"

        type="number"

        min="50"

        step="0.01"

        value="50"

        inputmode="decimal">

    </div>

    <div class="gift-details">

      <small>BENEFICIÁRIA</small>

      ${CONFIG_CONVITE.beneficiaria}

      <small>INSTITUIÇÃO BANCÁRIA</small>

      ${CONFIG_CONVITE.banco}

      <small>CHAVE PIX ALEATÓRIA</small>

      <div id="gift-key">

        ${CONFIG_CONVITE.pix}

      </div>

      <button

        type="button"

        class="botao-principal"

        id="gift-copy">

        COPIAR CHAVE PIX

      </button>

      <p

        id="gift-copy-status"

        role="status">

      </p>

    </div>

    <p>

      Confira o nome da beneficiária no aplicativo
      do banco antes de transferir.
      O pagamento é voluntário.

    </p>

    <button

      class="botao-secundario"

      type="button"

      id="gift-close-bottom">

      RECONSIDERAR PEDIDO

    </button>

    <hr>

    <p class="gift-sign">

      Nestes termos, agradeço o deferimento.

      <br>

      Dra. Sofia Souza

    </p>

  `;

  document.body.appendChild(dialog);

  $('gift-close').onclick = () => {

    dialog.close();

  };

  $('gift-close-bottom').onclick = () => {

    dialog.close();

  };

  $('gift-copy').onclick = copiarPix;

  dialog.addEventListener(
    'close',
    () => {

      document.body.style.overflow = '';

    }
  );

}

function abrirPresente(indice) {

  if (

    emTransicao ||

    popupAberto()

  ) return;

  const presente = PRESENTES[indice];

  if (!presente) return;

  presenteSelecionado = indice;

  $('gift-number').textContent =

    'PEDIDO Nº ' +

    String(indice + 1).padStart(2, '0');

  $('gift-name').textContent =
    presente[0];

  const livre = presente[1] === null;

  $('gift-free').hidden = !livre;

  $('gift-amount').hidden = livre;

  $('gift-amount').textContent =

    livre

      ? ''

      : moeda(presente[1]);

  $('gift-value').value = '50';

  $('gift-copy-status').textContent = '';

  $('gift-dialog').showModal();

  document.body.style.overflow =
    'hidden';

}

async function copiarPix() {

  const campo = $('gift-value');

  if (

    presenteSelecionado === 15 &&

    (

      !campo.checkValidity() ||

      !Number.isFinite(campo.valueAsNumber) ||

      campo.valueAsNumber < 50

    )

  ) {

    campo.reportValidity();

    $('gift-copy-status').textContent =

      'Informe um valor de pelo menos R$ 50,00.';

    return;

  }

  try {

    await navigator.clipboard.writeText(
      CONFIG_CONVITE.pix
    );

    $('gift-copy-status').textContent =

      'Chave Pix copiada! Abra seu aplicativo bancário para concluir.';

  } catch (_) {

    const auxiliar =
      document.createElement('textarea');

    auxiliar.value =
      CONFIG_CONVITE.pix;

    auxiliar.style.position = 'fixed';

    auxiliar.style.opacity = '0';

    $('gift-dialog').appendChild(
      auxiliar
    );

    auxiliar.select();

    let copiado = false;

    try {

      copiado =
        document.execCommand('copy');

    } catch (_) {}

    auxiliar.remove();

    if (copiado) {

      $('gift-copy-status').textContent =

        'Chave Pix copiada!';

    } else {

      const range =
        document.createRange();

      range.selectNodeContents(
        $('gift-key')
      );

      const selecao =
        window.getSelection();

      selecao.removeAllRanges();

      selecao.addRange(range);

      $('gift-copy-status').textContent =

        'Selecione e copie a chave manualmente.';

    }

  }

}

// ==========================================
// 20. POP-UP DE CONFIRMAÇÃO
// ==========================================

function criarPopupConfirmacao() {

  const dialog =
    document.createElement('dialog');

  dialog.id = 'rsvp-dialog';

  dialog.innerHTML = `

    <button

      type="button"

      class="fechar"

      id="rsvp-close"

      aria-label="Fechar">

      ✕

    </button>

    <div class="monograma">SS</div>

    <h2 id="rsvp-heading"></h2>

    <p

      id="rsvp-nome"

      class="centralizado dourado">

    </p>

    <p

      id="rsvp-data"

      class="centralizado">

    </p>

    <form id="rsvp-form">

      <fieldset>

        <legend id="rsvp-pergunta"></legend>

        <label>

          <input

            type="radio"

            name="presenca"

            value="sim"

            required>

          Sim, estarei presente.

        </label>

        <label>

          <input

            type="radio"

            name="presenca"

            value="nao"

            required>

          Infelizmente, não poderei comparecer.

        </label>

      </fieldset>

      <div id="restricoes" hidden>

        <fieldset>

          <legend>

            Possui alguma alergia ou restrição alimentar?

          </legend>

          <label>

            <input

              type="radio"

              name="alergia"

              value="nao">

            Não.

          </label>

          <label>

            <input

              type="radio"

              name="alergia"

              value="mar">

            Sim, a peixes ou frutos do mar.

          </label>

          <label>

            <input

              type="radio"

              name="alergia"

              value="outra">

            Sim, outra restrição alimentar.

          </label>

          <label>

            <input

              type="radio"

              name="alergia"

              value="ambas">

            Sim, ambas.

          </label>

          <label>

            <input

              type="radio"

              name="alergia"

              value="privado">

            Prefiro informar pessoalmente.

          </label>

          <div id="detalhe-restricao" hidden>

            <label for="especificacao">

              Por gentileza, especifique.

            </label>

            <textarea

              id="especificacao"

              name="especificacao"

              rows="3"

              maxlength="500"

              placeholder="Informe os alimentos ou ingredientes...">

            </textarea>

          </div>

        </fieldset>

        <p style="font-size:13px;color:#d5ad70">

          As informações serão utilizadas exclusivamente
          para a organização do jantar.

        </p>

      </div>

      <p

        id="rsvp-feedback"

        role="status">

      </p>

      <button

        type="submit"

        class="botao-principal"

        id="rsvp-submit">

        REGISTRAR RESPOSTA

      </button>

    </form>

  `;

  document.body.appendChild(dialog);

  $('rsvp-close').onclick = () => {

    if (!ocupado) dialog.close();

  };

  dialog.addEventListener(
    'cancel',
    e => {

      if (ocupado) {

        e.preventDefault();

      }

    }
  );

  dialog.addEventListener(
    'close',
    () => {

      document.body.style.overflow = '';

    }
  );

  $('rsvp-form').addEventListener(

    'change',

    atualizarRestricoes

  );

  $('rsvp-form').addEventListener(

    'submit',

    registrarConfirmacao

  );

}

function abrirConfirmacao(evento) {

  if (

    !autorizado ||

    ocupado ||

    emTransicao ||

    popupAberto()

  ) return;

  const dados = evento === 'taisan'

    ? dadosTaisan

    : dadosColacao;

  if (!dados || !dados.podeConfirmar) {

    return;

  }

  eventoConfirmacao = evento;

  const jantar = evento === 'taisan';

  $('rsvp-form').reset();

  $('rsvp-heading').textContent =

    jantar

      ? 'Confirmação do jantar'

      : 'Confirmação de presença';

  $('rsvp-nome').textContent =

    convidado.nome;

  $('rsvp-data').textContent =

    dados.data +

    ' · ' +

    String(dados.horario || '')

      .replace(':', 'h') +

    (dados.prazoConfirmacao ? ' · Confirme até ' + dados.prazoConfirmacao : '');

  $('rsvp-pergunta').textContent =

    jantar

      ? 'Você estará presente no jantar?'

      : 'Você estará presente na colação de grau?';

  $('rsvp-feedback').textContent = '';

  atualizarRestricoes();

  $('rsvp-dialog').showModal();

  document.body.style.overflow =
    'hidden';

}

function atualizarRestricoes() {

  const form = $('rsvp-form');

  const mostrar =

    eventoConfirmacao === 'taisan' &&

    form.elements.presenca.value === 'sim';

  $('restricoes').hidden = !mostrar;

  const detalhe =

    mostrar &&

    [

      'mar',

      'outra',

      'ambas'

    ].includes(

      form.elements.alergia.value

    );

  $('detalhe-restricao').hidden =
    !detalhe;

  form.querySelectorAll(
    '[name="alergia"]'
  ).forEach(campo => {

    campo.disabled = !mostrar;

    campo.required = mostrar;

  });

  $('especificacao').required =
    detalhe;

  $('especificacao').disabled =
    !detalhe;

}

// ==========================================
// 21. REGISTRO DAS CONFIRMAÇÕES
// Mantido para compatibilidade com
// confirmacao.js.
// ==========================================

async function registrarConfirmacao(e) {

  e.preventDefault();

  if (ocupado) return;

  atualizarRestricoes();

  const form = $('rsvp-form');

  if (!form.reportValidity()) return;

  const evento = eventoConfirmacao;

  const jantar = evento === 'taisan';

  const presenca =
    form.elements.presenca.value;

  const body = new URLSearchParams({

    acao: jantar

      ? 'confirmar_taisan'

      : 'confirmar',

    token,

    presenca

  });

  if (jantar && presenca === 'sim') {

    body.set(

      'alergia',

      form.elements.alergia.value

    );

    if (!$('detalhe-restricao').hidden) {

      const especificacao =

        $('especificacao').value.trim();

      if (!especificacao) {

        $('rsvp-feedback').textContent =

          'Especifique sua restrição alimentar.';

        return;

      }

      body.set(

        'especificacao',

        especificacao

      );

    }

  }

  ocupado = true;

  $('rsvp-submit').disabled = true;

  $('rsvp-close').disabled = true;

  $('rsvp-feedback').textContent =

    'Registrando sua resposta…';

  try {

    const antes = await consultar(evento);

    if (!antes || !antes.ok) {

      throw Error('Convite indisponível.');

    }

    let resultado = antes;

    if (

      antes.situacao === 'Pendente' &&

      antes.podeConfirmar

    ) {

      fetch(

        CONFIG_CONVITE.endpoint,

        {

          method: 'POST',

          mode: 'no-cors',

          credentials: 'omit',

          body

        }

      ).catch(() => null);

      for (let i = 0; i < 8; i++) {

        if (

          resultado.situacao !== 'Pendente'

        ) {

          break;

        }

        await aguardar(1500);

        try {

          const consulta =
            await consultar(evento);

          if (consulta && consulta.ok) {

            resultado = consulta;

          }

        } catch (_) {}

      }

    }

    if (resultado.situacao === 'Pendente') {

      $('rsvp-feedback').textContent =

        resultado.prazoEncerrado

          ? 'O prazo de confirmação foi encerrado.'

          : 'Não foi possível verificar o registro. Tente novamente.';

      return;

    }

    if (jantar) {

      dadosTaisan = resultado;

    } else {

      dadosColacao = resultado;

    }

    $('rsvp-dialog').close();

    paginas.forEach((pagina, indice) => {

      atualizarControlesPagina(indice);

    });

  } catch (erro) {

    console.error(erro);

    $('rsvp-feedback').textContent =

      'Não foi possível registrar a resposta. Tente novamente.';

  } finally {

    ocupado = false;

    $('rsvp-submit').disabled = false;

    $('rsvp-close').disabled = false;

  }

}

// ==========================================
// 22. DESLIZAMENTO NOS DOIS SENTIDOS
// ==========================================

root.addEventListener(
  'touchstart',
  e => {

    toqueValido =

      e.touches.length === 1 &&

      !emTransicao &&

      !popupAberto() &&

      !e.target.closest('button,a');

    if (!toqueValido) return;

    toqueX =
      e.touches[0].clientX;

    toqueY =
      e.touches[0].clientY;

  },
  { passive: true }
);

root.addEventListener(
  'touchcancel',
  () => {

    toqueValido = false;

  },
  { passive: true }
);

root.addEventListener(
  'touchend',
  e => {

    if (!toqueValido) return;

    toqueValido = false;

    if (

      !autorizado ||

      emTransicao ||

      popupAberto()

    ) return;

    const toque =
      e.changedTouches[0];

    if (!toque) return;

    const dx =
      toque.clientX - toqueX;

    const dy =
      toque.clientY - toqueY;

    if (

      Math.abs(dx) > 45 &&

      Math.abs(dx) > Math.abs(dy) * 1.2

    ) {

      ultimoDeslize = Date.now();

      if (dx < 0) {

        mostrarPagina(
          paginaAtual + 1
        );

      } else {

        mostrarPagina(
          paginaAtual - 1
        );

      }

    }

  },
  { passive: true }
);

// ==========================================
// 23. NAVEGAÇÃO POR TECLADO
// ==========================================

document.addEventListener(
  'keydown',
  e => {

    if (

      !autorizado ||

      emTransicao ||

      popupAberto() ||

      e.repeat

    ) return;

    if (

      e.target instanceof Element &&

      e.target.closest(
        'input,textarea,select'
      )

    ) return;

    if (

      ['ArrowRight', 'PageDown']
        .includes(e.key)

    ) {

      e.preventDefault();

      mostrarPagina(
        paginaAtual + 1
      );

    }

    if (

      ['ArrowLeft', 'PageUp']
        .includes(e.key)

    ) {

      e.preventDefault();

      mostrarPagina(
        paginaAtual - 1
      );

    }

    if (e.key === 'Home') {

      e.preventDefault();

      mostrarPagina(0);

    }

    if (e.key === 'End') {

      e.preventDefault();

      mostrarPagina(
        paginas.length - 1
      );

    }

  }
);

// ==========================================
// 24. CAPA E AVISOS
// Compatível com abertura.js.
// ==========================================

function mostrarAviso(

  texto,

  tentarNovamente,

  preparando = false

) {

  const capa =
    document.createElement('section');

  capa.className = 'pagina';

  const img =
    document.createElement('img');

  img.alt = 'Formatura Sofia Souza';

  img.draggable = false;

  capa.appendChild(img);

  const aviso =
    document.createElement('div');

  aviso.className = 'aviso';

  aviso.setAttribute(
    'role',
    'status'
  );

  const p =
    document.createElement('p');

  p.textContent = texto;

  aviso.appendChild(p);

  if (preparando) {

    aviso.classList.add(
      'preparando'
    );

    const reflexo =
      document.createElement('div');

    reflexo.className =
      'reflexo-dourado';

    reflexo.setAttribute(
      'aria-hidden',
      'true'
    );

    capa.appendChild(reflexo);

    const linha =
      document.createElement('div');

    linha.className =
      'linha-preparacao';

    linha.setAttribute(
      'aria-hidden',
      'true'
    );

    aviso.appendChild(linha);

  }

  if (tentarNovamente) {

    const b =
      document.createElement('button');

    b.type = 'button';

    b.textContent =
      'Tentar novamente';

    b.onclick = iniciar;

    aviso.appendChild(b);

  }

  root.replaceChildren(
    capa,
    aviso
  );

  resolverImagem(

    caminhosArte(1),

    'high'

  ).then(imagem => {

    if (!capa.isConnected) return;

    img.src = imagem.src;

    if (

      imagem.naturalWidth &&

      imagem.naturalHeight

    ) {

      capa.style.aspectRatio =

        imagem.naturalWidth +

        ' / ' +

        imagem.naturalHeight;

    }

  }).catch(() => null);

}

// ==========================================
// 25. NOVA INICIALIZAÇÃO
// ==========================================

async function iniciar() {

  if (iniciando) return;

  iniciando = true;

  geracao++;

  const geracaoAtual = geracao;

  autorizado = false;

  emTransicao = false;

  dadosColacao = null;

  dadosTaisan = null;

  convidado = null;

  jantarPrevisto = false;

  consultaJantarPendente = null;

  paginaAtual = 0;

  ultimoDeslize = 0;

  paginas = [];

  elementos = [];

  carregamentos = [];

  palco = null;

  navegacao = null;

  if (!tokenValido()) {

    mostrarAviso(

      'Utilize o link individual recebido para acessar seu convite.',

      false

    );

    iniciando = false;

    return;

  }

  mostrarAviso(

    'Preparando um momento especial...',

    false,

    true

  );

  try {

    // ======================================
    // SOMENTE TAISAN
    // ======================================

    if (modalidade === 'taisan') {

      dadosTaisan =
        await consultar('taisan');

      if (

        !dadosTaisan ||

        !dadosTaisan.ok ||

        dadosTaisan.grupo !== 'Somente Taisan'

      ) {

        mostrarAviso(

          'Convite inválido ou indisponível.',

          false

        );

        return;

      }

      convidado = dadosTaisan;

      jantarPrevisto = true;

      obterFoto(
        convidado.nome
      ).catch(() => null);

    } else {

      // ====================================
      // COLAÇÃO OU COLAÇÃO + TAISAN
      // ====================================

      dadosColacao =
        await consultar('colacao');

      if (

        !dadosColacao ||

        !dadosColacao.ok

      ) {

        mostrarAviso(

          'Convite inválido ou indisponível.',

          false

        );

        return;

      }

      convidado = dadosColacao;

      // A resposta da colação informa
      // se existe acesso ao jantar.

      jantarPrevisto =

        dadosColacao.temTaisan === true;

      obterFoto(
        convidado.nome
      ).catch(() => null);

      // IMPORTANTE:
      //
      // Não aguarda a consulta do Taisan
      // neste momento.
      //
      // A capa será liberada primeiro.

    }

    if (geracaoAtual !== geracao) {

      return;

    }

    montarPaginas();

    const novoPalco =
      construirPalco();

    const capaPronta =
      prepararPagina(0);

    const fotoPronta =
      prepararPagina(1);

    prepararPagina(2)
      .catch(() => null);

    // O módulo abertura.js permite que
    // a foto termine de carregar em paralelo.

    await Promise.all([

      capaPronta,

      fotoPronta

    ]);

    if (geracaoAtual !== geracao) {

      return;

    }

    const primeira =
      elementos[0];

    primeira.style.transition = 'none';

    primeira.style.zIndex = '2';

    primeira.classList.add(
      'visivel'
    );

    definirAtiva(
      primeira,
      true
    );

    root.replaceChildren(
      novoPalco
    );

    autorizado = true;

    paginaAtual = 0;

    atualizarNavegacao();

    requestAnimationFrame(() => {

      primeira.style.transition = '';

    });

    // ======================================
    // NOVO:
    // CONSULTA DO TAISAN EM SEGUNDO PLANO
    // ======================================

    if (

      modalidade === 'colacao' &&

      jantarPrevisto &&

      !dadosTaisan

    ) {

      // Não utiliza await.
      //
      // O convidado já pode abrir o convite
      // enquanto a consulta é realizada.

      iniciarConsultaJantar()
        .catch(() => null);

    }

    // Prepara as páginas restantes
    // sem bloquear a abertura.

    carregarRestantes(
      geracaoAtual
    ).catch(() => null);

  } catch (erro) {

    console.error(erro);

    autorizado = false;

    mostrarAviso(

      'Não foi possível preparar o convite. Verifique sua conexão.',

      true

    );

  } finally {

    iniciando = false;

  }

}

// ==========================================
// 26. INÍCIO DO SISTEMA
// ==========================================

criarPopupPresentes();

criarPopupConfirmacao();

iniciar();
