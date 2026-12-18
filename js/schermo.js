// Tabellone per TV o proiettore: classifica in diretta e premiazione finale.
// Usa un profilo dedicato (per esempio "Schermo"): legge la stessa classifica pubblica dei telefoni
// (id, nome, punti, avatar) e nasconde il proprio profilo. Nessuna modifica al server.
// Tasti: P premiazione, Spazio o freccia destra = prossimo premiato, Esc torna alla diretta,
// F schermo intero, E esci dal profilo.
import { h, confettoIcon } from './dom.js';
import { icon } from './icons.js';
import { renderAvatar } from './avatar.js';
import { flip, confetti, motionOk } from './motion.js';
import { errorText } from './state.js';
import { startBackground } from './sfondo.js';
import * as api from './api.js';

const KEY = 'laurea.schermo';      // diverso dal profilo dei giocatori: non si mescolano
const REFRESH_MS = 15000;
const RIGHE_ELENCO = 7;            // posizioni dalla 4 alla 10: la top 10 si legge da lontano
const root = document.getElementById('tabellone');

let token = null;
let rows = [];                     // ultima classifica ricevuta (senza il profilo dello schermo)
let timer = null;
let modo = 'diretta';              // 'diretta' oppure 'premiazione'
let nomeFesta = '';

// ---------- profilo dello schermo ----------

function leggiToken() {
  try {
    const t = localStorage.getItem(KEY);
    return t && /^[A-Za-z0-9_-]{16,64}$/.test(t) ? t : null;
  } catch { return null; }
}
function salvaToken(t) { try { localStorage.setItem(KEY, t); } catch { /* ignora */ } }
function dimenticaToken() { try { localStorage.removeItem(KEY); } catch { /* ignora */ } token = null; }

function viewAccesso(messaggio = '') {
  fermaAggiornamento();
  const nome = h('input', { id: 's-nome', type: 'text', autocomplete: 'off', maxlength: 30, required: true });
  const pin = h('input', { id: 's-pin', type: 'password', inputmode: 'numeric', pattern: '\\d{4}', maxlength: 4, autocomplete: 'off', required: true });
  const errore = h('p', { class: 'errore', role: 'alert' }, messaggio);
  const btn = h('button', { class: 'btn btn-pieno btn-largo', type: 'submit' }, 'Mostra la classifica');
  const form = h('form', { class: 'schermo-accesso', novalidate: true },
    h('h1', { class: 'titolo-grande' }, 'Schermo della festa'),
    h('p', { class: 'aiuto' }, 'Entra con il profilo dedicato allo schermo (creato prima dall\'app, come un invitato). Questo profilo non compare sul tabellone.'),
    h('label', { for: 's-nome' }, 'Nome del profilo'), nome,
    h('label', { for: 's-pin' }, 'PIN'), pin,
    errore, btn);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    errore.textContent = '';
    try {
      const r = await api.login(nome.value.trim(), pin.value.trim());
      token = r.token;
      salvaToken(token);
      await avvia();
    } catch (err) {
      errore.textContent = errorText(err);
      btn.disabled = false;
    }
  });
  root.replaceChildren(form);
  nome.focus();
}

// ---------- diretta ----------

const podio = h('div', { class: 'podio t-podio' });
const elenco = h('ol', { class: 'classifica t-elenco', start: 4 });
const stato = h('p', { class: 't-stato', 'aria-live': 'polite' });
const vuoto = h('p', { class: 't-vuoto' }, 'Ancora nessun punto: la classifica si riempie appena iniziano i giochi.');

function gradino(row, place) {
  if (!row) return h('div', { class: `podio-posto posto-${place} vuoto` }, h('span', { class: 'podio-base' }, h('span', { class: 'podio-numero' }, String(place))));
  return h('div', { class: `podio-posto posto-${place}`, 'data-chiave': row.id },
    place === 1 ? h('span', { class: 'podio-corona' }, icon('corona')) : null,
    renderAvatar(row.avatar, row.name, 'avatar-podio'),
    h('span', { class: 'podio-nome' }, row.name),
    h('span', { class: 'podio-punti' }, confettoIcon(), String(row.points)),
    h('span', { class: 'podio-base' }, h('span', { class: 'podio-numero' }, String(place))));
}

