import { exigirPerfil, sair } from './firebase.js';
import { API, formatarNumero, formatarData, criarSituacao, nomeSituacao, preencherLinhaSituacao, preencherHistorico } from './comum.js';
import { ouvirConversa, enviarMensagem } from './conversa.js';

const nomeUsuario = document.getElementById('nome-usuario');
const tituloBoasVindas = document.getElementById('titulo-boas-vindas');
const textoBoasVindas = document.getElementById('texto-boas-vindas');
const mensagemCasos = document.getElementById('mensagem-casos');
const semCasos = document.getElementById('sem-casos');
const tabelaCasos = document.getElementById('tabela-casos');
const linhasCasos = document.getElementById('linhas-casos');

const formSolicitacao = document.getElementById('form-solicitacao');
const opcoesArea = document.getElementById('opcoes-area');
const campoRelato = document.getElementById('campo-relato');
const mensagemSolicitacao = document.getElementById('mensagem-solicitacao');
const sucessoSolicitacao = document.getElementById('sucesso-solicitacao');
const botaoSolicitacao = document.getElementById('botao-solicitacao');

const detalheCaso = document.getElementById('detalhe-caso');
const detalheVazio = document.getElementById('detalhe-vazio');
const detalheConteudo = document.getElementById('detalhe-conteudo');

const listaChat = document.getElementById('chat-mensagens');
const formChat = document.getElementById('form-chat');
const campoChat = document.getElementById('campo-chat');
const mensagemChat = document.getElementById('mensagem-chat');
const botaoChat = document.getElementById('botao-chat');

let uid = '';
let nomeCompleto = '';
let primeiroNome = '';
let casoAberto = null;

function mostrarAviso(elemento, texto) {
  elemento.textContent = texto;
  elemento.hidden = false;
}

function iniciarPagina(usuario, usuarioFirebase) {
  uid = usuarioFirebase.uid;
  nomeCompleto = usuario.nome;
  primeiroNome = usuario.nome.split(' ')[0];
  nomeUsuario.textContent = usuario.nome;
  carregarAreas();
  carregarCasos();
}

