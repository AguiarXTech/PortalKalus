// Chat em tempo real: o JavaScript fala direto com o Firestore, sem passar pelo PHP
// O nome não leva a palavra "chat" porque o InfinityFree bloqueia (erro 403) endereços com ela
import { db } from './firebase.js';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

let casoOuvido = null;
let pararDeOuvir = null;

// Cada solicitação tem a sua conversa em chats/{id}/mensagens
function mensagensDoCaso(solicitacaoId) {
  return collection(db, 'chats', String(solicitacaoId), 'mensagens');
}

function formatarHora(data) {
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const hora = String(data.getHours()).padStart(2, '0');
  const minuto = String(data.getMinutes()).padStart(2, '0');
  return dia + '/' + mes + ' às ' + hora + ':' + minuto;
}

function criarMensagem(mensagem, clienteUid) {
  const item = document.createElement('li');
  item.className = mensagem.autorUid === clienteUid ? 'mensagem mensagem-cliente' : 'mensagem';

  const texto = document.createElement('p');
  texto.className = 'balao';
  texto.textContent = mensagem.texto;

  const autor = document.createElement('p');
  autor.className = 'autor-mensagem';
  autor.textContent = mensagem.autorNome.split(' ')[0] + ' em ' + formatarHora(mensagem.enviadoEm.toDate());

  item.append(texto, autor);
  return item;
}

// onSnapshot chama a função de novo a cada mensagem nova, sem recarregar a página
export function ouvirConversa(solicitacaoId, clienteUid, lista) {
  if (casoOuvido === solicitacaoId) {
    return;
  }
  // Para de ouvir a conversa do caso aberto antes
  if (pararDeOuvir) {
    pararDeOuvir();
  }
  casoOuvido = solicitacaoId;

  const consulta = query(mensagensDoCaso(solicitacaoId), orderBy('enviadoEm'));

  pararDeOuvir = onSnapshot(consulta, resultado => {
    lista.innerHTML = '';

    if (resultado.empty) {
      const vazio = document.createElement('li');
      vazio.className = 'texto-vazio';
      vazio.textContent = 'Nenhuma mensagem ainda.';
      lista.appendChild(vazio);
      return;
    }

    resultado.forEach(documento => {
      // "estimate" usa a hora do aparelho enquanto o servidor ainda não confirmou a mensagem
      const mensagem = documento.data({ serverTimestamps: 'estimate' });
      lista.appendChild(criarMensagem(mensagem, clienteUid));
    });

    lista.scrollTop = lista.scrollHeight;
  });
}

// As regras do Firestore conferem que autorUid é o próprio usuário logado
export function enviarMensagem(solicitacaoId, autorUid, autorNome, texto) {
  return addDoc(mensagensDoCaso(solicitacaoId), {
    autorUid: autorUid,
    autorNome: autorNome,
    texto: texto,
    enviadoEm: serverTimestamp()
  });
}
