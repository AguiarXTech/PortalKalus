import { exigirPerfil, sair } from './firebase.js';

const nomeUsuario = document.getElementById('nome-usuario');
const tituloBoasVindas = document.getElementById('titulo-boas-vindas');

function iniciarPagina(usuario) {
  const primeiroNome = usuario.nome.split(' ')[0];
  nomeUsuario.textContent = usuario.nome;
  tituloBoasVindas.textContent = 'Olá, ' + primeiroNome + '.';
}

document.getElementById('botao-sair').addEventListener('click', sair);

exigirPerfil('cliente', iniciarPagina);
