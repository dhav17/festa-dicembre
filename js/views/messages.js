// Dedica: un solo biglietto a testa per la festeggiata (il limite è controllato dal server)
import { h } from '../dom.js';
import { icon } from '../icons.js';
import { state, errorText } from '../state.js';
import { framed } from '../shell.js';
import { stagger, swap, shake, confetti } from '../motion.js';
import { play } from '../sound.js';
import { announceMedals } from '../medals.js';
import * as api from '../api.js';

const MAX = 1000;

function sentView() {
  const node = h('div', { class: 'finale inviata' },
    h('div', { class: 'busta', 'data-entra': true }, icon('check', 'busta-check')),
    h('h1', { class: 'titolo-grande', 'data-entra': true }, 'Dedica inviata'),
    h('p', { class: 'aiuto', 'data-entra': true }, 'La leggerà dopo la festa, con calma.'),
    h('a', { class: 'btn btn-pieno btn-largo', href: '#/menu', 'data-entra': true }, 'Torna ai giochi'));
  return node;
}

function form(container) {
  const nome = state.config ? state.config.nome : 'la festeggiata';
  const area = h('textarea', {
    id: 'dedica', maxlength: MAX, rows: 8, class: 'biglietto-testo',
    placeholder: `Cara ${nome}…`, 'aria-describedby': 'dedica-conta',
  });
  const count = h('span', { id: 'dedica-conta', class: 'biglietto-conta' }, `0/${MAX}`);
  const error = h('p', { class: 'errore', role: 'alert' });
  const button = h('button', { class: 'btn btn-pieno btn-largo', type: 'submit' }, 'Invia la dedica');
  area.addEventListener('input', () => {
    count.textContent = `${area.value.length}/${MAX}`;
    count.classList.toggle('quasi', area.value.length > MAX * 0.9);
  });

  const f = h('form', { class: 'modulo', novalidate: true },
    h('p', { class: 'aiuto', 'data-entra': true }, 'Solo lei la leggerà. Il tuo nome non compare: se vuoi che sappia chi sei, firmala. Puoi inviarne una sola: rileggila prima di inviare.'),
    h('div', { class: 'biglietto', 'data-entra': true },
      h('label', { for: 'dedica', class: 'biglietto-intestazione' }, `Per ${nome}`),
      area, count),
    error,
    h('div', { 'data-entra': true }, button));

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.textContent = '';
    button.disabled = true;
    button.textContent = 'Invio…';
    try {
      const res = await api.sendMessage(state.profile.token, area.value);
      if (state.me) state.me.messageSent = true;
      play('inviato');
      const sent = sentView();
      await swap(() => container.replaceChildren(sent));
      stagger(sent, 80);
      confetti(sent.querySelector('.busta'));
      if (res.newBadges?.length) setTimeout(() => announceMedals(res.newBadges), 700);
    } catch (err) {
      // Già arrivata (da un altro telefono, o la rete è caduta dopo l'invio)
      if (err?.code === 'DEDICA_GIA_INVIATA') {
        if (state.me) state.me.messageSent = true;
        const sent = sentView();
        await swap(() => container.replaceChildren(sent));
        stagger(sent, 80);
        return;
      }
      error.textContent = errorText(err);
      shake(area.parentElement);
      button.disabled = false;
      button.textContent = 'Invia la dedica';
    }
  });
  return f;
}

export async function viewMessages() {
  const container = h('section', { class: 'pagina' });
  container.append(state.me?.messageSent ? sentView() : form(container));
  const node = framed('dediche', 'Una dedica', container);
  return { node, after() { stagger(node); } };
}
