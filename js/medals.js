// Medaglie: elenco, disegno e avviso quando se ne sblocca una.
// Il server decide chi le ha guadagnate; qui si mostrano soltanto.
import { h } from './dom.js';
import { icon } from './icons.js';
import { play } from './sound.js';
import { confetti, motionOk, haptic } from './motion.js';

export const MEDALS = [
  { id: 'esordio', label: 'Esordio', desc: 'Prima risposta giusta', icon: 'stella' },
  { id: 'fulmine', label: 'Fulmine', desc: 'Risposta giusta in meno di 3 secondi', icon: 'fulmine' },
  { id: 'infallibile', label: 'Infallibile', desc: 'Un gioco senza errori', icon: 'bersaglio' },
  { id: 'tuttologo', label: 'Tuttologo', desc: 'Tutti e tre i giochi completati', icon: 'alloro' },
  { id: 'fotografo', label: 'Fotografo', desc: '5 foto inviate', icon: 'foto' },
  { id: 'poeta', label: 'Poeta', desc: 'Una dedica scritta', icon: 'penna' },
];

const byId = (id) => MEDALS.find((m) => m.id === id);

// Medaglione tondo: dorato se guadagnato, grafite con lucchetto se ancora da sbloccare
export function medal(id, earned, cls = '') {
  const m = byId(id);
  return h('span', { class: `medaglia ${earned ? 'presa' : 'chiusa'} ${cls}`.trim() },
    h('span', { class: 'medaglia-disco' }, icon(earned ? m.icon : 'lucchetto')));
}

// Riga di medaglie con nome sotto (home e profilo)
export function medalShelf(earnedIds) {
  const set = new Set(earnedIds);
  return h('ul', { class: 'medagliere' },
    MEDALS.map((m) => h('li', { class: set.has(m.id) ? 'presa' : 'chiusa' },
      medal(m.id, set.has(m.id)),
      h('span', { class: 'medagliere-nome' }, m.label),
      h('span', { class: 'solo-lettori' }, `${m.desc}: ${set.has(m.id) ? 'sbloccata' : 'da sbloccare'}`))));
}

// Avviso animato "Medaglia sbloccata", una medaglia alla volta
let queue = [];
let showing = false;

export function announceMedals(ids = []) {
  queue.push(...ids.filter(byId));
  if (!showing) next();
}

function next() {
  const id = queue.shift();
  if (!id) { showing = false; return; }
  showing = true;
  const m = byId(id);
  const card = h('div', { class: 'medaglia-avviso', role: 'status' },
    medal(id, true, 'medaglia-grande'),
    h('span', { class: 'medaglia-avviso-testi' },
      h('span', { class: 'medaglia-avviso-titolo' }, `Medaglia: ${m.label}`),
      h('span', { class: 'medaglia-avviso-desc' }, m.desc)));
  document.body.append(card);
  play('medaglia');
  haptic([10, 30, 10, 30, 20]);
  setTimeout(() => card.classList.add('visibile'), 20);
  setTimeout(() => confetti(card.querySelector('.medaglia')), motionOk() ? 250 : 0);
  setTimeout(() => {
    card.classList.remove('visibile');
    setTimeout(() => { card.remove(); next(); }, 450);
  }, 3200);
}
