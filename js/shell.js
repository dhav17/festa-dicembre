// Cornice comune delle schermate: barra in alto con profilo e confetti, barra delle schede in basso
import { h, confettoIcon } from './dom.js';
import { icon } from './icons.js';
import { renderAvatar } from './avatar.js';
import { state, confettiLabel } from './state.js';
import { countUp } from './motion.js';
import { soundOn, setSound, play } from './sound.js';

export const TABS = [
  { path: 'menu', label: 'Giochi', icon: 'giochi' },
  { path: 'foto', label: 'Foto', icon: 'foto' },
  { path: 'dediche', label: 'Dedica', icon: 'dedica' },
  { path: 'classifica', label: 'Classifica', icon: 'classifica' },
];

export function counter(points = state.me ? state.me.points : 0) {
  return h('span', { class: 'contatore', 'aria-label': confettiLabel(points) },
    confettoIcon(), h('span', { class: 'contatore-num' }, String(points)));
}

// Aggiorna il contatore con un piccolo salto e il numero che sale
export function bumpCounter(points) {
  const old = state.me ? state.me.points : 0;
  if (state.me) state.me.points = points;
  const box = document.querySelector('.contatore');
  if (!box) return;
  box.setAttribute('aria-label', confettiLabel(points));
  countUp(box.querySelector('.contatore-num'), old, points, 700);
  box.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }],
    { duration: 500, delay: 650, easing: 'cubic-bezier(.3,1.6,.5,1)' });
}

export function topBar(title) {
  const me = state.me || { name: state.profile?.name };
  return h('header', { class: 'barra' },
    h('a', { class: 'barra-profilo', href: '#/profilo', 'aria-label': 'Il tuo profilo' },
      renderAvatar(me.avatar, me.name, 'avatar-s mio-avatar')),
    h('span', { class: 'barra-titolo' }, title),
    counter());
}

export function tabBar(active) {
  return h('nav', { class: 'schede', 'aria-label': 'Sezioni' },
    TABS.map((t) => h('a', {
      class: `scheda${t.path === active ? ' attiva' : ''}`, href: `#/${t.path}`,
      'aria-current': t.path === active ? 'page' : null,
    }, t.path === active ? h('span', { class: 'scheda-pillola', 'aria-hidden': 'true' }) : null,
    icon(t.icon), h('span', {}, t.label))));
}

// Pulsante per accendere/spegnere i suoni
export function soundToggle() {
  const btn = h('button', { type: 'button', class: 'tasto-tondo tasto-suono' });
  const paint = () => {
    const on = soundOn();
    btn.replaceChildren(icon(on ? 'suono' : 'muto'));
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Suoni accesi: tocca per spegnerli' : 'Suoni spenti: tocca per accenderli');
  };
  btn.addEventListener('click', () => {
    setSound(!soundOn());
    paint();
    play('tocco');
  });
  paint();
  return btn;
}

// Schermata con cornice completa
export function framed(active, title, ...content) {
  return h('div', { class: 'cornice' },
    topBar(title),
    h('div', { class: 'contenuto' }, content),
    tabBar(active));
}
