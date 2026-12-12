'use strict';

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
// 1. FOTOGRAFIAS INDIVIDUAIS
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

// As fotos abaixo serão procuradas quando estiverem
// disponíveis no GitHub. Até lá, será exibida Sofia de beca.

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
// 2. PRESENTES E VALORES ORIGINAIS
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
// 3. INICIALIZAÇÃO
// ==========================================

const modalidade =
  document.documentElement.dataset.modalidade;

const token = (
  new URLSearchParams(location.search).get('token') || ''
).trim();

const root = document.getElementById('convite');

let dadosColacao = null;
let dadosTaisan = null;
let convidado = null;

let paginas = [];
let paginaAtual = 0;
let autorizado = false;
let ocupado = false;
let sequencia = 0;
let presenteSelecionado = null;

const $ = id => document.getElementById(id);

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

// ==========================================
// 4. COMUNICAÇÃO COM APPS SCRIPT
// ==========================================

function consultar(evento) {
  return new Promise((resolve, reject) => {
    const callback = 'conviteCallback' + (++sequencia);

    const script = document.createElement('script');

    let timer;

    function limpar() {
      clearTimeout(timer);
      script.remove();
      delete window[callback];
    }

    window[callback] = resposta => {
      limpar();
      resolve(resposta);
    };

    script.onerror = () => {
      limpar();
      reject(Error('Falha na conexão.'));
    };

    timer = setTimeout(() => {
      limpar();
      reject(Error('Tempo de conexão excedido.'));
    }, 15000);

    const url = new URL(CONFIG_CONVITE.endpoint);

    url.searchParams.set('token', token);
    url.searchParams.set('callback', callback);
    url.searchParams.set('_', Date.now());

    if (evento === 'taisan') {
      url.searchParams.set('evento', 'taisan');
    }

    script.src = url.toString();

    document.head.appendChild(script);
  });
}

// ==========================================
// 5. CARREGAMENTO DAS ARTES E FOTOS
// ==========================================

function candidatosArte(numero, pasta) {
  return [
    pasta + numero + '.png',
    pasta + numero + '.webp',
    pasta + numero + '.PNG',
    pasta + numero + '.jpg',
    pasta + numero + '.JPG'
  ];
}

function carregarImagem(img, caminhos, falha) {
  let indice = 0;

  function proxima() {
    if (indice >= caminhos.length) {
      img.onerror = null;

      if (falha) falha();

      return;
    }

    img.src = caminhos[indice++];
  }

  img.onerror = proxima;

  img.onload = () => {
    img.onerror = null;
  };

  proxima();
}

function caminhosFoto(nome) {
  const chave = normalizar(nome);
  const pasta = CONFIG_CONVITE.pastaFotos;

  const arquivos = [];

  if (FOTOS[chave]) {
    arquivos.push(pasta + FOTOS[chave]);
  }

  if (FOTOS_PENDENTES[chave]) {
    const base = FOTOS_PENDENTES[chave];

    ['.JPG', '.jpg', '.jpeg', '.png', '.webp'].forEach(ext => {
      arquivos.push(pasta + base + ext);
    });
  }

  arquivos.push(
    pasta + CONFIG_CONVITE.fotoPadrao,
    pasta + 'sofia-beca.jpg'
  );

  return [...new Set(arquivos)];
}

// ==========================================
// 6. ORDEM DAS PÁGINAS
// ==========================================

