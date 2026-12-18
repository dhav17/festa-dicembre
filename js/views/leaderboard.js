// Classifica: podio dei primi tre che si alza, elenco che scorre quando cambiano le posizioni
import { h, confettoIcon } from '../dom.js';
import { icon } from '../icons.js';
import { renderAvatar } from '../avatar.js';
import { state, errorText } from '../state.js';
import { framed } from '../shell.js';
import { stagger, flip, motionOk } from '../motion.js';
import * as api from '../api.js';

const REFRESH_MS = 15000;
// Ultima classifica vista: tornando su questa scheda compare subito e poi si aggiorna
let ultime = null;
let ultimeDi = null; // token del profilo a cui appartiene (sullo stesso telefono si può cambiare profilo)

function podiumStep(row, place) {
  if (!row) return h('div', { class: `podio-posto posto-${place} vuoto` });
  return h('div', { class: `podio-posto posto-${place}${row.me ? ' io' : ''}`, 'data-chiave': row.id },
    place === 1 ? h('span', { class: 'podio-corona' }, icon('corona')) : null,
    renderAvatar(row.avatar, row.name, 'avatar-podio'),
    h('span', { class: 'podio-nome' }, row.me ? 'Tu' : row.name),
    h('span', { class: 'podio-punti' }, confettoIcon(), String(row.points)),
    h('span', { class: 'podio-base' }, h('span', { class: 'podio-numero' }, String(place))));
}

function listRow(row, pos) {
  return h('li', { class: row.me ? 'io' : '', 'data-chiave': row.id },
    h('span', { class: 'pos' }, String(pos)),
    renderAvatar(row.avatar, row.name, 'avatar-m'),
    h('span', { class: 'nome' }, row.me ? `${row.name} (tu)` : row.name),
    h('span', { class: 'punti' }, confettoIcon(), String(row.points)));
}

export async function viewLeaderboard() {
  let observer;
  let node = null;
  if (ultimeDi !== state.profile.token) ultime = null;
  ultimeDi = state.profile.token;
  // La prima volta si aspetta il server; le volte dopo si mostra subito l'ultima classifica
  const giaVista = !!ultime;
  const first = ultime || await api.leaderboard(state.profile.token, (rows) => aggiorna(rows));
  ultime = first;
  const podium = h('div', { class: 'podio' });
  const list = h('ol', { class: 'classifica', start: 4 });
  const mine = h('div', { class: 'mia-posizione', 'aria-live': 'polite' });
  const note = h('p', { class: 'aiuto centrato' }, 'Si aggiorna da sola ogni 15 secondi.');

  function fill(rows) {
    podium.replaceChildren(podiumStep(rows[1], 2), podiumStep(rows[0], 1), podiumStep(rows[2], 3));
    list.replaceChildren(...rows.slice(3).map((r, i) => listRow(r, i + 4)));
    const pos = rows.findIndex((r) => r.me) + 1;
    const me = rows[pos - 1];
    mine.replaceChildren(
      me ? renderAvatar(me.avatar, me.name, 'avatar-s') : null,
      h('span', {}, pos ? `Sei ${pos}° su ${rows.length}` : ''),
      me ? h('span', { class: 'punti' }, confettoIcon(), String(me.points)) : null);
    // La barretta "la tua posizione" compare solo se la tua riga non è visibile
    observer?.disconnect();
    const myRow = list.querySelector('li.io') || podium.querySelector('.io');
    if (myRow && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => mine.classList.toggle('visibile', !entry.isIntersecting), { threshold: 0.6 });
      observer.observe(myRow);
    }
  }

  fill(first);

  node = framed('classifica', 'Classifica',
    h('section', { class: 'pagina' }, podium, list, note),
    mine);

  // Le foto profilo arrivano dopo la classifica: quando ci sono si ridisegna
  function aggiorna(rows) {
    ultime = rows;
    if (node) flip(node, () => fill(rows));
  }

  async function refresh() {
    try {
      const rows = await api.leaderboard(state.profile.token, aggiorna);
      aggiorna(rows);
      note.textContent = 'Si aggiorna da sola ogni 15 secondi.';
    } catch (err) {
      note.textContent = errorText(err);
    }
  }

  let timer;
  return {
    node,
    after() {
      podium.classList.add(motionOk() ? 'sale' : 'fermo');
      list.querySelectorAll('li').forEach((li) => li.setAttribute('data-entra', ''));
      stagger(list, 40);
      timer = setInterval(refresh, REFRESH_MS);
      if (giaVista) refresh();
    },
    cleanup() { clearInterval(timer); observer?.disconnect(); },
  };
}
