import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-analytics.js';
import {
  addDoc,
  collection,
  getFirestore,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBX0tNF3xJrhNRqHGfhFAuJSD27FbgAZOk',
  authDomain: 'dojo-hamdar-alunos.firebaseapp.com',
  projectId: 'dojo-hamdar-alunos',
  storageBucket: 'dojo-hamdar-alunos.firebasestorage.app',
  messagingSenderId: '133503360138',
  appId: '1:133503360138:web:8c040e8b46802c08b2e173',
  measurementId: 'G-RN4DV0QT7C'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

isSupported().then((supported) => {
  if (supported) getAnalytics(app);
}).catch(() => {});

const form = document.getElementById('student-form');
const status = document.getElementById('student-status');

if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const values = Object.fromEntries(new FormData(form).entries());
    submitButton.disabled = true;
    status.textContent = 'Enviando pré-cadastro...';

    try {
      await addDoc(collection(db, 'students'), {
        name: values.name.trim(),
        birthDate: values.birthDate,
        phone: values.phone.trim(),
        email: values.email?.trim() || '',
        guardian: values.guardian?.trim() || '',
        modality: values.modality,
        venue: values.venue,
        notes: values.notes?.trim() || '',
        consent: values.consent === 'on',
        status: 'new',
        createdAt: serverTimestamp()
      });
      form.reset();
      status.textContent = 'Pré-cadastro enviado! A equipe entrará em contato.';
    } catch (error) {
      console.error('Erro ao salvar o pré-cadastro:', error);
      status.textContent = 'Não foi possível enviar agora. Tente novamente ou chame no WhatsApp.';
    } finally {
      submitButton.disabled = false;
    }
  });
}
