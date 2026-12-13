
'use strict';

// ==========================================
// FORMATURA — SOFIA SOUZA
// MÓDULO INDEPENDENTE DE INFORMAÇÕES ÚTEIS
// Versão 20261213.1
// ==========================================

(function () {

  const montarOriginal = montarPaginas;
  const controlesOriginais = adicionarControles;
  const navegacaoOriginal = criarNavegacao;
  const atualizarOriginal = atualizarNavegacao;
  const validarOriginal = paginaExigeValidacaoTaisan;

  let paginaRetorno = null;

  // ========================================
  // 1. ORDEM DAS PÁGINAS
  // ========================================

  montarPaginas = function () {

    montarOriginal();

    paginaRetorno = null;

    const dia21 =
      convidado.data === '21/01/2027';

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

    } else {

      // Mantém todas as artes existentes.
      // Apenas move a localização para o final.

      const indice = paginas.findIndex(p =>
        p.tipo === 'local-taisan' ||
        p.tipo === 'data-colacao'
      );

      if (indice >= 0) {

        const local = paginas.splice(indice, 1)[0];

        paginas.push(local);

      }

    }

  };

  // ========================================
  // 2. PRESERVAR A VALIDAÇÃO DO JANTAR
  // ========================================

  paginaExigeValidacaoTaisan = function (pagina) {

    if (!pagina) return false;

    if (
      pagina.tipo === 'informacoes-uteis' ||
      pagina.tipo === 'apresentacao-jantar'
    ) {

      return jantarPrevisto;

    }

    return validarOriginal(pagina);

  };

  // ========================================
  // 3. ESTILOS DOS NOVOS ATALHOS
  // ========================================

  const estilo = document.createElement('style');

  estilo.id = 'estilo-informacoes-uteis';

  estilo.textContent = `

    .atalho-informacoes {

      position: absolute;

      top: 1.5%;

      right: 4%;

      z-index: 40;

      padding: 9px 13px;

      border: 1px solid rgba(213,173,112,.65);

      border-radius: 22px;

      background: rgba(15,8,7,.88);

      color: #e0bd83;

      font-family: Georgia, serif;

      font-size: clamp(10px, 2.8vw, 13px);

      letter-spacing: .3px;

      cursor: pointer;

      pointer-events: auto;

    }

    .atalho-informacoes[hidden] {

      display: none !important;

    }

    .atalho-informacoes:active {

      background: #40221b;

    }

    .retornar-convite {

      position: absolute;

      top: 1.5%;

      left: 50%;

      transform: translateX(-50%);

      z-index: 40;

      border: 1px solid rgba(213,173,112,.65);

      border-radius: 22px;

      padding: 9px 16px;

      background: rgba(15,8,7,.92);

      color: #e0bd83;

      font-family: Georgia, serif;

      font-size: clamp(11px, 3vw, 14px);

      white-space: nowrap;

      cursor: pointer;

      pointer-events: auto;

    }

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

  `;

  document.head.appendChild(estilo);

  // ========================================
  // 4. MENU DE LOCALIZAÇÕES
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

    endereco,

    url

  ) {

    let destino;

    try {

      destino = new URL(url);

      if (destino.protocol !== 'https:') return;

    } catch (_) {

      return;

    }

    const link =
      document.createElement('a');

    link.className = 'localizacoes-opcao';

    link.href = destino.href;

    link.target = '_blank';

    link.rel = 'noopener noreferrer';

    const principal =
      document.createElement('strong');

    principal.textContent = titulo;

    const local =
      document.createElement('span');

    local.textContent = nome;

    const detalhe =
      document.createElement('span');

    detalhe.textContent = endereco;

    const acao =
      document.createElement('small');

    acao.textContent = 'ABRIR LOCALIZAÇÃO';

    link.append(

      principal,

      local,

      detalhe,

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

        'Após a cerimônia',

        dadosTaisan.localizacao

      );

    }

    if (!lista.children.length) return;

    dialog.showModal();

    document.body.style.overflow = 'hidden';

  }

  // ========================================
  // 5. BOTÃO DA NOVA ARTE
  // ========================================

  adicionarControles = function (secao, pagina) {

    controlesOriginais(secao, pagina);

    if (pagina.tipo === 'informacoes-uteis') {

      botao(

        secao,

        'Ver localizações',

        [12, 76.5, 78, 9],

        abrirLocalizacoes

      );

    }

  };

  // ========================================
  // 6. ATALHO E BOTÃO DE RETORNO
  // ========================================

  criarNavegacao = function () {

    const nav = navegacaoOriginal();

    const atalho =
      document.createElement('button');

    atalho.type = 'button';

    atalho.id = 'nav-informacoes';

    atalho.className = 'atalho-informacoes';

    atalho.textContent = '⌖ Informações úteis';

    atalho.addEventListener('click', async e => {

      e.preventDefault();

      e.stopPropagation();

      if (!podeNavegar()) return;

      const origem = paginaAtual;

      await mostrarPagina(paginas.length - 1);

      if (

        paginaAtual === paginas.length - 1

      ) {

        paginaRetorno = origem;

        atualizarNavegacao();

      }

    });

    const retorno =
      document.createElement('button');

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

        ? Math.max(1, paginaAtual - 1)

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

  // ========================================
  // 7. ATUALIZAÇÃO DOS ATALHOS
  // ========================================

  atualizarNavegacao = function () {

    atualizarOriginal();

    if (!navegacao) return;

    const atalho = navegacao.querySelector(

      '#nav-informacoes'

    );

    const retorno = navegacao.querySelector(

      '#nav-retornar'

    );

    const ultima =

      paginaAtual === paginas.length - 1;

    if (atalho) {

      atalho.hidden =

        paginaAtual === 0 || ultima;

    }

    if (retorno) {

      retorno.hidden = !ultima;

    }

    if (!ultima) {

      paginaRetorno = null;

    }

  };

})();
