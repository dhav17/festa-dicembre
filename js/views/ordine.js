// Gioco "In ordine di età": si toccano le foto dalla più piccola alla più grande, poi si conferma.
// L'ordine giusto lo conosce solo il server: qui arrivano foto mescolate con id che non dicono niente.
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { state, errorText, confettiLabel } from '../state.js';
import { framed, bumpCounter } from '../shell.js';
import { stagger, confetti, shake, haptic } from '../motion.js';
import { play } from '../sound.js';
import { announceMedals } from '../medals.js';
import * as api from '../api.js';

const images = new Map(); // id -> indirizzo della foto, scaricata una volta sola

// Scarica le foto 3 alla volta e le mostra appena arrivano
async function loadAll(token, ids, onLoad) {
  const todo = ids.filter((id) => !images.has(id));
  ids.filter((id) => images.has(id)).forEach(onLoad);
  const worker = async () => {
    let id;
    while ((id = todo.shift())) {
      for (let n = 0; ; n++) {
        try { images.set(id, (await api.orderPhoto(token, id)).data); onLoad(id); break; } catch (err) { if (n >= 2) throw err; }
      }
    }
  };
  await Promise.all([worker(), worker(), worker()]);
}

function photo(id) {
  const img = h('img', { alt: '', class: 'ordine-img' });
  if (images.has(id)) img.src = images.get(id);
  return img;
}

// Esito: le foto nell'ordine scelto, con il segno giusto/sbagliato su ognuna
function resultView(res) {
  const right = res.positions.filter(Boolean).length;
  const node = h('section', { class: 'pagina finale' },
    h('div', { class: 'finale-medaglia', 'data-entra': true }, icon(right ? 'classifica' : 'stella')),
    h('h1', { class: 'titolo-grande', 'data-entra': true }, right === res.positions.length ? 'Tutte giuste!' : `${right} su ${res.positions.length} al posto giusto`),
    h('p', { class: 'aiuto', 'data-entra': true }, right ? `Hai guadagnato ${confettiLabel(res.points)}.` : 'Nessuna al posto giusto, ma non perdi niente.'),
    h('ol', { class: 'ordine-griglia ordine-esito', 'data-entra': true },
      res.photos.map((id, i) => h('li', { class: `ordine-voce ${res.positions[i] ? 'giusta' : 'sbagliata'}` },
        photo(id),
        h('span', { class: 'ordine-num' }, String(i + 1)),
        h('span', { class: 'ordine-segno', 'aria-label': res.positions[i] ? 'al posto giusto' : 'al posto sbagliato' }, icon(res.positions[i] ? 'check' : 'chiudi'))))),
    h('a', { class: 'btn btn-pieno btn-largo', href: '#/classifica', 'data-entra': true }, 'Guarda la classifica'),
    h('a', { class: 'btn btn-fantasma btn-largo', href: '#/menu', 'data-entra': true }, 'Torna ai giochi'));
  return node;
}

function playView(data, container) {
  const order = []; // id nell'ordine toccato
  const count = h('span', { class: 'sezione-nota' });
  const error = h('p', { class: 'errore', role: 'alert' });
  const button = h('button', { type: 'button', class: 'btn btn-pieno btn-largo' }, 'Conferma l\'ordine');
  const reset = h('button', { type: 'button', class: 'btn btn-fantasma btn-largo' }, 'Ricomincia');
  const tiles = new Map();

  const paint = () => {
    for (const [id, t] of tiles) {
      const pos = order.indexOf(id);
      t.num.textContent = pos >= 0 ? String(pos + 1) : '';
      t.el.classList.toggle('scelta', pos >= 0);
      t.el.setAttribute('aria-label', pos >= 0 ? `Foto al posto ${pos + 1}: tocca per toglierla` : 'Tocca per metterla al prossimo posto');
    }
    count.textContent = `${order.length} di ${data.photos.length}`;
    const ready = order.length === data.photos.length && data.photos.every((id) => images.has(id));
    button.disabled = !ready;
    reset.classList.toggle('nascosto', order.length === 0);
  };

  const grid = h('ul', { class: 'ordine-griglia' }, data.photos.map((id) => {
    const num = h('span', { class: 'ordine-num', 'aria-hidden': 'true' });
    const img = photo(id);
    const el = h('button', { type: 'button', class: 'ordine-voce', disabled: !images.has(id), onclick: () => {
      const pos = order.indexOf(id);
      // Togliendo una foto, quelle dopo scalano di un posto
      if (pos >= 0) order.splice(pos, 1); else order.push(id);
      play('tocco');
      haptic(10);
      paint();
    } }, img, num);
    tiles.set(id, { el, num, img });
    return h('li', {}, el);
  }));

  reset.addEventListener('click', () => { order.length = 0; paint(); });
  button.addEventListener('click', async () => {
    error.textContent = '';
    button.disabled = true;
    button.textContent = 'Invio…';
    try {
      const res = await api.answerOrder(state.profile.token, order.slice());
      if (state.me) state.me.orderDone = true;
      play(res.points ? 'giusto' : 'sbagliato');
      bumpCounter(res.total);
      const node = resultView({ ...res, photos: order.slice() });
      container.replaceChildren(node);
      window.scrollTo(0, 0);
      stagger(node, 60);
      if (res.points) confetti(node.querySelector('.finale-medaglia'));
      if (res.newBadges?.length) setTimeout(() => announceMedals(res.newBadges), 900);
    } catch (err) {
      error.textContent = errorText(err);
      shake(button);
      button.textContent = 'Conferma l\'ordine';
      paint();
    }
  });

  paint();
  const node = h('div', {},
    h('p', { class: 'aiuto', 'data-entra': true }, `Tocca le foto dalla più piccola alla più grande. Tocca di nuovo una foto per toglierla. Ogni foto al posto giusto vale ${confettiLabel(data.pointsEach)}; si gioca una volta sola.`),
    h('div', { class: 'sezione-riga', 'data-entra': true }, h('h2', { class: 'sezione' }, 'Le foto'), count),
    h('div', { 'data-entra': true }, grid),
    error, button, reset);
  const onLoad = (id) => {
    const t = tiles.get(id);
    if (!t) return;
    t.img.src = images.get(id);
    t.el.disabled = false;
    paint();
  };
  return { node, onLoad };
}

export async function viewOrder() {
  const token = state.profile.token;
  const data = await api.orderGame(token);
  const container = h('section', { class: 'pagina' });
  let onLoad = () => {};
  if (data.done) {
    container.append(resultView(data));
    onLoad = (id) => container.querySelectorAll('.ordine-img').forEach((img, i) => { if (data.photos[i] === id) img.src = images.get(id); });
  } else {
    const v = playView(data, container);
    container.append(v.node);
    onLoad = v.onLoad;
  }
  const node = framed('menu', 'In ordine di età', container);
  return {
    node,
    after() {
      stagger(node);
      loadAll(token, data.photos, (id) => onLoad(id)).catch(() => {
        container.querySelector('.errore')?.replaceChildren('Alcune foto non sono arrivate: torna indietro e riapri il gioco.');
      });
    },
  };
}