function montarPaginas() {
  const dia21 = convidado.data === '21/01/2027';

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
// 7. BOTÕES TRANSPARENTES
// ==========================================

function posicionar(el, x, y, largura, altura) {
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.style.width = largura + '%';
  el.style.height = altura + '%';
}

function botao(secao, nome, area, acao) {
  const b = document.createElement('button');

  b.className = 'hot';
  b.type = 'button';

  b.setAttribute('aria-label', nome);

  posicionar(b, ...area);

  b.addEventListener('click', e => {
    e.stopPropagation();
    acao();
  });

  secao.appendChild(b);

  return b;
}

function localizacao(secao, url, area) {
  const a = document.createElement('a');

  a.className = 'hot';

  const destino = new URL(url);

  if (destino.protocol !== 'https:') return;

  a.href = destino.href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';

  a.setAttribute('aria-label', 'Ver localização');

  posicionar(a, ...area);

  a.addEventListener('click', e => {
    e.stopPropagation();
  });

  secao.appendChild(a);
}

// ==========================================
// 8. STATUS DAS CONFIRMAÇÕES
// ==========================================

function botaoConfirmacao(secao, evento, area) {
  const dados = evento === 'taisan'
    ? dadosTaisan
    : dadosColacao;

  if (!dados) return;

  if (dados.podeConfirmar && dados.situacao === 'Pendente') {
    botao(
      secao,
      'Confirmar presença',
      area,
      () => abrirConfirmacao(evento)
    );

    return;
  }

  const status = document.createElement('div');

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
// 9. RENDERIZAÇÃO DAS PÁGINAS
// ==========================================

function mostrarPagina(indice) {
  if (!autorizado) return;

  if (indice < 0 || indice >= paginas.length) return;

  paginaAtual = indice;

  const pagina = paginas[indice];

  root.replaceChildren();

  const secao = document.createElement('section');

  secao.className = 'pagina entrada';

  const img = document.createElement('img');

  img.alt = pagina.tipo === 'foto'
    ? 'Fotografia de formatura'
    : 'Convite de formatura';

  img.draggable = false;

  secao.appendChild(img);
  root.appendChild(secao);

  if (pagina.tipo === 'foto') {
    secao.classList.add('fotografia');

    carregarImagem(
      img,
      caminhosFoto(convidado.nome),
      () => mostrarPagina(indice + 1)
    );

  } else {
    carregarImagem(
      img,
      candidatosArte(
        pagina.arte,
        CONFIG_CONVITE.pastaColacao
      ),
      () => {
        secao.remove();

        const aviso = document.createElement('p');

        aviso.className = 'aviso';

        aviso.textContent =
          'Não foi possível carregar a arte ' +
          pagina.arte + '. Verifique o nome do arquivo.';

        root.appendChild(aviso);
      }
    );
  }

  secao.addEventListener('click', e => {
    if (e.target.closest('button,a')) return;

    if (
      pagina.tipo === 'presentes-1' ||
      pagina.tipo === 'presentes-2'
    ) {
      const r = secao.getBoundingClientRect();

      const y = (e.clientY - r.top) / r.height * 100;

      // Toque fora da grade avança a página.
      if (y > 28 && y < 77) return;
    }

    mostrarPagina(indice + 1);
  });

  if (pagina.tipo === 'capa') {
    botao(
      secao,
      'Abrir convite',
      [30, 66, 40, 18],
      () => mostrarPagina(1)
    );
  }

  if (pagina.tipo === 'data-colacao') {
    localizacao(
      secao,
      dadosColacao.localizacao,
      [10, 63, 81, 8.5]
    );
  }

  if (pagina.tipo === 'rsvp-colacao') {
    botaoConfirmacao(
      secao,
      'colacao',
      [15, 58.4, 70, 6.3]
    );
  }

  if (pagina.tipo === 'local-taisan') {
    localizacao(
      secao,
      dadosTaisan.localizacao,
      [10, 61.7, 80, 7.5]
    );
  }

  if (pagina.tipo === 'rsvp-taisan') {
    botaoConfirmacao(
      secao,
      'taisan',
      [15, 69.8, 70, 6.5]
    );
  }

  if (pagina.tipo === 'presentes-1') {
    montarBotoesPresentes(secao, 1);
  }

  if (pagina.tipo === 'presentes-2') {
    montarBotoesPresentes(secao, 2);
  }

  window.scrollTo(0, 0);
}

// ==========================================
// 10. PRESENTES — 8 EM CADA PÁGINA
// ==========================================

function montarBotoesPresentes(secao, parte) {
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
      [xs[coluna], ys[linha], 40, 10.9],
      () => abrirPresente(numero - 1)
    );
  });
}

// ==========================================
// 11. POP-UP DOS PRESENTES
// ==========================================

