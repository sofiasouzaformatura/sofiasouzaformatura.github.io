
'use strict';

// ==========================================
// FORMATURA — SOFIA SOUZA
// INFORMAÇÕES ÚTEIS — MÓDULO CONSOLIDADO
// Versão 20261213.3
// ==========================================

(function () {

  const montarOriginal = montarPaginas;
  const caminhosOriginal = caminhosArte;
  const controlesOriginal = adicionarControles;
  const navegacaoOriginal = criarNavegacao;
  const atualizarOriginal = atualizarNavegacao;
  const validarOriginal = paginaExigeValidacaoTaisan;

  let paginaRetorno = null;
  let sincronizando = false;

  // ========================================
  // 1. CAMINHOS DAS IMAGENS
  // ========================================

  caminhosArte = function (numero) {

    if (
      [
        'jantar-apresentacao',
        'jantar-informacoes',
        'informacoes-20',
        'informacoes-21'
      ].includes(numero)
    ) {

      return [
        'colacao-taisan/' + numero + '.webp'
      ];

    }

    if (modalidade === 'taisan') {

      const pasta = 'somente-taisan/';

      return [

        pasta + numero + '.png',
        pasta + numero + '.webp',
        pasta + numero + '.PNG',
        pasta + numero + '.jpg'

      ];

    }

    return caminhosOriginal(numero);

  };

  // ========================================
  // 2. ORDEM DOS CONVITES
  // ========================================

  montarPaginas = function () {

    montarOriginal();

    paginaRetorno = null;

    const dia21 =
      convidado.data === '21/01/2027';

    // COLAÇÃO + TAISAN

    if (
      modalidade === 'colacao' &&
      jantarPrevisto
    ) {

      paginas = [

        { tipo: 'capa', arte: 1 },

        { tipo: 'foto' },

        { tipo: 'mensagem', arte: 2 },

        { tipo: 'rsvp-colacao', arte: 5 },

        {
          tipo: 'apresentacao-jantar',
          arte: 'jantar-apresentacao'
        },

        {
          tipo: 'cortesia',
          arte: 'jantar-informacoes'
        },

        { tipo: 'rsvp-taisan', arte: 9 },

        { tipo: 'presentes-1', arte: 10 },

        { tipo: 'presentes-2', arte: 11 },

        { tipo: 'agradecimento', arte: 12 },

        {
          tipo: 'informacoes-uteis',
          arte: dia21
            ? 'informacoes-21'
            : 'informacoes-20'
        }

      ];

      return;

    }

    // SOMENTE TAISAN

    if (modalidade === 'taisan') {

      paginas = [

        { tipo: 'capa', arte: 1 },

        { tipo: 'foto' },

        { tipo: 'mensagem', arte: 2 },

        {
          tipo: 'cortesia',
          arte: 'jantar-informacoes'
        },

        { tipo: 'rsvp-taisan', arte: 7 },

        { tipo: 'presentes-1', arte: 8 },

        { tipo: 'presentes-2', arte: 9 },

        { tipo: 'agradecimento', arte: 10 },

        {
          tipo: 'data-taisan',
          arte: dia21 ? 4 : 3
        },

        { tipo: 'local-taisan', arte: 5 }

      ];

      return;

    }

    // SOMENTE COLAÇÃO — TESTES
    // Utiliza arte existente e apresenta
    // as informações exclusivamente da colação.

    paginas = [

      { tipo: 'capa', arte: 1 },

      { tipo: 'foto' },

      { tipo: 'mensagem', arte: 2 },

      { tipo: 'rsvp-colacao', arte: 5 },

      { tipo: 'presentes-1', arte: 10 },

      { tipo: 'presentes-2', arte: 11 },

      { tipo: 'agradecimento', arte: 12 },

      { tipo: 'informacoes-colacao', arte: 12 }

    ];

  };

  // ========================================
  // 3. VALIDAÇÃO PROGRESSIVA
  // ========================================

  paginaExigeValidacaoTaisan = function (pagina) {

    if (!pagina) return false;

    if (
      [
        'apresentacao-jantar',
        'informacoes-uteis'
      ].includes(pagina.tipo)
    ) {

      return jantarPrevisto;

    }

    return validarOriginal(pagina);

  };

  // ========================================
  // 4. ESTILOS COMPLEMENTARES
  // ========================================

  const estilo = document.createElement('style');

  estilo.id = 'estilo-informacoes-uteis';

  estilo.textContent = `

    .atalho-informacoes,
    .retornar-convite {

      position: absolute;
      top: 1.5%;
      z-index: 40;
      padding: 9px 13px;

      border: 1px solid rgba(213,173,112,.65);
      border-radius: 22px;

      background: rgba(15,8,7,.92);
      color: #e0bd83;

      font-family: Georgia, serif;
      font-size: clamp(10px, 2.8vw, 13px);

      white-space: nowrap;
      cursor: pointer;
      pointer-events: auto;

    }

    .atalho-informacoes {

      right: 4%;

    }

    .retornar-convite {

      left: 50%;
      transform: translateX(-50%);

    }

    .atalho-informacoes[hidden],
    .retornar-convite[hidden] {

      display: none !important;

    }

    #localizacoes-dialog {

      box-sizing: border-box;

      width: min(88vw, 390px);
      max-height: 85vh;

      padding: 28px 22px;

      border: 1px solid #bfa16b;
      border-radius: 15px;

      background: linear-gradient(
        145deg,
        #1e100d,
        #100706
      );

      color: #f2e6d2;

      font-family: Georgia, serif;
      text-align: center;

      overflow-y: auto;

    }

    #localizacoes-dialog::backdrop {

      background: rgba(0,0,0,.78);

      backdrop-filter: blur(3px);

    }

    #localizacoes-dialog h2 {

      color: #d5ad70;
      font-size: 23px;
      font-weight: normal;

      margin: 18px 0 12px;

    }

    #localizacoes-dialog p {

      font-size: 14px;
      line-height: 1.6;

    }

    .localizacoes-monograma {

      width: 65px;
      height: auto;

      margin: 0 auto 12px;

    }

    .localizacoes-opcao {

      display: block;

      margin-top: 18px;
      padding: 18px 12px;

      border: 1px solid #bfa16b;
      border-radius: 9px;

      background: rgba(213,173,112,.05);

      text-decoration: none;
      color: #d5ad70;

    }

    .localizacoes-opcao strong {

      display: block;

      font-size: 17px;
      font-weight: normal;

      margin-bottom: 8px;

    }

    .localizacoes-opcao span {

      display: block;

      font-size: 14px;
      color: #f2e6d2;

    }

    .localizacoes-opcao small {

      display: block;

      margin-top: 12px;

      font-size: 11px;
      letter-spacing: 1px;

      color: #d5ad70;

    }

    .localizacoes-fechar {

      margin-top: 23px;
      padding: 11px 24px;

      border: 1px solid #8e7047;
      border-radius: 6px;

      background: transparent;
      color: #d5ad70;

      font-family: Georgia, serif;

      cursor: pointer;

    }

    .informacoes-colacao-painel {

      position: absolute;
      inset: 0;

      background: linear-gradient(
        145deg,
        #210c0b,
        #100706 55%,
        #210c0b
      );

      color: #e0bd83;

      display: flex;
      flex-direction: column;

      justify-content: center;
      align-items: center;

      gap: 18px;

      padding: 25px;

      text-align: center;
      font-family: Georgia, serif;

    }

    .informacoes-colacao-painel img {

      width: 65px;
      height: auto;

    }

    .informacoes-colacao-painel button {

      padding: 12px 18px;

      border: 1px solid #d5ad70;
      border-radius: 20px;

      background: #c6a36b;
      color: #100706;

      cursor: pointer;

    }

  `;

  document.head.appendChild(estilo);

  // ========================================
  // 5. MENU DE LOCALIZAÇÕES
  // ========================================

  function criarMenuLocalizacoes() {

    if (
      document.getElementById(
        'localizacoes-dialog'
      )
    ) return;

    const dialog =
      document.createElement('dialog');

    dialog.id = 'localizacoes-dialog';

    dialog.innerHTML = `

      <img
        src="./fotos/monograma-ss.png"
        class="localizacoes-monograma"
        alt="SS">

      <h2>Localizações</h2>

      <p>Selecione o local para abrir o mapa.</p>

      <div id="localizacoes-lista"></div>

      <button
        type="button"
        class="localizacoes-fechar"
        id="localizacoes-fechar">

        VOLTAR AO CONVITE

      </button>

    `;

    document.body.appendChild(dialog);

    document.getElementById(
      'localizacoes-fechar'
    ).onclick = () => {

      dialog.close();

    };

    dialog.addEventListener('close', () => {

      document.body.style.overflow = '';

    });

  }

  function adicionarLocal(
    titulo,
    nome,
    detalhe,
    url
  ) {

    let destino;

    try {

      destino = new URL(url);

      if (destino.protocol !== 'https:') return;

    } catch (_) {

      return;

    }

    const link = document.createElement('a');

    link.className = 'localizacoes-opcao';
    link.href = destino.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const principal = document.createElement('strong');

    principal.textContent = titulo;

    const local = document.createElement('span');

    local.textContent = nome;

    const endereco = document.createElement('span');

    endereco.textContent = detalhe;

    const acao = document.createElement('small');

    acao.textContent = 'ABRIR LOCALIZAÇÃO';

    link.append(
      principal,
      local,
      endereco,
      acao
    );

    document.getElementById(
      'localizacoes-lista'
    ).appendChild(link);

  }

  function abrirLocalizacoes() {

    if (
      !autorizado ||
      emTransicao ||
      popupAberto()
    ) return;

    criarMenuLocalizacoes();

    const dialog = document.getElementById(
      'localizacoes-dialog'
    );

    const lista = document.getElementById(
      'localizacoes-lista'
    );

    lista.replaceChildren();

    if (dadosColacao) {

      adicionarLocal(

        'Colação de grau',
        'Armazém Convention',
        'Av. Luiz Tarquínio Pontes, 827',
        dadosColacao.localizacao

      );

    }

    if (dadosTaisan) {

      adicionarLocal(

        'Jantar de formatura',
        'Restaurante Taisan',
        modalidade === 'colacao'
          ? 'Após a cerimônia'
          : dadosTaisan.data,
        dadosTaisan.localizacao

      );

    }

    if (!lista.children.length) return;

    dialog.showModal();

    document.body.style.overflow = 'hidden';

  }

  // ========================================
  // 6. CONTROLES DAS NOVAS PÁGINAS
  // ========================================

  adicionarControles = function (secao, pagina) {

    controlesOriginal(secao, pagina);

    if (pagina.tipo === 'informacoes-uteis') {

      const area = convidado.data === '21/01/2027'

        ? [12, 77.5, 78, 8]

        : [12, 76.5, 78, 8];

      botao(

        secao,
        'Ver localizações',
        area,
        abrirLocalizacoes

      );

    }

    if (pagina.tipo === 'informacoes-colacao') {

      const painel = document.createElement('div');

      painel.className =
        'informacoes-colacao-painel';

      painel.innerHTML = `

        <img
          src="./fotos/monograma-ss.png"
          alt="SS">

        <h2>INFORMAÇÕES ÚTEIS</h2>

        <h3>COLAÇÃO DE GRAU</h3>

        <p id="data-informacoes-colacao"></p>

        <h3>Armazém Convention</h3>

        <button type="button">

          VER LOCALIZAÇÃO

        </button>

      `;

      painel.querySelector(
        '#data-informacoes-colacao'
      ).textContent = dadosColacao.data + ' · 19h';

      painel.querySelector('button')
        .addEventListener('click', e => {

          e.stopPropagation();

          if (podeNavegar()) {

            abrirLocalizacoes();

          }

        });

      secao.appendChild(painel);

    }

  };

  // ========================================
  // 7. ATALHOS E RETORNO
  // ========================================

  function indiceInformacoes() {

    const indice = paginas.findIndex(p =>

      [
        'informacoes-uteis',
        'informacoes-colacao',
        'data-taisan'
      ].includes(p.tipo)

    );

    return indice >= 0
      ? indice
      : paginas.length - 1;

  }

  criarNavegacao = function () {

    const nav = navegacaoOriginal();

    const atalho = document.createElement('button');

    atalho.type = 'button';
    atalho.id = 'nav-informacoes';
    atalho.className = 'atalho-informacoes';

    atalho.textContent = '⌖ Informações úteis';

    atalho.addEventListener('click', async e => {

      e.preventDefault();
      e.stopPropagation();

      if (!podeNavegar()) return;

      const origem = paginaAtual;
      const destino = indiceInformacoes();

      await mostrarPagina(destino);

      if (paginaAtual === destino) {

        paginaRetorno = origem;

        atualizarNavegacao();

      }

    });

    const retorno = document.createElement('button');

    retorno.type = 'button';
    retorno.id = 'nav-retornar';
    retorno.className = 'retornar-convite';

    retorno.textContent = '‹ Retornar ao convite';

    retorno.hidden = true;

    retorno.addEventListener('click', async e => {

      e.preventDefault();
      e.stopPropagation();

      if (!podeNavegar()) return;

      const destino = paginaRetorno === null

        ? Math.max(1, indiceInformacoes() - 1)

        : paginaRetorno;

      await mostrarPagina(destino);

      if (paginaAtual === destino) {

        paginaRetorno = null;

        atualizarNavegacao();

      }

    });

    nav.append(atalho, retorno);

    return nav;

  };

  atualizarNavegacao = function () {

    atualizarOriginal();

    if (!navegacao) return;

    const atalho = navegacao.querySelector(
      '#nav-informacoes'
    );

    const retorno = navegacao.querySelector(
      '#nav-retornar'
    );

    const informacoes =
      paginaAtual >= indiceInformacoes();

    if (atalho) {

      atalho.hidden =
        paginaAtual === 0 || informacoes;

    }

    if (retorno) {

      retorno.hidden = !informacoes;

    }

    if (!informacoes) {

      paginaRetorno = null;

    }

  };

  // ========================================
  // 8. SINCRONIZAÇÃO DAS CONFIRMAÇÕES
  // ========================================

  async function sincronizarConfirmacoes() {

    if (
      !autorizado ||
      ocupado ||
      emTransicao ||
      popupAberto() ||
      sincronizando ||
      document.hidden
    ) return;

    sincronizando = true;

    const geracaoAtual = geracao;

    try {

      const eventos = [];

      if (dadosColacao) {

        eventos.push('colacao');

      }

      if (dadosTaisan || jantarPrevisto) {

        eventos.push('taisan');

      }

      await Promise.allSettled(

        eventos.map(async evento => {

          const resposta = await consultar(evento);

          if (
            geracaoAtual !== geracao ||
            ocupado ||
            popupAberto()
          ) return;

          if (!resposta || !resposta.ok) {

            if (resposta && resposta.ok === false) {

              iniciar();

            }

            return;

          }

          if (evento === 'colacao') {

            dadosColacao = {

              ...dadosColacao,
              ...resposta

            };

          } else {

            if (
              modalidade === 'colacao' &&
              (
                resposta.grupo !== 'Colação + Taisan' ||
                normalizar(resposta.nome) !==
                normalizar(convidado.nome)
              )
            ) return;

            dadosTaisan = {

              ...dadosTaisan,
              ...resposta

            };

          }

          paginas.forEach((pagina, indice) => {

            if (

              pagina.tipo === 'rsvp-colacao' ||

              pagina.tipo === 'rsvp-taisan' ||

              pagina.tipo === 'local-taisan'

            ) {

              atualizarControlesPagina(indice);

            }

          });

        })

      );

    } catch (erro) {

      console.error(
        'Falha na sincronização:',
        erro
      );

    } finally {

      sincronizando = false;

    }

  }

  window.addEventListener(
    'focus',
    sincronizarConfirmacoes
  );

  document.addEventListener(
    'visibilitychange',
    () => {

      if (!document.hidden) {

        sincronizarConfirmacoes();

      }

    }
  );

  window.addEventListener(
    'pageshow',
    evento => {

      if (evento.persisted) {

        sincronizarConfirmacoes();

      }

    }
  );

  // ========================================
  // 9. PRÉ-CARREGAMENTO DAS ARTES
  // ========================================

  resolverImagem(

    caminhosArte(1),

    'high'

  ).catch(() => null);

  resolverImagem(

    caminhosArte(2),

    'high'

  ).catch(() => null);

})();
