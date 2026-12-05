import { exigirPerfil, sair } from './firebase.js';

const nomeUsuario = document.getElementById('nome-usuario');
const tituloBoasVindas = document.getElementById('titulo-boas-vindas');

function iniciarPagina(usuario) {
  nomeUsuario.textContent = usuario.nome;
  tituloBoasVindas.textContent = 'Fila de solicitações';
}

document.getElementById('botao-sair').addEventListener('click', sair);

exigirPerfil('atendente', iniciarPagina);