// A tela começa pelo que pede ação do cliente (Design.md, seção 6)
function escreverBoasVindas(casos) {
  const esperando = casos.filter(caso => caso.status === 'aguardando_cliente');

  if (casos.length === 0) {
    tituloBoasVindas.textContent = primeiroNome + ', conte o que aconteceu.';
    textoBoasVindas.textContent = 'Abra sua primeira solicitação e acompanhe tudo por aqui, sem precisar ligar.';
  } else if (esperando.length === 1) {
    tituloBoasVindas.textContent = primeiroNome + ', um caso seu espera por você.';
    textoBoasVindas.textContent = 'A solicitação nº ' + formatarNumero(esperando[0].id) +
      ' precisa de uma resposta sua. As outras seguem com a equipe.';
  } else if (esperando.length > 1) {
    tituloBoasVindas.textContent = primeiroNome + ', ' + esperando.length + ' casos seus esperam por você.';
    textoBoasVindas.textContent = 'Abra cada um para ver o próximo passo.';
  } else {
    tituloBoasVindas.textContent = primeiroNome + ', seus casos estão com a equipe.';
    textoBoasVindas.textContent = 'Quando algo mudar, a situação aparece atualizada aqui.';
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
  if (caso.status === 'aguardando_cliente') {
    const dica = document.createElement('small');
    dica.textContent = 'Ver o que enviar';
    botao.appendChild(dica);
  }
  botao.addEventListener('click', function () {
    abrirCaso(caso.id, true);
  });
  assunto.appendChild(botao);

  const area = document.createElement('td');
  area.className = 'coluna-opcional';
  area.textContent = caso.area;

  const situacao = document.createElement('td');
  situacao.appendChild(criarSituacao(caso.status, true));

  const data = document.createElement('td');
  data.className = 'coluna-opcional';
  data.textContent = formatarData(caso.criado_em);

  linha.append(numero, assunto, area, situacao, data);
  return linha;
}

function mostrarCasos(casos) {
  escreverBoasVindas(casos);
  linhasCasos.innerHTML = '';
  semCasos.hidden = casos.length > 0;
  tabelaCasos.hidden = casos.length === 0;
  casos.forEach(caso => linhasCasos.appendChild(criarLinha(caso)));
}

function carregarCasos(idParaAbrir) {
  fetch(API + 'solicitacoes.php?uid=' + uid)
    .then(resp => resp.json())
    .then(casos => {
      if (casos.erro) {
        mostrarAviso(mensagemCasos, casos.erro);
        return;
      }
      mostrarCasos(casos);

      // Abre o caso pedido; senão, o que espera o cliente; senão, o mais recente
      const esperando = casos.find(caso => caso.status === 'aguardando_cliente');
      const id = idParaAbrir || casoAberto || (esperando ? esperando.id : (casos[0] ? casos[0].id : null));
      if (id) {
        abrirCaso(id, false);
      }
    })
    .catch(() => mostrarAviso(mensagemCasos, 'Sem conexão com o servidor. Tente de novo.'));
}

function marcarSelecionada(id) {
  linhasCasos.querySelectorAll('tr').forEach(linha => {
    linha.classList.toggle('selecionada', linha.dataset.id == id);
  });
}

function mostrarDetalhe(caso) {
  document.getElementById('detalhe-numero').textContent = 'Solicitação nº ' + formatarNumero(caso.id);
  document.getElementById('detalhe-titulo').textContent = caso.titulo;
  document.getElementById('detalhe-meta').textContent = caso.area + ', aberta em ' + formatarData(caso.criado_em);
  preencherLinhaSituacao(document.getElementById('detalhe-linha'), caso.status);

  const situacao = document.getElementById('detalhe-situacao');
  situacao.innerHTML = '';
  situacao.appendChild(criarSituacao(caso.status, true));

  let proximo = caso.proximo_passo;
  if (!proximo) {
    proximo = caso.status === 'encerrada'
      ? 'Nada a fazer. O caso foi encerrado.'
      : 'A equipe vai ler o seu relato e dizer o próximo passo.';
  }
  document.getElementById('detalhe-proximo').textContent = proximo;
  document.getElementById('detalhe-responsavel').textContent = caso.responsavel || 'Ainda sem responsável';
  document.getElementById('detalhe-relato').textContent = caso.descricao;
  preencherHistorico(document.getElementById('detalhe-historico'), caso, true);
  ouvirConversa(caso.id, caso.cliente_uid, listaChat);

  detalheVazio.hidden = true;
  detalheConteudo.hidden = false;
}

function abrirCaso(id, rolarAteDetalhe) {
  fetch(API + 'solicitacao.php?uid=' + uid + '&id=' + id)
    .then(resp => resp.json())
    .then(caso => {
      if (caso.erro) {
        mostrarAviso(mensagemCasos, caso.erro);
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
    .catch(() => mostrarAviso(mensagemCasos, 'Sem conexão com o servidor. Tente de novo.'));
}

function carregarAreas() {
  fetch(API + 'areas.php')
    .then(resp => resp.json())
    .then(areas => {
      areas.forEach((area, indice) => {
        const opcao = document.createElement('label');
        opcao.className = 'opcao';
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'area';
        radio.value = area.id;
        radio.required = indice === 0;
        const texto = document.createElement('span');
        texto.textContent = area.nome;
        opcao.append(radio, texto);
        opcoesArea.appendChild(opcao);
      });
    });
}

function enviarSolicitacao(evento) {
  evento.preventDefault();
  mensagemSolicitacao.hidden = true;
  sucessoSolicitacao.hidden = true;

  const area = formSolicitacao.querySelector('input[name="area"]:checked');
  const urgencia = formSolicitacao.querySelector('input[name="urgencia"]:checked');
  botaoSolicitacao.disabled = true;

  fetch(API + 'solicitacoes.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      uid: uid,
      area_id: area ? area.value : 0,
      descricao: campoRelato.value.trim(),
      urgencia: urgencia ? urgencia.value : ''
    })
  })
    .then(resp => resp.json())
    .then(dados => {
      botaoSolicitacao.disabled = false;
      if (dados.erro) {
        mostrarAviso(mensagemSolicitacao, dados.erro);
        return;
      }
      formSolicitacao.reset();
      mostrarAviso(sucessoSolicitacao, 'Solicitação nº ' + formatarNumero(dados.id) +
        ' enviada. Ela já aparece em Seus casos, com a situação ' + nomeSituacao('aberta', true) + '.');
      carregarCasos(dados.id);
    })
    .catch(() => {
      botaoSolicitacao.disabled = false;
      mostrarAviso(mensagemSolicitacao, 'Sem conexão com o servidor. Tente de novo.');
    });
}

// A mensagem nova aparece sozinha na lista, porque ouvirConversa está escutando o Firestore
function enviarNoChat(evento) {
  evento.preventDefault();
  mensagemChat.hidden = true;
  const texto = campoChat.value.trim();
  if (texto === '' || !casoAberto) {
    return;
  }
  botaoChat.disabled = true;

  enviarMensagem(casoAberto, uid, nomeCompleto, texto)
    .then(() => {
      campoChat.value = '';
      botaoChat.disabled = false;
    })
    .catch(() => {
      botaoChat.disabled = false;
      mostrarAviso(mensagemChat, 'A mensagem não foi enviada. Tente de novo.');
    });
}

formSolicitacao.addEventListener('submit', enviarSolicitacao);
formChat.addEventListener('submit', enviarNoChat);
document.getElementById('botao-sair').addEventListener('click', sair);

exigirPerfil('cliente', iniciarPagina);
