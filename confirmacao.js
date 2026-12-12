'use strict';

// ==========================================
// FORMATURA — SOFIA SOUZA
// MÓDULO DE CONFIRMAÇÃO RÁPIDA
// ==========================================

(function () {

  const formulario = document.getElementById('rsvp-form');
  const dialog = document.getElementById('rsvp-dialog');

  if (!formulario || !dialog) return;

  // Remove exclusivamente o envio anterior.
  // As demais funções do convite são preservadas.

  formulario.removeEventListener(
    'submit',
    registrarConfirmacao
  );

  formulario.addEventListener(
    'submit',
    registrarRespostaRapida
  );

  // ========================================
  // 1. ESTILO DA MENSAGEM DE SUCESSO
  // ========================================

  const estilo = document.createElement('style');

  estilo.textContent = `

    #rsvp-sucesso {
      text-align: center;
      padding: 12px 0 4px;
    }

    #rsvp-sucesso[hidden] {
      display: none !important;
    }

    .confirmacao-icone {
      width: 62px;
      height: 62px;

      margin: 14px auto 24px;

      display: grid;
      place-items: center;

      border: 1px solid #bfa16b;
      border-radius: 50%;

      color: #d5ad70;

      background: radial-gradient(
        circle,
        rgba(213,173,112,.09),
        transparent 75%
      );
    }

    .confirmacao-icone svg {
      width: 29px;
      height: 29px;
    }

    #rsvp-sucesso h3 {
      font-family: Georgia, serif;

      color: #d5ad70;

      font-size: 23px;
      font-weight: normal;

      margin: 0 0 14px;
    }

    #rsvp-sucesso p {
      color: #f2e6d2;

      font-size: 15px;
      line-height: 1.7;

      margin: 12px 0 24px;
    }

    #rsvp-sucesso .botao-principal {
      margin-top: 8px;
      letter-spacing: 1px;
      font-size: 12px;
    }

    #rsvp-sucesso:not([hidden]) {
      animation:
        revelarConfirmacao 350ms ease both;
    }

    @keyframes revelarConfirmacao {

      from {
        opacity: 0;
        transform: translateY(5px);
      }

      to {
        opacity: 1;
        transform: translateY(0);
      }

    }

    #rsvp-submit.enviando {
      cursor: wait;
      opacity: .8;
    }

    #rsvp-feedback.registrando {
      text-align: center;
      font-style: italic;
      color: #d5ad70;
    }

    #rsvp-feedback.registrando::after {
      content: '';

      display: block;

      width: 45%;
      height: 1px;

      margin: 12px auto;

      background: linear-gradient(
        90deg,
        transparent,
        #d5ad70,
        transparent
      );

      animation:
        luzRegistro 1.2s ease-in-out infinite;
    }

    @keyframes luzRegistro {

      0%, 100% {
        opacity: .3;
        transform: scaleX(.8);
      }

      50% {
        opacity: 1;
        transform: scaleX(1.2);
      }

    }

    @media (prefers-reduced-motion: reduce) {

      #rsvp-sucesso,
      #rsvp-feedback.registrando::after {
        animation: none !important;
      }

    }

  `;

  document.head.appendChild(estilo);

  // ========================================
  // 2. PAINEL DE CONFIRMAÇÃO
  // ========================================

  const painel = document.createElement('section');

  painel.id = 'rsvp-sucesso';
  painel.hidden = true;

  painel.setAttribute('role', 'status');
  painel.setAttribute('aria-live', 'polite');

  painel.innerHTML = `

    <div class="confirmacao-icone">

      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.4"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true">

        <path d="M5 12.5l4.5 4.5L19 7"/>

      </svg>

    </div>

    <h3 id="rsvp-sucesso-titulo"></h3>

    <p id="rsvp-sucesso-texto"></p>

    <button
      type="button"
      class="botao-principal"
      id="rsvp-continuar">

      CONTINUAR

    </button>

  `;

  dialog.appendChild(painel);

  document.getElementById(
    'rsvp-continuar'
  ).onclick = function () {

    dialog.close();

  };

  // Restaura o formulário quando o popup fecha.

  dialog.addEventListener('close', function () {

    painel.hidden = true;

    formulario.hidden = false;

    document.getElementById(
      'rsvp-heading'
    ).hidden = false;

    document.getElementById(
      'rsvp-data'
    ).hidden = false;

    const feedback =
      document.getElementById('rsvp-feedback');

    feedback.textContent = '';

    feedback.classList.remove('registrando');

  });

  // ========================================
  // 3. ENVIO DIRETO AO APPS SCRIPT
  // ========================================

  async function enviarResposta(body, modo) {

    const controle = new AbortController();

    const timer = setTimeout(function () {

      controle.abort();

    }, 18000);

    try {

      const resposta = await fetch(
        CONFIG_CONVITE.endpoint,
        {
          method: 'POST',
          mode: modo,
          credentials: 'omit',
          redirect: 'follow',
          cache: 'no-store',
          body: body,
          signal: controle.signal
        }
      );

      if (resposta.type === 'opaque') {

        return null;

      }

      if (!resposta.ok) {

        throw Error('Resposta indisponível.');

      }

      const resultado = await resposta.json();

      if (
        !resultado ||
        typeof resultado.ok !== 'boolean'
      ) {

        throw Error('Resposta inválida.');

      }

      return resultado;

    } finally {

      clearTimeout(timer);

    }

  }

  // ========================================
  // 4. VERIFICAÇÃO AUXILIAR
  // ========================================

  async function verificarResposta(evento) {

    try {

      const resultado = await consultar(evento);

      if (resultado && resultado.ok) {

        return resultado;

      }

    } catch (_) {}

    return null;

  }

  function respostaRegistrada(resultado) {

    return Boolean(
      resultado &&
      resultado.ok &&
      [
        'Confirmado',
        'Não comparecerá'
      ].includes(resultado.situacao)
    );

  }

  // ========================================
  // 5. COMUNICAÇÃO OTIMIZADA
  // ========================================

  async function registrarNoServidor(
    body,
    evento
  ) {

    // Primeira tentativa:
    // registro com retorno direto do servidor.

    try {

      const direto =
        await enviarResposta(body, 'cors');

      if (direto) {

        return direto;

      }

    } catch (_) {

      // Alguns navegadores podem impedir a
      // leitura da resposta entre domínios.
      //
      // A gravação pode ter ocorrido.
      // Verifica antes de reenviar.

    }

    const verificado =
      await verificarResposta(evento);

    if (respostaRegistrada(verificado)) {

      return verificado;

    }

    if (
      verificado &&
      verificado.prazoEncerrado
    ) {

      return {

        ok: false,

        mensagem:
          'O prazo de confirmação foi encerrado.'

      };

    }

    // Se não foi possível verificar, não
    // apresenta sucesso sem comprovação.

    if (!verificado) {

      return {

        ok: false,

        mensagem:
          'Não foi possível verificar sua resposta. Tente novamente.'

      };

    }

    // Compatibilidade com o método anterior,
    // caso a primeira tentativa não tenha
    // registrado a resposta.

    try {

      await enviarResposta(body, 'no-cors');

    } catch (_) {}

    // Primeira verificação imediata.
    // As esperas seguintes só acontecem
    // se o registro ainda estiver pendente.

    const intervalos = [

      0,
      300,
      700

    ];

    for (const intervalo of intervalos) {

      if (intervalo > 0) {

        await aguardar(intervalo);

      }

      const resultado =
        await verificarResposta(evento);

      if (respostaRegistrada(resultado)) {

        return resultado;

      }

      if (
        resultado &&
        resultado.prazoEncerrado
      ) {

        return {

          ok: false,

          mensagem:
            'O prazo de confirmação foi encerrado.'

        };

      }

    }

    return {

      ok: false,

      mensagem:
        'Não foi possível verificar o registro. Tente novamente.'

    };

  }

  // ========================================
  // 6. ATUALIZAÇÃO DAS PÁGINAS
  // ========================================

  function atualizarRespostaLocal(
    evento,
    resultado
  ) {

    if (evento === 'taisan') {

      dadosTaisan = {

        ...dadosTaisan,

        ...resultado,

        situacao: resultado.situacao,

        podeConfirmar: false

      };

    } else {

      dadosColacao = {

        ...dadosColacao,

        ...resultado,

        situacao: resultado.situacao,

        podeConfirmar: false

      };

    }

    // Mantém as páginas de confirmação
    // sincronizadas com a resposta registrada.

    paginas.forEach(function (_, indice) {

      atualizarControlesPagina(indice);

    });

  }

  // ========================================
  // 7. MENSAGEM DE SUCESSO
  // ========================================

  function mostrarSucesso(
    resultado,
    evento,
    presenca
  ) {

    const confirmou =
      resultado.situacao === 'Confirmado';

    const esperado = presenca === 'sim'
      ? 'Confirmado'
      : 'Não comparecerá';

    const respostaDiferente =
      resultado.situacao !== esperado;

    const titulo = document.getElementById(
      'rsvp-sucesso-titulo'
    );

    const texto = document.getElementById(
      'rsvp-sucesso-texto'
    );

    const eventoNome = evento === 'taisan'
      ? 'jantar de formatura'
      : 'colação de grau';

    if (respostaDiferente) {

      titulo.textContent =
        'Resposta já registrada';

      texto.textContent = confirmou

        ? 'Já consta uma confirmação de presença para este evento.'

        : 'Já consta uma resposta informando que você não poderá comparecer.';

    } else if (confirmou) {

      titulo.textContent =
        'Presença confirmada!';

      texto.textContent =
        'Sua presença no ' +
        (evento === 'taisan'
          ? eventoNome
          : 'evento de ' + eventoNome) +
        ' foi registrada com sucesso. Será um prazer compartilhar esse momento com você.';

    } else {

      titulo.textContent =
        'Resposta registrada!';

      texto.textContent =
        'Agradeço pelo carinho e por ter respondido ao meu convite.';

    }

    formulario.hidden = true;

    document.getElementById(
      'rsvp-heading'
    ).hidden = true;

    document.getElementById(
      'rsvp-data'
    ).hidden = true;

    painel.hidden = false;

    document.getElementById(
      'rsvp-continuar'
    ).focus();

  }

  // ========================================
  // 8. REGISTRO DA RESPOSTA
  // ========================================

  async function registrarRespostaRapida(e) {

    e.preventDefault();

    if (ocupado) return;

    atualizarRestricoes();

    if (!formulario.reportValidity()) {

      return;

    }

    const evento = eventoConfirmacao;

    const jantar = evento === 'taisan';

    const presenca =
      formulario.elements.presenca.value;

    const feedback =
      document.getElementById('rsvp-feedback');

    const enviar =
      document.getElementById('rsvp-submit');

    const fechar =
      document.getElementById('rsvp-close');

    // Mesmos parâmetros já utilizados
    // pelo Apps Script aprovado.

    const body = new URLSearchParams({

      acao: jantar

        ? 'confirmar_taisan'

        : 'confirmar',

      token: token,

      presenca: presenca

    });

    // ======================================
    // RESTRIÇÕES ALIMENTARES
    // ======================================

    if (jantar && presenca === 'sim') {

      body.set(

        'alergia',

        formulario.elements.alergia.value

      );

      if (
        !document.getElementById(
          'detalhe-restricao'
        ).hidden
      ) {

        const especificacao =
          document.getElementById(
            'especificacao'
          ).value.trim();

        if (!especificacao) {

          feedback.textContent =
            'Especifique sua restrição alimentar.';

          return;

        }

        body.set(

          'especificacao',

          especificacao

        );

      }

    }

    // ======================================
    // RESPOSTA VISUAL IMEDIATA AO TOQUE
    // ======================================

    ocupado = true;

    enviar.disabled = true;

    fechar.disabled = true;

    enviar.classList.add('enviando');

    enviar.textContent =
      'REGISTRANDO...';

    feedback.classList.add('registrando');

    feedback.textContent =
      'Registrando sua resposta...';

    try {

      // Não realiza consulta prévia.
      // A validação permanece no Apps Script.

      const resultado =
        await registrarNoServidor(

          body,

          evento

        );

      if (!resultado || !resultado.ok) {

        feedback.classList.remove(
          'registrando'
        );

        feedback.textContent =

          resultado && resultado.mensagem

            ? resultado.mensagem

            : 'Não foi possível registrar. Tente novamente.';

        return;

      }

      if (!respostaRegistrada(resultado)) {

        feedback.classList.remove(
          'registrando'
        );

        feedback.textContent =
          'Não foi possível verificar sua resposta.';

        return;

      }

      // O sucesso somente aparece quando
      // existe confirmação real do servidor.

      atualizarRespostaLocal(

        evento,

        resultado

      );

      feedback.textContent = '';

      mostrarSucesso(

        resultado,

        evento,

        presenca

      );

    } catch (erro) {

      console.error(erro);

      feedback.classList.remove(
        'registrando'
      );

      feedback.textContent =
        'Não foi possível registrar sua resposta. Tente novamente.';

    } finally {

      ocupado = false;

      enviar.disabled = false;

      fechar.disabled = false;

      enviar.classList.remove(
        'enviando'
      );

      feedback.classList.remove(
        'registrando'
      );

      enviar.textContent =
        'REGISTRAR RESPOSTA';

    }

  }

})();
