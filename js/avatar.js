// Foto profilo o avatar disegnato: visualizzazione, scelta e riduzione della foto
import { h } from './dom.js';
import { avatarDrawing, AVATAR_IDS, AVATAR_COLORS, avatarLabel, icon } from './icons.js';
import { motionOk } from './motion.js';

const PHOTO_PREFIX = 'data:image/jpeg;base64,';
const AVATAR_PX = 320; // lato della miniatura salvata

// Accetta solo foto JPEG in base64 create da noi (niente indirizzi esterni o altro)
export function isSafePhoto(data) {
  return typeof data === 'string' && data.startsWith(PHOTO_PREFIX) &&
    data.length < 200000 && /^[A-Za-z0-9+/=]+$/.test(data.slice(PHOTO_PREFIX.length));
}

function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toLocaleUpperCase('it');
}

// Cerchio con foto, avatar disegnato o iniziali
export function renderAvatar(avatar, name, cls = '') {
  const box = h('span', { class: `avatar ${cls}`.trim() });
  if (avatar && avatar.type === 'foto' && isSafePhoto(avatar.data)) {
    box.append(h('img', { src: avatar.data, alt: '', draggable: 'false' }));
  } else if (avatar && avatar.type === 'disegno') {
    box.append(avatarDrawing(avatar.id, avatar.color));
  } else {
    box.classList.add('avatar-iniziali');
    box.append(h('span', { 'aria-hidden': 'true' }, initials(name)));
  }
  return box;
}

// Ritaglia il centro della foto in un quadrato e la riduce a 320 px (JPEG leggero)
export async function photoToAvatar(file) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('Scegli un file immagine.');
  if (file.size > 30 * 1024 * 1024) throw new Error('La foto è troppo grande.');
  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('Questa foto non si riesce ad aprire. Provane un\'altra.');
  }
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = AVATAR_PX;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, AVATAR_PX, AVATAR_PX);
  bitmap.close?.();
  return { type: 'foto', data: canvas.toDataURL('image/jpeg', 0.82) };
}

// Componente di scelta: foto dal telefono oppure avatar disegnato + colore
export function avatarPicker(name, initial) {
  let value = initial || { type: 'disegno', id: AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)], color: Math.floor(Math.random() * AVATAR_COLORS.length) };
  let lastDrawing = value.type === 'disegno' ? value : { type: 'disegno', id: AVATAR_IDS[0], color: 0 };

  const preview = h('div', { class: 'scelta-anteprima' });
  const error = h('p', { class: 'errore', role: 'alert' });
  // "capture" apre subito la fotocamera frontale; l'altro ingresso apre la galleria
  const cameraInput = h('input', { type: 'file', accept: 'image/*', capture: 'user', id: 'foto-profilo', class: 'nascosto' });
  const galleryInput = h('input', { type: 'file', accept: 'image/*', id: 'galleria-profilo', class: 'nascosto' });
  const removeBtn = h('button', { type: 'button', class: 'link-piccolo nascosto' }, 'Usa un avatar');

  const grid = h('div', { class: 'scelta-avatar', role: 'radiogroup', 'aria-label': 'Avatar' });
  const colors = h('div', { class: 'scelta-colori', role: 'radiogroup', 'aria-label': 'Colore' });

  const avatarButtons = AVATAR_IDS.map((id) => {
    const b = h('button', { type: 'button', role: 'radio', 'aria-label': avatarLabel(id), class: 'avatar-opzione' });
    b.addEventListener('click', () => { lastDrawing = { ...lastDrawing, id }; set(lastDrawing); });
    grid.append(b);
    return { id, b };
  });
  const colorButtons = AVATAR_COLORS.map((c, i) => {
    const b = h('button', { type: 'button', role: 'radio', 'aria-label': `Colore ${i + 1}`, class: 'colore-opzione' });
    b.style.setProperty('--c', c);
    b.addEventListener('click', () => { lastDrawing = { ...lastDrawing, color: i }; set(lastDrawing); });
    colors.append(b);
    return b;
  });

  function set(v) {
    value = v;
    const old = preview.firstChild;
    const next = renderAvatar(v, name, 'avatar-xl');
    if (old) {
      preview.replaceChildren(next);
      if (motionOk()) next.animate([{ transform: 'scale(.85) rotate(-6deg)', opacity: 0.4 }, { transform: 'none', opacity: 1 }],
        { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
    } else preview.append(next);
    const isPhoto = v.type === 'foto';
    removeBtn.classList.toggle('nascosto', !isPhoto);
    grid.classList.toggle('spento', isPhoto);
    colors.classList.toggle('spento', isPhoto);
    // Le miniature mostrano il colore scelto
    for (const { id, b } of avatarButtons) {
      b.replaceChildren(avatarDrawing(id, lastDrawing.color));
      b.setAttribute('aria-checked', String(!isPhoto && id === lastDrawing.id));
    }
    colorButtons.forEach((b, i) => b.setAttribute('aria-checked', String(!isPhoto && i === lastDrawing.color)));
  }

  async function usePhoto(input) {
    error.textContent = '';
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    preview.classList.add('in-caricamento');
    try { set(await photoToAvatar(file)); } catch (e) { error.textContent = e.message; }
    preview.classList.remove('in-caricamento');
  }
  for (const input of [cameraInput, galleryInput]) input.addEventListener('change', () => usePhoto(input));
  removeBtn.addEventListener('click', () => set(lastDrawing));

  set(value);

  const el = h('div', { class: 'scelta-profilo' },
    preview,
    h('div', { class: 'scelta-azioni' },
      h('div', { class: 'scelta-foto' },
        h('label', { for: 'foto-profilo', class: 'btn btn-vetro' }, icon('foto'), 'Scatta'),
        h('label', { for: 'galleria-profilo', class: 'btn btn-vetro' }, 'Galleria')),
      cameraInput, galleryInput, removeBtn),
    error,
    h('p', { class: 'scelta-oppure' }, 'oppure scegli un avatar'),
    grid,
    colors);

  return { el, get value() { return value; } };
}
