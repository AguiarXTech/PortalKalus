// Funções usadas pela área do cliente e pelo painel do atendente

export const API = '../../backend/php/';

const nomesSituacao = {
  aberta: 'Aberta',
  em_analise: 'Em análise',
  aguardando_cliente: 'Aguardando cliente',
  agendada: 'Agendada',
  encerrada: 'Encerrada'
};

export const nomesUrgencia = {
  baixa: 'Pode esperar',
  media: 'Esta semana',
  alta: 'Hoje'
};

// A linha de situação tem 4 etapas; "aguardando cliente" fica na etapa Em análise
const etapas = ['Aberta', 'Em análise', 'Agendada', 'Encerrada'];
const etapaDaSituacao = { aberta: 0, em_analise: 1, aguardando_cliente: 1, agendada: 2, encerrada: 3 };

export function nomeSituacao(status, paraCliente) {
  if (status === 'aguardando_cliente' && paraCliente) {
    return 'Aguardando você';
  }
  return nomesSituacao[status];
}

export function formatarNumero(id) {
  return String(id).padStart(3, '0');
}

// O MySQL devolve "2026-12-05 16:08:00"
export function formatarData(texto) {
  const partes = texto.split(' ')[0].split('-');
  return partes[2] + '/' + partes[1] + '/' + partes[0];
}

export function formatarDataHora(texto) {
  const [data, hora] = texto.split(' ');
  const partes = data.split('-');
  return 'Em ' + partes[2] + '/' + partes[1] + ' às ' + hora.slice(0, 5);
}

export function criarSituacao(status, paraCliente) {
  const marcador = document.createElement('span');
  marcador.className = 'situacao situacao-' + status;
  marcador.textContent = nomeSituacao(status, paraCliente);
  return marcador;
}

export function preencherLinhaSituacao(lista, status) {
  const atual = etapaDaSituacao[status];
  lista.innerHTML = '';

  etapas.forEach((etapa, indice) => {
    const item = document.createElement('li');
    item.textContent = etapa;
    if (indice < atual) {
      item.className = 'concluida';
    } else if (indice === atual) {
      item.className = 'atual';
    }
    lista.appendChild(item);
  });
}

// Cada mudança vira uma frase: "Em 30/11 às 17:54, Paula Reis mudou para Em análise."
export function preencherHistorico(lista, caso, paraCliente) {
  lista.innerHTML = '';

  caso.historico.forEach(mudanca => {
    const item = document.createElement('li');
    // Se a situação não mudou, o atendente só atualizou o próximo passo ou deixou uma observação
    let acao = ' mudou para ' + nomeSituacao(mudanca.status_novo, paraCliente) + '.';
    if (mudanca.status_anterior === mudanca.status_novo) {
      acao = ' atualizou o caso.';
    }
    let frase = formatarDataHora(mudanca.criado_em) + ', ' + mudanca.autor + acao;
    if (mudanca.observacao) {
      frase = frase + ' ' + mudanca.observacao;
    }
    item.textContent = frase;
    lista.appendChild(item);
  });

  const abertura = document.createElement('li');
  const quem = paraCliente ? 'você' : caso.cliente;
  abertura.textContent = formatarDataHora(caso.criado_em) + ', ' + quem + ' abriu a solicitação.';
  lista.appendChild(abertura);
}
