// Avvio dell'app: sceglie la schermata in base all'indirizzo (#/menu, #/gioco/quiz, ...)
// e la mostra con una transizione fluida
import { h } from './dom.js';
import { state, go, errorText } from './state.js';
import { swap } from './motion.js';
import { forgetProfile } from './storage.js';
import { viewOnboarding } from './views/onboarding.js';
import { viewHome } from './views/home.js';
import { viewGame } from './views/game.js';
import { viewLeaderboard } from './views/leaderboard.js';
import { viewPhotos } from './views/photos.js';
import { viewMessages } from './views/messages.js';
import { viewOrder } from './views/ordine.js';
import { viewProfile } from './views/profile.js';
import * as api from './api.js';
import { startBackground } from './sfondo.js';

const app = document.getElementById('app');
const bar = document.getElementById('carico');
const TAB_ORDER = ['menu', 'foto', 'dediche', 'classifica'];
let current = null;  // schermata attuale (per fermare i suoi timer)
let lastPage = null;
let lastArg = null;
let routeId = 0;

// Direzione della transizione: avanti se si entra in un gioco, indietro se si esce
function direction(page, arg) {
  // Dall'elenco delle sfide a una sfida e ritorno
  if (page === 'foto' && lastPage === 'foto') return lastArg && !arg ? 'indietro' : 'avanti';
  if (page === 'gioco' && lastPage === 'gioco') return 'avanti';
  if (page === 'gioco' || page === 'profilo' || page === 'ordine') return 'avanti';
  if (lastPage === 'gioco' || lastPage === 'profilo' || lastPage === 'ordine') return 'indietro';
  const a = TAB_ORDER.indexOf(lastPage);
  const b = TAB_ORDER.indexOf(page);
  return a >= 0 && b >= 0 && b < a ? 'indietro' : 'avanti';
}

function errorView(err) {
  if (err && err.code === 'PROFILO_SCONOSCIUTO') {
    return { node: h('section', { class: 'pagina finale' },
      h('h1', { class: 'titolo-grande' }, 'Profilo non trovato'),
      h('p', { class: 'aiuto' }, 'Questo telefono ricorda un profilo che non esiste più. Rientra con nome e PIN o iscriviti di nuovo.'),
      h('button', { class: 'btn btn-pieno btn-largo', type: 'button', onclick: () => { forgetProfile(); state.profile = null; state.me = null; go(''); route(); } }, 'Continua')) };
  }
  return { node: h('section', { class: 'pagina finale' },
    h('h1', { class: 'titolo-grande' }, 'Ops'),
    h('p', { class: 'aiuto' }, errorText(err)),
    h('button', { class: 'btn btn-pieno btn-largo', type: 'button', onclick: route }, 'Riprova')) };
}

async function load(page, arg) {
  // Senza profilo si vede solo l'ingresso; con il profilo non ci si torna
  if (!state.profile) return viewOnboarding();
  // Tornando da un arcade la pagina riparte da zero: si riusano i dati di poco fa
  // (salvati in questa scheda) e si aggiornano in sottofondo
  if (!state.config && !state.me) {
    const config = api.configSalvata();
    const me = meSalvato();
    if (config && me) {
      state.config = config;
      state.me = me;
      api.getConfig().then((c) => { state.config = c; }, () => {});
    }
  }
  // Configurazione e profilo (per avatar e contatore nella barra in alto) si chiedono
  // al server insieme, non uno dopo l'altro: si risparmia un'attesa intera
  if (!state.config || !state.me) {
    const [config, me] = await Promise.all([
      state.config || api.getConfig(),
      state.me || api.me(state.profile.token),
    ]);
    state.config = config;
    state.me = me;
  }
  switch (page) {
    case 'menu': return viewHome();
    case 'gioco': return viewGame(arg);
    case 'classifica': return viewLeaderboard();
    case 'foto': return viewPhotos(arg);
    case 'dediche': return viewMessages();
    case 'ordine': return viewOrder();
    case 'profilo': return viewProfile();
    default: go('menu'); return null;
  }
}

// Profilo dal server tenuto per questa scheda del browser, solo se è dello stesso invitato
const ME_KEY = 'laurea.io';
function meSalvato() {
  try {
    const x = JSON.parse(sessionStorage.getItem(ME_KEY) || 'null');
    return x && x.token === state.profile.token && x.me ? x.me : null;
  } catch { return null; }
}
// Si salva quando si lascia la pagina (per esempio aprendo un arcade)
window.addEventListener('pagehide', () => {
  try {
    if (state.profile && state.me) sessionStorage.setItem(ME_KEY, JSON.stringify({ token: state.profile.token, me: state.me }));
  } catch { /* memoria bloccata o piena */ }
});

async function route() {
  const id = ++routeId;
  const [page, arg] = location.hash.replace(/^#\/?/, '').split('/');
  // Barra di caricamento solo se l'attesa supera un quarto di secondo
  const slow = setTimeout(() => bar.classList.add('attivo'), 250);
  let view;
  try {
    view = await load(page, arg);
  } catch (err) {
    view = errorView(err);
  }
  clearTimeout(slow);
  bar.classList.remove('attivo');
  if (id !== routeId || !view) return; // nel frattempo è stata chiesta un'altra schermata

  current?.cleanup?.();
  current = view;
  const dir = direction(page, arg);
  lastPage = state.profile ? page : null;
  lastArg = arg;
  await swap(() => {
    app.replaceChildren(view.node);
    window.scrollTo(0, 0);
    view.after?.();
  }, dir);
}

window.addEventListener('hashchange', route);
route();
// Lo sfondo parte dopo l'app ed è protetto: un suo errore non deve mai bloccare la pagina
try { startBackground(); } catch { /* resta lo sfondo CSS */ }
