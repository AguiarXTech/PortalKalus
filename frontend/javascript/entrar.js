import { auth } from './firebase.js';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

const abaEntrar = document.getElementById('aba-entrar');
const abaCriar = document.getElementById('aba-criar');
const form = document.getElementById('form-entrar');
const camposCadastro = document.getElementById('campos-cadastro');
const campoNome = document.getElementById('campo-nome');
const campoTelefone = document.getElementById('campo-telefone');
const campoEmail = document.getElementById('campo-email');
const campoSenha = document.getElementById('campo-senha');
const mensagemErro = document.getElementById('mensagem-erro');
const botaoEnviar = document.getElementById('botao-enviar');

let modo = 'entrar';

function trocarModo(novoModo) {
  modo = novoModo;
  const criando = modo === 'criar';

  abaEntrar.classList.toggle('ativa', !criando);
  abaCriar.classList.toggle('ativa', criando);
  camposCadastro.hidden = !criando;
  campoNome.required = criando;
  campoSenha.autocomplete = criando ? 'new-password' : 'current-password';
  botaoEnviar.textContent = criando ? 'Criar conta →' : 'Entrar →';
  esconderErro();
}

function mostrarErro(texto) {
  mensagemErro.textContent = texto;
  mensagemErro.hidden = false;
  botaoEnviar.disabled = false;
}

function esconderErro() {
  mensagemErro.hidden = true;
}

// Os erros do Firebase vêm em inglês; aqui viram frases que o cliente entende
function traduzirErro(erro) {
  const mensagens = {
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/invalid-email': 'Digite um e-mail válido.',
    'auth/email-already-in-use': 'Este e-mail já tem conta. Use a aba Entrar.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos e tente de novo.',
    'auth/network-request-failed': 'Sem conexão com a internet. Tente de novo.'
  };
  return mensagens[erro.code] || 'Não foi possível continuar. Tente de novo.';
}

function irParaPagina(usuario) {
  if (usuario.perfil === 'atendente') {
    window.location.href = 'painel.html';
  } else {
    window.location.href = 'cliente.html';
  }
}

function entrar() {
  signInWithEmailAndPassword(auth, campoEmail.value.trim(), campoSenha.value)
    .then(credencial => fetch('../../backend/php/usuarios.php?uid=' + credencial.user.uid))
    .then(resp => resp.json())
    .then(dados => {
      if (dados.erro) {
        mostrarErro(dados.erro);
        return;
      }
      irParaPagina(dados);
    })
    .catch(erro => mostrarErro(traduzirErro(erro)));
}

// A conta nasce no Firebase (login) e o cadastro com perfil nasce no MySQL (pelo PHP)
function criarConta() {
  createUserWithEmailAndPassword(auth, campoEmail.value.trim(), campoSenha.value)
    .then(credencial => fetch('../../backend/php/usuarios.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: credencial.user.uid,
        nome: campoNome.value.trim(),
        email: credencial.user.email,
        telefone: campoTelefone.value.trim()
      })
    }))
    .then(resp => resp.json())
    .then(dados => {
      if (dados.erro) {
        mostrarErro(dados.erro);
        return;
      }
      irParaPagina(dados);
    })
    .catch(erro => mostrarErro(traduzirErro(erro)));
}

form.addEventListener('submit', function (evento) {
  evento.preventDefault();
  esconderErro();
  botaoEnviar.disabled = true;

  if (modo === 'criar') {
    criarConta();
  } else {
    entrar();
  }
});

abaEntrar.addEventListener('click', function () {
  trocarModo('entrar');
});

abaCriar.addEventListener('click', function () {
  trocarModo('criar');
});
