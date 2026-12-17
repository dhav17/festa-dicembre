// Profilo: cambiare foto o avatar
import { h } from '../dom.js';
import { avatarPicker } from '../avatar.js';
import { state, go, errorText, toast } from '../state.js';
import { framed, soundToggle } from '../shell.js';
import { medalShelf, MEDALS } from '../medals.js';
import { stagger } from '../motion.js';
import * as api from '../api.js';

export async function viewProfile() {
  const me = state.me || (state.me = await api.me(state.profile.token));
  const picker = avatarPicker(me.name, me.avatar || undefined);
  const error = h('p', { class: 'errore', role: 'alert' });
  const button = h('button', { class: 'btn btn-pieno btn-largo', type: 'button' }, 'Salva');
  button.addEventListener('click', async () => {
    error.textContent = '';
    button.disabled = true;
    try {
      const updated = await api.updateAvatar(state.profile.token, picker.value);
      state.me = { ...state.me, avatar: updated.avatar };
      toast('Foto profilo aggiornata.');
      go('menu');
    } catch (err) {
      error.textContent = errorText(err);
      button.disabled = false;
    }
  });

  const node = framed(null, 'Il tuo profilo',
    h('section', { class: 'pagina' },
      h('p', { class: 'saluto centrato', 'data-entra': true }, me.name),
      h('div', { 'data-entra': true }, picker.el),
      error,
      h('div', { 'data-entra': true }, button),
      h('div', { class: 'sezione-riga', 'data-entra': true },
        h('h2', { class: 'sezione' }, 'Suoni'),
        soundToggle()),
      h('div', { class: 'sezione-riga', 'data-entra': true },
        h('h2', { class: 'sezione' }, 'Le tue medaglie'),
        h('span', { class: 'sezione-nota' }, `${(me.badges || []).length} di ${MEDALS.length}`)),
      h('div', { 'data-entra': true }, medalShelf(me.badges || [])),
      h('p', { class: 'aiuto piccolo centrato', 'data-entra': true },
        'Cambi telefono o cancelli la cronologia? Tocca "Ho già un profilo" e rientra con nome e PIN.')));
  return { node, after() { stagger(node); } };
}