function riga(row, pos) {
  return h('li', { 'data-chiave': row.id },
    h('span', { class: 'pos' }, String(pos)),
    renderAvatar(row.avatar, row.name, 'avatar-m'),
    h('span', { class: 'nome' }, row.name),
    h('span', { class: 'punti' }, confettoIcon(), String(row.points)));
}

function riempi() {
  podio.replaceChildren(gradino(rows[1], 2), gradino(rows[0], 1), gradino(rows[2], 3));
  elenco.replaceChildren(...rows.slice(3, 3 + RIGHE_ELENCO).map((r, i) => riga(r, i + 4)));
  const altri = rows.length - 3 - RIGHE_ELENCO;
  elenco.dataset.altri = altri > 0 ? `e altri ${altri}` : '';
  vuoto.hidden = rows.some((r) => r.points > 0);
}

function ora() { return new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }); }

function viewDiretta() {
  modo = 'diretta';
  riempi();
  root.replaceChildren(h('section', { class: 't-diretta' },
    h('header', { class: 't-testa' },
      h('p', { class: 'occhiello' }, nomeFesta ? `Festa di laurea di ${nomeFesta}` : 'Festa di laurea'),
      h('h1', { class: 't-titolo' }, 'Classifica'),
      h('p', { class: 't-diretta-segno' }, h('span', { class: 't-puntino', 'aria-hidden': 'true' }), 'In diretta')),
    h('div', { class: 't-corpo' },
      h('div', { class: 't-sinistra' }, podio, vuoto),
      h('div', { class: 't-destra' }, elenco)),
    h('footer', { class: 't-piede' },
      h('span', {}, 'Inquadra il QR sul tavolo e gioca anche tu'),
      stato)));
  podio.classList.remove('sale');
  void podio.offsetWidth;
  podio.classList.add(motionOk() ? 'sale' : 'fermo');
}

async function carica() {
  const tutte = await api.leaderboard(token);
  rows = tutte.filter((r) => !r.me); // il profilo dello schermo non si mostra
}

async function aggiorna() {
  if (modo !== 'diretta' || document.visibilityState !== 'visible') return;
  try {
    await carica();
    flip(root, riempi);
    stato.textContent = `Aggiornata alle ${ora()}`;
    stato.classList.remove('problema');
  } catch (err) {
    if (err && err.code === 'PROFILO_SCONOSCIUTO') { dimenticaToken(); viewAccesso('Il profilo dello schermo non esiste più: entra di nuovo.'); return; }
    // Si tengono i dati vecchi e si riprova al giro dopo
    stato.textContent = `Connessione debole, riprovo… (ultimo aggiornamento ${stato.dataset.ultimo || '-'})`;
    stato.classList.add('problema');
  }
  if (!stato.classList.contains('problema')) stato.dataset.ultimo = ora();
}

function fermaAggiornamento() { clearInterval(timer); timer = null; }
function partiAggiornamento() { fermaAggiornamento(); timer = setInterval(aggiorna, REFRESH_MS); }

// ---------- premiazione ----------
// Si svela un posto alla volta: 3°, 2°, 1°. Poi il podio completo con i confetti.

let passo = 0;

function viewPremiazione() {
  modo = 'premiazione';
  fermaAggiornamento();
  passo = 0;
  mostraPasso();
}

function mostraPasso() {
  const ordine = [3, 2, 1];
  if (passo >= ordine.length || !rows[ordine[passo] - 1]) return finalePremiazione();
  const place = ordine[passo];
  const row = rows[place - 1];
  const card = h('section', { class: `t-premio posto-${place}` },
    h('p', { class: 'occhiello' }, place === 1 ? 'E il primo posto va a…' : `${place}° posto`),
    renderAvatar(row.avatar, row.name, 'avatar-premio'),
    h('h1', { class: 't-premio-nome' }, row.name),
    h('p', { class: 't-premio-punti' }, confettoIcon(), `${row.points} confetti`),
    h('p', { class: 't-suggerimento' }, place === 1 ? 'Spazio per il podio finale' : 'Spazio per il prossimo'));
  root.replaceChildren(card);
  if (place === 1) setTimeout(() => confetti(card.querySelector('.avatar-premio')), 500);
}

