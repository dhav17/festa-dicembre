// Motore comune dei mini arcade (stile pixel di Bulldog Samurai).
// Personaggi: lei (bionda, corona d'alloro) e il bulldog bianco senza l'occhio destro.
// I record restano solo su questo telefono e non entrano nella classifica della festa.
(function () {
'use strict';
const $ = (id) => document.getElementById(id);

// ---------- palette (la stessa di Bulldog Samurai)
const C = {
  K: '#1b1428', W: '#f6f3f0', FG: '#d2cad8', FD: '#a69cb2', PK: '#f29aa6', NS: '#2a2230',
  R1: '#d8414b', R2: '#9c2537', I1: '#34477e', I2: '#222c55', GD: '#f4c64f', BR: '#6e3b2c',
  SC: '#e06d7e', TG: '#ff7d8f', HY: '#f9d86a', HS: '#e0a53c', SK: '#ffe0c9', M1: '#f59ac0',
  M2: '#d06e9b', L1: '#5fb36a', L2: '#3d8a4c',
};

// ---------- costruttore di sprite con contorno automatico
function sprite(w, h, draw, outline = true) {
  const a = new Array(w * h).fill(null);
  const s = {
    w, h,
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) a[y * w + x] = c; },
    get(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < w && y < h ? a[y * w + x] : null; },
    rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) s.px(x + i, y + j, c); },
    ell(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) s.px(x, y, c);
      }
    },
    line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) s.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); },
    recolor(f) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = a[y * w + x]; if (c) { const n = f(x, y, c); if (n) a[y * w + x] = n; } } },
  };
  draw(s);
  let o = a;
  if (outline) {
    o = a.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a[y * w + x]) {
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < w && Y < h && a[Y * w + X]; });
      if (n) o[y * w + x] = C.K;
    }
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (o[y * w + x]) { g.fillStyle = o[y * w + x]; g.fillRect(x, y, 1, 1); }
  return cv;
}

// ---------- il bulldog (28x24, zampe sulla riga 21), versione "di casa": bianco, collare rosso.
// Guarda a destra. L'occhio vicino (sinistro) è sano; il destro, lontano, ha la cicatrice.
function dog(o) {
  const { W, FG, FD, PK, NS, K, SC, TG, R1, R2, GD } = C;
  return sprite(28, 24, (s) => {
    const hy = o.bob || 0, tk = o.tuck || 0;
    // coda
    s.px(4, 13 + hy - (o.wag ? 1 : 0), W); s.px(3, 12 + hy - (o.wag ? 2 : 0), W);
    // zampe dietro
    s.rect(8 + o.lf, 19 - tk, 3, 3 - tk, FD); s.rect(14 - o.lf, 19 - tk, 3, 3 - tk, FD);
    // corpo
    s.ell(11.5, 15.5, 7.5, 5, W);
    s.recolor((x, y, c) => (c === W && y >= 18 ? FG : null));
    s.ell(8, 14, 2.2, 1.6, '#e8c9a0'); // macchia color biscotto
    // zampe davanti
    s.rect(7 + o.ln, 19 - tk, 3, 3 - tk, W); s.rect(13 - o.ln, 19 - tk, 3, 3 - tk, W);
    if (!tk) { s.px(7 + o.ln, 21, FG); s.px(9 + o.ln, 21, FG); s.px(13 - o.ln, 21, FG); s.px(15 - o.ln, 21, FG); }
    s.ell(17.5, 17, 1.9, 1.9, W);
    // testa e muso
    s.ell(18.5, 9 + hy, 6.5, 6, W); s.ell(22.5, 12 + hy, 4.6, 3, W);
    s.recolor((x, y, c) => (c === W && y >= 14 + hy && x >= 16 ? FG : null));
    // orecchie
    s.ell(14, 4 + hy, 2.3, 1.6, W); s.px(14, 4 + hy, PK); s.px(15, 4 + hy, PK); s.ell(20.5, 3.2 + hy, 1.7, 1.2, FG);
    // collare rosso con medaglietta
    for (let y = 9; y <= 15; y++) for (let x = 13; x <= 14; x++) { const c = s.get(x, y + hy); if (c && c !== C.K) s.px(x, y + hy, x === 13 ? R1 : R2); }
    s.px(14, 16 + hy, GD);
    // pieghe
    s.px(17, 8 + hy, FG); s.px(16, 9 + hy, FG); s.px(21, 11 + hy, FG); s.px(22, 12 + hy, FG); s.px(13, 10 + hy, FG);
    // naso e bocca
    s.rect(25, 9 + hy, 2, 2, NS); s.px(26, 9 + hy, '#6a5e78');
    for (let x = 20; x <= 25; x++) s.px(x, 13 + hy, K); s.px(24, 12 + hy, W);
    if (o.tongue) { s.px(22, 14 + hy, TG); s.px(23, 14 + hy, TG); }
    if (!o.left) {
      // guarda a destra: occhio vicino (sinistro) sano, occhio lontano (destro) chiuso con la cicatrice
      if (o.blink) { s.rect(19, 9 + hy, 2, 1, K); } else { s.rect(19, 8 + hy, 2, 2, K); s.px(19, 8 + hy, W); }
      s.px(19, 7 + hy, FD); s.px(20, 7 + hy, FD);
      s.px(23, 9 + hy, K); s.px(23, 7 + hy, SC); s.px(22, 8 + hy, SC); s.px(24, 10 + hy, SC);
    } else {
      // disegno da girare: si vede il lato destro, con la cicatrice sull'occhio vicino
      s.px(19, 9 + hy, K); s.px(20, 9 + hy, K); s.px(19, 7 + hy, SC); s.px(20, 8 + hy, SC); s.px(20, 10 + hy, SC); s.px(21, 11 + hy, SC);
      if (o.blink) s.px(23, 9 + hy, K); else { s.px(23, 8 + hy, K); s.px(23, 9 + hy, K); }
    }
  });
}
// left = true: disegni da usare girati, quando il cane guarda a sinistra
function dogSet(left = false) {
  return {
    idle: [0, 1].map((b) => dog({ bob: b, lf: 0, ln: 0, wag: b, left })),
    run: [[-1, 0], [0, 1], [1, 0], [0, 1]].map(([l, b], i) => dog({ bob: b, lf: -l, ln: l, tongue: 1, wag: i % 2, left })),
    jump: [dog({ bob: 0, lf: 0, ln: 0, tuck: 1, tongue: 1, left })],
    happy: [0, 1].map((b) => dog({ bob: b, lf: 0, ln: 0, tongue: 1, wag: b, blink: 1, left })),
  };
}

