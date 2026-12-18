// Sfondi eleganti dei mini arcade, disegnati in SVG e trasformati in immagini una volta sola.
// Misure in unità di gioco: lo schermo è largo 180 unità.
(function () {
'use strict';
const { bitmap, S } = window.DIS;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const K = 6; // risoluzione degli sfondi (6 pixel per unità)

// ---------- comuni
const OROG = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#e8b64c"/><stop offset="1" stop-color="#a87824"/></linearGradient>`;
const arcoGotico = (x, y, w, h) => `M${x} ${y + h} v${-h + w * 0.55} q0 ${-w * 0.45} ${w / 2} ${-w * 0.55} q${w / 2} ${w * 0.1} ${w / 2} ${w * 0.55} v${h - w * 0.55} z`;
const arcoTondo = (x, y, w, h) => `M${x} ${y + h} v${-h + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 v${h - w / 2} z`;

// ---------- 1. castello (Eren acchiappa tutto): facciata 180x150, il balcone è a y=70
function castello() {
  const pietra = `<linearGradient id="pt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7ece2"/><stop offset="1" stop-color="#ead8c8"/></linearGradient>
    <linearGradient id="torre" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9c3b2"/><stop offset=".45" stop-color="#f8eee5"/><stop offset="1" stop-color="#cdb5a3"/></linearGradient>
    <linearGradient id="vetro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7e6bd6"/><stop offset=".5" stop-color="#5a9ad8"/><stop offset="1" stop-color="#3d5aa8"/></linearGradient>
    <linearGradient id="vel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e1626"/><stop offset=".5" stop-color="#b0304e"/><stop offset="1" stop-color="#6e1626"/></linearGradient>
    ${OROG('oro')}`;
  // blocchi di pietra
  const blocchi = rep(14, (r) => {
    const y = 24 + r * 9;
    return `<path d="M14 ${y} H166" stroke="#e3cdbb" stroke-width=".6"/>` + rep(9, (c) => `<path d="M${14 + c * 18 + (r % 2) * 9} ${y} v9" stroke="#e3cdbb" stroke-width=".6"/>`);
  });
  const merli = rep(10, (i) => `<rect x="${14 + i * 16}" y="14" width="10" height="10" fill="url(#pt)" stroke="#cdb5a3" stroke-width=".6"/>`);
  // finestre gotiche con vetrata e tende, piano del balcone
  const finestra = (cx) => `<g>
    <path d="${arcoGotico(cx - 11, 30, 22, 40)}" fill="#cdb5a3"/>
    <path d="${arcoGotico(cx - 9, 32, 18, 38)}" fill="url(#vetro)"/>
    <path d="M${cx} 34 v36 M${cx - 9} 52 h18" stroke="#e8b64c" stroke-width=".8"/>
    <circle cx="${cx}" cy="42" r="3.2" fill="none" stroke="#e8b64c" stroke-width=".8"/>
    <path d="M${cx - 9} 40 q4 10 2 30 h-2 z M${cx + 9} 40 q-4 10 -2 30 h2 z" fill="url(#vel)"/>
    <path d="${arcoGotico(cx - 11, 30, 22, 40)}" fill="none" stroke="url(#oro)" stroke-width="1.2"/></g>`;
  // stendardi con corona
  const stendardo = (cx) => `<g>
    <path d="M${cx - 5} 26 h10 v26 l-5 -4 l-5 4 z" fill="#8f1f3a"/>
    <path d="M${cx - 5} 26 h10 v26 l-5 -4 l-5 4 z" fill="none" stroke="url(#oro)" stroke-width=".9"/>
    <path d="M${cx - 3} 38 l1 -4 l2 2 l2 -2 l1 4 z" fill="url(#oro)"/>
    <rect x="${cx - 6.5}" y="25" width="13" height="1.6" rx=".8" fill="url(#oro)"/></g>`;
  // finestre del piano basso con fioriera
  const bassa = (cx) => `<g>
    <path d="${arcoTondo(cx - 8, 96, 16, 24)}" fill="#cdb5a3"/>
    <path d="${arcoTondo(cx - 6.5, 97.5, 13, 22.5)}" fill="#6f8fc8"/>
    <path d="M${cx} 99 v21 M${cx - 6.5} 108 h13" stroke="#f7ece2" stroke-width=".9"/>
    <rect x="${cx - 10}" y="120" width="20" height="4" rx="1" fill="#8a5a3c"/>
    ${rep(6, (k) => `<circle cx="${cx - 8 + k * 3.2}" cy="${119 - (k % 2)}" r="2" fill="${['#d8414b', '#f59ac0', '#fff1b8'][k % 3]}"/>`)}
    ${rep(5, (k) => `<ellipse cx="${cx - 7 + k * 3.5}" cy="121" rx="2" ry="1.2" fill="#4f9a5c"/>`)}</g>`;
  const torre = (x) => `<g>
    <rect x="${x}" y="6" width="22" height="144" fill="url(#torre)"/>
    ${rep(3, (i) => `<rect x="${x + i * 8}" y="0" width="6" height="8" fill="url(#torre)"/>`)}
    <rect x="${x - 1}" y="7" width="24" height="2" fill="#cdb5a3"/>
    <path d="${arcoTondo(x + 8, 34, 6, 14)}" fill="#3d5aa8" stroke="#cdb5a3" stroke-width=".8"/>
    <path d="${arcoTondo(x + 8, 96, 6, 14)}" fill="#3d5aa8" stroke="#cdb5a3" stroke-width=".8"/>
    ${rep(15, (r) => `<path d="M${x} ${12 + r * 9} h22" stroke="#cdb5a3" stroke-width=".5" opacity=".7"/>`)}</g>`;
  // edera che scende dai lati
  const edera = (x, dir) => rep(16, (i) => `<ellipse cx="${x + Math.sin(i * 1.3) * 3 * dir}" cy="${80 + i * 4.4}" rx="2.6" ry="1.6" fill="${i % 2 ? '#4f9a5c' : '#6cbf74'}" transform="rotate(${30 * dir} ${x + Math.sin(i * 1.3) * 3 * dir} ${80 + i * 4.4})"/>`);
  return S(180, 150, `<defs>${pietra}</defs>
    <rect x="14" y="24" width="152" height="126" fill="url(#pt)"/>
    ${blocchi}${merli}
    ${finestra(42)}${finestra(90)}${finestra(138)}
    ${stendardo(66)}${stendardo(114)}
    <rect x="14" y="72" width="152" height="5" fill="#e3cdbb"/>
    ${rep(13, (i) => `<path d="M${20 + i * 12} 77 h6 v4 q-3 4 -6 0 z" fill="#dcc5b2" stroke="#cdb5a3" stroke-width=".5"/>`)}
    ${bassa(42)}${bassa(90)}${bassa(138)}
    ${torre(0)}${torre(158)}
    ${edera(24, 1)}${edera(156, -1)}`);
}
// balaustra di pietra davanti a lei (180x18)
function balaustra() {
  return S(180, 18, `<defs><linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#e6d3c2"/></linearGradient></defs>
    ${rep(26, (i) => `<path d="M${3 + i * 7} 4 h3.2 q-1.4 2 0 4 q1.6 2 0 6 h-3.2 q-1.6 -4 0 -6 q1.4 -2 0 -4 z" fill="url(#bl)" stroke="#cdb5a3" stroke-width=".5"/>`)}
    <rect x="0" y="1" width="180" height="3.5" rx="1" fill="url(#bl)" stroke="#cdb5a3" stroke-width=".5"/>
    <rect x="0" y="14" width="180" height="3.5" fill="url(#bl)" stroke="#cdb5a3" stroke-width=".5"/>
    <rect x="0" y="17.5" width="180" height=".8" fill="rgba(0,0,0,.12)"/>`);
}
// giardino del castello (180x70): siepi a cono, rose e cancellata in ferro battuto
function giardino() {
  const cono = (x, h) => `<path d="M${x} ${46 - h} q9 ${h * 0.6} 8 ${h} h-16 q-1 ${-h * 0.4} 8 ${-h} z" fill="#3f8a4e"/><path d="M${x} ${46 - h} q-6 ${h * 0.6} -5 ${h} h-3 q-1 ${-h * 0.4} 8 ${-h} z" fill="#5fae66"/><rect x="${x - 6}" y="46" width="12" height="6" fill="#b6643a"/><rect x="${x - 7}" y="45" width="14" height="2" fill="#d58a5a"/>`;
  const cespuglio = (x) => `<ellipse cx="${x}" cy="44" rx="16" ry="9" fill="#4f9a5c"/><ellipse cx="${x - 5}" cy="41" rx="8" ry="6" fill="#6cbf74"/>${rep(6, (k) => `<circle cx="${x - 11 + k * 4.4}" cy="${40 + (k % 2) * 4}" r="1.9" fill="${k % 3 ? '#e0566a' : '#fff4f6'}"/>`)}`;
  const sbarre = rep(31, (i) => {
    const x = 2 + i * 6;
    return `<path d="M${x} 70 V52" stroke="#2a2230" stroke-width="1.1"/><path d="M${x - 1.4} 52.5 l1.4 -3.5 l1.4 3.5 z" fill="#e8b64c"/>`;
  });
  return S(180, 70, `<defs>${OROG('og')}</defs>
    ${cespuglio(30)}${cespuglio(90)}${cespuglio(150)}
    ${cono(6, 34)}${cono(60, 40)}${cono(120, 40)}${cono(174, 34)}
    ${sbarre}
    <path d="M0 57 H180 M0 66 H180" stroke="#2a2230" stroke-width="1.2"/>
    ${rep(30, (i) => `<circle cx="${5 + i * 6}" cy="61.5" r="1.9" fill="none" stroke="#2a2230" stroke-width=".7"/>`)}
    ${rep(30, (i) => `<circle cx="${5 + i * 6}" cy="61.5" r=".7" fill="#e8b64c"/>`)}`);
}

// ---------- 2. salone reale (Coccole a Eren): parete 180x170, il pavimento inizia in basso
function salone() {
  const tenda = (x, w, dir) => `<path d="M${x} 30 h${w * dir} q${-3 * dir} 50 ${-2 * dir} 116 h${-w * dir + 6 * dir} q${-8 * dir} -50 ${-4 * dir} -116 z" fill="url(#tv)"/>`;
  return S(180, 170, `<defs>
    <linearGradient id="mur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfe6"/><stop offset="1" stop-color="#efcdd8"/></linearGradient>
    <linearGradient id="tv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e1626"/><stop offset=".5" stop-color="#b0304e"/><stop offset="1" stop-color="#6e1626"/></linearGradient>
    <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc8f0"/><stop offset="1" stop-color="#fde6d8"/></linearGradient>
    <linearGradient id="spec" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6eef6"/><stop offset=".5" stop-color="#c9d6e6"/><stop offset="1" stop-color="#dfe7f1"/></linearGradient>
    <radialGradient id="quadro" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#fff7ea"/><stop offset="1" stop-color="#e9d4c0"/></radialGradient>
    ${OROG('o2')}</defs>
    <rect width="180" height="170" fill="url(#mur)"/>
    ${rep(10, (i) => `<g fill="#e9bccb" opacity=".7"><path d="M${9 + i * 18} ${18 + (i % 2) * 14} q3 -4 0 -8 q-3 4 0 8 z"/><path d="M${9 + i * 18} ${58 + (i % 2) * 14} q3 -4 0 -8 q-3 4 0 8 z"/><path d="M${9 + i * 18} ${98 + (i % 2) * 14} q3 -4 0 -8 q-3 4 0 8 z"/></g>`)}
    <rect y="0" width="180" height="6" fill="url(#o2)"/>
    <path d="M0 6 ${rep(12, (i) => `q${7.5} 8 15 0`)}" fill="#8f1f3a" stroke="url(#o2)" stroke-width="1"/>
    <rect x="4" y="44" width="40" height="88" rx="2" fill="url(#spec)" stroke="url(#o2)" stroke-width="2"/>
    <path d="M10 60 l14 -12 M10 72 l24 -22 M30 130 l12 -11" stroke="#fff" stroke-width="2" opacity=".55"/>
    <g><path d="${arcoTondo(112, 34, 56, 104)}" fill="url(#cielo)"/>
      <path d="M140 52 v86 M112 88 h56 M112 112 h56" stroke="#fff" stroke-width="1.6"/>
      <circle cx="152" cy="70" r="7" fill="#fff4c9" opacity=".9"/>
      <path d="${arcoTondo(112, 34, 56, 104)}" fill="none" stroke="url(#o2)" stroke-width="2.2"/>
      ${tenda(106, 14, 1)}${tenda(174, 14, -1)}
      <circle cx="110" cy="96" r="2.4" fill="url(#o2)"/><circle cx="170" cy="96" r="2.4" fill="url(#o2)"/>
      <path d="M104 28 h72 v5 h-72 z" fill="url(#o2)"/></g>
    <g><ellipse cx="74" cy="80" rx="19" ry="23" fill="url(#o2)"/><ellipse cx="74" cy="80" rx="15.5" ry="19.5" fill="url(#quadro)"/>
      <path d="M64 92 q0 -12 10 -12 q10 0 10 12 z" fill="#8f1f3a"/>
      <ellipse cx="74" cy="76" rx="7.5" ry="6.5" fill="#fffdfa" stroke="#3a2630" stroke-width=".8"/>
      <path d="M68.5 72.5 q-6.5 -1.5 -6 -7.5 q1.5 -2 5 -.5 q3 1.6 4 5.5 z M79.5 72.5 q6.5 -1.5 6 -7.5 q-1.5 -2 -5 -.5 q-3 1.6 -4 5.5 z" fill="#fffdfa" stroke="#3a2630" stroke-width=".8"/>
      <path d="M68 70.6 q-3.6 -1 -3.6 -4.4 q2.6 -.4 4.4 2.4 z M80 70.6 q3.6 -1 3.6 -4.4 q-2.6 -.4 -4.4 2.4 z" fill="#f6c3c9"/>
      <path d="M70 75.6 q1.4 .6 2.8 0" stroke="#3a2630" stroke-width=".7" fill="none"/><circle cx="76.6" cy="75.5" r="1.2" fill="#1f1418"/><circle cx="77" cy="75.1" r=".4" fill="#fff"/>
      <ellipse cx="74" cy="79" rx="1.6" ry="1.1" fill="#2a1e24"/>
      <path d="M68 84 q6 3 12 0" stroke="#d8414b" stroke-width="1.6" fill="none"/>
      <path d="M68 58 l2 -4 l2 2 l2 -3 l2 3 l2 -2 l2 4 z" fill="url(#o2)"/></g>
    ${[50, 98].map((x) => `<g><path d="M${x} 96 v-8" stroke="url(#o2)" stroke-width="1.4"/><path d="M${x - 4} 96 h8 l-2 4 h-4 z" fill="url(#o2)"/><rect x="${x - 1}" y="82" width="2" height="6" fill="#fffaf0"/><path d="M${x} 82 q-1.6 -2.4 0 -4.4 q1.6 2 0 4.4 z" fill="#f4c64f"/><circle cx="${x}" cy="80" r="4" fill="#fff1b8" opacity=".35"/></g>`).join('')}
    <rect y="138" width="180" height="32" fill="#fbf1ea"/>
    <rect y="136" width="180" height="3" fill="url(#o2)"/>
    ${rep(6, (i) => `<rect x="${4 + i * 30}" y="144" width="24" height="20" rx="1" fill="none" stroke="#e7cfc2" stroke-width="1"/>`)}
    <rect y="166" width="180" height="4" fill="#e7cfc2"/>`);
}

// ---------- 3. viale dell'università (Corsa al traguardo): pezzi che si ripetono
// città lontana con cupola e campanile, 360x100
function citta() {
  const casa = (x, w, h, c) => `<rect x="${x}" y="${100 - h}" width="${w}" height="${h}" fill="${c}"/>`;
  const cipresso = (x, h) => `<path d="M${x} ${100 - h} q5 ${h * 0.5} 3 ${h} h-6 q-2 ${-h * 0.5} 3 ${-h} z" fill="#8aa6a0"/>`;
  return S(360, 100, `
    <path d="M0 70 q60 -26 120 -6 q50 14 110 -10 q60 -20 130 8 V100 H0 z" fill="#c9d9e6"/>
    ${casa(30, 22, 30, '#d7d6ea')}${casa(54, 16, 22, '#cfcfe6')}
    <rect x="80" y="44" width="10" height="56" fill="#cdc8e4"/><path d="M78 44 h14 l-7 -12 z" fill="#bdb6dc"/><rect x="83" y="50" width="4" height="6" fill="#a9a2cf"/>
    ${casa(92, 40, 28, '#d7d6ea')}
    <path d="M100 72 a14 14 0 0 1 28 0 z" fill="#c4bde0"/><rect x="112" y="52" width="4" height="8" fill="#c4bde0"/><circle cx="114" cy="51" r="1.6" fill="#c4bde0"/>
    ${casa(134, 18, 24, '#cfcfe6')}${casa(196, 30, 26, '#d7d6ea')}${casa(228, 14, 34, '#cdc8e4')}${casa(250, 26, 22, '#d7d6ea')}
    <rect x="290" y="40" width="8" height="60" fill="#cdc8e4"/><path d="M288 40 h12 l-6 -14 z" fill="#bdb6dc"/>${casa(300, 28, 26, '#cfcfe6')}
    ${cipresso(14, 34)}${cipresso(170, 40)}${cipresso(180, 30)}${cipresso(282, 36)}${cipresso(340, 30)}`);
}
// ateneo neoclassico, 120x96 (il traguardo)
function ateneo() {
  return S(120, 96, `<defs><linearGradient id="at" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3e6"/><stop offset="1" stop-color="#ead9c2"/></linearGradient>
    <linearGradient id="col" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e3d0b6"/><stop offset=".5" stop-color="#fffaf0"/><stop offset="1" stop-color="#d9c3a6"/></linearGradient>${OROG('o3')}</defs>
    <path d="M44 28 a16 16 0 0 1 32 0 z" fill="#c9a86a"/><path d="M48 28 a12 14 0 0 1 12 -14" stroke="#e8d3a0" stroke-width="1.4" fill="none"/>
    <rect x="58" y="6" width="4" height="8" fill="#c9a86a"/><circle cx="60" cy="5" r="2" fill="url(#o3)"/>
    <rect x="40" y="28" width="40" height="6" fill="url(#at)" stroke="#d9c3a6" stroke-width=".6"/>
    <rect x="4" y="44" width="112" height="44" fill="url(#at)"/>
    <path d="M20 44 L60 26 L100 44 z" fill="url(#at)" stroke="#d9c3a6" stroke-width="1"/>
    <path d="M28 42 L60 29.5 L92 42 z" fill="none" stroke="#e3cfb2" stroke-width=".8"/>
    <circle cx="60" cy="37" r="3.4" fill="#fff" stroke="url(#o3)" stroke-width="1"/><path d="M60 37 v-2 M60 37 h1.6" stroke="#3a2630" stroke-width=".6"/>
    <rect x="18" y="44" width="84" height="4" fill="#e3cfb2"/>
    ${[24, 38, 52, 66, 80, 94].map((x) => `<rect x="${x - 3}" y="48" width="6" height="36" fill="url(#col)"/><rect x="${x - 4}" y="48" width="8" height="2" fill="#e3cfb2"/><rect x="${x - 4}" y="82" width="8" height="2" fill="#e3cfb2"/>`).join('')}
    <path d="${arcoTondo(55, 60, 10, 24)}" fill="#8f1f3a"/>
    ${[8, 106].map((x) => `<path d="${arcoTondo(x, 56, 6, 12)}" fill="#7d93c4"/><path d="${arcoTondo(x, 70, 6, 12)}" fill="#7d93c4"/>`).join('')}
    <rect x="0" y="84" width="120" height="4" fill="#e3cfb2"/><rect x="-2" y="88" width="124" height="4" fill="#d9c3a6"/><rect x="-4" y="92" width="128" height="4" fill="#cfb796"/>
    <path d="M31 50 v18 l3 -3 l3 3 v-18 z M83 50 v18 l3 -3 l3 3 v-18 z" fill="#8f1f3a"/>`);
}
// siepe del viale con lampioni e alberi, 240x60 (si ripete)
function viale() {
  const albero = (x) => `<rect x="${x - 2}" y="22" width="4" height="30" fill="#7a5238"/>
    <circle cx="${x}" cy="16" r="15" fill="#3f8a4e"/><circle cx="${x - 9}" cy="22" r="10" fill="#4f9a5c"/><circle cx="${x + 9}" cy="21" r="10" fill="#4f9a5c"/><circle cx="${x - 4}" cy="10" r="7" fill="#6cbf74"/>`;
  const lampione = (x) => `<rect x="${x - .9}" y="8" width="1.8" height="44" fill="#2a2230"/><path d="M${x - 3.2} 52 h6.4 l-1 -4 h-4.4 z" fill="#2a2230"/>
    <path d="M${x - 3.4} 4 h6.8 l-1.2 6 h-4.4 z" fill="#fff1b8" stroke="#2a2230" stroke-width=".9"/><path d="M${x - 4} 4 l4 -3 l4 3 z" fill="#2a2230"/><circle cx="${x}" cy="0.6" r=".9" fill="#e8b64c"/>`;
  return S(240, 60, `${albero(40)}${albero(160)}${lampione(100)}${lampione(220)}
    <path d="M0 44 h240 v16 h-240 z" fill="#3f8a4e"/>
    <path d="M0 44 ${rep(24, () => 'q5 -4 10 0')}" fill="#4f9a5c"/>
    ${rep(24, (i) => `<circle cx="${5 + i * 10}" cy="${49 + (i % 3)}" r="1.2" fill="#6cbf74"/>`)}`);
}
// selciato in porfido, 60x26 (si ripete)
function selciato() {
  return S(60, 26, `<rect width="60" height="26" fill="#cdb49a"/>
    ${rep(4, (r) => rep(5, (c) => `<rect x="${c * 12 + (r % 2) * 6 + .6}" y="${r * 6.5 + .6}" width="10.8" height="5.3" rx="1.6" fill="${['#e2cbb0', '#d8bea0', '#ead6be'][(r + c) % 3]}"/>`))}`);
}

// ---------- 4. cortile dell'università (Lancio del tocco): 180x190, appoggiato al prato
function cortile() {
  const col = (x, y, h) => `<rect x="${x - 3}" y="${y}" width="6" height="${h}" fill="url(#cl)"/><rect x="${x - 4.2}" y="${y}" width="8.4" height="2.4" fill="#e3cfb2"/><rect x="${x - 4.2}" y="${y + h - 2.4}" width="8.4" height="2.4" fill="#e3cfb2"/>`;
  const finestra = (x, y) => `<path d="${arcoTondo(x, y, 12, 22)}" fill="#7d93c4"/><path d="M${x + 6} ${y + 6} v16 M${x} ${y + 13} h12" stroke="#fbf3e6" stroke-width=".9"/><path d="${arcoTondo(x - 1.4, y - 1.4, 14.8, 23.4)}" fill="none" stroke="#d9c3a6" stroke-width="1.2"/><rect x="${x - 2}" y="${y + 22}" width="16" height="2" fill="#d9c3a6"/>`;
  return S(180, 190, `<defs><linearGradient id="fc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf0df"/><stop offset="1" stop-color="#ecd9bf"/></linearGradient>
    <linearGradient id="cl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0ccb0"/><stop offset=".5" stop-color="#fffaf0"/><stop offset="1" stop-color="#d6bf9f"/></linearGradient>
    <linearGradient id="tetto" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c46a4a"/><stop offset="1" stop-color="#a5523a"/></linearGradient>${OROG('o4')}</defs>
    <rect x="58" y="6" width="64" height="30" fill="url(#fc)"/>
    <rect x="80" y="0" width="20" height="10" fill="url(#fc)" stroke="#d9c3a6" stroke-width=".6"/>
    <circle cx="90" cy="20" r="8" fill="#fff" stroke="url(#o4)" stroke-width="1.6"/><path d="M90 20 v-5 M90 20 h3.6" stroke="#3a2630" stroke-width="1" stroke-linecap="round"/>
    <path d="M0 46 h180 v-6 h-180 z" fill="url(#tetto)"/>
    <rect x="0" y="46" width="180" height="144" fill="url(#fc)"/>
    <path d="M40 66 L90 34 L140 66 z" fill="url(#fc)" stroke="#d9c3a6" stroke-width="1.2"/>
    <path d="M52 63 L90 39 L128 63 z" fill="none" stroke="#e3cfb2" stroke-width="1"/>
    <g transform="translate(90 54)"><g stroke="#4f9a5c" stroke-width=".6">${rep(7, (i) => `<ellipse cx="${-7 + i * .4}" cy="${-4 + i * 1.6}" rx="2.4" ry="1.1" fill="#6cbf74" transform="rotate(${-60 + i * 12} ${-7 + i * .4} ${-4 + i * 1.6})"/><ellipse cx="${7 - i * .4}" cy="${-4 + i * 1.6}" rx="2.4" ry="1.1" fill="#6cbf74" transform="rotate(${60 - i * 12} ${7 - i * .4} ${-4 + i * 1.6})"/>`)}</g><circle r="3" fill="#8f1f3a" stroke="url(#o4)" stroke-width=".8"/></g>
    <rect x="36" y="66" width="108" height="5" fill="#e3cfb2"/>
    ${rep(5, (i) => col(46 + i * 22, 71, 44))}
    <rect x="0" y="115" width="180" height="4" fill="#e3cfb2"/>
    ${rep(4, (i) => `<path d="${arcoTondo(50 + i * 22, 81, 14, 34)}" fill="#a88a6c" opacity=".55"/>`)}
    ${finestra(8, 62)}${finestra(160, 62)}
    ${rep(8, (i) => `<path d="${arcoTondo(i * 23 - 2, 128, 18, 44)}" fill="none" stroke="#e0ccb0" stroke-width="1.2"/>`)}
    ${rep(8, (i) => col(i * 23 + 18, 132, 40))}
    <path d="${arcoTondo(76, 132, 28, 40)}" fill="#8f1f3a"/><path d="M90 140 v32" stroke="#6e1626" stroke-width="1"/>
    <path d="M76 160 h28" stroke="url(#o4)" stroke-width="1"/>
    <path d="M60 71 v26 l4 -3 l4 3 v-26 z M112 71 v26 l4 -3 l4 3 v-26 z" fill="#8f1f3a"/>
    <path d="M60 71 v26 l4 -3 l4 3 v-26 z M112 71 v26 l4 -3 l4 3 v-26 z" fill="none" stroke="url(#o4)" stroke-width=".8"/>
    <path d="M44 120 ${rep(9, () => 'q5 5 10 0')}" stroke="#4f9a5c" stroke-width="2" fill="none"/>
    ${rep(10, (i) => `<circle cx="${44 + i * 10}" cy="120" r="1.3" fill="#d8414b"/>`)}
    <rect x="0" y="172" width="180" height="6" fill="#e3cfb2"/><rect x="0" y="178" width="180" height="6" fill="#d9c3a6"/><rect x="0" y="184" width="180" height="6" fill="#cfb796"/>`);
}
// limone in vaso, 22x40
function limone() {
  return S(22, 40, `<rect x="10" y="16" width="2" height="14" fill="#7a5238"/>
    <circle cx="11" cy="12" r="10" fill="#3f8a4e"/><circle cx="7" cy="9" r="5" fill="#4f9a5c"/><circle cx="15" cy="10" r="5" fill="#4f9a5c"/>
    ${[[6, 13], [12, 6], [16, 14], [9, 17], [14, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#ffd84a"/>`).join('')}
    <path d="M4 28 h14 l-2 12 h-10 z" fill="#c46a4a"/><rect x="3" y="27" width="16" height="3" rx="1" fill="#d58a5a"/><path d="M6 33 h10" stroke="#a5523a" stroke-width=".8"/>`);
}
// fontana del giardino, 64x48
function fontana() {
  return S(64, 48, `<defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf3e9"/><stop offset="1" stop-color="#dcc6b2"/></linearGradient></defs>
    <ellipse cx="32" cy="44" rx="30" ry="4" fill="rgba(0,0,0,.12)"/>
    <path d="M4 34 h56 v6 q-28 8 -56 0 z" fill="url(#fs)" stroke="#cdb5a3" stroke-width=".8"/>
    <ellipse cx="32" cy="34" rx="28" ry="5" fill="#8fc6ea" stroke="#e9dccd" stroke-width="2"/>
    <path d="M28 34 v-14 h8 v14 z" fill="url(#fs)"/>
    <ellipse cx="32" cy="20" rx="13" ry="3" fill="#8fc6ea" stroke="#e9dccd" stroke-width="1.6"/>
    <path d="M30 20 v-8 h4 v8 z" fill="url(#fs)"/><circle cx="32" cy="10" r="3" fill="url(#fs)"/>
    <path d="M32 8 q-10 -6 -16 10 M32 8 q10 -6 16 10 M20 20 q-8 2 -10 13 M44 20 q8 2 10 13" stroke="#cfe9fb" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/>
    ${[[12, 33], [24, 35], [40, 35], [52, 33]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry=".8" fill="#fff" opacity=".7"/>`).join('')}`);
}

const SC = {
  castello: bitmap(castello(), 180, 150, K), balaustra: bitmap(balaustra(), 180, 18, K), giardino: bitmap(giardino(), 180, 70, K), fontana: bitmap(fontana(), 64, 48, K),
  salone: bitmap(salone(), 180, 170, K),
  citta: bitmap(citta(), 360, 100, 3), ateneo: bitmap(ateneo(), 120, 96, K), viale: bitmap(viale(), 240, 60, 4), selciato: bitmap(selciato(), 60, 26, K),
  cortile: bitmap(cortile(), 180, 190, K), limone: bitmap(limone(), 22, 40, K),
};
window.DIS.SC = SC;
})();
