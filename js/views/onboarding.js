// Ingresso: benvenuto, iscrizione in 3 passaggi (nome, foto/avatar, PIN) e rientro con nome + PIN
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { laurel } from '../laurel.js';
import { avatarPicker } from '../avatar.js';
import { saveProfile } from '../storage.js';
import { state, go, errorText } from '../state.js';
import { swap, stagger, shake, confetti, haptic } from '../motion.js';
import * as api from '../api.js';

let root; // contenitore dell'ingresso: i passaggi si sostituiscono qui dentro
const draft = { name: '', avatar: null, pin: '' };

async function step(node, direction = 'avanti') {
  await swap(() => root.replaceChildren(node), direction);
  stagger(node);
  const first = node.querySelector('[data-fuoco]');
  if (first) first.focus({ preventScroll: true });
}

// Testata dei passaggi: freccia indietro e 3 trattini di avanzamento
function stepHead(n, back) {
  return h('div', { class: 'passi-testa' },
    h('button', { type: 'button', class: 'tasto-tondo', 'aria-label': 'Indietro', onclick: back }, icon('indietro')),
    h('div', { class: 'passi', 'aria-label': `Passaggio ${n} di 3` },
      [1, 2, 3].map((i) => h('span', { class: i <= n ? 'fatto' : '' }))),
    h('span', { class: 'tasto-tondo-spazio' }));
}

// Rimpicciolisce il nome finché sta dentro la corona senza spezzare le parole
function fitText(el, maxRem = 3.4, minRem = 1.6) {
  const box = el.parentElement;
  // Se la schermata non è ancora disegnata, riprova al fotogramma successivo
  if (!box.isConnected || !box.clientWidth) { requestAnimationFrame(() => fitText(el, maxRem, minRem)); return; }
  let size = maxRem;
  el.style.fontSize = `${size}rem`;
  while (size > minRem && (el.scrollWidth > box.clientWidth || el.offsetHeight > box.clientHeight * 0.5)) {
    size -= 0.1;
    el.style.fontSize = `${size}rem`;
  }
}

let welcomeImg = null; // foto di lei per il benvenuto (se c'è)

function welcome(config) {
  const title = h('h1', { class: 'lamina' }, config.nome);
  // Con la foto: la foto dentro la corona d'alloro e la scritta sotto; senza: la scritta dentro la corona
  const node = h('section', { class: `benvenuto${welcomeImg ? ' con-foto' : ''}` },
    welcomeImg
      ? [h('div', { class: 'corona corona-foto' }, h('img', { class: 'benvenuto-foto', src: welcomeImg, alt: `Foto di ${config.nome}` }), laurel()),
        h('div', { class: 'benvenuto-titolo' },
          h('p', { class: 'corona-sopra' }, 'Benvenuti alla festa di laurea di'),
          title,
          config.corso ? h('p', { class: 'corona-sotto' }, config.corso) : null)]
      : h('div', { class: 'corona' }, laurel(),
        h('div', { class: 'corona-testo' },
          h('p', { class: 'corona-sopra' }, 'Festa di laurea di'),
          title,
          h('p', { class: 'corona-sotto' }, config.corso))),
    h('p', { class: 'benvenuto-data', 'data-entra': true }, config.data),
    h('div', { class: 'benvenuto-azioni' },
      h('button', { type: 'button', class: 'btn btn-pieno btn-largo', 'data-entra': true, onclick: () => step(nameStep()) }, 'Partecipa'),
      h('button', { type: 'button', class: 'btn btn-fantasma btn-largo', 'data-entra': true, onclick: () => step(loginStep()) }, 'Ho già un profilo')));
  requestAnimationFrame(() => fitText(title));
  return node;
}