// ---------- lei (20x30): bionda, vestito rosa, corona d'alloro
function girl(cheer) {
  const { HY, HS, M1, M2, GD, SK, K, PK, L1, L2 } = C;
  return sprite(20, 30, (s) => {
    s.ell(10, 10, 7, 7, HY); s.rect(3, 10, 14, 13, HY);
    for (let x = 3; x < 17; x += 2) s.px(x, 23, HY);
    s.recolor((x, y, c) => (c === HY && (x <= 4 || x >= 15 || y >= 21) ? HS : null));
    for (let y = 15; y <= 28; y++) { const hw = Math.round(3 + (y - 15) * 0.45); s.rect(10 - hw, y, hw * 2, 1, M1); if (y > 17) { s.px(10 + hw - 1, y, M2); s.px(10 + hw - 2, y, M2); } }
    s.rect(7, 19, 6, 1, GD); s.rect(9, 14, 2, 1, SK);
    if (cheer) { s.rect(3, 6, 2, 7, SK); s.rect(15, 6, 2, 7, SK); s.rect(3, 12, 2, 2, M1); s.rect(15, 12, 2, 2, M1); }
    else { s.rect(5, 16, 2, 2, M1); s.rect(13, 16, 2, 2, M1); s.rect(5, 18, 2, 3, SK); s.rect(13, 18, 2, 3, SK); }
    s.ell(10, 9.5, 4.5, 4.6, SK);
    s.rect(6, 5, 8, 2, HY); [6, 7, 9, 12, 13].forEach((x) => s.px(x, 7, HY));
    s.rect(5, 7, 1, 9, HY); s.rect(14, 7, 1, 9, HY);
    s.px(8, 9, K); s.px(8, 10, K); s.px(11, 9, K); s.px(11, 10, K);
    s.px(7, 11, PK); s.px(12, 11, PK); s.px(9, 12, '#c0505e'); s.px(10, 12, '#c0505e');
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.12 + i * 0.095); s.px(10 + Math.cos(a) * 6, 8.6 + Math.sin(a) * 5.4, i % 2 ? L2 : L1); }
    s.px(4, 9, L1); s.px(16, 9, L1);
  });
}

