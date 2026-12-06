import { exigirPerfil, sair } from './firebase.js';
import { API, nomesUrgencia, nomeSituacao, formatarNumero, formatarData, criarSituacao, preencherLinhaSituacao, preencherHistorico } from './comum.js';
import { ouvirConversa, enviarMensagem } from './conversa.js';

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

const formStatus = document.getElementById('form-status');
const avisoResponsavel = document.getElementById('aviso-responsavel');
const campoStatus = document.getElementById('campo-status');
const campoProximo = document.getElementById('campo-proximo');
const campoObservacao = document.getElementById('campo-observacao');
const mensagemStatus = document.getElementById('mensagem-status');
const sucessoStatus = document.getElementById('sucesso-status');
const botaoStatus = document.getElementById('botao-status');

const listaChat = document.getElementById('chat-mensagens');
const formChat = document.getElementById('form-chat');
const campoChat = document.getElementById('campo-chat');
const mensagemChat = document.getElementById('mensagem-chat');
const botaoChat = document.getElementById('botao-chat');

let uid = '';
let atendenteId = 0;
let nomeAtendente = '';
let casoAberto = null;
let statusDoCaso = '';

function mostrarAviso(elemento, texto) {
  elemento.textContent = texto;
  elemento.hidden = false;
}

function iniciarPagina(usuario, usuarioFirebase) {
  uid = usuarioFirebase.uid;
  atendenteId = usuario.id;
  nomeAtendente = usuario.nome;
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
    mensagemStatus.hidden = true;
    sucessoStatus.hidden = true;
    abrirCaso(caso.id, true);
  });
  assunto.appendChild(botao);

  const area = document.createElement('td');
  area.className = 'coluna-opcional';
  area.textContent = caso.area;

  const urgencia = document.createElement('td');
  const textoUrgencia = document.createElement('span');
  textoUrgencia.className = 'urgencia-' + caso.urgencia;
  textoUrgencia.textContent = nomesUrgencia[caso.urgencia];
  urgencia.appendChild(textoUrgencia);

  const situacao = document.createElement('td');
  situacao.appendChild(criarSituacao(caso.status, false));

  const responsavel = document.createElement('td');
  responsavel.className = 'coluna-opcional';
  if (caso.responsavel) {
    responsavel.textContent = caso.responsavel;
  } else {
    responsavel.textContent = 'Sem responsável';
    responsavel.classList.add('sem-responsavel');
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

  document.getElementById('detalhe-cliente').textContent = caso.cliente;
  document.getElementById('detalhe-telefone').textContent = caso.telefone || 'Não informado';
  document.getElementById('detalhe-urgencia').textContent = nomesUrgencia[caso.urgencia];

  const situacao = document.getElementById('detalhe-situacao');
  situacao.innerHTML = '';
  situacao.appendChild(criarSituacao(caso.status, false));

  document.getElementById('detalhe-proximo').textContent = caso.proximo_passo || 'Ainda não definido.';
  document.getElementById('detalhe-responsavel').textContent = caso.responsavel || 'Sem responsável';
  document.getElementById('detalhe-relato').textContent = caso.descricao;
  preencherHistorico(document.getElementById('detalhe-historico'), caso, false);
  preencherFormStatus(caso);
  ouvirConversa(caso.id, caso.cliente_uid, listaChat);

  detalheVazio.hidden = true;
  detalheConteudo.hidden = false;
}

// O formulário começa com a situação e o próximo passo atuais; quem salva vira o responsável
function preencherFormStatus(caso) {
  statusDoCaso = caso.status;
  campoStatus.value = caso.status;
  campoProximo.value = caso.proximo_passo || '';
  campoObservacao.value = '';

  if (caso.responsavel_id == atendenteId) {
    avisoResponsavel.textContent = 'Este caso já está com você.';
    botaoStatus.textContent = 'Salvar';
  } else if (caso.responsavel) {
    avisoResponsavel.textContent = 'Hoje o caso está com ' + caso.responsavel + '. Ao salvar, ele passa para você.';
    botaoStatus.textContent = 'Assumir e salvar';
  } else {
    avisoResponsavel.textContent = 'Ao salvar, o caso passa para você.';
    botaoStatus.textContent = 'Assumir e salvar';
  }
}

// Aviso automático no chat: o MySQL guarda a situação, o Firestore leva o aviso na hora ao cliente
function avisarNoChat(id, statusNovo, proximoPasso) {
  let texto = 'Sua solicitação nº ' + formatarNumero(id) + ' passou para ' + nomeSituacao(statusNovo, true) + '.';
  if (proximoPasso) {
    texto = texto + ' Próximo passo: ' + proximoPasso;
  }

  enviarMensagem(id, uid, nomeAtendente, texto)
    .catch(() => mostrarAviso(mensagemStatus, 'A situação foi salva, mas o aviso no chat não foi enviado.'));
}

function enviarNoChat(evento) {
  evento.preventDefault();
  mensagemChat.hidden = true;
  const texto = campoChat.value.trim();
  if (texto === '' || !casoAberto) {
    return;
  }
  botaoChat.disabled = true;

  enviarMensagem(casoAberto, uid, nomeAtendente, texto)
    .then(() => {
      campoChat.value = '';
      botaoChat.disabled = false;
    })
    .catch(() => {
      botaoChat.disabled = false;
      mostrarAviso(mensagemChat, 'A mensagem não foi enviada. Tente de novo.');
    });
}

function salvarStatus(evento) {
  evento.preventDefault();
  mensagemStatus.hidden = true;
  sucessoStatus.hidden = true;
  botaoStatus.disabled = true;

  const statusNovo = campoStatus.value;
  const statusAnterior = statusDoCaso;
  const proximoPasso = campoProximo.value.trim();

  fetch(API + 'status.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uid: uid,
      id: casoAberto,
      status: statusNovo,
      proximo_passo: proximoPasso,
      observacao: campoObservacao.value.trim()
    })
  })
    .then(resp => resp.json())
    .then(dados => {
      botaoStatus.disabled = false;
      if (dados.erro) {
        mostrarAviso(mensagemStatus, dados.erro);
        return;
      }
      mostrarAviso(sucessoStatus, 'Solicitação nº ' + formatarNumero(dados.id) +
        ' atualizada. O cliente já vê a situação ' + nomeSituacao(statusNovo, false) + '.');

      if (statusNovo !== statusAnterior) {
        avisarNoChat(dados.id, statusNovo, proximoPasso);
      }
      // Recarrega a fila e o detalhe para mostrar o responsável e o histórico novos
      carregarFila();
    })
    .catch(() => {
      botaoStatus.disabled = false;
      mostrarAviso(mensagemStatus, 'Sem conexão com o servidor. Tente de novo.');
    });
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

formStatus.addEventListener('submit', salvarStatus);
formChat.addEventListener('submit', enviarNoChat);
document.getElementById('botao-sair').addEventListener('click', sair);

exigirPerfil('atendente', iniciarPagina);
