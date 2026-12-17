// Icone dell'interfaccia e disegni degli avatar, tutti in SVG (forme, non immagini)
import { svg } from './dom.js';

// Ogni disegno è una lista di forme [tag, attributi]
const UI = {
  // Fumetto con punto di domanda
  quiz: [['path', { d: 'M5 4.5h14a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z' }], ['path', { d: 'M9.9 8.9a2.15 2.15 0 0 1 4.2.6c0 1.4-2.1 1.7-2.1 3.1' }], ['circle', { cx: 12, cy: 14.6, r: 0.75, fill: 'currentColor', stroke: 'none' }]],
  // Virgolette a goccia
  chi: [['path', { d: 'M10.5 6.5C7.6 7.2 5.5 9.6 5.5 13v4h5v-5H8.2c.1-1.9 1-3.2 2.8-3.8z' }], ['path', { d: 'M18.5 6.5c-2.9.7-5 3.1-5 6.5v4h5v-5h-2.3c.1-1.9 1-3.2 2.8-3.8z' }]],
  // Due tasselli: vero (spunta) e falso (croce)
  vf: [['rect', { x: 2.5, y: 6, width: 8.5, height: 12, rx: 2.5 }], ['path', { d: 'M4.6 12.3l1.7 1.7 2.9-3.4' }], ['rect', { x: 13, y: 6, width: 8.5, height: 12, rx: 2.5 }], ['path', { d: 'M15.6 10.3l3.3 3.4M18.9 10.3l-3.3 3.4' }]],
  // Macchina fotografica con obiettivo e flash
  foto: [['path', { d: 'M3.5 9a2 2 0 0 1 2-2h2.3l1.4-2.2h5.6L16.2 7h2.3a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z' }], ['circle', { cx: 12, cy: 13, r: 3.6 }], ['circle', { cx: 17.4, cy: 10, r: 0.7, fill: 'currentColor', stroke: 'none' }]],
  // Busta con sigillo di ceralacca
  dedica: [['rect', { x: 3, y: 5.5, width: 18, height: 13.5, rx: 2.2 }], ['path', { d: 'M3.6 6.6L12 13l8.4-6.4' }], ['circle', { cx: 12, cy: 13, r: 2, fill: 'currentColor', stroke: 'none' }]],
  // Coppa
  classifica: [['path', { d: 'M8 4.5h8V9a4 4 0 0 1-8 0z' }], ['path', { d: 'M8 6.2H5.6a2.6 2.6 0 0 0 2.8 3.6M16 6.2h2.4a2.6 2.6 0 0 1-2.8 3.6M12 13v3.4' }], ['path', { d: 'M8.6 20h6.8l-.9-3.6H9.5z' }]],
  // Quattro tasselli, uno tondo
  giochi: [['rect', { x: 4, y: 4, width: 7, height: 7, rx: 2 }], ['rect', { x: 13, y: 4, width: 7, height: 7, rx: 2 }], ['rect', { x: 4, y: 13, width: 7, height: 7, rx: 2 }], ['circle', { cx: 16.5, cy: 16.5, r: 3.5 }]],
  indietro: [['path', { d: 'M15 5l-7 7 7 7' }]],
  chiudi: [['path', { d: 'M6 6l12 12M18 6L6 18' }]],
  check: [['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }]],
  occhio: [['path', { d: 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z' }], ['circle', { cx: 12, cy: 12, r: 2.8 }]],
  corona: [['path', { d: 'M5 17.5L3.8 8.6l4.6 3.6L12 6l3.6 6.2 4.6-3.6-1.2 8.9z' }], ['path', { d: 'M5.5 20.5h13' }], ['circle', { cx: 3.8, cy: 7.6, r: 0.9, fill: 'currentColor', stroke: 'none' }], ['circle', { cx: 12, cy: 5, r: 0.9, fill: 'currentColor', stroke: 'none' }], ['circle', { cx: 20.2, cy: 7.6, r: 0.9, fill: 'currentColor', stroke: 'none' }]],
  // Tre fotografie in fila, sempre più grandi
  ordine: [['rect', { x: 2.5, y: 12, width: 5, height: 6.5, rx: 1 }], ['rect', { x: 9, y: 9, width: 5.5, height: 9.5, rx: 1 }], ['rect', { x: 16, y: 5.5, width: 5.5, height: 13, rx: 1 }], ['path', { d: 'M3 21.5h18' }]],
  piu: [['path', { d: 'M12 5v14M5 12h14' }]],
  matita: [['path', { d: 'M5 19l1-4L16 5l3 3L9 18z' }]],
  riprova: [['path', { d: 'M19 12a7 7 0 1 1-2.1-5' }], ['path', { d: 'M19 4v4h-4' }]],
  fulmine: [['path', { d: 'M13 3L5 13.5h6L10 21l8-10.5h-6z' }]],
  bersaglio: [['circle', { cx: 12, cy: 12, r: 8.5 }], ['circle', { cx: 12, cy: 12, r: 4.5 }], ['circle', { cx: 12, cy: 12, r: 0.8, fill: 'currentColor' }]],
  penna: [['path', { d: 'M14.5 4.5l5 5L9 20H4v-5z' }], ['path', { d: 'M12.5 6.5l5 5' }]],
  stella: [['path', { d: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z' }]],
  alloro: [['path', { d: 'M11 20C6 18 4 13 6 6M13 20c5-2 7-7 5-14' }], ['path', { d: 'M5.5 10.5c1.5-.3 2.6.4 3 1.6M6.2 15c1.4-.6 2.6-.1 3.2 1M18.5 10.5c-1.5-.3-2.6.4-3 1.6M17.8 15c-1.4-.6-2.6-.1-3.2 1' }]],
  suono: [['path', { d: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4z' }], ['path', { d: 'M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11' }]],
  muto: [['path', { d: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4z' }], ['path', { d: 'M16 9.5l5 5M21 9.5l-5 5' }]],
  lucchetto: [['rect', { x: 5.5, y: 10.5, width: 13, height: 9.5, rx: 2 }], ['path', { d: 'M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5' }]],
};

export function icon(name, cls = 'icona') {
  const el = svg('svg', {
    viewBox: '0 0 24 24', class: cls, fill: 'none', stroke: 'currentColor',
    'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
  });
  for (const [tag, attrs] of UI[name]) el.append(svg(tag, attrs));
  return el;
}

// ---------- avatar disegnati ----------

export const AVATAR_COLORS = ['#7a1e33', '#b08a4f', '#4a2a4f', '#4f6b58', '#2b3a55', '#a5606c'];

const P = '#f3ece6'; // tratto perla
const AVATARS = {
  tocco: { label: 'Tocco di laurea', shapes: [
    ['path', { d: 'M8 26l24-10 24 10-24 10z', fill: P, stroke: 'none' }],
    ['path', { d: 'M18 31v9c0 5 28 5 28 0v-9' }],
    ['path', { d: 'M54 27v13' }], ['circle', { cx: 54, cy: 43, r: 2.6, fill: P, stroke: 'none' }]] },
  alloro: { label: "Corona d'alloro", shapes: [
    ['path', { d: 'M30 54C17 49 11 35 17 18M34 54c13-5 19-19 13-36' }],
    ['ellipse', { cx: 14, cy: 26, rx: 6, ry: 2.6, transform: 'rotate(-60 14 26)', fill: P, stroke: 'none' }],
    ['ellipse', { cx: 15, cy: 38, rx: 6, ry: 2.6, transform: 'rotate(-30 15 38)', fill: P, stroke: 'none' }],
    ['ellipse', { cx: 22, cy: 48, rx: 6, ry: 2.6, transform: 'rotate(10 22 48)', fill: P, stroke: 'none' }],
    ['ellipse', { cx: 50, cy: 26, rx: 6, ry: 2.6, transform: 'rotate(60 50 26)', fill: P, stroke: 'none' }],
    ['ellipse', { cx: 49, cy: 38, rx: 6, ry: 2.6, transform: 'rotate(30 49 38)', fill: P, stroke: 'none' }],
    ['ellipse', { cx: 42, cy: 48, rx: 6, ry: 2.6, transform: 'rotate(-10 42 48)', fill: P, stroke: 'none' }]] },
  calice: { label: 'Calice', shapes: [
    ['path', { d: 'M25 11h14l-1.5 20a5.5 5.5 0 0 1-11 0z' }],
    ['path', { d: 'M32 37v13M25 52h14' }],
    ['circle', { cx: 30, cy: 24, r: 1.4, fill: P, stroke: 'none' }],
    ['circle', { cx: 34, cy: 19, r: 1.1, fill: P, stroke: 'none' }],
    ['circle', { cx: 33, cy: 28, r: 1, fill: P, stroke: 'none' }]] },
  confetto: { label: 'Confetto', shapes: [
    ['ellipse', { cx: 32, cy: 33, rx: 17, ry: 12, fill: P, stroke: 'none' }],
    ['ellipse', { cx: 26, cy: 28, rx: 6, ry: 2.4, fill: 'currentColor', stroke: 'none', opacity: 0.35 }]] },
  libro: { label: 'Libro', shapes: [
    ['path', { d: 'M9 19c8-3 16-3 23 2v29c-7-5-15-5-23-2z' }],
    ['path', { d: 'M55 19c-8-3-16-3-23 2v29c7-5 15-5 23-2z' }]] },
  gufo: { label: 'Gufo', shapes: [
    ['path', { d: 'M18 24l3-9 7 6M46 24l-3-9-7 6' }],
    ['ellipse', { cx: 32, cy: 36, rx: 16, ry: 17 }],
    ['circle', { cx: 25.5, cy: 31, r: 5.5 }], ['circle', { cx: 38.5, cy: 31, r: 5.5 }],
    ['circle', { cx: 25.5, cy: 31, r: 2, fill: P, stroke: 'none' }], ['circle', { cx: 38.5, cy: 31, r: 2, fill: P, stroke: 'none' }],
    ['path', { d: 'M30 39l2 3 2-3z', fill: P }]] },
  stella: { label: 'Stella', shapes: [
    ['path', { d: 'M32 11l6.2 13.3 14.5 1.7-10.7 9.9 2.8 14.4L32 43.1 19.2 50.3 22 35.9 11.3 26l14.5-1.7z', fill: P, stroke: 'none' }]] },
  palloncino: { label: 'Palloncino', shapes: [
    ['ellipse', { cx: 32, cy: 26, rx: 13, ry: 16, fill: P, stroke: 'none' }],
    ['path', { d: 'M30 43h4l-2-2z', fill: P }],
    ['path', { d: 'M32 44c-4 5 4 8 0 14' }]] },
};

export const AVATAR_IDS = Object.keys(AVATARS);
export const avatarLabel = (id) => (AVATARS[id] ? AVATARS[id].label : 'Avatar');

// Disegno dell'avatar su sfondo colorato (cerchio)
export function avatarDrawing(id, colorIndex) {
  const data = AVATARS[id] || AVATARS.confetto;
  const color = AVATAR_COLORS[colorIndex] || AVATAR_COLORS[0];
  const el = svg('svg', {
    viewBox: '0 0 64 64', class: 'avatar-svg', 'aria-hidden': 'true',
    fill: 'none', stroke: P, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  });
  el.style.color = color;
  el.append(svg('circle', { cx: 32, cy: 32, r: 32, fill: color, stroke: 'none' }));
  for (const [tag, attrs] of data.shapes) el.append(svg(tag, attrs));
  return el;
}