// ---------- oggetti
const BONE = sprite(11, 7, (s) => { const c = '#e9b872'; s.ell(2, 2, 1.8, 1.8, c); s.ell(2, 5, 1.8, 1.8, c); s.ell(8.5, 2, 1.8, 1.8, c); s.ell(8.5, 5, 1.8, 1.8, c); s.rect(2, 2, 7, 3, c); s.px(3, 2, '#fbe2b4'); s.px(4, 2, '#fbe2b4'); s.recolor((x, y, c2) => (y >= 5 && c2 === '#e9b872' ? '#c28a4a' : null)); });
const HEART = sprite(9, 8, (s) => { ['011000110', '111101111', '111111111', '111111111', '011111110', '001111100', '000111000', '000010000'].forEach((r, y) => [...r].forEach((v, x) => v === '1' && s.px(x, y, C.R1))); s.px(1, 1, '#ff9aa2'); s.px(2, 1, '#ff9aa2'); }, false);
const HEART0 = sprite(9, 8, (s) => { ['011000110', '111101111', '111111111', '111111111', '011111110', '001111100', '000111000', '000010000'].forEach((r, y) => [...r].forEach((v, x) => v === '1' && s.px(x, y, '#4a3d6b'))); }, false);
function book(col1, col2) {
  return sprite(16, 14, (s) => { const PC = '#fbf3dc'; s.rect(2, 3, 12, 4, col1); s.rect(2, 7, 12, 1, PC); s.rect(2, 8, 12, 4, col1); s.rect(2, 3, 2, 9, col2); s.rect(13, 4, 1, 7, PC); s.px(8, 5, C.GD); s.px(9, 5, C.GD); });
}
const BOOK = [book('#4f78d9', '#2f4fa0'), book('#5fb36a', '#3d8a4c'), book('#d8414b', '#9c2537')];
const BALL = sprite(9, 9, (s) => { s.ell(4.5, 4.5, 4, 4, '#4fa3e0'); s.recolor((x, y) => (x + y > 9 ? '#2f74b5' : null)); s.line(1, 4, 8, 4, '#f6f3f0'); s.px(3, 2, '#bfe3ff'); });
const SLIPPER = sprite(14, 7, (s) => { s.ell(7, 4, 6.4, 2.6, '#a67bd6'); s.rect(3, 1, 7, 3, '#f29aa6'); s.px(4, 1, '#ffd0d8'); s.recolor((x, y, c) => (c === '#a67bd6' && y >= 5 ? '#7d58a8' : null)); });
const CLOCK = sprite(14, 15, (s) => { s.ell(3, 3, 2, 2, C.GD); s.ell(11, 3, 2, 2, C.GD); s.ell(7, 8, 5.6, 5.6, C.R1); s.ell(7, 8, 4, 4, '#fdf6ea'); s.line(7, 8, 7, 5, C.K); s.line(7, 8, 9, 8, C.K); s.px(3, 13, C.K); s.px(11, 13, C.K); });
const CAP = sprite(16, 10, (s) => { s.rect(1, 2, 14, 2, '#2b2340'); s.line(0, 3, 8, 0, '#2b2340'); s.line(8, 0, 15, 3, '#2b2340'); s.rect(4, 4, 8, 4, '#3a2f52'); s.line(9, 2, 13, 5, C.GD); s.rect(13, 5, 1, 3, C.GD); s.px(12, 8, C.GD); s.px(14, 8, C.GD); });
const CAT = sprite(18, 16, (s) => { const g1 = '#8e8aa0', g2 = '#6b6780'; s.ell(9, 9, 6.5, 5.5, g1); s.line(3, 1, 4, 6, g1); s.line(4, 1, 6, 5, g1); s.line(15, 1, 14, 6, g1); s.line(14, 1, 12, 5, g1); s.rect(4, 13, 10, 3, g2); s.px(6, 8, '#9be36b'); s.px(12, 8, '#9be36b'); s.px(6, 7, C.K); s.px(12, 7, C.K); s.px(9, 10, C.PK); s.line(1, 10, 5, 11, C.FG); s.line(17, 10, 13, 11, C.FG); s.rect(7, 12, 4, 1, C.K); });
const CUSHION = sprite(34, 12, (s) => { s.ell(17, 6, 16, 5, C.M1); s.recolor((x, y, c) => (c === C.M1 && y >= 8 ? C.M2 : null)); s.px(17, 6, C.GD); s.px(5, 3, '#ffd0e4'); s.px(6, 3, '#ffd0e4'); });
const BOX = sprite(34, 12, (s) => { s.rect(1, 1, 32, 10, '#c79a5b'); s.rect(1, 1, 32, 2, '#e2b87a'); s.rect(15, 1, 4, 10, '#e8d6a8'); s.recolor((x, y, c) => (c === '#c79a5b' && x > 26 ? '#a67c44' : null)); });
const FLAG = sprite(16, 30, (s) => { s.rect(2, 0, 2, 30, '#6e3b2c'); s.rect(4, 1, 11, 8, C.GD); s.rect(4, 3, 11, 1, C.R1); s.rect(4, 6, 11, 1, C.R1); });

