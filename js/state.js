// Stato condiviso dell'app e piccole utilità usate da tutte le schermate
import { h } from './dom.js';
import { loadProfile } from './storage.js';

export const state = {
  profile: loadProfile(), // { token, name } salvato sul telefono
  config: null,           // nome della festeggiata, corso, data
  me: null,               // profilo dal server: nome, avatar, punti, posizione
};

// Va a una schermata; se l'indirizzo è già quello, ricarica comunque la schermata
export function go(path) {
  const target = `#/${path}`;
  if (location.hash === target) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = target;
}

export function toast(text) {
  const box = document.getElementById('avviso');
  box.textContent = text;
  box.classList.add('visibile');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => box.classList.remove('visibile'), 3400);
}

export function errorText(err) {
  if (err && err.code === 'RETE') return 'Connessione assente. Riprova tra un attimo.';
  return (err && err.message) || 'Qualcosa non ha funzionato. Riprova.';
}

export const confettiLabel = (n) => (n === 1 ? '1 confetto' : `${n} confetti`);

export function spinner(text = 'Un attimo…') {
  return h('div', { class: 'caricamento' }, h('span', { class: 'puntino', 'aria-hidden': 'true' }), text);
}
