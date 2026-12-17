// Gioco a domande: timer ad anello, risposte che si illuminano, esito che sale dal basso
import { h, svg } from '../dom.js';
import { icon } from '../icons.js';
import { state, go, errorText, confettiLabel } from '../state.js';
import { counter, bumpCounter } from '../shell.js';
import { stagger, confetti, flyPoints, haptic, shake, countUp } from '../motion.js';
import { play } from '../sound.js';
import { announceMedals } from '../medals.js';
import * as api from '../api.js';

const LETTERS = ['A', 'B', 'C', 'D'];
// Ricarica la schermata attuale (domanda successiva) passando dal router
const reload = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

function timerRing(seconds) {
  const r = 20;
  const c = 2 * Math.PI * r;
  const arc = svg('circle', { cx: 24, cy: 24, r, class: 'timer-pieno', 'stroke-dasharray': c });
  const num = h('span', { class: 'timer-num' }, String(Math.ceil(seconds)));
  const el = h('div', { class: 'timer', role: 'timer' },
    svg('svg', { viewBox: '0 0 48 48', 'aria-hidden': 'true' }, svg('circle', { cx: 24, cy: 24, r, class: 'timer-traccia' }), arc), num);
  return {
    el,
    set(left, total) {
      arc.setAttribute('stroke-dashoffset', String(c * (1 - left / total)));
      num.textContent = String(Math.ceil(left));
      el.classList.toggle('urgente', left <= 5);
    },
  };
}

function gameHead(index, total) {
  return h('header', { class: 'gioco-testa' },
    h('a', { class: 'tasto-tondo', href: '#/menu', 'aria-label': 'Esci dal gioco' }, icon('chiudi')),
    h('div', { class: 'segmenti', 'aria-label': `Domanda ${index} di ${total}` },
      Array.from({ length: total }, (_, i) => h('span', { class: i < index - 1 ? 'fatto' : i === index - 1 ? 'ora' : '' }))),
    counter());
}

function finishedView(game, total) {
  const points = h('span', { class: 'finale-num' }, '0');
  const node = h('div', { class: 'cornice cornice-gioco' },
    gameHead(total + 1, total),
    h('section', { class: 'pagina finale' },
      h('div', { class: 'finale-medaglia', 'data-entra': true }, icon('classifica')),
      h('h1', { class: 'titolo-grande', 'data-entra': true }, 'Gioco completato'),
      h('p', { class: 'aiuto', 'data-entra': true }, `${game.title}: hai risposto a tutte le ${total} domande.`),
      h('p', { class: 'finale-totale', 'data-entra': true }, points, h('span', {}, 'confetti in tutto')),
      h('a', { class: 'btn btn-pieno btn-largo', href: '#/classifica', 'data-entra': true }, 'Guarda la classifica'),
      h('a', { class: 'btn btn-fantasma btn-largo', href: '#/menu', 'data-entra': true }, 'Torna ai giochi')));
  return {
    node,
    after() { stagger(node, 70); countUp(points, 0, state.me ? state.me.points : 0, 1200); },
  };
}

export async function viewGame(gameId) {
  const game = api.games().find((g) => g.id === gameId);
  if (!game) { go('menu'); return null; }
  const q = await api.nextQuestion(state.profile.token, gameId);
  if (q.done) return finishedView(game, q.total);

  const timer = timerRing(q.left);
  const sheet = h('div', { class: 'esito', 'aria-live': 'assertive' });
  const buttons = q.options.map((label, i) =>
    h('button', { class: 'opzione', type: 'button', 'data-entra': true, onclick: () => submit(i) },
      game.kind === 'vf' ? null : h('span', { class: 'opzione-lettera', 'aria-hidden': 'true' }, LETTERS[i]),
      h('span', { class: 'opzione-testo' }, label)));

  const question = game.kind === 'citazione'
    ? h('blockquote', { class: 'domanda citazione', 'data-entra': true }, h('span', { class: 'virgolette', 'aria-hidden': 'true' }, '“'), q.text)
    : h('p', { class: 'domanda', 'data-entra': true }, q.text);

  const node = h('div', { class: 'cornice cornice-gioco' },
    gameHead(q.index, q.total),
    h('section', { class: 'pagina gioco' },
      h('div', { class: 'gioco-riga', 'data-entra': true },
        h('p', { class: 'gioco-nome' }, game.title),
        timer.el),
      question,
      h('div', { class: `opzioni${game.kind === 'vf' ? ' opzioni-vf' : ''}` }, buttons)),
    sheet);

  let answered = false;
  let raf = 0;
  const total = q.seconds;
  const startLeft = q.left;
  let started = 0;

  function tick(now) {
    if (!started) started = now;
    const left = Math.max(0, startLeft - (now - started) / 1000);
    timer.set(left, total);
    if (left <= 0) { submit(null); return; }
    raf = requestAnimationFrame(tick);
  }

  async function submit(choice) {
    if (answered) return;
    answered = true;
    cancelAnimationFrame(raf);
    timer.el.classList.add('fermo');
    buttons.forEach((b) => { b.disabled = true; });
    if (choice !== null) { buttons[choice].classList.add('scelta'); haptic(10); }
    try {
      const r = await api.answer(state.profile.token, gameId, q.id, choice);
      buttons[r.correctIndex].classList.add('giusta');
      if (choice !== null && !r.correct) { buttons[choice].classList.add('sbagliata'); shake(buttons[choice]); haptic([25, 40, 25]); }
      play(r.correct ? 'giusto' : 'sbagliato');
      if (r.newBadges?.length) setTimeout(() => announceMedals(r.newBadges), 900);
      let title;
      let text;
      if (r.correct) { title = 'Giusto!'; text = `+${confettiLabel(r.points)}`; }
      else if (choice === null || r.late) { title = 'Tempo scaduto'; text = 'La risposta giusta è evidenziata.'; }
      else { title = 'Non era questa'; text = 'La risposta giusta è evidenziata.'; }
      const next = h('button', { class: 'btn btn-pieno btn-largo', type: 'button', onclick: reload },
        q.index < q.total ? 'Prossima domanda' : 'Vedi il risultato');
      sheet.replaceChildren(h('div', { class: `esito-pannello ${r.correct ? 'ok' : 'no'}` },
        h('p', { class: 'esito-titolo' }, title), h('p', { class: 'esito-testo' }, text), next));
      sheet.classList.add('aperto');
      if (r.correct) {
        confetti(buttons[r.correctIndex]);
        flyPoints(buttons[r.correctIndex], document.querySelector('.contatore'), `+${r.points}`);
        haptic([15, 30, 15]);
      }
      bumpCounter(r.total);
    } catch (err) {
      sheet.replaceChildren(h('div', { class: 'esito-pannello no' },
        h('p', { class: 'esito-titolo' }, 'Risposta non inviata'),
        h('p', { class: 'esito-testo' }, errorText(err)),
        h('button', { class: 'btn btn-fantasma btn-largo', type: 'button', onclick: reload }, 'Riprova')));
      sheet.classList.add('aperto');
    }
  }

  return {
    node,
    after() {
      stagger(node, 60);
      timer.set(q.left, total);
      raf = requestAnimationFrame(tick);
    },
    cleanup() { cancelAnimationFrame(raf); },
  };
}