// ---------- carattere pixel 3x5 (cifre e pochi segni)
const FONT = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', ':': '000010000010000', 'x': '000101010101000', '/': '001001010100100', '+': '000010111010000', '-': '000000111000000', 'm': '000111111101101' };
function text(g, str, x, y, col, k = 1) {
  g.fillStyle = col;
  [...String(str)].forEach((ch, i) => { const m = FONT[ch]; if (!m) return; for (let q = 0; q < 15; q++) if (m[q] === '1') g.fillRect(x + (i * 4 + (q % 3)) * k, y + ((q / 3) | 0) * k, k, k); });
}
const textWidth = (str, k = 1) => (String(str).length * 4 - 1) * k;

// ---------- suoni
let ac = null, sound = true;
function initAudio() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* niente audio */ } }
function tone(f, d, type = 'square', v = 0.05, f2 = 0, delay = 0) {
  if (!ac || !sound) return;
  const t0 = ac.currentTime + delay, o = ac.createOscillator(), gn = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  gn.gain.setValueAtTime(v, t0); gn.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
  o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
const SFX = {
  pick: () => { tone(988, 0.06); tone(1319, 0.1, 'square', 0.05, 0, 0.06); },
  big: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.09, 'square', 0.05, 0, i * 0.06)),
  jump: () => tone(330, 0.12, 'square', 0.05, 660),
  hurt: () => tone(300, 0.25, 'sawtooth', 0.06, 80),
  pop: () => tone(520, 0.08, 'triangle', 0.06, 880),
  throw: () => tone(260, 0.18, 'triangle', 0.06, 700),
  over: () => [523, 392, 330, 262].forEach((f, i) => tone(f, 0.16, 'square', 0.05, 0, i * 0.12)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.05, 0, i * 0.1)),
};
const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* ignora */ } };

