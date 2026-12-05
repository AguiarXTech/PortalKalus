import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

// Essa configuração não é segredo: quem protege os dados são as regras do Firestore
const firebaseConfig = {
  apiKey: 'AIzaSyA9r-vIapsMoylRMWIB3lq2keUcz0C5DsI',
  authDomain: 'portal-kalus.firebaseapp.com',
  projectId: 'portal-kalus',
  storageBucket: 'portal-kalus.firebasestorage.app',
  messagingSenderId: '520061220735',
  appId: '1:520061220735:web:698bc151aeb5dc91f7cc4a'
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// Cada página interna confere o login no Firebase e o perfil no MySQL; se não bater, volta para a tela de entrar
export function exigirPerfil(perfil, aoConfirmar) {
  onAuthStateChanged(auth, usuarioFirebase => {
    if (!usuarioFirebase) {
      window.location.href = 'index.html';
      return;
    }

    fetch('../../backend/php/usuarios.php?uid=' + usuarioFirebase.uid)
      .then(resp => resp.json())
      .then(dados => {
        if (dados.erro || dados.perfil !== perfil) {
          window.location.href = 'index.html';
          return;
        }
        aoConfirmar(dados, usuarioFirebase);
      });
  });
}

export function sair() {
  signOut(auth).then(() => {
    window.location.href = 'index.html';
  });
}