function finalePremiazione() {
  passo = 3;
  riempi();
  root.replaceChildren(h('section', { class: 't-diretta t-finale' },
    h('header', { class: 't-testa' },
      h('p', { class: 'occhiello' }, nomeFesta ? `Festa di laurea di ${nomeFesta}` : 'Festa di laurea'),
      h('h1', { class: 't-titolo' }, 'Il podio')),
    h('div', { class: 't-corpo t-corpo-solo' }, podio),
    h('footer', { class: 't-piede' }, h('span', {}, 'Grazie a tutti per aver giocato!'))));
  podio.classList.remove('sale');
  void podio.offsetWidth;
  podio.classList.add(motionOk() ? 'sale' : 'fermo');
  setTimeout(() => confetti(podio.querySelector('.posto-1 .avatar-podio')), 1100);
}

async function avviaPremiazione() {
  // Prima della premiazione si prende la classifica più fresca
  try { await carica(); } catch { /* si usa l'ultima disponibile */ }
  viewPremiazione();
}

// ---------- comandi da tastiera ----------

function schermoIntero() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}

document.addEventListener('keydown', (e) => {
  if (!token || e.target.closest?.('input')) return;
  const k = e.key.toLowerCase();
  if (k === 'f') schermoIntero();
  else if (k === 'p' && modo === 'diretta') avviaPremiazione();
  else if ((k === ' ' || k === 'arrowright' || k === 'enter') && modo === 'premiazione') { e.preventDefault(); if (passo < 3) { passo++; mostraPasso(); } }
  else if (k === 'escape' || (k === 'd' && modo === 'premiazione')) { if (modo === 'premiazione') { viewDiretta(); aggiorna(); partiAggiornamento(); } }
  else if (k === 'e' && confirmUscita()) { dimenticaToken(); viewAccesso(); }
});

// Uscita solo con conferma su schermo, senza finestre del browser
let uscitaArmata = 0;
function confirmUscita() {
  if (Date.now() - uscitaArmata < 3000) return true;
  uscitaArmata = Date.now();
  stato.textContent = 'Premi di nuovo E per uscire dal profilo dello schermo';
  return false;
}

// Puntatore nascosto se il mouse resta fermo (sul proiettore non si vede la freccia)
let fermo;
document.addEventListener('mousemove', () => {
  document.body.classList.remove('senza-puntatore');
  clearTimeout(fermo);
  fermo = setTimeout(() => document.body.classList.add('senza-puntatore'), 2500);
});

// Lo schermo del portatile non deve spegnersi durante la festa
let blocco = null;
async function tieniAcceso() {
  try { if ('wakeLock' in navigator && !blocco) { blocco = await navigator.wakeLock.request('screen'); blocco.addEventListener('release', () => { blocco = null; }); } } catch { /* non supportato */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { tieniAcceso(); if (token && modo === 'diretta') aggiorna(); }
});

// ---------- avvio ----------

async function avvia() {
  try {
    const c = await api.getConfig();
    nomeFesta = c && c.nome && c.nome !== 'Festeggiata' ? String(c.nome) : '';
  } catch { /* il titolo resta generico */ }
  try {
    await carica();
  } catch (err) {
    if (err && err.code === 'PROFILO_SCONOSCIUTO') { dimenticaToken(); return viewAccesso('Il profilo dello schermo non esiste più: entra di nuovo.'); }
    root.replaceChildren(h('section', { class: 'schermo-accesso' },
      h('h1', { class: 'titolo-grande' }, 'Ops'),
      h('p', { class: 'aiuto' }, errorText(err)),
      h('button', { class: 'btn btn-pieno btn-largo', type: 'button', onclick: avvia }, 'Riprova')));
    return;
  }
  stato.textContent = `Aggiornata alle ${ora()}`;
  stato.dataset.ultimo = ora();
  viewDiretta();
  partiAggiornamento();
  tieniAcceso();
}

token = leggiToken();
if (token) avvia(); else viewAccesso();
try { startBackground(); } catch { /* resta lo sfondo CSS */ }
