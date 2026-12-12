'use strict';

// ==========================================
// FORMATURA — SOFIA SOUZA
// ABERTURA CINEMATOGRÁFICA
// OTIMIZAÇÃO DE FOTOGRAFIAS WEBP
// ==========================================

(function () {

  // Preserva as funções originais.

  const prepararOriginal = prepararPagina;
  const mostrarOriginal = mostrarPagina;
  const caminhosIndividualOriginal = caminhosFotoIndividual;
  const caminhosPadraoOriginal = caminhosFotoPadrao;
  const obterFotoOriginal = obterFoto;

  const fotosOtimizadas = new Map();

  let revelando = false;

  let timerMensagem = null;

  // ========================================
  // 1. PRIORIDADE PARA IMAGENS WEBP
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

  // Fotografias individuais.

  caminhosFotoIndividual = function (nome) {

    const caminhos =
      caminhosIndividualOriginal(nome);

    return priorizarWebP(caminhos);

  };

  // Fotografia padrão da formanda.

  caminhosFotoPadrao = function () {

    return priorizarWebP(

      caminhosPadraoOriginal()

    );

  };

  // Evita carregar a mesma fotografia
  // várias vezes simultaneamente.

  obterFoto = function (nome) {

    const chave = normalizar(nome);

    if (fotosOtimizadas.has(chave)) {

      return fotosOtimizadas.get(chave);

    }

    const promessa =
      obterFotoOriginal(nome);

    fotosOtimizadas.set(

      chave,

      promessa

    );

    promessa.catch(() => {

      if (
        fotosOtimizadas.get(chave) === promessa
      ) {

        fotosOtimizadas.delete(chave);

      }

    });

    return promessa;

  };

  // Pré-carregamento da fotografia padrão.
  // Prioridade baixa para não prejudicar a capa.

  resolverImagem(

    caminhosFotoPadrao(),

    'low'

  ).catch(() => null);

  // ========================================
  // 2. LIBERAÇÃO ANTECIPADA DA CAPA
  // ========================================

  prepararPagina = function (indice) {

    const carregamento =
      prepararOriginal(indice);

    // Durante a inicialização, a fotografia
    // continua carregando sem bloquear
    // a liberação do selo.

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
  // 3. ESTILOS DA ABERTURA CINEMATOGRÁFICA
  // ========================================

  const estilo =
    document.createElement('style');

  estilo.id =
    'estilo-abertura-cinematografica';

  estilo.textContent = `

    /* Mantém a capa sempre visível
       enquanto a fotografia carrega. */

    .palco.revelando-convite
    .pagina[data-tipo="capa"].visivel {

      visibility: visible;

      overflow: hidden;

    }

    /* Aproximação cinematográfica.
       O centro da aproximação é o selo. */

    .palco
    .pagina[data-tipo="capa"] > img {

      transform-origin: 48.5% 74.3%;

      transition:

        transform 1.8s

        cubic-bezier(.16, 1, .3, 1);

    }

    .palco.revelando-convite
    .pagina[data-tipo="capa"] > img {

      transform: scale(1.13);

      will-change: transform;

    }

    /* A iluminação acompanha a aproximação,
       sem criar círculos ou bordas. */

    .luz-revelacao {

      position: absolute;

      inset: 0;

      z-index: 18;

      overflow: hidden;

      pointer-events: none;

      opacity: 0;

      background: radial-gradient(

        ellipse at 48.5% 74.3%,

        rgba(242, 212, 151, .22) 0%,

        rgba(213, 173, 112, .15) 18%,

        rgba(213, 173, 112, .07) 38%,

        transparent 72%

      );

      transition: opacity 650ms ease;

    }

    .palco.revelando-convite
    .luz-revelacao {

      opacity: 1;

    }

    /* Reflexo delicado durante a abertura. */

    .luz-revelacao::before {

      content: '';

      position: absolute;

      inset: 0;

      opacity: .6;

      background: linear-gradient(

        115deg,

        transparent 25%,

        rgba(231, 198, 139, .04) 40%,

        rgba(249, 224, 173, .15) 50%,

        rgba(231, 198, 139, .04) 60%,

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

    /* Mensagem discreta, somente se
       a fotografia estiver demorando. */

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

        rgba(9, 5, 4, .75),

        transparent

      );

      opacity: 0;

      transition: opacity 350ms ease;

    }

    .mensagem-revelacao.aparecer {

      opacity: 1;

    }

    /* Durante a dissolução da capa,
       a fotografia é revelada suavemente. */

    .palco.revelando-convite
    .pagina.capa-saindo {

      opacity: 0;

      transform: scale(1.035);

    }

    /* Não interfere nas demais páginas. */

    @media (prefers-reduced-motion: reduce) {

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
  // 4. CAMADAS DA REVELAÇÃO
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

      'Um momento especial está prestes a ser revelado...';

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
  // 5. ABERTURA COM REVELAÇÃO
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

    // Preserva integralmente a navegação
    // das demais páginas.

    if (!abrindoConvite) {

      return mostrarOriginal(indice);

    }

    // Impede dois toques simultâneos.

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

    // ======================================
    // 6. MENSAGEM SOMENTE SE NECESSÁRIO
    // ======================================

    timerMensagem = setTimeout(() => {

      if (

        revelando &&

        geracaoAtual === geracao

      ) {

        camadas.mensagem.classList.add(

          'aparecer'

        );

      }

    }, 2200);

    try {

      // A fotografia continua carregando
      // enquanto a animação é executada.

      await prepararOriginal(1);

      if (geracaoAtual !== geracao) {

        return;

      }

      clearTimeout(timerMensagem);

      camadas.mensagem.classList.remove(

        'aparecer'

      );

      // Libera a função original
      // para realizar a dissolução da capa.

      emTransicao = false;

      palcoAtual.classList.remove(

        'em-transicao'

      );

      // Usa a transição que já foi aprovada.
      // Não cria uma nova página nem tela preta.

      await mostrarOriginal(1);

    } catch (erro) {

      console.error(erro);

      // Se a fotografia não puder ser carregada,
      // mantém a capa original disponível.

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
