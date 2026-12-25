'use strict';

(function () {

  const PASTA = './presentes/';

  const montarOriginal = montarPaginas;
  const caminhosOriginal = caminhosArte;
  const controlesOriginal = adicionarControles;
  const navegacaoOriginal = criarNavegacao;

  PRESENTES.forEach((pedido, i) => {
    pedido[1] = i === 15
      ? null
      : i === 14
        ? 1000
        : 100 + i * 50;
  });

  montarPaginas = function () {

    montarOriginal();

    paginas = paginas.flatMap(pagina => {

      if (pagina.tipo === 'presentes-1') {
        return [{
          tipo: 'presentes-novo',
          arte: 'pedidos-formanda'
        }];
      }

      if (pagina.tipo === 'presentes-2') {
        return [];
      }

      return [pagina];

    });

  };

  caminhosArte = function (numero) {

    if (numero === 'pedidos-formanda') {
      return [PASTA + 'pedidos-formanda.png'];
    }

    return caminhosOriginal(numero);

  };

  const estilo = document.createElement('style');

  estilo.textContent = `

    #catalogo-presentes {
      box-sizing: border-box;
      width: min(94vw, 480px);
      max-height: 92dvh;
      padding: 16px;
      background: #100b09;
      border: 1px solid #d6b478;
      color: #f2e6d2;
      border-radius: 14px;
      overflow-y: auto;
      font-family: Georgia, serif;
    }

    #catalogo-presentes h2 {
      color: #d6b478;
      font-size: 23px;
      text-align: center;
    }

    .cabecalho-presentes {
      position: sticky;
      top: -16px;
      z-index: 5;
      background: #100b09;
      padding: 12px 0;
    }

    .pedido-card {
      background: transparent;
      border: none;
      border-radius: 0;
      box-shadow: none;
      margin: 26px 0;
      padding: 0;
    }

    .pedido-arte {
      display: grid;
      grid-template-columns: minmax(0, 1fr) min(39%, 132px);
      align-items: center;
      gap: 4px;
      min-height: 134px;
      width: 100%;
      overflow: hidden;
      border: 1px solid #d6b478;
      border-radius: 9px;
      background: #1a100b;
    }

    .pedido-texto {
      min-width: 0;
      padding: 12px 0 12px 12px;
    }

    .pedido-numero {
      display: inline-block;
      color: #fff0d4;
      background: #6e1317;
      border: 1px solid #d6b478;
      border-radius: 4px;
      padding: 4px 8px;
      font-family: Arial, sans-serif;
      font-size: clamp(10px, 3vw, 12px);
      font-weight: bold;
      line-height: 1.2;
      white-space: nowrap;
    }

    .pedido-titulo {
      margin: 8px 0 0;
      color: #f2e6d2;
      font-size: clamp(16px, 4.3vw, 20px);
      line-height: 1.25;
      font-weight: normal;
      overflow-wrap: break-word;
    }

    .pedido-ilustracao {
      position: relative;
      align-self: end;
      width: 100%;
      aspect-ratio: 112 / 116;
      overflow: hidden;
    }

    .pedido-ilustracao img {
      position: absolute;
      display: block;
      width: 207.143%;
      max-width: none;
      height: auto;
      top: 0;
      right: 0;
      margin: 0;
      padding: 0;
      border: none;
      pointer-events: none;
    }

    .pedido-valor {
      color: #efd397;
      font-size: 28px;
      font-weight: bold;
      text-align: center;
      margin: 16px 0;
    }

    .deferir-pedido,
    .voltar-presentes {
      box-sizing: border-box;
      width: 100%;
      padding: 14px;
      background: linear-gradient(
        180deg, #f6dc9b, #bd8b3c
      );
      border: 1px solid #d6b478;
      border-radius: 24px;
      color: #140b07;
      font-family: Georgia, serif;
      font-size: 15px;
      font-weight: bold;
      cursor: pointer;
    }

    .atalho-presentes {
      position: absolute;
      left: 4%;
      top: 1.5%;
      z-index: 45;
      padding: 9px 13px;
      border: 1px solid #d6b478;
      border-radius: 22px;
      background: #160b09;
      color: #d6b478;
      font-family: Georgia, serif;
      font-size: clamp(10px, 2.8vw, 13px);
      pointer-events: auto;
      cursor: pointer;
    }

  `;

  document.head.appendChild(estilo);

  function abrirCatalogo() {

    if (!podeNavegar()) return;

    let dialog = document.getElementById(
      'catalogo-presentes'
    );

    if (!dialog) {

      dialog = document.createElement('dialog');

      dialog.id = 'catalogo-presentes';

      dialog.innerHTML = `

        <div class="cabecalho-presentes">

          <button
            type="button"
            class="voltar-presentes"
            id="voltar-ao-convite">

            VOLTAR AO CONVITE

          </button>

          <h2>DOS PEDIDOS DA FORMANDA</h2>

        </div>

        <div id="lista-pedidos"></div>

      `;

      document.body.appendChild(dialog);

      dialog.querySelector(
        '#voltar-ao-convite'
      ).onclick = () => dialog.close();

      dialog.addEventListener('close', () => {
        document.body.style.overflow = '';
      });

      const lista = dialog.querySelector(
        '#lista-pedidos'
      );

      PRESENTES.forEach((pedido, indice) => {

        const numero = String(indice + 1)
          .padStart(2, '0');

        const valor = pedido[1] === null
          ? 'Qualquer valor'
          : moeda(pedido[1]);

        const card = document.createElement(
          'article'
        );

        card.className = 'pedido-card';

        card.innerHTML = `

          <div class="pedido-arte">

            <div class="pedido-texto">
              <span class="pedido-numero">
                PEDIDO Nº ${numero}
              </span>
              <h3 class="pedido-titulo"></h3>
            </div>

            <div class="pedido-ilustracao" aria-hidden="true">
              <img
                src="${PASTA}pedido-${numero}.png"
                alt=""
                width="232"
                height="145"
                loading="${indice < 2 ? 'eager' : 'lazy'}"
                decoding="async">
            </div>

          </div>

          <div class="pedido-valor">
            ${valor}
          </div>

          <button
            type="button"
            class="deferir-pedido">

            DEFERIR PEDIDO

          </button>

        `;

        card.querySelector(
          '.pedido-titulo'
        ).textContent = pedido[0];

        card.querySelector('button').onclick =
          () => selecionarPedido(indice);

        lista.appendChild(card);

      });

    }

    dialog.showModal();
    dialog.scrollTop = 0;

    document.body.style.overflow = 'hidden';

  }

  function selecionarPedido(indice) {

    const pedido = PRESENTES[indice];

    const livre = pedido[1] === null;

    presenteSelecionado = indice;

    $('gift-number').textContent =
      'PEDIDO Nº ' +
      String(indice + 1).padStart(2, '0');

    $('gift-name').textContent = pedido[0];

    $('gift-free').hidden = !livre;

    $('gift-amount').hidden = livre;

    $('gift-amount').textContent = livre
      ? ''
      : moeda(pedido[1]);

    const campo = $('gift-value');

    campo.min = '0.01';
    campo.step = '0.01';
    campo.required = livre;
    campo.value = '';
    campo.placeholder = 'Digite o valor';

    const label = document.querySelector(
      'label[for="gift-value"]'
    );

    if (label) {
      label.textContent = 'Escolha qualquer valor';
    }

    $('gift-copy-status').textContent = '';

    $('gift-close-bottom').textContent =
      'VOLTAR E ESCOLHER OUTRO PEDIDO';

    $('gift-dialog').showModal();

    document.body.style.overflow = 'hidden';

  }

  $('gift-copy').onclick = async function () {

    const campo = $('gift-value');

    const status = $('gift-copy-status');

    if (
      presenteSelecionado === 15 &&
      (
        !campo.checkValidity() ||
        !Number.isFinite(campo.valueAsNumber) ||
        campo.valueAsNumber <= 0
      )
    ) {

      campo.reportValidity();

      status.textContent =
        'Informe um valor maior que zero.';

      return;

    }

    try {

      await navigator.clipboard.writeText(
        CONFIG_CONVITE.pix
      );

      status.textContent =
        'Chave PIX copiada! Abra seu banco e informe o valor escolhido.';

    } catch (_) {

      status.textContent =
        'Copie manualmente a chave PIX exibida acima.';

    }

  };

  $('gift-dialog').addEventListener(
    'close',
    () => {

      const catalogo = $('catalogo-presentes');

      if (catalogo && catalogo.open) {
        document.body.style.overflow = 'hidden';
      }

    }
  );

  adicionarControles = function (secao, pagina) {

    controlesOriginal(secao, pagina);

    if (pagina.tipo === 'presentes-novo') {

      botao(
        secao,
        'Escolha seu presente',
        [17, 54.5, 69, 7.4],
        abrirCatalogo
      );

    }

  };

  criarNavegacao = function () {

    const nav = navegacaoOriginal();

    const atalho = document.createElement(
      'button'
    );

    atalho.type = 'button';

    atalho.className = 'atalho-presentes';

    atalho.textContent = 'Presentes';

    atalho.onclick = e => {

      e.preventDefault();
      e.stopPropagation();

      abrirCatalogo();

    };

    nav.appendChild(atalho);

    return nav;

  };

})();
