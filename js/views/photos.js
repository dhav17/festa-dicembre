// Caccia fotografica: elenco delle sfide, poi la pagina di ogni sfida con fotocamera,
// galleria temporanea (solo sul telefono) e invio di al massimo 3 foto scelte
import { h, svg } from '../dom.js';
import { icon } from '../icons.js';
import { state, toast, errorText } from '../state.js';
import { framed } from '../shell.js';
import { stagger, motionOk } from '../motion.js';
import { play } from '../sound.js';
import { announceMedals } from '../medals.js';
import * as api from '../api.js';

const MAX_PHOTO_MB = 20;
const MAX_PER_CHALLENGE = 3; // lo stesso limite è controllato dal server
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/heic', 'image/heif'];
// Errori per cui riprovare non serve: la foto torna nella galleria temporanea
const FINAL_ERRORS = ['SFIDA_PIENA', 'TROPPE_FOTO', 'FOTO_CHIUSE', 'FOTO_NON_VALIDA', 'PROFILO_SCONOSCIUTO'];

// Restano in memoria cambiando schermata, si perdono chiudendo la pagina.
// Stati di una foto: bozza (nella galleria temporanea), attesa, invio, riprovo, errore, fatto
const items = [];
let sent = null;      // foto già ricevute dal server: { idSfida: quante }
let owner = null;     // a quale profilo appartengono
let uploading = false;
let refresh = null;   // aggiorna i testi della schermata aperta

const inSending = (i) => ['attesa', 'invio', 'riprovo', 'errore'].includes(i.status);
const ofChallenge = (id) => items.filter((i) => i.challengeId === id);
const sentCount = (id) => sent[id] || 0;
const chosen = (id) => ofChallenge(id).filter((i) => i.status === 'bozza' && i.selected);
// Posti ancora liberi per la sfida, contando anche le foto in viaggio
const freeSlots = (id) => Math.max(0, MAX_PER_CHALLENGE - sentCount(id) - ofChallenge(id).filter(inSending).length);

window.addEventListener('beforeunload', (e) => {
  if (items.some((i) => i.status !== 'fatto')) e.preventDefault();
});

