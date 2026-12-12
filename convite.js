'use strict';

// ==========================================
// CONVITE DE FORMATURA — SOFIA SOUZA
// VERSÃO COM NAVEGAÇÃO OTIMIZADA
// ==========================================

const CONFIG_CONVITE = {
  endpoint:
    'https://script.google.com/macros/s/AKfycbzaJMKPzFM2nwlzthwDqkCyugmeP8dfzAyqI9splL1HLx_2jcHumaI0BjsZeLZ09VDFdQ/exec',

  pastaColacao: 'colacao-taisan/',
  pastaTaisan: 'somente-taisan/',
  pastaFotos: 'fotos/',

  fotoPadrao: 'sofia-beca.JPG',

  pix: '585bd3f2-d569-48de-afa8-780875b02e2b',
  beneficiaria: 'SOFIA DE SOUZA CERQUEIRA',
  banco: 'Banco do Brasil',

  tempoTransicao: 420,
  tempoAbertura: 650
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
// 2. PRESENTES ORIGINAIS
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
// 3. VARIÁVEIS GERAIS
// ==========================================

const modalidade =
  document.documentElement.dataset.modalidade;

const token = (
  new URLSearchParams(location.search).get('token') || ''
).trim();

const root = document.getElementById('convite');

const $ = id => document.getElementById(id);

const movimentoReduzido = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

const TEMPO_TRANSICAO = movimentoReduzido
  ? 0
  : CONFIG_CONVITE.tempoTransicao;

const TEMPO_ABERTURA = movimentoReduzido
  ? 0
  : CONFIG_CONVITE.tempoAbertura;

let dadosColacao = null;
let dadosTaisan = null;
let convidado = null;

let paginas = [];
let elementosPaginas = [];
let promessasPaginas = [];

let palcoConvite = null;

let paginaAtual = 0;
let autorizado = false;
let emTransicao = false;
let ocupado = false;
let iniciando = false;

let sequencia = 0;
let geracao = 0;
let presenteSelecionado = null;
let eventoConfirmacao = 'colacao';

let toqueX = 0;
let toqueY = 0;
let toqueValido = false;
let ultimoDeslize = 0;

let avisoCarregamento = null;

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

function proximoQuadro() {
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

// ==========================================
// 5. COMUNICAÇÃO COM APPS SCRIPT
// ==========================================

function consultar(evento) {
  return new Promise((resolve, reject) => {

    const callback =
      'conviteCallback' + (++sequencia);

    const script =
      document.createElement('script');

    let timer;
    let concluido = false;

    function limpar() {

      clearTimeout(timer);

      script.remove();

      delete window[callback];

    }

    function finalizar(erro, resposta) {

      if (concluido) return;

      concluido = true;

      limpar();

      if (erro) {
        reject(erro);
      } else {
        resolve(resposta);
      }

    }

    window[callback] = resposta => {
      finalizar(null, resposta);
    };

    script.onerror = () => {
      finalizar(
        new Error('Falha na conexão.')
      );
    };

    timer = setTimeout(() => {

      finalizar(
        new Error('Tempo de conexão excedido.')
      );

    }, 15000);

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
// 6. CACHE E CARREGAMENTO DE IMAGENS
// ==========================================

function obterImagemCache(
  caminho,
  prioridade = 'auto'
) {

  if (cacheImagens.has(caminho)) {
    return cacheImagens.get(caminho);
  }

  const promessa = new Promise(
    (resolve, reject) => {

      const img = new Image();

      let terminou = false;

      img.decoding = 'async';

      if ('fetchPriority' in img) {
        img.fetchPriority = prioridade;
      }

      function finalizar(erro) {

        if (terminou) return;

        terminou = true;

        clearTimeout(timer);

        img.onload = null;
        img.onerror = null;

        if (erro) {

          reject(erro);

        } else {

          resolve(img);

        }

      }

      const timer = setTimeout(() => {

        finalizar(
          new Error(
            'Tempo excedido: ' + caminho
          )
        );

      }, 15000);

      img.onload = async () => {

        try {

          if (img.decode) {
            await img.decode();
          }

        } catch (_) {}

        finalizar(null);

      };

      img.onerror = () => {

        finalizar(
          new Error(
            'Imagem indisponível: ' + caminho
          )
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

  const unicos = [...new Set(caminhos)];

  for (const caminho of unicos) {

    try {

      return await obterImagemCache(
        caminho,
        prioridade
      );

    } catch (_) {}

  }

  throw new Error(
    'Nenhuma imagem disponível.'
  );

}

function caminhosArte(numero) {

  const pasta =
    CONFIG_CONVITE.pastaColacao;

  return [
    pasta + numero + '.webp',
    pasta + numero + '.png',
    pasta + numero + '.PNG',
    pasta + numero + '.jpg',
    pasta + numero + '.JPG'
  ];

}

function caminhosFotoPadrao() {

  const pasta =
    CONFIG_CONVITE.pastaFotos;

  return [
    pasta + CONFIG_CONVITE.fotoPadrao,
    pasta + 'sofia-beca.jpg',
    pasta + 'sofia-beca.webp',
    pasta + 'sofia-beca.png'
  ];

}

function caminhosFotoIndividual(nome) {

  const chave = normalizar(nome);

  const pasta =
    CONFIG_CONVITE.pastaFotos;

  if (FOTOS[chave]) {

    const arquivo = FOTOS[chave];

    const base = arquivo.replace(
      /\.[^.]+$/,
      ''
    );

    return [...new Set([
      pasta + arquivo,
      pasta + base + '.webp',
      pasta + base + '.jpg',
      pasta + base + '.JPG'
    ])];

  }

  if (FOTOS_PENDENTES[chave]) {

    const base = FOTOS_PENDENTES[chave];

    return [
      pasta + base + '.webp',
      pasta + base + '.JPG',
      pasta + base + '.jpg',
      pasta + base + '.png'
    ];

  }

  return [];

}

async function obterFoto(nome) {

  const individuais =
    caminhosFotoIndividual(nome);

  if (individuais.length) {

    try {

      return await resolverImagem(
        individuais,
        'high'
      );

    } catch (_) {}

  }

  return resolverImagem(
    caminhosFotoPadrao(),
    'high'
  );

}

// A capa e a frase são carregadas
// antes da validação terminar.

const promessaCapa = resolverImagem(
  caminhosArte(1),
  'high'
);

const promessaFrase = resolverImagem(
  caminhosArte(2),
  'high'
);

promessaCapa.catch(() => null);
promessaFrase.catch(() => null);

// A foto padrão também fica disponível
// enquanto o convite é validado.

resolverImagem(
  caminhosFotoPadrao(),
  'low'
).catch(() => null);

// ==========================================
// 7. ORDEM DAS PÁGINAS
// ==========================================

function montarPaginas() {

  const dia21 =
    convidado.data === '21/01/2027';

  paginas = [
    {
      tipo: 'capa',
      arte: 1
    },
    {
      tipo: 'foto'
    },
    {
      tipo: 'mensagem',
      arte: 2
    }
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

  if (dadosTaisan) {

    if (modalidade === 'colacao') {

      paginas.push({
        tipo: 'transicao-jantar',
        arte: 6
      });

    }

    paginas.push(
      {
        tipo: 'local-taisan',
        arte: 7
      },
      {
        tipo: 'cortesia',
        arte: 8
      },
      {
        tipo: 'rsvp-taisan',
        arte: 9
      }
    );

  }

  paginas.push(
    {
      tipo: 'presentes-1',
      arte: 10
    },
    {
      tipo: 'presentes-2',
      arte: 11
    },
    {
      tipo: 'agradecimento',
      arte: 12
    }
  );

}

// ==========================================
// 8. BOTÕES TRANSPARENTES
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

    if (
      emTransicao ||
      popupAberto() ||
      Date.now() - ultimoDeslize < 450
    ) {
      return;
    }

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

    if (
      emTransicao ||
      Date.now() - ultimoDeslize < 450
    ) {
      e.preventDefault();
    }

  });

  secao.appendChild(a);

}

// ==========================================
// 9. BOTÕES DE CONFIRMAÇÃO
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

  if (dados.situacao === 'Confirmado') {

    status.textContent =
      'PRESENÇA CONFIRMADA';

  } else if (
    dados.situacao === 'Não comparecerá'
  ) {

    status.textContent =
      'RESPOSTA REGISTRADA';

  } else {

    status.textContent =
      'CONFIRMAÇÕES ENCERRADAS';

  }

  secao.appendChild(status);

}

// ==========================================
// 10. PRESENTES NAS DUAS PÁGINAS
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
// 11. CONTROLES DE CADA PÁGINA
// ==========================================

function adicionarControles(
  secao,
  pagina
) {

  switch (pagina.tipo) {

    case 'capa':

      botao(
        secao,
        'Abrir convite',
        [30, 66, 40, 18],
        () => mostrarPagina(1)
      );

      break;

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

      localizacao(
        secao,
        dadosTaisan.localizacao,
        [10, 61.7, 80, 7.5]
      );

      break;

    case 'rsvp-taisan':

      botaoConfirmacao(
        secao,
        'taisan',
        [15, 69.8, 70, 6.5]
      );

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

function atualizarControlesPagina(indice) {

  const pagina = paginas[indice];

  const secao =
    elementosPaginas[indice];

  if (!pagina || !secao) return;

  if (
    pagina.tipo !== 'rsvp-colacao' &&
    pagina.tipo !== 'rsvp-taisan'
  ) {
    return;
  }

  secao
    .querySelectorAll(
      '.hot,.status-rsvp'
    )
    .forEach(el => el.remove());

  adicionarControles(
    secao,
    pagina
  );

}

// ==========================================
// 12. CONSTRUÇÃO DO PALCO
// ==========================================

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

  secao
    .querySelectorAll('button,a')
    .forEach(el => {

      el.tabIndex = ativa ? 0 : -1;

    });

}

function construirPalco() {

  elementosPaginas = [];
  promessasPaginas = [];

  palcoConvite =
    document.createElement('div');

  palcoConvite.className = 'palco';

  paginas.forEach((pagina, indice) => {

    const secao =
      document.createElement('section');

    secao.className = 'pagina';

    secao.dataset.indice = indice;
    secao.dataset.tipo = pagina.tipo;

    const img =
      document.createElement('img');

    img.alt = pagina.tipo === 'foto'
      ? 'Fotografia de formatura'
      : 'Convite de formatura';

    img.draggable = false;
    img.decoding = 'async';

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

    secao.appendChild(img);

    adicionarControles(
      secao,
      pagina
    );

    definirAtiva(
      secao,
      false
    );

    palcoConvite.appendChild(secao);

    elementosPaginas.push(secao);

  });

  palcoConvite.addEventListener(
    'click',
    e => {

      if (
        !autorizado ||
        emTransicao ||
        popupAberto()
      ) {
        return;
      }

      if (
        Date.now() - ultimoDeslize < 450
      ) {
        return;
      }

      if (
        e.target.closest(
          'button,a,input,textarea,label,dialog'
        )
      ) {
        return;
      }

      mostrarPagina(
        paginaAtual + 1
      );

    }
  );

  return palcoConvite;

}

// ==========================================
// 13. PRÉ-CARREGAMENTO DAS PÁGINAS
// ==========================================

function prepararPagina(indice) {

  if (
    indice < 0 ||
    indice >= paginas.length
  ) {

    return Promise.resolve(null);

  }

  if (promessasPaginas[indice]) {

    return promessasPaginas[indice];

  }

  const geracaoAtual = geracao;

  const pagina = paginas[indice];

  const secao =
    elementosPaginas[indice];

  const destino =
    secao.querySelector('img');

  const prioridade =
    indice <= 2 ? 'high' : 'auto';

  let carregamento;

  if (pagina.tipo === 'foto') {

    carregamento = obterFoto(
      convidado.nome
    );

  } else {

    carregamento = resolverImagem(
      caminhosArte(pagina.arte),
      prioridade
    );

  }

  const promessa = carregamento.then(
    async imagem => {

      if (geracaoAtual !== geracao) {

        throw new Error(
          'Carregamento substituído.'
        );

      }

      destino.src = imagem.src;

      if (destino.decode) {

        try {

          await destino.decode();

        } catch (_) {}

      }

      if (
        indice === 0 &&
        imagem.naturalWidth &&
        imagem.naturalHeight
      ) {

        palcoConvite.style.aspectRatio =
          imagem.naturalWidth +
          ' / ' +
          imagem.naturalHeight;

      }

      return secao;

    }
  );

  promessasPaginas[indice] = promessa;

  promessa.catch(() => {

    if (
      geracaoAtual === geracao &&
      promessasPaginas[indice] === promessa
    ) {

      promessasPaginas[indice] = null;

    }

  });

  return promessa;

}

async function carregarRestantes(
  geracaoAtual
) {

  // Prioriza fotografia e frase antes
  // de iniciar as demais artes.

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
// 14. AVISO DE CARREGAMENTO
// ==========================================

function exibirCarregamento(
  mostrar,
  mensagem = 'Carregando…'
) {

  if (!palcoConvite) return;

  if (!mostrar) {

    if (avisoCarregamento) {

      avisoCarregamento.remove();

      avisoCarregamento = null;

    }

    return;

  }

  if (!avisoCarregamento) {

    avisoCarregamento =
      document.createElement('div');

    avisoCarregamento.className =
      'carregando-pagina';

    avisoCarregamento.setAttribute(
      'role',
      'status'
    );

    palcoConvite.appendChild(
      avisoCarregamento
    );

  }

  avisoCarregamento.textContent =
    mensagem;

}

// ==========================================
// 15. TRANSIÇÕES ENTRE PÁGINAS
// ==========================================

async function mostrarPagina(indice) {

  if (
    !autorizado ||
    emTransicao ||
    popupAberto()
  ) {

    return;

  }

  if (
    indice < 0 ||
    indice >= paginas.length
  ) {

    return;

  }

  const anterior =
    elementosPaginas.find(el =>

      el.classList.contains('ativa')

    );

  const destino =
    elementosPaginas[indice];

  if (!destino) return;

  if (anterior === destino) {

    atualizarControlesPagina(indice);

    return;

  }

  emTransicao = true;

  const geracaoAtual = geracao;

  const palcoAtual = palcoConvite;

  palcoAtual.classList.add(
    'em-transicao'
  );

  let avisoTimer = setTimeout(() => {

    exibirCarregamento(true);

  }, 700);

  try {

    // Mantém a página atual até que a
    // próxima imagem esteja pronta.

    await prepararPagina(indice);

    if (geracaoAtual !== geracao) {

      return;

    }

    clearTimeout(avisoTimer);

    exibirCarregamento(false);

    if (!anterior) {

      destino.style.zIndex = '2';

      destino.classList.add(
        'visivel'
      );

      definirAtiva(
        destino,
        true
      );

      paginaAtual = indice;

      return;

    }

    const abertura =
      anterior.dataset.tipo === 'capa' &&
      destino.dataset.tipo === 'foto';

    const sobreposicao =
      anterior.dataset.tipo === 'foto' &&
      destino.dataset.tipo === 'mensagem';

    definirAtiva(
      anterior,
      false
    );

    destino.classList.remove(
      'saindo',
      'capa-saindo'
    );

    destino.style.zIndex = '3';

    anterior.style.zIndex = '2';

    if (abertura) {

      // Revela a fotografia por baixo
      // da capa antes de iniciar o efeito.

      destino.style.zIndex = '2';

      destino.style.transition = 'none';

      destino.classList.add(
        'visivel'
      );

      anterior.style.zIndex = '4';

      await proximoQuadro();

      destino.style.transition = '';

      anterior.classList.add(
        'capa-saindo'
      );

      await aguardar(
        TEMPO_ABERTURA
      );

    } else {

      // A frase ou a próxima arte entra
      // por cima da página anterior.

      destino.style.transition = 'none';

      destino.classList.remove(
        'visivel'
      );

      destino.style.visibility = 'visible';

      await proximoQuadro();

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

      destino.style.transitionDuration = '';

    }

    if (geracaoAtual !== geracao) {

      return;

    }

    // Remove as camadas antigas somente
    // depois que a transição terminou.

    elementosPaginas.forEach(el => {

      if (el === destino) return;

      el.classList.remove(
        'visivel',
        'saindo',
        'capa-saindo'
      );

      el.style.zIndex = '0';
      el.style.visibility = '';
      el.style.transition = '';
      el.style.transitionDuration = '';

      definirAtiva(
        el,
        false
      );

    });

    destino.style.visibility = '';

    destino.style.zIndex = '2';

    destino.classList.add(
      'visivel'
    );

    definirAtiva(
      destino,
      true
    );

    paginaAtual = indice;

    atualizarControlesPagina(indice);

    // Mantém as próximas páginas prontas.

    prepararPagina(
      indice + 1
    ).catch(() => null);

    prepararPagina(
      indice + 2
    ).catch(() => null);

  } catch (erro) {

    console.error(erro);

    if (geracaoAtual !== geracao) {

      return;

    }

    // Em caso de falha, preserva a página
    // anterior em vez de deixar a tela preta.

    destino.classList.remove(
      'visivel',
      'saindo',
      'capa-saindo'
    );

    destino.style.visibility = '';
    destino.style.transition = '';
    destino.style.transitionDuration = '';

    definirAtiva(
      destino,
      false
    );

    if (anterior) {

      anterior.classList.add(
        'visivel'
      );

      anterior.classList.remove(
        'saindo',
        'capa-saindo'
      );

      anterior.style.zIndex = '2';

      definirAtiva(
        anterior,
        true
      );

      exibirCarregamento(
        true,
        'Toque novamente para continuar.'
      );

    } else {

      mostrarAviso(
        'Não foi possível carregar o convite.',
        true
      );

    }

  } finally {

    clearTimeout(avisoTimer);

    palcoAtual.classList.remove(
      'em-transicao'
    );

    if (geracaoAtual === geracao) {

      emTransicao = false;

    }

  }

}

// ==========================================
// 16. POP-UP DOS PRESENTES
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

      Confira o nome da beneficiária
      no aplicativo do banco antes de
      transferir. O pagamento é voluntário.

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

  dialog.addEventListener('close', () => {

    document.body.style.overflow = '';

  });

}

function abrirPresente(indice) {

  if (
    emTransicao ||
    popupAberto()
  ) {

    return;

  }

  const presente = PRESENTES[indice];

  if (!presente) return;

  presenteSelecionado = indice;

  $('gift-number').textContent =
    'PEDIDO Nº ' +
    String(indice + 1).padStart(2, '0');

  $('gift-name').textContent =
    presente[0];

  const livre =
    presente[1] === null;

  $('gift-free').hidden = !livre;

  $('gift-amount').hidden = livre;

  $('gift-amount').textContent =
    livre ? '' : moeda(presente[1]);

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
// 17. POP-UP DE CONFIRMAÇÃO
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

            Possui alguma alergia
            ou restrição alimentar?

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

          <div
            id="detalhe-restricao"
            hidden>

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

          As informações serão utilizadas
          exclusivamente para a organização
          do jantar.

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

    if (!ocupado) {

      dialog.close();

    }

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
  ) {

    return;

  }

  const dados = evento === 'taisan'
    ? dadosTaisan
    : dadosColacao;

  if (
    !dados ||
    !dados.podeConfirmar
  ) {

    return;

  }

  eventoConfirmacao = evento;

  const jantar =
    evento === 'taisan';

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
      .replace(':', 'h');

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

  const sim =
    form.elements.presenca.value === 'sim';

  const mostrar =
    eventoConfirmacao === 'taisan' &&
    sim;

  $('restricoes').hidden =
    !mostrar;

  const detalhe =
    mostrar &&
    ['mar', 'outra', 'ambas'].includes(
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
// 18. REGISTRO DAS CONFIRMAÇÕES
// ==========================================

async function registrarConfirmacao(e) {

  e.preventDefault();

  if (ocupado) return;

  atualizarRestricoes();

  const form = $('rsvp-form');

  if (!form.reportValidity()) {

    return;

  }

  const evento = eventoConfirmacao;

  const jantar =
    evento === 'taisan';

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

    if (
      !$('detalhe-restricao').hidden
    ) {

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

    const antes =
      await consultar(evento);

    if (!antes || !antes.ok) {

      throw new Error(
        'Convite indisponível.'
      );

    }

    let resultado = antes;

    if (
      antes.situacao === 'Pendente' &&
      antes.podeConfirmar
    ) {

      await fetch(
        CONFIG_CONVITE.endpoint,
        {
          method: 'POST',
          mode: 'no-cors',
          credentials: 'omit',
          body
        }
      ).catch(() => null);

      // Confirma o registro consultando
      // novamente o Apps Script.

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

    if (
      resultado.situacao === 'Pendente'
    ) {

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

    // Atualiza apenas os botões.
    // Não recarrega as fotografias ou artes.

    paginas.forEach((pagina, indice) => {

      if (
        pagina.tipo === 'rsvp-colacao' ||
        pagina.tipo === 'rsvp-taisan'
      ) {

        atualizarControlesPagina(indice);

      }

    });

    const atual =
      elementosPaginas[paginaAtual];

    if (atual) {

      definirAtiva(
        atual,
        true
      );

    }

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
// 19. NAVEGAÇÃO POR DESLIZAMENTO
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
    ) {

      return;

    }

    const toque =
      e.changedTouches[0];

    if (!toque) return;

    const dx =
      toque.clientX - toqueX;

    const dy =
      toque.clientY - toqueY;

    if (
      Math.abs(dx) > 55 &&
      Math.abs(dx) > Math.abs(dy) * 1.3
    ) {

      ultimoDeslize = Date.now();

      mostrarPagina(

        paginaAtual +
        (dx < 0 ? 1 : -1)

      );

    }

  },
  { passive: true }
);

// ==========================================
// 20. NAVEGAÇÃO PELO COMPUTADOR
// ==========================================

document.addEventListener(
  'keydown',
  e => {

    if (
      !autorizado ||
      emTransicao ||
      e.repeat ||
      popupAberto()
    ) {

      return;

    }

    if (
      e.target instanceof Element &&
      e.target.closest(
        'button,a,input,textarea,select'
      )
    ) {

      return;

    }

    if (
      e.key === 'ArrowRight' ||
      e.key === 'PageDown'
    ) {

      e.preventDefault();

      mostrarPagina(
        paginaAtual + 1
      );

    }

    if (
      e.key === 'ArrowLeft' ||
      e.key === 'PageUp'
    ) {

      e.preventDefault();

      mostrarPagina(
        paginaAtual - 1
      );

    }

  }
);

// ==========================================
// 21. CAPA E AVISOS
// ==========================================

function mostrarAviso(
  texto,
  tentarNovamente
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

  const p =
    document.createElement('p');

  p.textContent = texto;

  aviso.appendChild(p);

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
// 22. VALIDAÇÃO E INICIALIZAÇÃO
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

  paginaAtual = 0;

  paginas = [];
  elementosPaginas = [];
  promessasPaginas = [];

  palcoConvite = null;

  avisoCarregamento = null;

  if (!tokenValido()) {

    mostrarAviso(
      'Utilize o link individual recebido para acessar seu convite.',
      false
    );

    iniciando = false;

    return;

  }

  mostrarAviso(
    'Validando seu convite…',
    false
  );

  try {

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

      // Fotografia começa a carregar
      // assim que o nome é identificado.

      obterFoto(
        convidado.nome
      ).catch(() => null);

    } else {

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

      // Não espera a consulta do jantar
      // para iniciar o carregamento da foto.

      obterFoto(
        convidado.nome
      ).catch(() => null);

      if (
        dadosColacao.temTaisan === true
      ) {

        const jantar =
          await consultar('taisan');

        if (
          !jantar ||
          !jantar.ok ||
          normalizar(jantar.nome) !==
          normalizar(convidado.nome)
        ) {

          throw new Error(
            'Falha ao consultar o jantar.'
          );

        }

        dadosTaisan = jantar;

      }

    }

    if (geracaoAtual !== geracao) {

      return;

    }

    montarPaginas();

    const palco =
      construirPalco();

    // Prepara primeiro a capa, a foto
    // individual e a arte da mensagem.

    const capaPronta =
      prepararPagina(0);

    prepararPagina(1)
      .catch(() => null);

    prepararPagina(2)
      .catch(() => null);

    await capaPronta;

    if (geracaoAtual !== geracao) {

      return;

    }

    // A capa de validação só é retirada
    // quando a capa definitiva está pronta.

    const primeira =
      elementosPaginas[0];

    primeira.style.transition = 'none';

    primeira.style.zIndex = '2';

    primeira.classList.add(
      'visivel'
    );

    definirAtiva(
      primeira,
      true
    );

    root.replaceChildren(palco);

    autorizado = true;

    paginaAtual = 0;

    requestAnimationFrame(() => {

      primeira.style.transition = '';

    });

    // Carrega as outras páginas
    // enquanto o convidado lê o convite.

    carregarRestantes(
      geracaoAtual
    ).catch(() => null);

  } catch (erro) {

    console.error(erro);

    autorizado = false;

    mostrarAviso(
      'Não foi possível validar ou carregar o convite. Verifique sua conexão.',
      true
    );

  } finally {

    iniciando = false;

  }

}

// ==========================================
// 23. INÍCIO DO SISTEMA
// ==========================================

criarPopupPresentes();

criarPopupConfirmacao();

iniciar();