function criarPopupPresentes() {
  const dialog = document.createElement('dialog');

  dialog.id = 'gift-dialog';

  dialog.innerHTML = `
    <button class="fechar" id="gift-close"
      type="button" aria-label="Fechar">✕</button>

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

      <input id="gift-value" type="number"
        min="50" step="0.01" value="50"
        inputmode="decimal">
    </div>

    <div class="gift-details">
      <small>BENEFICIÁRIA</small>
      ${CONFIG_CONVITE.beneficiaria}

      <small>INSTITUIÇÃO BANCÁRIA</small>
      ${CONFIG_CONVITE.banco}

      <small>CHAVE PIX ALEATÓRIA</small>

      <div id="gift-key">${CONFIG_CONVITE.pix}</div>

      <button type="button"
        class="botao-principal" id="gift-copy">
        COPIAR CHAVE PIX
      </button>

      <p id="gift-copy-status" role="status"></p>
    </div>

    <p>
      Confira o nome da beneficiária no aplicativo do
      banco antes de transferir. O pagamento é voluntário.
    </p>

    <button class="botao-secundario"
      type="button" id="gift-close-bottom">
      RECONSIDERAR PEDIDO
    </button>

    <hr>

    <p class="gift-sign">
      Nestes termos, agradeço o deferimento.<br>
      Dra. Sofia Souza
    </p>
  `;

  document.body.appendChild(dialog);

  $('gift-close').onclick = () => dialog.close();

  $('gift-close-bottom').onclick = () => dialog.close();

  $('gift-copy').onclick = copiarPix;

  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
  });
}

function abrirPresente(indice) {
  const presente = PRESENTES[indice];

  if (!presente) return;

  presenteSelecionado = indice;

  $('gift-number').textContent =
    'PEDIDO Nº ' + String(indice + 1).padStart(2, '0');

  $('gift-name').textContent = presente[0];

  const livre = presente[1] === null;

  $('gift-free').hidden = !livre;
  $('gift-amount').hidden = livre;

  $('gift-amount').textContent = livre
    ? ''
    : moeda(presente[1]);

  $('gift-value').value = '50';

  $('gift-copy-status').textContent = '';

  $('gift-dialog').showModal();

  document.body.style.overflow = 'hidden';
}

async function copiarPix() {
  const campo = $('gift-value');

  if (
    presenteSelecionado === 15 &&
    (!campo.checkValidity() ||
     !Number.isFinite(campo.valueAsNumber) ||
     campo.valueAsNumber < 50)
  ) {
    campo.reportValidity();

    $('gift-copy-status').textContent =
      'Informe um valor de pelo menos R$ 50,00.';

    return;
  }

  try {
    await navigator.clipboard.writeText(CONFIG_CONVITE.pix);

    $('gift-copy-status').textContent =
      'Chave Pix copiada! Abra seu aplicativo bancário para concluir.';

  } catch (erro) {
    const campo = document.createElement('textarea');

    campo.value = CONFIG_CONVITE.pix;
    campo.style.position = 'fixed';
    campo.style.opacity = '0';

    $('gift-dialog').appendChild(campo);

    campo.select();

    let copiado = false;

    try {
      copiado = document.execCommand('copy');
    } catch (_) {}

    campo.remove();

    if (copiado) {
      $('gift-copy-status').textContent = 'Chave Pix copiada!';
    } else {
      const range = document.createRange();

      range.selectNodeContents($('gift-key'));

      const selecao = window.getSelection();

      selecao.removeAllRanges();
      selecao.addRange(range);

      $('gift-copy-status').textContent =
        'Selecione e copie a chave manualmente.';
    }
  }
}

// ==========================================
// 12. POP-UP DE CONFIRMAÇÃO
// ==========================================

