// Motore comune dei mini arcade: tela, tocchi, ciclo di gioco, schede, record e suoni.
// Disegni (lei, Eren, oggetti) in disegni.js. Lo schermo di gioco è largo 180 unità.
// I record restano solo su questo telefono e non entrano nella classifica della festa.
(function () {
'use strict';
const $ = (id) => document.getElementById(id);
const D = window.DIS;
const FONT = '"Manrope", system-ui, sans-serif';
// telefoni vecchi: roundRect non esiste, si usa un rettangolo semplice
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };

// ---------- suoni
let ac = null, sound = true;
function initAudio() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* niente audio */ } }
function tone(f, d, type = 'triangle', v = 0.06, f2 = 0, delay = 0) {
  if (!ac || !sound) return;
  const t0 = ac.currentTime + delay, o = ac.createOscillator(), gn = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + d);
  gn.gain.setValueAtTime(v, t0); gn.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
  o.connect(gn).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
const SFX = {
  pick: () => { tone(880, 0.07); tone(1320, 0.1, 'triangle', 0.06, 0, 0.06); },
  big: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.1, 'triangle', 0.06, 0, i * 0.06)),
  jump: () => tone(330, 0.14, 'triangle', 0.06, 700),
  hurt: () => tone(260, 0.25, 'sawtooth', 0.05, 90),
  pop: () => tone(500, 0.08, 'sine', 0.07, 900),
  throw: () => tone(260, 0.2, 'sine', 0.07, 760),
  over: () => [523, 392, 330, 262].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, 0, i * 0.12)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, 0, i * 0.1)),
};
const vibra = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* ignora */ } };

