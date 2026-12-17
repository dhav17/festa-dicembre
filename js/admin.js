// Pannello admin: si apre da /admin.html (non è collegato all'app).
// La password resta solo in questa scheda del browser (sessionStorage) e si invia al server a ogni azione.
import { h } from './dom.js';
import { admin } from './api.js';

const root = document.getElementById('admin');
const KEY = 'laurea.admin';
let password = sessionStorage.getItem(KEY) || '';
let stato = null;
let filtro = '';

function toast(text) {
  const box = document.getElementById('avviso');
  box.textContent = text;
  box.classList.add('visibile');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => box.classList.remove('visibile'), 3400);
}

const ora = (ms) => (ms ? new Date(ms).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : '');

// Esegue un'azione admin; se la password è sbagliata torna alla schermata di accesso
async function esegui(azione, dati = {}, messaggio = '') {
  try {
    stato = await admin(azione, { password, ...dati });
    if (messaggio) toast(messaggio);
    mostraPannello();
  } catch (err) {
    if (err.code === 'ADMIN_ERRATO') { sessionStorage.removeItem(KEY); password = ''; mostraAccesso(err.message); return; }
    toast(err.message || 'Non riuscito. Riprova.');
  }
}

function mostraAccesso(errore = '') {
  const input = h('input', { type: 'password', class: 'campo', autocomplete: 'current-password', placeholder: 'Password', 'aria-label': 'Password del pannello' });
  const err = h('p', { class: 'errore', role: 'alert' }, errore);
  const entra = async () => {
    password = input.value.trim();
    if (password.length < 20) { err.textContent = 'La password è lunga almeno 20 caratteri.'; return; }
    sessionStorage.setItem(KEY, password);
    await esegui('adminStato');
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') entra(); });
  root.replaceChildren(
    h('h1', {}, 'Gestione festa'),
    h('p', { class: 'aiuto' }, 'Pagina riservata a chi organizza.'),
    input, err,
    h('button', { type: 'button', class: 'btn btn-pieno btn-largo', onclick: entra }, 'Entra'));
  input.focus();
}

function interruttore(titolo, chiave, aperto) {
  return h('div', { class: 'adm-riga' },
    h('span', {}, titolo, ': ', h('span', { class: `adm-stato ${aperto ? 'si' : 'no'}` }, aperto ? 'aperte' : 'chiuse')),
    h('button', { type: 'button', class: 'btn btn-fantasma adm-piccolo', onclick: () => esegui('adminImposta', { chiave, valore: !aperto }, `${titolo} ${aperto ? 'chiuse' : 'aperte'}`) },
      aperto ? 'Chiudi' : 'Apri'));
}

function rigaProfilo(p) {
  const pinBox = h('div', { class: 'adm-pin nascosto' });
  const pinInput = h('input', { type: 'text', inputmode: 'numeric', maxlength: 4, class: 'campo', placeholder: '0000', 'aria-label': `Nuovo PIN per ${p.name}` });
  pinBox.append(pinInput, h('button', { type: 'button', class: 'btn btn-pieno adm-piccolo', onclick: () => {
    if (!/^\d{4}$/.test(pinInput.value)) { toast('Il PIN deve avere 4 cifre.'); return; }
    esegui('adminNuovoPin', { id: p.id, pin: pinInput.value }, `PIN di ${p.name} cambiato: comunicaglielo.`);
  } }, 'Salva PIN'));

  // Eliminare chiede un secondo tocco entro 4 secondi
  const elimina = h('button', { type: 'button', class: 'btn btn-fantasma adm-piccolo adm-pericolo' }, 'Elimina');
  elimina.addEventListener('click', () => {
    if (elimina.classList.contains('conferma')) { esegui('adminElimina', { id: p.id }, `${p.name} eliminato.`); return; }
    elimina.classList.add('conferma');
    elimina.textContent = 'Tocca di nuovo per eliminare';
    setTimeout(() => { elimina.classList.remove('conferma'); elimina.textContent = 'Elimina'; }, 4000);
  });

  return h('li', { class: 'adm-profilo' },
    h('div', { class: 'adm-nome' }, p.name, p.bloccato ? h('span', { class: 'adm-bloccato' }, ' · bloccato') : null),
    h('div', { class: 'adm-info' }, `${p.points} confetti · ${p.foto} foto · iscritto alle ${ora(p.creato)}`),
    h('div', { class: 'adm-azioni' },
      p.bloccato ? h('button', { type: 'button', class: 'btn btn-pieno adm-piccolo', onclick: () => esegui('adminSblocca', { id: p.id }, `${p.name} sbloccato.`) }, 'Sblocca') : null,
      h('button', { type: 'button', class: 'btn btn-fantasma adm-piccolo', onclick: () => pinBox.classList.toggle('nascosto') }, 'Nuovo PIN'),
      elimina),
    pinBox);
}

function mostraPannello() {
  const s = stato;
  const tetto = h('input', { type: 'number', min: 1, max: 500, class: 'campo', value: s.tetto, 'aria-label': 'Tetto iscrizioni' });
  const lista = h('ul', { class: 'adm-profili' });
  const cerca = h('input', { type: 'search', class: 'campo adm-cerca', placeholder: 'Cerca un nome', value: filtro, 'aria-label': 'Cerca un nome' });
  const riempi = () => {
    const f = filtro.toLocaleLowerCase('it');
    const visibili = s.profili.filter((p) => p.name.toLocaleLowerCase('it').includes(f));
    lista.replaceChildren(...(visibili.length ? visibili.map(rigaProfilo) : [h('li', { class: 'aiuto' }, 'Nessun profilo.')]));
  };
  cerca.addEventListener('input', () => { filtro = cerca.value; riempi(); });
  riempi();

  root.replaceChildren(
    h('h1', {}, 'Gestione festa'),
    h('div', { class: 'adm-totali' }, h('span', {}, `${s.totali.profili} iscritti`), h('span', {}, `${s.totali.foto} foto`), h('span', {}, `${s.totali.dediche} dediche`)),
    h('section', { class: 'adm-riquadro' },
      interruttore('Iscrizioni', 'iscrizioni_aperte', s.iscrizioni_aperte),
      interruttore('Foto', 'foto_aperte', s.foto_aperte),
      h('div', { class: 'adm-riga' },
        h('span', {}, 'Tetto iscritti'),
        h('div', { class: 'adm-tetto' }, tetto,
          h('button', { type: 'button', class: 'btn btn-fantasma adm-piccolo', onclick: () => {
            const n = Number(tetto.value);
            if (!Number.isInteger(n) || n < 1 || n > 500) { toast('Scrivi un numero da 1 a 500.'); return; }
            esegui('adminImposta', { chiave: 'tetto', valore: n }, `Tetto: ${n} iscritti.`);
          } }, 'Salva')))),
    h('section', { class: 'adm-riquadro' },
      h('div', { class: 'adm-riga' },
        h('h2', { class: 'sezione' }, 'Profili (più recenti in alto)'),
        h('button', { type: 'button', class: 'btn btn-vetro adm-piccolo', onclick: () => esegui('adminStato', {}, 'Aggiornato.') }, 'Aggiorna')),
      cerca, lista),
    h('button', { type: 'button', class: 'btn btn-fantasma btn-largo', onclick: () => { sessionStorage.removeItem(KEY); password = ''; mostraAccesso(); } }, 'Esci'));
}

if (password) esegui('adminStato'); else mostraAccesso();