// ---------- motore: tela, ingressi, ciclo, schede e record
function game(def) {
  const VW = def.width || 180;
  const scr = $('screen'), sc = scr.getContext('2d');
  const buf = document.createElement('canvas'), g = buf.getContext('2d');
  const api = { VW, VH: 300, g, C, state: 'title', t: 0, ptr: { down: false, x: 0, y: 0, tapped: false, released: false, sx: 0, sy: 0 } };
  function resize() {
    const v = $('view'), dpr = Math.min(3, window.devicePixelRatio || 1);
    scr.width = v.clientWidth * dpr; scr.height = v.clientHeight * dpr;
    api.VH = Math.max(220, Math.round(v.clientHeight / (v.clientWidth / VW)));
    buf.width = VW; buf.height = api.VH; g.imageSmoothingEnabled = false;
    if (def.resize) def.resize(api);
  }
  new ResizeObserver(resize).observe($('view'));

  // ingressi: un dito (o il mouse) sulla tela
  const view = $('screen');
  const pos = (e) => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * api.VH]; };
  view.addEventListener('pointerdown', (e) => {
    e.preventDefault(); initAudio(); const [x, y] = pos(e);
    Object.assign(api.ptr, { down: true, x, y, sx: x, sy: y, tapped: true });
    try { view.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
  });
  view.addEventListener('pointermove', (e) => { if (!api.ptr.down && e.pointerType !== 'mouse') return; const [x, y] = pos(e); api.ptr.x = x; api.ptr.y = y; });
  const up = (e) => { if (!api.ptr.down) return; const [x, y] = pos(e); Object.assign(api.ptr, { down: false, x, y, released: true }); };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  window.addEventListener('keydown', (e) => { if (api.state === 'play' && def.key) def.key(api, e.code); });

  // record locali
  const KEY = 'arcade-' + def.id;
  let mem = [];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return mem; } };
  const store = (a) => { mem = a; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* memoria bloccata */ } };
  function renderLb(el, hi) {
    const a = load(); el.replaceChildren();
    if (!a.length) { const li = document.createElement('li'); li.textContent = 'Ancora nessun record'; el.appendChild(li); return; }
    a.slice(0, 10).forEach((r, i) => {
      const li = document.createElement('li'); if (i === hi) li.className = 'me';
      const n = document.createElement('span'); n.textContent = (i + 1) + '. ' + r.n;
      const v = document.createElement('span'); v.textContent = r.s + (def.unit ? ' ' + def.unit : '');
      li.append(n, v); el.appendChild(li);
    });
  }
  let final = 0;
  api.end = function (score, title) {
    if (api.state !== 'play') return;
    api.state = 'over'; final = Math.max(0, Math.round(score));
    setTimeout(() => {
      $('overTitle').textContent = title || 'Partita finita!';
      $('final').textContent = final + (def.unit ? ' ' + def.unit : '');
      $('saveForm').classList.remove('hide');
      try { $('nick').value = localStorage.getItem('arc-nick') || ''; } catch (e) { /* ignora */ }
      renderLb($('lbOver'), -1); $('over').classList.remove('hide');
    }, 700);
  };
  $('saveForm').addEventListener('submit', (e) => {
    e.preventDefault(); const n = $('nick').value.trim().slice(0, 12); if (!n) return;
    try { localStorage.setItem('arc-nick', n); } catch (err) { /* ignora */ }
    const a = load(), rec = { n, s: final, id: Date.now() }; a.push(rec);
    a.sort((x, y) => y.s - x.s || x.id - y.id); store(a.slice(0, 50));
    $('saveForm').classList.add('hide'); renderLb($('lbOver'), load().findIndex((r) => r.id === rec.id));
  });
  function start() { initAudio(); ['title', 'over', 'lb'].forEach((i) => $(i).classList.add('hide')); def.reset(api); api.state = 'play'; api.ptr.tapped = false; api.ptr.released = false; }
  $('play').onclick = start; $('again').onclick = start;
  $('menu').onclick = () => { $('over').classList.add('hide'); $('title').classList.remove('hide'); api.state = 'title'; def.reset(api); };
  $('showLb').onclick = () => { renderLb($('lbList'), -1); $('title').classList.add('hide'); $('lb').classList.remove('hide'); };
  $('lbBack').onclick = () => { $('lb').classList.add('hide'); $('title').classList.remove('hide'); };
  $('mute').onclick = () => { sound = !sound; $('muteX').classList.toggle('hide', sound); };
  if (def.cover) def.cover($('tA').getContext('2d'), $('tB').getContext('2d'));

  // ciclo a passo fisso
  let last = performance.now(), acc = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
    while (acc >= 1 / 120) { api.t += 1 / 120; if (api.state === 'play' || api.state === 'over') def.step(api, 1 / 120); api.ptr.tapped = false; api.ptr.released = false; acc -= 1 / 120; }
    def.draw(api);
    sc.imageSmoothingEnabled = false; sc.drawImage(buf, 0, 0, VW, api.VH, 0, 0, scr.width, scr.height);
    requestAnimationFrame(loop);
  }
  resize(); def.reset(api); requestAnimationFrame(loop);
  return api;
}

// disegna uno sprite girato a sinistra se serve
function blit(g, img, x, y, flip) {
  x = Math.round(x); y = Math.round(y);
  if (!flip) { g.drawImage(img, x, y); return; }
  g.save(); g.translate(x + img.width, y); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore();
}
// cielo a fasce verticali
function sky(g, W, H, top, bot) {
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = hex(top), B = hex(bot);
  for (let y = 0; y < H; y += 6) { const k = y / H; g.fillStyle = `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; g.fillRect(0, y, W, 6); }
}
function hud(g, hp, score, VW) {
  g.fillStyle = 'rgba(14,10,28,.55)'; g.fillRect(2, 2, 38, 12);
  for (let i = 0; i < 3; i++) g.drawImage(i < hp ? HEART : HEART0, 4 + i * 11, 4);
  const s = String(score), w = textWidth(s, 2);
  g.fillStyle = 'rgba(14,10,28,.55)'; g.fillRect(VW / 2 - w / 2 - 3, 2, w + 6, 14); text(g, s, VW / 2 - w / 2, 4, '#fdf6ea', 2);
}

window.PX = { C, sprite, dog, dogSet, girl, BONE, HEART, HEART0, BOOK, BALL, SLIPPER, CLOCK, CAP, CAT, CUSHION, BOX, FLAG, text, textWidth, tone, SFX, vibra, game, blit, sky, hud };
})();