function newKey() {
  return [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ---------- Una foto ----------

function toggle(item) {
  if (item.status !== 'bozza') return;
  if (!item.selected && chosen(item.challengeId).length >= freeSlots(item.challengeId)) {
    toast(freeSlots(item.challengeId) ? `Puoi inviare al massimo ${MAX_PER_CHALLENGE} foto per sfida: togline una.` : 'Per questa sfida non puoi inviare altre foto.');
    return;
  }
  item.selected = !item.selected;
  play('tocco');
  render(item);
  refresh?.();
}

function makeTile(item) {
  const r = 15;
  const c = 2 * Math.PI * r;
  item.arc = svg('circle', { cx: 18, cy: 18, r, class: 'coda-anello-pieno', 'stroke-dasharray': c, 'stroke-dashoffset': c });
  item.c = c;
  item.status_el = h('span', { class: 'coda-stato' });
  item.retry = h('button', { type: 'button', class: 'coda-riprova', 'aria-label': 'Riprova a inviare', onclick: () => { item.status = 'attesa'; item.attempts = 0; render(item); pump(); } }, icon('riprova'));
  item.pick = h('button', { type: 'button', class: 'coda-scegli', onclick: () => toggle(item) }, h('span', { class: 'coda-spunta', 'aria-hidden': 'true' }, icon('check')));
  const thumb = h('img', { alt: '', class: 'coda-img' });
  // Anteprima locale: la foto non lascia il telefono per mostrarla
  item.url = item.url || URL.createObjectURL(item.file);
  thumb.src = item.url;
  thumb.addEventListener('error', () => thumb.classList.add('senza-anteprima'), { once: true });
  item.tile = h('li', { class: 'coda-voce' },
    thumb,
    h('span', { class: 'coda-velo' },
      svg('svg', { viewBox: '0 0 36 36', class: 'coda-anello', 'aria-hidden': 'true' },
        svg('circle', { cx: 18, cy: 18, r, class: 'coda-anello-traccia' }), item.arc),
      icon('check', 'coda-fatto'), item.retry),
    item.status_el, item.pick);
  render(item);
  return item.tile;
}

function render(item) {
  if (!item.tile) return;
  item.tile.dataset.stato = item.status;
  item.arc.setAttribute('stroke-dashoffset', String(item.c * (1 - item.progress)));
  item.status_el.textContent = { bozza: '', attesa: 'In coda', invio: `${Math.round(item.progress * 100)}%`, fatto: 'Inviata', errore: 'Non inviata', riprovo: 'Riprovo…' }[item.status];
  const n = ofChallenge(item.challengeId).indexOf(item) + 1;
  item.pick.setAttribute('aria-pressed', String(item.selected));
  item.pick.setAttribute('aria-label', `Foto ${n}: ${item.selected ? 'scelta, tocca per toglierla' : 'tocca per sceglierla'}`);
}

// ---------- Invio, una foto alla volta ----------

async function pump() {
  if (uploading) return;
  uploading = true;
  let item;
  while ((item = items.find((i) => i.status === 'attesa'))) {
    const current = item;
    current.status = 'invio';
    current.progress = 0;
    render(current);
    try {
      const res = await api.uploadPhoto(current.token, current.file, current.challengeId, (p) => { current.progress = p; render(current); }, current.key);
      play('inviato');
      if (res.newBadges?.length) announceMedals(res.newBadges);
      current.status = 'fatto';
      current.progress = 1;
      if (current.token === owner) sent[current.challengeId] = sentCount(current.challengeId) + 1;
      render(current);
      if (motionOk()) current.tile?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    } catch (err) {
      current.attempts += 1;
      if (FINAL_ERRORS.includes(err?.code)) {
        current.status = 'bozza';
        current.selected = false;
        toast(errorText(err));
        // Il server sa quante foto ha davvero: ci si riallinea
        if (err.code === 'SFIDA_PIENA' && current.token === owner) sent[current.challengeId] = MAX_PER_CHALLENGE;
        render(current);
      } else if (current.attempts < 3) {
        current.status = 'riprovo';
        render(current);
        await new Promise((r) => setTimeout(r, 1000 * 2 ** current.attempts));
        current.status = 'attesa';
      } else {
        current.status = 'errore';
        render(current);
      }
    }
    refresh?.();
  }
  uploading = false;
}

function addFiles(files, challengeId, grid) {
  for (const file of files) {
    const nameOk = /\.(jpe?g|png|heic|heif)$/i.test(file.name);
    if (!PHOTO_TYPES.includes(file.type) && !nameOk) { toast(`"${file.name}" non è una foto supportata (JPEG, PNG o HEIC).`); continue; }
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) { toast(`"${file.name}" supera ${MAX_PHOTO_MB} MB.`); continue; }
    const item = { file, challengeId, token: owner, key: newKey(), status: 'bozza', selected: false, progress: 0, attempts: 0 };
    items.unshift(item);
    const tile = makeTile(item);
    grid.prepend(tile);
    if (motionOk()) tile.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
  }
  refresh?.();
}

// ---------- Schermate ----------

function viewList(list) {
  const total = h('span', { class: 'sezione-nota' });
  const rows = list.map((c) => {
    const note = h('span', { class: 'sfida-nota' });
    const row = h('a', { class: 'sfida-riga', href: `#/foto/${c.id}` },
      h('span', { class: 'sfida-segno', 'aria-hidden': 'true' }, icon('check')),
      h('span', { class: 'sfida-testo' }, c.text), note);
    return { c, note, row };
  });
  refresh = () => {
    for (const { c, note, row } of rows) {
      const n = sentCount(c.id);
      const mine = ofChallenge(c.id);
      const drafts = mine.filter((i) => i.status === 'bozza').length;
      row.classList.toggle('fatta', n > 0);
      note.textContent = mine.some((i) => i.status === 'errore') ? 'Non inviata'
        : mine.some(inSending) ? 'Invio…'
        : drafts && freeSlots(c.id) ? 'Da inviare'
        : n ? `${n} di ${MAX_PER_CHALLENGE}` : '';
    }
    total.textContent = `${list.filter((c) => sentCount(c.id) > 0).length} di ${list.length}`;
  };
  return h('section', { class: 'pagina' },
    h('p', { class: 'aiuto', 'data-entra': true }, `Tocca una sfida, scatta e scegli fino a ${MAX_PER_CHALLENGE} foto da inviare. Le vedrà solo la festeggiata.`),
    h('div', { class: 'sezione-riga', 'data-entra': true }, h('h2', { class: 'sezione' }, 'Sfide'), total),
    h('ul', { class: 'sfide', 'data-entra': true }, rows.map((r) => h('li', {}, r.row))));
}

function viewChallenge(c) {
  const count = h('span', { class: 'sezione-nota' });
  const hint = h('p', { class: 'aiuto', 'aria-live': 'polite' });
  const button = h('button', { type: 'button', class: 'btn btn-pieno btn-largo', onclick: () => {
    const now = chosen(c.id).slice(0, freeSlots(c.id));
    for (const item of now) { item.status = 'attesa'; item.selected = false; item.attempts = 0; render(item); }
    refresh();
    pump();
  } });
  const grid = h('ul', { class: 'coda', 'aria-label': 'Galleria temporanea' }, ofChallenge(c.id).map(makeTile));

  // Due ingressi: "capture" apre subito la fotocamera (una foto alla volta), l'altro la galleria
  const camera = h('input', { type: 'file', id: 'file-foto', accept: 'image/*', capture: 'environment', class: 'nascosto' });
  const gallery = h('input', { type: 'file', id: 'file-galleria', accept: `${PHOTO_TYPES.join(',')},.heic,.heif`, multiple: true, class: 'nascosto' });
  for (const input of [camera, gallery]) {
    input.addEventListener('change', () => { addFiles([...input.files], c.id, grid); input.value = ''; });
  }
  const shoot = h('div', { class: 'scatto-area', 'data-entra': true },
    h('label', { for: 'file-foto', class: 'scatto' },
      h('span', { class: 'scatto-anello', 'aria-hidden': 'true' }),
      icon('foto', 'scatto-icona'),
      h('span', { class: 'solo-lettori' }, 'Scatta una foto')),
    h('p', { class: 'scatto-testo' }, 'Tocca per scattare'),
    h('label', { for: 'file-galleria', class: 'btn btn-vetro scatto-galleria' }, 'Scegli dalla galleria'));

  refresh = () => {
    const n = chosen(c.id).length;
    const drafts = ofChallenge(c.id).filter((i) => i.status === 'bozza').length;
    const free = freeSlots(c.id);
    const full = sentCount(c.id) >= MAX_PER_CHALLENGE;
    count.textContent = `${sentCount(c.id)} di ${MAX_PER_CHALLENGE} inviate`;
    shoot.classList.toggle('nascosto', full);
    button.classList.toggle('nascosto', !drafts || !free);
    button.disabled = n === 0;
    button.textContent = n === 0 ? 'Scegli le foto da inviare' : n === 1 ? 'Invia 1 foto' : `Invia ${n} foto`;
    hint.textContent = full ? 'Sfida completata: le tue foto sono arrivate.'
      : ofChallenge(c.id).some((i) => i.status === 'errore') ? 'Una foto non è partita: tocca la freccia per riprovare.'
      : !free ? 'Invio in corso: tieni aperta questa pagina.'
      : drafts ? `Tocca quelle da inviare, al massimo ${free}. Finché non le invii restano solo qui: se chiudi la pagina si perdono.`
      : 'Le foto che scatti compaiono qui sotto. Poi scegli tu quali inviare.';
  };

  return h('section', { class: 'pagina' },
    h('a', { class: 'sfida-torna', href: '#/foto', 'data-entra': true }, icon('indietro'), 'Tutte le sfide'),
    h('h1', { class: 'sfida-titolo', 'data-entra': true }, c.text),
    shoot, camera, gallery,
    h('div', { class: 'sezione-riga' }, h('h2', { class: 'sezione' }, 'Le tue foto'), count),
    hint, grid, button);
}

export async function viewPhotos(challengeId) {
  const token = state.profile.token;
  if (owner !== token) {
    // Primo ingresso, o altro profilo sullo stesso telefono: si riparte da zero
    const counts = await api.myPhotos(token);
    for (const i of items) if (i.url) URL.revokeObjectURL(i.url);
    items.length = 0;
    sent = { ...counts };
    owner = token;
  }
  const list = api.challenges();
  const challenge = list.find((c) => c.id === challengeId);
  const node = framed('foto', 'Caccia fotografica', challenge ? viewChallenge(challenge) : viewList(list));
  const mine = refresh;
  mine();
  return {
    node,
    after() { stagger(node); },
    cleanup() { if (refresh === mine) refresh = null; },
  };
}