function criarPopupConfirmacao() {
  const dialog = document.createElement('dialog');

  dialog.id = 'rsvp-dialog';

  dialog.innerHTML = `
    <button type="button" class="fechar"
      id="rsvp-close" aria-label="Fechar">✕</button>

    <div class="monograma">SS</div>

    <h2 id="rsvp-heading"></h2>

    <p id="rsvp-nome" class="centralizado dourado"></p>

    <p id="rsvp-data" class="centralizado"></p>

    <form id="rsvp-form">

      <fieldset>
        <legend id="rsvp-pergunta"></legend>

        <label>
          <input type="radio" name="presenca"
            value="sim" required>
          Sim, estarei presente.
        </label>

        <label>
          <input type="radio" name="presenca"
            value="nao" required>
          Infelizmente, não poderei comparecer.
        </label>
      </fieldset>

      <div id="restricoes" hidden>
        <fieldset>

          <legend>
            Possui alguma alergia ou restrição alimentar?
          </legend>

          <label>
            <input type="radio" name="alergia" value="nao">
            Não.
          </label>

          <label>
            <input type="radio" name="alergia" value="mar">
            Sim, a peixes ou frutos do mar.
          </label>

          <label>
            <input type="radio" name="alergia" value="outra">
            Sim, outra restrição alimentar.
          </label>

          <label>
            <input type="radio" name="alergia" value="ambas">
            Sim, ambas.
          </label>

          <label>
            <input type="radio" name="alergia" value="privado">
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

      <p id="rsvp-feedback" role="status"></p>

      <button type="submit" class="botao-principal"
        id="rsvp-submit">
        REGISTRAR RESPOSTA
      </button>

    </form>
  `;

  document.body.appendChild(dialog);

  $('rsvp-close').onclick = () => {
    if (!ocupado) dialog.close();
  };

  dialog.addEventListener('cancel', e => {
    if (ocupado) e.preventDefault();
  });

  $('rsvp-form').addEventListener(
    'change',
    atualizarRestricoes
  );

  $('rsvp-form').addEventListener(
    'submit',
    registrarConfirmacao
  );
}

let eventoConfirmacao = 'colacao';

function abrirConfirmacao(evento) {
  if (!autorizado || ocupado) return;

  const dados = evento === 'taisan'
    ? dadosTaisan
    : dadosColacao;

  if (!dados || !dados.podeConfirmar) return;

  eventoConfirmacao = evento;

  const jantar = evento === 'taisan';

  $('rsvp-form').reset();

  $('rsvp-heading').textContent = jantar
    ? 'Confirmação do jantar'
    : 'Confirmação de presença';

  $('rsvp-nome').textContent = convidado.nome;

  $('rsvp-data').textContent =
    dados.data + ' · ' + dados.horario.replace(':', 'h');

  $('rsvp-pergunta').textContent = jantar
    ? 'Você estará presente no jantar?'
    : 'Você estará presente na colação de grau?';

  $('rsvp-feedback').textContent = '';

  atualizarRestricoes();

  $('rsvp-dialog').showModal();
}

function atualizarRestricoes() {
  const form = $('rsvp-form');

  const sim = form.elements.presenca.value === 'sim';

  const mostrar = eventoConfirmacao === 'taisan' && sim;

  $('restricoes').hidden = !mostrar;

  const detalhe = mostrar &&
    ['mar', 'outra', 'ambas'].includes(
      form.elements.alergia.value
    );

  $('detalhe-restricao').hidden = !detalhe;

  form.querySelectorAll('[name="alergia"]')
    .forEach(campo => {
      campo.disabled = !mostrar;
      campo.required = mostrar;
    });

  $('especificacao').required = detalhe;
  $('especificacao').disabled = !detalhe;
}

// ==========================================
// 13. REGISTRO DAS CONFIRMAÇÕES
// ==========================================

