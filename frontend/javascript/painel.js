import { exigirPerfil, sair } from './firebase.js';
import { API, nomesUrgencia, formatarNumero, formatarData, criarSituacao, preencherLinhaSituacao, preencherHistorico } from './comum.js';

const nomeUsuario = document.getElementById('nome-usuario');
const textoFila = document.getElementById('texto-fila');

const formFiltros = document.getElementById('form-filtros');
const filtroBusca = document.getElementById('filtro-busca');
const filtroSituacao = document.getElementById('filtro-situacao');
const filtroArea = document.getElementById('filtro-area');

const mensagemFila = document.getElementById('mensagem-fila');
const filaVazia = document.getElementById('fila-vazia');
const tabelaFila = document.getElementById('tabela-fila');
const linhasFila = document.getElementById('linhas-fila');

const detalheCaso = document.getElementById('detalhe-caso');
const detalheVazio = document.getElementById('detalhe-vazio');
const detalheConteudo = document.getElementById('detalhe-conteudo');

let uid = '';
let casoAberto = null;

function mostrarAviso(elemento, texto) {
  elemento.textContent = texto;
  elemento.hidden = false;
}

function iniciarPagina(usuario, usuarioFirebase) {
  uid = usuarioFirebase.uid;
  nomeUsuario.textContent = usuario.nome;
  carregarAreas();
  carregarFila();
}

// O que está sem responsável vem primeiro na leitura da tela (Design.md, seção 6)
function escreverResumo(casos) {
  const semResponsavel = casos.filter(caso => !caso.responsavel && caso.status !== 'encerrada').length;

  if (casos.length === 0) {
    textoFila.textContent = 'Nada nesta lista. Mude os filtros para ver outras solicitações.';
  } else if (semResponsavel === 1) {
    textoFila.textContent = 'Uma solicitação desta lista está sem responsável. A fila segue a urgência e a ordem de chegada.';
  } else if (semResponsavel > 1) {
    textoFila.textContent = semResponsavel + ' solicitações desta lista estão sem responsável. A fila segue a urgência e a ordem de chegada.';
  } else {
    textoFila.textContent = 'Todas as solicitações desta lista já têm responsável.';
  }
}

function criarLinha(caso) {
  const linha = document.createElement('tr');
  linha.dataset.id = caso.id;

  const numero = document.createElement('td');
  numero.textContent = formatarNumero(caso.id);

  const assunto = document.createElement('th');
  assunto.scope = 'row';
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'link-caso';
  botao.textContent = caso.titulo;
  const info = document.createElement('span');
  info.className = 'info-caso';
  info.textContent = caso.cliente + ', chegou em ' + formatarData(caso.criado_em);
  botao.appendChild(info);
  botao.addEventListener('click', function () {
    abrirCaso(caso.id, true);
  });
  assunto.appendChild(botao);

  const area = document.createElement('td');
  area.textContent = caso.area;

  const urgencia = document.createElement('td');
  const textoUrgencia = document.createElement('span');
  textoUrgencia.className = 'urgencia-' + caso.urgencia;
  textoUrgencia.textContent = nomesUrgencia[caso.urgencia];
  urgencia.appendChild(textoUrgencia);

  const situacao = document.createElement('td');
  situacao.appendChild(criarSituacao(caso.status, false));

  const responsavel = document.createElement('td');
  if (caso.responsavel) {
    responsavel.textContent = caso.responsavel;
  } else {
    responsavel.textContent = 'Sem responsável';
    responsavel.className = 'sem-responsavel';
  }

  linha.append(numero, assunto, area, urgencia, situacao, responsavel);
  return linha;
}

function mostrarFila(casos) {
  escreverResumo(casos);
  linhasFila.innerHTML = '';
  filaVazia.hidden = casos.length > 0;
  tabelaFila.hidden = casos.length === 0;
  casos.forEach(caso => linhasFila.appendChild(criarLinha(caso)));
}

