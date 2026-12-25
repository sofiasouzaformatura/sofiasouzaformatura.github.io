'use strict';

(function () {

  const prepararOriginal = prepararPagina;
  const mostrarOriginal = mostrarPagina;
  const caminhosIndividualOriginal = caminhosFotoIndividual;

  const fotosOtimizadas = new Map();

  const movimentoReduzido = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const TEMPO_REVELACAO = movimentoReduzido ? 0 : 1400;

  let revelando = false;
  let aberturaSolicitada = false;
  let timerMensagem = null;

  // FOTOGRAFIAS PERSONALIZADAS

  const fotosExatas = {

    'andrea almeida': ['andrea-almeida.webp'],

    'aroldo mendes': [
      'aroldo-mendes.webp',
      'aroldo-mendes.JPG'
    ],

    'beatriz amorim': ['beatriz-amorim.webp'],

    'cezar': [
      'cezar.webp',
      'cezar.JPG'
    ],

    'fernanda dias': [
      'fernanda-dias.webp',
      'fernanda-dias.JPG'
    ],

    'isabelle souza': ['isabelle-souza.webp'],
    'isabelle lima': ['isabelle-souza.webp'],

    'izzaura almeida': ['izzaura-almeida.webp'],

    'jose almeida': ['jose-almeida.webp'],

    'juliana oliveira': ['juliana-oliveira.webp'],

    'luana': [
      'luana-sousi.webp',
      'luana-sousi.JPG'
    ],

    'luana sousi': [
      'luana-sousi.webp',
      'luana-sousi.JPG'
    ],

    'lucas souza': [
      'lucas-souza.webp',
      'lucas-souza.JPG'
    ],

    'maria denise ferreira': [
      'maria-denise.webp',
      'maria-denise.JPG'
    ],

    'maria denise': [
      'maria-denise.webp',
      'maria-denise.JPG'
    ],

    'milena maia': ['milena-maia.webp'],

    'neyla andrade': ['neyla-andrade.jpeg'],

    'patricia anastacia': [
      'patricia-anastacia.webp.JPG'
    ],

    'pericles ferreira': [
      'pericles-celeste.webp',
      'pericles-celeste.jpg'
    ],

    'celeste maria ribeiro': [
      'pericles-celeste.webp',
      'pericles-celeste.jpg'
    ],

    'pericles e celeste': [
      'pericles-celeste.webp',
      'pericles-celeste.jpg'
    ],

    'rivanda mendonca': ['rivanda-mendonca.webp'],

    'rogerio sousa': [
      'rogerio-sousa.webp',
      'rogerio-sousa.jpg'
    ],

    'rogerio souza': [
      'rogerio-sousa.webp',
      'rogerio-sousa.jpg'
    ],

    'sarah santiago': [
      'sarah.webp',
      'sarah.jpg'
    ],

    'sarah': [
      'sarah.webp',
      'sarah.jpg'
    ]

  };

  function chaveFoto(nome) {

    return normalizar(nome)
      .replace(/\s+/g, ' ')
      .trim();

  }

  caminhosFotoIndividual = function (nome) {

    const chave = chaveFoto(nome);

    const arquivos = fotosExatas[chave];

    if (arquivos) {

      return arquivos.map(
        arquivo => './fotos/' + arquivo
      );

    }

    return caminhosIndividualOriginal(nome);

  };

  caminhosFotoPadrao = function () {

    return [

      './fotos/sofia-beca.webp',
      './fotos/sofia-beca.JPG'

    ];

  };

  obterFoto = function (nome) {

    const chave = chaveFoto(nome);

    if (fotosOtimizadas.has(chave)) {

      return fotosOtimizadas.get(chave);

    }

    const caminhos = caminhosFotoIndividual(nome);

    const promessa = (async () => {

      if (!caminhos.length) {

        return resolverImagem(
          caminhosFotoPadrao(),
          'high'
        );

      }

      try {

        return await resolverImagem(
          caminhos,
          'high'
        );

      } catch (_) {

        return resolverImagem(
          caminhos.map(
            c => c + '?v=20261225.3'
          ),
          'high'
        );

      }

    })();

    fotosOtimizadas.set(chave, promessa);

    promessa.catch(() => {

      if (fotosOtimizadas.get(chave) === promessa) {

        fotosOtimizadas.delete(chave);

      }

    });

    return promessa;

  };

  resolverImagem(
    caminhosFotoPadrao(),
    'low'
  ).catch(() => null);

  // CARREGAMENTO EM SEGUNDO PLANO

  prepararPagina = function (indice) {

    const carregamento = prepararOriginal(indice);

    if (
      indice === 1 &&
      !autorizado &&
      paginas[indice] &&
      paginas[indice].tipo === 'foto'
    ) {

      carregamento.catch(() => null);

      return Promise.resolve(elementos[indice]);

    }

    return carregamento;

  };

  // MONOGRAMA

  const imagemMonograma = new Image();

  imagemMonograma.src = './fotos/monograma-ss.png';

  imagemMonograma.fetchPriority = 'high';

  // ESTILOS DA ABERTURA

  const estilo = document.createElement('style');

  estilo.id = 'estilo-abertura-cinematografica';

  estilo.textContent = `

    .intro-preparacao {
      position: relative;
      overflow: hidden;
      isolation: isolate;
      cursor: pointer;
    }

    .intro-preparacao > .reflexo-dourado {
      display: none !important;
    }

    .intro-monograma {
      position: absolute;
      inset: 0;
      z-index: 30;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      pointer-events: none;

      background: radial-gradient(
        ellipse at center,
        rgba(40, 23, 16, .96),
        rgba(12, 6, 5, .97) 80%
      );

      animation:
        revelarEntrada 3.8s
        cubic-bezier(.22, 1, .36, 1)
        both;
    }

    .intro-monograma-logo {
      display: block;
      width: clamp(130px, 43vw, 190px);
      max-width: 65%;
      height: auto;
      object-fit: contain;

      filter: drop-shadow(
        0 0 12px rgba(213,173,112,.23)
      );

      animation:
        surgirMonograma 2.8s ease both;
    }

    .intro-monograma-linha {
      width: 86px;
      height: 1px;
      margin-top: 18px;

      background: linear-gradient(
        90deg,
        transparent,
        #c6a36b,
        transparent
      );

      animation:
        surgirMonograma 2.8s ease both;
    }

    @keyframes surgirMonograma {

      0% {
        opacity: 0;
        transform: translateY(7px) scale(.94);
      }

      25%, 65% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }

      100% {
        opacity: 0;
        transform: translateY(-4px) scale(1.02);
      }

    }

    @keyframes revelarEntrada {

      0%, 18% {
        opacity: 1;
      }

      35% {
        opacity: .90;
      }

      65% {
        opacity: .30;
      }

      100% {
        opacity: 0;
      }

    }

    .intro-reflexo {
      position: absolute;
      inset: 0;
      z-index: 29;
      pointer-events: none;
      overflow: hidden;

      background: linear-gradient(
        115deg,
        transparent 30%,
        rgba(213,173,112,.04) 43%,
        rgba(245,215,160,.16) 50%,
        rgba(213,173,112,.04) 57%,
        transparent 70%
      );

      transform: translateX(-110%);

      animation:
        reflexoEntrada 3.4s ease-in-out both;
    }

    @keyframes reflexoEntrada {

      0%, 20% {
        transform: translateX(-110%);
      }

      100% {
        transform: translateX(110%);
      }

    }

    .palco.revelando-convite
    .pagina[data-tipo="capa"].visivel {
      visibility: visible;
      overflow: hidden;
    }

    .palco
    .pagina[data-tipo="capa"] > img {

      transform-origin: 48.5% 74.3%;

      transition:
        transform 1.8s
        cubic-bezier(.16, 1, .3, 1);
    }

    .palco.revelando-convite
    .pagina[data-tipo="capa"] > img {
      transform: scale(1.16);
      will-change: transform;
    }

    .luz-revelacao {
      position: absolute;
      inset: 0;
      z-index: 18;
      overflow: hidden;
      pointer-events: none;
      opacity: 0;

      background: radial-gradient(
        ellipse at 48.5% 74.3%,
        rgba(242,212,151,.23) 0%,
        rgba(213,173,112,.16) 18%,
        rgba(213,173,112,.07) 38%,
        transparent 72%
      );

      transition: opacity 1s ease;
    }

    .palco.revelando-convite
    .luz-revelacao {
      opacity: 1;
    }

    .luz-revelacao::before {
      content: '';
      position: absolute;
      inset: 0;
      opacity: .6;

      background: linear-gradient(
        115deg,
        transparent 25%,
        rgba(231,198,139,.04) 40%,
        rgba(249,224,173,.15) 50%,
        rgba(231,198,139,.04) 60%,
        transparent 75%
      );

      transform: translateX(-100%);
    }

    .palco.revelando-convite
    .luz-revelacao::before {

      animation:
        reflexoRevelacao 2.2s
        ease-in-out infinite;
    }

    @keyframes reflexoRevelacao {

      0% {
        transform: translateX(-100%);
      }

      80%, 100% {
        transform: translateX(100%);
      }

    }

    .mensagem-revelacao {
      position: absolute;
      left: 8%;
      right: 8%;
      bottom: 3%;
      z-index: 25;
      padding: 12px 8px;
      color: #eacb90;
      font-family: Georgia, serif;
      font-size: clamp(12px, 3vw, 15px);
      font-style: italic;
      line-height: 1.5;
      text-align: center;
      pointer-events: none;

      background: linear-gradient(
        90deg,
        transparent,
        rgba(9,5,4,.75),
        transparent
      );

      opacity: 0;
      transition: opacity 350ms ease;
    }

    .mensagem-revelacao.aparecer {
      opacity: 1;
    }

    .palco.revelando-convite
    .pagina.capa-saindo {
      opacity: 0;
      transform: scale(1.035);
    }

    @media (prefers-reduced-motion: reduce) {

      .intro-monograma,
      .intro-reflexo {
        display: none !important;
      }

      .palco.revelando-convite
      .pagina[data-tipo="capa"] > img {
        transform: none;
        transition: none;
      }

      .luz-revelacao::before {
        animation: none !important;
      }

    }

  `;

  document.head.appendChild(estilo);

  // ANIMAÇÃO DURANTE A VALIDAÇÃO

  function prepararEntrada() {

    const aviso = root.querySelector(
      ':scope > .aviso.preparando'
    );

    const capa = root.querySelector(
      ':scope > .pagina'
    );

    if (!aviso || !capa || autorizado) {
      return;
    }

    if (capa.classList.contains('intro-preparacao')) {
      return;
    }

    capa.classList.add('intro-preparacao');

    const intro = document.createElement('div');

    intro.className = 'intro-monograma';

    intro.setAttribute('aria-hidden', 'true');

    intro.innerHTML = `

      <img
        class="intro-monograma-logo"
        src="./fotos/monograma-ss.png"
        alt=""
        loading="eager"
        fetchpriority="high">

      <div class="intro-monograma-linha"></div>

    `;

    const reflexo = document.createElement('div');

    reflexo.className = 'intro-reflexo';

    reflexo.setAttribute('aria-hidden', 'true');

    capa.append(reflexo, intro);

  }

  // TOQUE ANTECIPADO

  root.addEventListener(

    'click',

    e => {

      if (autorizado) return;

      const capa = e.target.closest(
        '.intro-preparacao'
      );

      if (!capa) return;

      if (e.target.closest('button,a')) {
        return;
      }

      aberturaSolicitada = true;

    },

    true

  );

  // ACOMPANHAMENTO DA VALIDAÇÃO

  const observador = new MutationObserver(() => {

    if (!autorizado) {

      prepararEntrada();

      const erro = root.querySelector(
        ':scope > .aviso:not(.preparando)'
      );

      if (erro) {

        aberturaSolicitada = false;

      }

      return;

    }

    if (
      aberturaSolicitada &&
      paginaAtual === 0 &&
      !emTransicao &&
      !revelando
    ) {

      aberturaSolicitada = false;

      requestAnimationFrame(() => {

        if (
          autorizado &&
          paginaAtual === 0 &&
          !emTransicao
        ) {

          mostrarPagina(1);

        }

      });

    }

  });

  observador.observe(root, {
    childList: true
  });

  prepararEntrada();

  // CAMADAS DA REVELAÇÃO

  function criarCamadas(capa) {

    const luz = document.createElement('div');

    luz.className = 'luz-revelacao';

    luz.setAttribute('aria-hidden', 'true');

    const mensagem = document.createElement('div');

    mensagem.className = 'mensagem-revelacao';

    mensagem.setAttribute('role', 'status');

    mensagem.textContent =
      'Uma conquista para compartilhar...';

    capa.append(luz, mensagem);

    return {
      luz,
      mensagem
    };

  }

  // REVELAÇÃO CINEMATOGRÁFICA

  mostrarPagina = async function (indice) {

    const abrindoConvite =

      autorizado &&

      !emTransicao &&

      !popupAberto() &&

      paginaAtual === 0 &&

      indice === 1 &&

      paginas[0] &&

      paginas[0].tipo === 'capa' &&

      paginas[1] &&

      paginas[1].tipo === 'foto';

    if (!abrindoConvite) {

      return mostrarOriginal(indice);

    }

    if (revelando) return;

    revelando = true;

    emTransicao = true;

    const palcoAtual = palco;

    const capa = elementos[0];

    const geracaoAtual = geracao;

    const camadas = criarCamadas(capa);

    exibirCarregamento(false);

    palcoAtual.classList.add(
      'revelando-convite',
      'em-transicao'
    );

    timerMensagem = setTimeout(() => {

      if (
        revelando &&
        geracaoAtual === geracao
      ) {

        camadas.mensagem.classList.add('aparecer');

      }

    }, 2600);

    try {

      await Promise.all([

        prepararOriginal(1),

        aguardar(TEMPO_REVELACAO)

      ]);

      if (geracaoAtual !== geracao) {

        return;

      }

      clearTimeout(timerMensagem);

      camadas.mensagem.classList.remove('aparecer');

      emTransicao = false;

      palcoAtual.classList.remove('em-transicao');

      await mostrarOriginal(1);

    } catch (erro) {

      console.error(erro);

      if (geracaoAtual === geracao) {

        exibirCarregamento(
          true,
          'Toque novamente para abrir o convite.'
        );

      }

    } finally {

      clearTimeout(timerMensagem);

      camadas.luz.remove();

      camadas.mensagem.remove();

      palcoAtual.classList.remove(
        'revelando-convite',
        'em-transicao'
      );

      revelando = false;

      if (geracaoAtual === geracao) {

        emTransicao = false;

      }

    }

  };

})();