async function registrarConfirmacao(e) {
  e.preventDefault();

  if (ocupado) return;

  atualizarRestricoes();

  const form = $('rsvp-form');

  if (!form.reportValidity()) return;

  const jantar = eventoConfirmacao === 'taisan';

  const presenca = form.elements.presenca.value;

  const body = new URLSearchParams({
    acao: jantar ? 'confirmar_taisan' : 'confirmar',
    token,
    presenca
  });

  if (jantar && presenca === 'sim') {
    body.set('alergia', form.elements.alergia.value);

    if (!$('detalhe-restricao').hidden) {
      const especificacao =
        $('especificacao').value.trim();

      if (!especificacao) {
        $('rsvp-feedback').textContent =
          'Especifique sua restrição alimentar.';

        return;
      }

      body.set('especificacao', especificacao);
    }
  }

  ocupado = true;

  $('rsvp-submit').disabled = true;
  $('rsvp-close').disabled = true;

  $('rsvp-feedback').textContent =
    'Registrando sua resposta…';

  try {
    const antes = await consultar(eventoConfirmacao);

    if (!antes || !antes.ok) {
      throw Error('Convite indisponível.');
    }

    if (antes.situacao === 'Pendente' && antes.podeConfirmar) {
      fetch(CONFIG_CONVITE.endpoint, {
        method: 'POST',
        mode: 'no-cors',
        credentials: 'omit',
        body
      }).catch(() => null);
    }

    let resultado = antes;

    // Confere se a resposta foi realmente registrada
    // na planilha, sem assumir sucesso pelo POST.

    for (let i = 0; i < 8; i++) {
      if (resultado.situacao !== 'Pendente') break;

      await new Promise(resolve => setTimeout(resolve, 1800));

      try {
        const consulta = await consultar(eventoConfirmacao);

        if (consulta && consulta.ok) {
          resultado = consulta;
        }
      } catch (_) {}
    }

    if (resultado.situacao === 'Pendente') {
      $('rsvp-feedback').textContent = resultado.prazoEncerrado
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

    mostrarPagina(paginaAtual);

  } catch (erro) {
    $('rsvp-feedback').textContent =
      'Não foi possível registrar a resposta. Tente novamente.';

  } finally {
    ocupado = false;

    $('rsvp-submit').disabled = false;
    $('rsvp-close').disabled = false;
  }
}

// ==========================================
// 14. NAVEGAÇÃO
// ==========================================

let toqueX = 0;
let toqueY = 0;

root.addEventListener('touchstart', e => {
  toqueX = e.changedTouches[0].screenX;
  toqueY = e.changedTouches[0].screenY;
}, { passive: true });

root.addEventListener('touchend', e => {
  if (!autorizado || e.target.closest('button,a')) return;

  const dx = e.changedTouches[0].screenX - toqueX;
  const dy = e.changedTouches[0].screenY - toqueY;

  if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
    mostrarPagina(paginaAtual + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

document.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  if (e.target.closest('button,a,input,textarea')) return;

  if (e.key === 'ArrowRight') {
    mostrarPagina(paginaAtual + 1);
  }

  if (e.key === 'ArrowLeft') {
    mostrarPagina(paginaAtual - 1);
  }
});

// ==========================================
// 15. VALIDAÇÃO DO CONVITE
// ==========================================

function mostrarAviso(texto, tentarNovamente) {
  root.replaceChildren();

  const capa = document.createElement('section');

  capa.className = 'pagina';

  const img = document.createElement('img');

  img.alt = 'Formatura Sofia Souza';

  capa.appendChild(img);
  root.appendChild(capa);

  carregarImagem(
    img,
    candidatosArte(1, CONFIG_CONVITE.pastaColacao)
  );

  const aviso = document.createElement('div');

  aviso.className = 'aviso';

  const p = document.createElement('p');

  p.textContent = texto;

  aviso.appendChild(p);

  if (tentarNovamente) {
    const b = document.createElement('button');

    b.textContent = 'Tentar novamente';
    b.onclick = iniciar;

    aviso.appendChild(b);
  }

  root.appendChild(aviso);
}

async function iniciar() {
  autorizado = false;

  dadosColacao = null;
  dadosTaisan = null;
  convidado = null;

  if (!tokenValido()) {
    mostrarAviso(
      'Utilize o link individual recebido para acessar seu convite.',
      false
    );

    return;
  }

  mostrarAviso('Validando seu convite…', false);

  try {
    if (modalidade === 'taisan') {
      dadosTaisan = await consultar('taisan');

      if (
        !dadosTaisan ||
        !dadosTaisan.ok ||
        dadosTaisan.grupo !== 'Somente Taisan'
      ) {
        mostrarAviso('Convite inválido ou indisponível.', false);
        return;
      }

      convidado = dadosTaisan;

    } else {
      dadosColacao = await consultar('colacao');

      if (!dadosColacao || !dadosColacao.ok) {
        mostrarAviso('Convite inválido ou indisponível.', false);
        return;
      }

      convidado = dadosColacao;

      // Somente quem está autorizado verá as páginas do jantar.

      if (dadosColacao.temTaisan === true) {
        const jantar = await consultar('taisan');

        if (
          !jantar ||
          !jantar.ok ||
          normalizar(jantar.nome) !== normalizar(convidado.nome)
        ) {
          throw Error('Falha ao consultar o jantar.');
        }

        dadosTaisan = jantar;
      }
    }

    autorizado = true;

    montarPaginas();
    mostrarPagina(0);

  } catch (erro) {
    mostrarAviso(
      'Não foi possível validar o convite. Verifique sua conexão.',
      true
    );
  }
}

// ==========================================
// 16. INÍCIO
// ==========================================

criarPopupPresentes();
criarPopupConfirmacao();
iniciar();
