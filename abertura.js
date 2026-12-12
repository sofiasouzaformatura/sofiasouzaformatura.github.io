'use strict';

// ==========================================
// FORMATURA — SOFIA SOUZA
// ABERTURA CINEMATOGRÁFICA — VERSÃO 2
// ==========================================

(function () {

  const prepararOriginal = prepararPagina;
  const mostrarOriginal = mostrarPagina;
  const caminhosIndividualOriginal = caminhosFotoIndividual;
  const caminhosPadraoOriginal = caminhosFotoPadrao;
  const obterFotoOriginal = obterFoto;

  const fotosOtimizadas = new Map();

  const movimentoReduzido = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const TEMPO_REVELACAO = movimentoReduzido
    ? 0
    : 1400;

  let revelando = false;
  let aberturaSolicitada = false;
  let timerMensagem = null;

  // ========================================
  // 1. PRIORIDADE PARA FOTOGRAFIAS WEBP
  // ========================================

  function priorizarWebP(caminhos) {

    const webp = caminhos.map(caminho =>
      caminho.replace(/\.[^.]+$/, '.webp')
    );

    return [...new Set([
      ...webp,
      ...caminhos
    ])];

  }

  caminhosFotoIndividual = function (nome) {

    return priorizarWebP(
      caminhosIndividualOriginal(nome)
    );

  };

  caminhosFotoPadrao = function () {

    return priorizarWebP(
      caminhosPadraoOriginal()
    );

  };

  obterFoto = function (nome) {

    const chave = normalizar(nome);

    if (fotosOtimizadas.has(chave)) {

      return fotosOtimizadas.get(chave);

    }

    const promessa = obterFotoOriginal(nome);

    fotosOtimizadas.set(chave, promessa);

    promessa.catch(() => {

      if (
        fotosOtimizadas.get(chave) === promessa
      ) {

        fotosOtimizadas.delete(chave);

      }

    });

    return promessa;

  };

  resolverImagem(
    caminhosFotoPadrao(),
    'low'
  ).catch(() => null);

  // ========================================
  // 2. CARREGAMENTO EM SEGUNDO PLANO
  // ========================================

  prepararPagina = function (indice) {

    const carregamento =
      prepararOriginal(indice);

    if (
      indice === 1 &&
      !autorizado &&
      paginas[indice] &&
      paginas[indice].tipo === 'foto'
    ) {

      carregamento.catch(() => null);

      return Promise.resolve(
        elementos[indice]
      );

    }

    return carregamento;

  };

  // ========================================
  // 3. ESTILOS DA NOVA ENTRADA
  // ========================================

  const estilo = document.createElement('style');

  estilo.id = 'estilo-abertura-cinematografica';

  estilo.textContent = `

    /* =====================================
       ENTRADA — DURANTE A VALIDAÇÃO
       ===================================== */

    #convite > .aviso.preparando {

      display: none !important;

    }

    .intro-preparacao {

      position: relative;

      overflow: hidden;

      isolation: isolate;

      cursor: pointer;

    }

    /* Remove o reflexo anterior durante
       a nova apresentação de entrada. */

    .intro-preparacao > .reflexo-dourado {

      display: none !important;

    }

    /* Monograma sobre a capa original. */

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

    .intro-monograma-letras {

      color: #d5ad70;

      font-family: Georgia, serif;

      font-style: italic;

      font-size: clamp(46px, 15vw, 76px);

      letter-spacing: -5px;

      line-height: 1.2;

      text-shadow:

        0 0 18px rgba(213,173,112,.20);

      animation:

        surgirMonograma 2.6s

        ease both;

    }

    .intro-monograma-linha {

      width: 86px;

      height: 1px;

      margin-top: 16px;

      background: linear-gradient(

        90deg,

        transparent,

        #c6a36b,

        transparent

      );

      animation:

        surgirMonograma 2.6s

        ease both;

    }

    @keyframes surgirMonograma {

      0% {

        opacity: 0;

        transform: translateY(7px);

      }

      25%, 65% {

        opacity: 1;

        transform: translateY(0);

      }

      100% {

        opacity: 0;

        transform: translateY(-4px);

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

    /* Reflexo dourado durante a revelação. */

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

        reflexoEntrada 3.4s

        ease-in-out both;

    }

    @keyframes reflexoEntrada {

      0%, 20% {

        transform: translateX(-110%);

      }

      100% {

        transform: translateX(110%);

      }

    }

    /* =====================================
       ABERTURA APÓS O TOQUE
       ===================================== */

    .palco.revelando-convite
    .pagina[data-tipo="capa"].visivel {

      visibility: visible;

      overflow: hidden;

    }

    /* Aproximação mais lenta.
       O centro permanece sobre o selo. */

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

    /* Iluminação suave durante a abertura. */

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

      transition:

        opacity 1s ease;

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

    /* Mantém a capa durante a espera.
       Sem mensagens técnicas. */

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

      transition:

        opacity 350ms ease;

    }

    .mensagem-revelacao.aparecer {

      opacity: 1;

    }

    .palco.revelando-convite
    .pagina.capa-saindo {

      opacity: 0;

      transform: scale(1.035);

    }

    /* =====================================
       ACESSIBILIDADE
       ===================================== */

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

      .mensagem-revelacao {

        transition: none;

      }

    }

  `;

  document.head.appendChild(estilo);

  // ========================================
  // 4. ANIMAÇÃO DURANTE A VALIDAÇÃO
  // ========================================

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

    if (
      capa.classList.contains('intro-preparacao')
    ) {

      return;

    }

    capa.classList.add('intro-preparacao');

    const intro =
      document.createElement('div');

    intro.className =
      'intro-monograma';

    intro.setAttribute(
      'aria-hidden',
      'true'
    );

    intro.innerHTML = `

      <div class="intro-monograma-letras">

        SS

      </div>

      <div class="intro-monograma-linha"></div>

    `;

    const reflexo =
      document.createElement('div');

    reflexo.className =
      'intro-reflexo';

    reflexo.setAttribute(
      'aria-hidden',
      'true'
    );

    capa.append(
      reflexo,
      intro
    );

  }

  // ========================================
  // 5. TOQUE ANTECIPADO
  // ========================================

  root.addEventListener(

    'click',

    e => {

      if (autorizado) return;

      const capa =
        e.target.closest('.intro-preparacao');

      if (!capa) return;

      if (e.target.closest('button,a')) {

        return;

      }

      // O convidado não precisa tocar
      // novamente após a validação.

      aberturaSolicitada = true;

    },

    true

  );

  // Observa a substituição da capa
  // inicial pela capa validada.

  const observador = new MutationObserver(() => {

    if (!autorizado) {

      prepararEntrada();

      // Se a validação falhar, não
      // conserva a solicitação anterior.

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

  // ========================================
  // 6. CAMADAS DA ABERTURA
  // ========================================

  function criarCamadas(capa) {

    const luz =
      document.createElement('div');

    luz.className =
      'luz-revelacao';

    luz.setAttribute(
      'aria-hidden',
      'true'
    );

    const mensagem =
      document.createElement('div');

    mensagem.className =
      'mensagem-revelacao';

    mensagem.setAttribute(
      'role',
      'status'
    );

    mensagem.textContent =

      'Uma conquista para compartilhar...';

    capa.append(
      luz,
      mensagem
    );

    return {

      luz,
      mensagem

    };

  }

  // ========================================
  // 7. REVELAÇÃO CINEMATOGRÁFICA
  // ========================================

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

    // Todas as demais páginas continuam
    // utilizando a programação original.

    if (!abrindoConvite) {

      return mostrarOriginal(indice);

    }

    if (revelando) return;

    revelando = true;

    emTransicao = true;

    const palcoAtual = palco;

    const capa = elementos[0];

    const geracaoAtual = geracao;

    const camadas =
      criarCamadas(capa);

    exibirCarregamento(false);

    palcoAtual.classList.add(

      'revelando-convite',

      'em-transicao'

    );

    // Mensagem discreta somente quando
    // a fotografia realmente demora.

    timerMensagem = setTimeout(() => {

      if (
        revelando &&
        geracaoAtual === geracao
      ) {

        camadas.mensagem.classList.add(
          'aparecer'
        );

      }

    }, 2600);

    try {

      // A animação e o carregamento da
      // fotografia acontecem simultaneamente.

      await Promise.all([

        prepararOriginal(1),

        aguardar(TEMPO_REVELACAO)

      ]);

      if (geracaoAtual !== geracao) {

        return;

      }

      clearTimeout(timerMensagem);

      camadas.mensagem.classList.remove(
        'aparecer'
      );

      emTransicao = false;

      palcoAtual.classList.remove(
        'em-transicao'
      );

      // Mantém a dissolução original
      // que já foi aprovada.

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