// Cada filtro vai na URL; a busca passa por encodeURIComponent por causa de acentos e espaços
function carregarFila() {
  const urgencia = formFiltros.querySelector('input[name="urgencia"]:checked').value;
  const endereco = API + 'solicitacoes.php?uid=' + uid +
    '&status=' + filtroSituacao.value +
    '&area_id=' + filtroArea.value +
    '&urgencia=' + urgencia +
    '&q=' + encodeURIComponent(filtroBusca.value.trim());

  mensagemFila.hidden = true;

  fetch(endereco)
    .then(resp => resp.json())
    .then(casos => {
      if (casos.erro) {
        mostrarAviso(mensagemFila, casos.erro);
        return;
      }
      mostrarFila(casos);

      // Mantém o caso que estava aberto; na primeira vez, abre o primeiro da fila
      const id = casoAberto || (casos[0] ? casos[0].id : null);
      if (id) {
        abrirCaso(id, false);
      }
    })
    .catch(() => mostrarAviso(mensagemFila, 'Sem conexão com o servidor. Tente de novo.'));
}

function marcarSelecionada(id) {
  linhasFila.querySelectorAll('tr').forEach(linha => {
    linha.classList.toggle('selecionada', linha.dataset.id == id);
  });
}

function mostrarDetalhe(caso) {
  document.getElementById('detalhe-numero').textContent = 'Solicitação nº ' + formatarNumero(caso.id);
  document.getElementById('detalhe-titulo').textContent = caso.titulo;
  document.getElementById('detalhe-meta').textContent = caso.area + ', aberta em ' + formatarData(caso.criado_em);
  preencherLinhaSituacao(document.getElementById('detalhe-linha'), caso.status);

  let cliente = caso.cliente;
  if (caso.telefone) {
    cliente = cliente + ', telefone ' + caso.telefone;
  }
  document.getElementById('detalhe-cliente').textContent = cliente;
  document.getElementById('detalhe-urgencia').textContent = nomesUrgencia[caso.urgencia];

  const situacao = document.getElementById('detalhe-situacao');
  situacao.innerHTML = '';
  situacao.appendChild(criarSituacao(caso.status, false));

  document.getElementById('detalhe-proximo').textContent = caso.proximo_passo || 'Ainda não definido.';
  document.getElementById('detalhe-responsavel').textContent = caso.responsavel || 'Sem responsável';
  document.getElementById('detalhe-relato').textContent = caso.descricao;
  preencherHistorico(document.getElementById('detalhe-historico'), caso, false);

  detalheVazio.hidden = true;
  detalheConteudo.hidden = false;
}

function abrirCaso(id, rolarAteDetalhe) {
  fetch(API + 'solicitacao.php?uid=' + uid + '&id=' + id)
    .then(resp => resp.json())
    .then(caso => {
      if (caso.erro) {
        mostrarAviso(mensagemFila, caso.erro);
        return;
      }
      casoAberto = caso.id;
      mostrarDetalhe(caso);
      marcarSelecionada(caso.id);

      // No celular o detalhe fica abaixo da tabela
      if (rolarAteDetalhe && window.innerWidth < 900) {
        detalheCaso.scrollIntoView();
      }
    })
    .catch(() => mostrarAviso(mensagemFila, 'Sem conexão com o servidor. Tente de novo.'));
}

function carregarAreas() {
  fetch(API + 'areas.php')
    .then(resp => resp.json())
    .then(areas => {
      areas.forEach(area => {
        const opcao = document.createElement('option');
        opcao.value = area.id;
        opcao.textContent = area.nome;
        filtroArea.appendChild(opcao);
      });
    });
}

// Selects e botões de urgência filtram assim que mudam; a busca filtra no Enter ou em "Pesquisar"
formFiltros.addEventListener('change', function (evento) {
  if (evento.target !== filtroBusca) {
    carregarFila();
  }
});

formFiltros.addEventListener('submit', function (evento) {
  evento.preventDefault();
  carregarFila();
});

document.getElementById('botao-sair').addEventListener('click', sair);

exigirPerfil('atendente', iniciarPagina);