function nameStep() {
  const input = h('input', {
    id: 'nome', type: 'text', autocomplete: 'nickname', maxlength: 24, enterkeyhint: 'next',
    class: 'campo campo-grande', placeholder: 'Il tuo nome', 'data-fuoco': true, value: draft.name,
    'aria-describedby': 'nome-aiuto nome-errore',
  });
  const error = h('p', { id: 'nome-errore', class: 'errore', role: 'alert' });
  const button = h('button', { class: 'btn btn-pieno btn-largo', type: 'submit' }, 'Continua');
  const form = h('form', { class: 'passo', novalidate: true },
    stepHead(1, () => step(welcome(state.config), 'indietro')),
    h('h2', { class: 'passo-titolo', 'data-entra': true }, 'Come ti chiamano gli amici?'),
    h('label', { for: 'nome', class: 'solo-lettori' }, 'Nome'),
    h('div', { 'data-entra': true }, input),
    h('p', { id: 'nome-aiuto', class: 'aiuto', 'data-entra': true }, 'Lo vedranno tutti in classifica e non si potrà cambiare.'),
    error,
    h('div', { class: 'passo-fondo' }, button));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    button.disabled = true;
    try {
      const { name } = await api.checkName(input.value);
      draft.name = name;
      step(avatarStep());
    } catch (err) {
      error.textContent = errorText(err);
      shake(input);
      input.focus();
    } finally { button.disabled = false; }
  });
  return form;
}

function avatarStep() {
  const picker = avatarPicker(draft.name, draft.avatar);
  return h('section', { class: 'passo' },
    stepHead(2, () => { draft.avatar = picker.value; step(nameStep(), 'indietro'); }),
    h('h2', { class: 'passo-titolo', 'data-entra': true }, 'Fatti riconoscere'),
    h('p', { class: 'aiuto', 'data-entra': true }, 'La tua faccia o un avatar: comparirà accanto al nome in classifica.'),
    h('div', { 'data-entra': true }, picker.el),
    h('div', { class: 'passo-fondo' },
      h('button', { type: 'button', class: 'btn btn-pieno btn-largo', onclick: () => { draft.avatar = picker.value; step(pinStep()); } }, 'Continua')));
}

// Campo PIN: 4 caselle che si riempiono; sotto c'è un vero campo numerico nascosto
function pinField(onComplete) {
  const input = h('input', {
    type: 'text', inputmode: 'numeric', pattern: '[0-9]*', maxlength: 4, autocomplete: 'off',
    class: 'pin-vero', 'aria-label': 'PIN di 4 cifre', 'data-fuoco': true,
  });
  const cells = [0, 1, 2, 3].map(() => h('span', { class: 'pin-casella' }));
  const box = h('div', { class: 'pin', onclick: () => input.focus() }, input, cells);
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 4);
    cells.forEach((c, i) => {
      const filled = i < input.value.length;
      if (filled && !c.classList.contains('piena')) {
        c.animate?.([{ transform: 'scale(.7)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
      }
      c.classList.toggle('piena', filled);
      c.classList.toggle('attiva', i === input.value.length);
    });
    if (input.value.length === 4) onComplete(input.value);
  });
  input.addEventListener('focus', () => box.classList.add('a-fuoco'));
  input.addEventListener('blur', () => box.classList.remove('a-fuoco'));
  cells[0].classList.add('attiva');
  return {
    el: box,
    reset() { input.value = ''; input.dispatchEvent(new Event('input')); input.focus(); },
    shake() { shake(box); haptic([30, 40, 30]); },
  };
}

// PIN facili da indovinare: stessa regola del server (pinBanale in Codice.gs)
function pinBanale(pin) {
  const c = pin.split('').map(Number);
  const passo = c[1] - c[0];
  if (Math.abs(passo) <= 1 && c.every((x, i) => i === 0 || x - c[i - 1] === passo)) return true;
  if (c[0] === c[2] && c[1] === c[3]) return true;
  if (c[0] === c[1] && c[2] === c[3]) return true;
  const n = Number(pin);
  return n >= 1950 && n <= 2029;
}

