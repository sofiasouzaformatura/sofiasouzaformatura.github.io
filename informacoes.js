
 
// ==========================================
// FORMATURA — SOFIA SOUZA
// CORREÇÃO EXCLUSIVA DO SOMENTE TAISAN
// ==========================================

(function () {

  const montarAnterior = montarPaginas;
  const caminhosAnteriores = caminhosArte;
  const navegacaoAnterior = atualizarNavegacao;

  // ========================================
  // 1. PASTA CORRETA DAS IMAGENS
  // ========================================

  caminhosArte = function (numero) {

    if (modalidade !== 'taisan') {

      return caminhosAnteriores(numero);

    }

    const pasta = 'somente-taisan/';

    return [

      pasta + numero + '.webp',
      pasta + numero + '.png',
      pasta + numero + '.PNG',
      pasta + numero + '.jpg',
      pasta + numero + '.JPG'

    ];

  };

  // ========================================
  // 2. ORDEM CORRETA DO SOMENTE TAISAN
  // ========================================

  montarPaginas = function () {

    montarAnterior();

    if (modalidade !== 'taisan') return;

    const dia21 =
      convidado.data === '21/01/2027';

    paginas = [

      { tipo: 'capa', arte: 1 },

      { tipo: 'foto' },

      { tipo: 'mensagem', arte: 2 },

      { tipo: 'cortesia', arte: 6 },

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

  };

  // ========================================
  // 3. ATALHO PARA DATA E LOCALIZAÇÃO
  // ========================================

  atualizarNavegacao = function () {

    navegacaoAnterior();

    if (

      modalidade !== 'taisan' ||

      !navegacao

    ) return;

    const atalho = navegacao.querySelector(
      '#nav-informacoes'
    );

    if (!atalho) return;

    atalho.hidden =

      paginaAtual === 0 ||

      paginaAtual >= paginas.length - 2;

  };

  // Pré-carrega as primeiras artes corretas.

  if (modalidade === 'taisan') {

    resolverImagem(
      caminhosArte(1),
      'high'
    ).catch(() => null);

    resolverImagem(
      caminhosArte(2),
      'high'
    ).catch(() => null);

  }

})();

// ==========================================
// SOMENTE TAISAN — NOVA ARTE DA PÁGINA 4
// ==========================================

(function () {

  const montarAnterior = montarPaginas;
  const caminhosAnteriores = caminhosArte;

  montarPaginas = function () {

    montarAnterior();

    if (modalidade !== 'taisan') return;

    paginas[3] = {

      tipo: 'cortesia',

      arte: 'jantar-informacoes'

    };

  };

  caminhosArte = function (numero) {

    if (numero === 'jantar-informacoes') {

      return [

        'colacao-taisan/jantar-informacoes.webp'

      ];

    }

    return caminhosAnteriores(numero);

  };

})();