// ---------- aiuti di disegno
// disegna un'immagine di disegni.js nella misura in unità di gioco; flip = girata a sinistra
function put(g, cv, x, y, flip = false, scala = 1) {
  if (!cv || !cv.pronto) return;
  const w = cv.w * scala, h = cv.h * scala;
  if (!flip) { g.drawImage(cv, x, y, w, h); return; }
  g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(cv, 0, 0, w, h); g.restore();
}
// sfondo a tutto schermo: riempie senza deformare, appoggiato in basso. Restituisce dove l'ha messo.
function fit(im, W, H) {
  const s = Math.max(W / im.w, H / im.h), w = im.w * s, h = im.h * s;
  return { x: (W - w) / 2, y: H - h, w, h, s };
}
function cover(g, im, W, H) {
  const f = fit(im, W, H);
  if (im.pronto) g.drawImage(im, f.x, f.y, f.w, f.h);
  return f;
}
function sky(g, W, H, top, bot) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function pill(g, x, y, w, h, col) { const r = h / 2; g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); }
function label(g, txt, x, y, size, col, align = 'center', stroke = 'rgba(43,35,64,.55)') {
  g.font = `800 ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineWidth = size / 5; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(txt, x, y); }
  g.fillStyle = col; g.fillText(txt, x, y);
}
// punteggio al centro in alto e cuori sotto
function hud(g, VW, score, hp) {
  const s = String(score);
  g.font = `800 11px ${FONT}`; const w = Math.max(26, g.measureText(s).width + 14);
  pill(g, VW / 2 - w / 2, 4, w, 16, 'rgba(255,255,255,.88)');
  label(g, s, VW / 2, 12.5, 11, '#2b2340', 'center', null);
  if (hp !== undefined) for (let i = 0; i < 3; i++) put(g, i < hp ? D.O.cuore : D.O.cuoreVuoto, VW / 2 - 15 + i * 10.5, 23);
}
// testi che salgono e svaniscono (+1, -1, Preso!)
function pops() {
  let list = [];
  return {
    add(x, y, txt, col) { list.push({ x, y, txt, col, l: 1 }); },
    step(dt) { for (const p of list) { p.l -= dt * 1.1; p.y -= 16 * dt; } list = list.filter((p) => p.l > 0); },
    draw(g) { for (const p of list) { g.globalAlpha = Math.min(1, p.l * 2); label(g, p.txt, p.x, p.y, 10, p.col); g.globalAlpha = 1; } },
    clear() { list = []; },
  };
}
// coriandoli per i momenti belli
function confetti() {
  let list = [];
  const COL = ['#f4c64f', '#ff5a6e', '#7b5cff', '#5fb36a', '#4fa3e0'];
  return {
    burst(x, y, n = 14) { for (let i = 0; i < n; i++) list.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 80, r: Math.random() * 6, l: 1, c: COL[i % COL.length] }); },
    step(dt) { for (const c of list) { c.vy += 200 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 8; c.l -= dt * 0.9; } list = list.filter((c) => c.l > 0); },
    draw(g) { for (const c of list) { g.save(); g.globalAlpha = Math.min(1, c.l * 2); g.translate(c.x, c.y); g.rotate(c.r); g.fillStyle = c.c; g.fillRect(-2, -1, 4, 2.4); g.restore(); } },
    clear() { list = []; },
  };
}

// ---------- motore
function game(def) {
  const VW = 180;
  const scr = $('screen'), g = scr.getContext('2d');
  const api = { VW, VH: 320, g, state: 'title', t: 0, playT: 0, ptr: { down: false, x: 0, y: 0, tapped: false, released: false, sx: 0, sy: 0 } };
  let scale = 1;
  function resize() {
    const v = $('view'), dpr = Math.min(3, window.devicePixelRatio || 1);
    scr.width = Math.round(v.clientWidth * dpr); scr.height = Math.round(v.clientHeight * dpr);
    scale = scr.width / VW; api.VH = scr.height / scale;
    if (def.resize) def.resize(api);
  }
  new ResizeObserver(resize).observe($('view'));

  // tocchi: un dito (o il mouse) sulla tela
  const pos = (e) => { const r = scr.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * api.VH]; };
  scr.addEventListener('pointerdown', (e) => {
    e.preventDefault(); initAudio(); const [x, y] = pos(e);
    Object.assign(api.ptr, { down: true, x, y, sx: x, sy: y, tapped: true });
    try { scr.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
  });
  scr.addEventListener('pointermove', (e) => { if (!api.ptr.down && e.pointerType !== 'mouse') return; const [x, y] = pos(e); api.ptr.x = x; api.ptr.y = y; });
  const up = (e) => { if (!api.ptr.down) return; const [x, y] = pos(e); Object.assign(api.ptr, { down: false, x, y, released: true }); };
  scr.addEventListener('pointerup', up); scr.addEventListener('pointercancel', up);
  window.addEventListener('keydown', (e) => { if (api.state === 'play' && def.key) def.key(api, e.code); });

  // record locali
  const KEY = 'arcade-' + def.id;
  let mem = [];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return mem; } };
  const store = (a) => { mem = a; try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* memoria bloccata */ } };
  function renderLb(el, hi) {
    const a = load(); el.replaceChildren();
    if (!a.length) { const li = document.createElement('li'); li.className = 'vuoto'; li.textContent = 'Ancora nessun record: il primo sei tu!'; el.appendChild(li); return; }
    a.slice(0, 10).forEach((r, i) => {
      const li = document.createElement('li'); if (i === hi) li.className = 'me';
      const n = document.createElement('span'); n.textContent = (i + 1) + '. ' + r.n;
      const v = document.createElement('b'); v.textContent = r.s;
      li.append(n, v); el.appendChild(li);
    });
  }
  let final = 0;
  api.end = function (score, title) {
    if (api.state !== 'play') return;
    api.state = 'over'; final = Math.max(0, Math.round(score));
    setTimeout(() => {
      $('overTitle').textContent = title || 'Partita finita!';
      $('final').textContent = final;
      $('saveForm').classList.remove('hide');
      try { $('nick').value = localStorage.getItem('arc-nick') || ''; } catch (e) { /* ignora */ }
      renderLb($('lbOver'), -1); $('over').classList.remove('hide');
    }, 800);
  };
  $('saveForm').addEventListener('submit', (e) => {
    e.preventDefault(); const n = $('nick').value.trim().slice(0, 12); if (!n) return;
    try { localStorage.setItem('arc-nick', n); } catch (err) { /* ignora */ }
    const a = load(), rec = { n, s: final, id: Date.now() }; a.push(rec);
    a.sort((x, y) => y.s - x.s || x.id - y.id); store(a.slice(0, 50));
    $('saveForm').classList.add('hide'); renderLb($('lbOver'), load().findIndex((r) => r.id === rec.id));
  });
  function start() { initAudio(); ['title', 'over', 'lb'].forEach((i) => $(i).classList.add('hide')); def.reset(api); api.state = 'play'; api.playT = 0; api.ptr.tapped = false; api.ptr.released = false; }
  $('play').onclick = start; $('again').onclick = start;
  $('menu').onclick = () => { $('over').classList.add('hide'); $('title').classList.remove('hide'); api.state = 'title'; def.reset(api); };
  $('showLb').onclick = () => { renderLb($('lbList'), -1); $('title').classList.add('hide'); $('lb').classList.remove('hide'); };
  $('lbBack').onclick = () => { $('lb').classList.add('hide'); $('title').classList.remove('hide'); };
  $('mute').onclick = () => { sound = !sound; $('muteX').classList.toggle('hide', sound); };

  // figure nella scheda iniziale (prendi / evita) appena i disegni sono pronti
  const fig = (k) => (k.startsWith('lei:') ? D.LEI[k.slice(4)] : D.O[k] || D.EREN[k] || D.LEI[k]);
  function legend() {
    const all = [...document.querySelectorAll('[data-fig]')];
    if (!all.every((el) => fig(el.dataset.fig) && fig(el.dataset.fig).pronto)) { setTimeout(legend, 60); return; }
    for (const el of all) {
      const cv = fig(el.dataset.fig), k = Number(el.dataset.k || 2.2);
      const img = document.createElement('img'); img.src = cv.svg; img.alt = el.dataset.alt || ''; img.width = Math.round(cv.w * k); img.height = Math.round(cv.h * k);
      el.replaceChildren(img);
    }
  }
  legend();

  // ciclo a passo fisso
  let last = performance.now(), acc = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
    while (acc >= 1 / 120) {
      api.t += 1 / 120; if (api.state === 'play') api.playT += 1 / 120;
      if (api.state === 'play' || api.state === 'over') def.step(api, 1 / 120);
      api.ptr.tapped = false; api.ptr.released = false; acc -= 1 / 120;
    }
    g.setTransform(scale, 0, 0, scale, 0, 0); g.imageSmoothingEnabled = true;
    def.draw(api);
    // suggerimento nei primi secondi di gioco
    if (api.state === 'play' && def.hint && api.playT < 3.2) {
      g.globalAlpha = Math.min(1, (3.2 - api.playT) * 2);
      const righe = def.hint.split('\n'); g.font = `800 9px ${FONT}`;
      const w = Math.max(...righe.map((r) => g.measureText(r).width)) + 18, h = 8 + righe.length * 12, y0 = api.VH * 0.42 - h / 2;
      g.fillStyle = 'rgba(43,35,64,.82)'; g.beginPath(); g.roundRect ? g.roundRect(VW / 2 - w / 2, y0, w, h, 10) : g.rect(VW / 2 - w / 2, y0, w, h); g.fill();
      righe.forEach((r, i) => label(g, r, VW / 2, y0 + 10 + i * 12, 9, '#fff', 'center', null));
      g.globalAlpha = 1;
    }
    requestAnimationFrame(loop);
  }
  resize(); def.reset(api); requestAnimationFrame(loop);
  return api;
}

window.PX = { D, SFX, vibra, game, put, fit, cover, sky, pill, label, hud, pops, confetti, FONT };
})();