function pinStep(confirming = false) {
  const title = h('h2', { class: 'passo-titolo', 'data-entra': true }, confirming ? 'Ripeti il PIN' : 'Scegli un PIN di 4 cifre');
  const error = h('p', { class: 'errore', role: 'alert' });
  const status = h('p', { class: 'aiuto', 'data-entra': true },
    confirming ? 'Per essere sicuri che te lo ricordi.' : 'Ti servirà solo se cambi telefono o cancelli la cronologia: con nome e PIN ritrovi il tuo profilo.');
  const field = pinField(async (pin) => {
    error.textContent = '';
    if (!confirming) {
      if (pinBanale(pin)) {
        error.textContent = 'PIN troppo facile da indovinare: evita 1234, 0000, coppie ripetute e anni.';
        field.shake();
        setTimeout(() => field.reset(), 400);
        return;
      }
      draft.pin = pin; step(pinStep(true)); return;
    }
    if (pin !== draft.pin) {
      error.textContent = 'I due PIN non coincidono. Riprova.';
      field.shake();
      setTimeout(() => field.reset(), 400);
      return;
    }
    status.textContent = 'Creo il tuo profilo…';
    try {
      const profile = await api.register(draft.name, draft.pin, draft.avatar);
      saveProfile(profile);
      state.profile = { token: profile.token, name: profile.name };
      draft.pin = '';
      haptic(20);
      confetti(field.el);
      setTimeout(() => go('menu'), 650);
    } catch (err) {
      error.textContent = errorText(err);
      field.shake();
      field.reset();
    }
  });
  return h('section', { class: 'passo' },
    stepHead(3, () => step(confirming ? pinStep(false) : avatarStep(), 'indietro')),
    title, status, h('div', { 'data-entra': true }, field.el), error);
}

function loginStep() {
  const nameInput = h('input', {
    id: 'login-nome', type: 'text', autocomplete: 'nickname', maxlength: 24, class: 'campo campo-grande',
    placeholder: 'Il tuo nome', 'data-fuoco': true,
  });
  const error = h('p', { class: 'errore', role: 'alert' });
  const field = pinField(async (pin) => {
    error.textContent = '';
    try {
      const profile = await api.login(nameInput.value, pin);
      saveProfile(profile);
      state.profile = { token: profile.token, name: profile.name };
      haptic(20);
      go('menu');
    } catch (err) {
      error.textContent = errorText(err);
      field.shake();
      setTimeout(() => field.reset(), 400);
    }
  });
  return h('section', { class: 'passo' },
    h('div', { class: 'passi-testa' },
      h('button', { type: 'button', class: 'tasto-tondo', 'aria-label': 'Indietro', onclick: () => step(welcome(state.config), 'indietro') }, icon('indietro')),
      h('span'), h('span', { class: 'tasto-tondo-spazio' })),
    h('h2', { class: 'passo-titolo', 'data-entra': true }, 'Bentornato'),
    h('p', { class: 'aiuto', 'data-entra': true }, 'Scrivi il nome con cui ti sei iscritto e il tuo PIN.'),
    h('label', { for: 'login-nome', class: 'solo-lettori' }, 'Nome'),
    h('div', { 'data-entra': true }, nameInput),
    h('p', { class: 'etichetta', 'data-entra': true }, 'PIN'),
    h('div', { 'data-entra': true }, field.el),
    error,
    h('p', { class: 'aiuto piccolo', 'data-entra': true }, 'PIN dimenticato? Chiedi a chi organizza la festa: può dartene uno nuovo.'));
}

export async function viewOnboarding() {
  const config = state.config || (state.config = await api.getConfig());
  // La foto aspetta al massimo 3 secondi: con poco segnale si parte senza
  if (!welcomeImg) welcomeImg = await Promise.race([api.welcomePhoto().catch(() => null), new Promise((r) => setTimeout(() => r(null), 3000))]);
  root = h('div', { class: 'ingresso' });
  root.append(welcome(config));
  return {
    node: root,
    after() { stagger(root); },
  };
}
