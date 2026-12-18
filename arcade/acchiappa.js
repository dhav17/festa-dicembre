// Arcade "Eren acchiappa tutto": lei lancia palline e ossi dal balcone, Eren li prende al volo.
// Si trascina il dito per spostarlo. Le ciabatte tolgono un cuore, come una palla o un osso che cade.
(function () {
'use strict';
const P = window.PX, D = P.D;
let eren, lei, items, hp, score, next, inv, shake, combo;
const pops = P.pops(), conf = P.confetti();
const groundY = (a) => a.VH - 40;
const BALCONE = 70; // altezza del pavimento del balcone

function reset(a) {
  eren = { x: a.VW / 2 - 18, tx: a.VW / 2 - 18, face: 1, run: 0, happy: 0 };
  lei = { x: a.VW / 2 - 12, tx: a.VW / 2 - 12, throwT: 0 };
  items = []; hp = 3; score = 0; next = 1.2; inv = 0; shake = 0; combo = 0; pops.clear(); conf.clear();
}
function throwItem(a) {
  const level = Math.min(1, score / 50), r = Math.random();
  const kind = r < 0.16 + level * 0.16 ? 'ciabatta' : r < 0.55 ? 'osso' : 'palla';
  items.push({ kind, img: D.O[kind], x: lei.x + 10, y: BALCONE - 30, vx: (Math.random() - 0.5) * (30 + level * 40), vy: -50 - Math.random() * 30, rot: 0, spin: (Math.random() - 0.5) * 8 });
  lei.throwT = 0.3; P.SFX.throw();
  next = Math.max(0.5, 1.3 - level * 0.75) * (0.7 + Math.random() * 0.6);
  lei.tx = 6 + Math.random() * (a.VW - 40);
}

function step(a, dt) {
  const gy = groundY(a);
  if (a.state === 'play') {
    if (a.ptr.down) eren.tx = a.ptr.x - D.EREN.fermo.w / 2;
    const dx = eren.tx - eren.x, sp = Math.max(-180, Math.min(180, dx * 10));
    eren.x = Math.max(-8, Math.min(a.VW - D.EREN.fermo.w + 8, eren.x + sp * dt));
    if (Math.abs(sp) > 10) { eren.face = sp > 0 ? 1 : -1; eren.run += dt; }
    lei.x += Math.max(-60, Math.min(60, (lei.tx - lei.x) * 3)) * dt;
    next -= dt; if (next <= 0) throwItem(a);
  }
  lei.throwT = Math.max(0, lei.throwT - dt); eren.happy = Math.max(0, eren.happy - dt);
  inv = Math.max(0, inv - dt); shake = Math.max(0, shake - dt);
  const grav = 80 + Math.min(1, score / 50) * 50;
  for (const it of items) {
    it.vy += grav * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.spin * dt;
    if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx); } if (it.x > a.VW - it.img.w) { it.x = a.VW - it.img.w; it.vx = -Math.abs(it.vx); }
    const cx = it.x + it.img.w / 2, cy = it.y + it.img.h / 2;
    const EW = D.EREN.fermo.w, EH = D.EREN.fermo.h;
    const mx = eren.face > 0 ? eren.x + EW * 0.82 : eren.x + EW * 0.18, my = gy - EH * 0.55; // bocca di Eren
    if (a.state === 'play' && !it.done && Math.abs(cx - mx) < 15 && cy > my - 14 && cy < my + 12) {
      it.done = true;
      if (it.kind === 'ciabatta') { hp--; combo = 0; inv = 1; shake = 0.3; P.SFX.hurt(); P.vibra(60); pops.add(cx, cy - 6, 'Ahi!', '#ff5a6e'); }
      else {
        combo++; const v = (it.kind === 'osso' ? 2 : 1) * (combo >= 8 ? 2 : 1); score += v; eren.happy = 0.45;
        (v > 1 ? P.SFX.big : P.SFX.pick)(); pops.add(cx, cy - 6, '+' + v, '#fff3a8');
        if (combo % 8 === 0) { conf.burst(cx, cy); pops.add(a.VW / 2, a.VH * 0.35, 'Punti doppi!', '#fff3a8'); }
      }
    } else if (!it.done && cy > gy + 4) {
      it.done = true;
      if (a.state === 'play' && it.kind !== 'ciabatta') { hp--; combo = 0; inv = 1; shake = 0.25; P.SFX.hurt(); P.vibra(40); pops.add(cx, gy - 6, 'Caduto!', '#ff5a6e'); }
    }
  }
  items = items.filter((it) => !it.done);
  pops.step(dt); conf.step(dt);
  if (a.state === 'play' && hp <= 0) { P.SFX.over(); a.end(score, 'Che scorpacciata!'); }
}

function draw(a) {
  const g = a.g, gy = groundY(a), W = a.VW;
  g.save(); if (shake > 0) g.translate((Math.random() - 0.5) * 3, 0);
  P.sky(g, W, a.VH, '#a9cdf2', '#fde8ef');
  // nuvole
  g.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 3; i++) { const x = ((i * 80 + a.t * 6) % (W + 60)) - 40, y = 20 + i * 14; g.beginPath(); g.ellipse(x, y, 16, 6, 0, 0, 7); g.ellipse(x + 10, y - 4, 10, 6, 0, 0, 7); g.fill(); }
  // castello con balcone, giardino all'italiana e cancellata
  const casaFine = Math.min(gy - 60, BALCONE + 80);
  P.put(g, D.SC.castello, 0, BALCONE - 70);
  for (let x = 0; x < W; x += 20) { g.fillStyle = (x / 20) % 2 ? '#bfe0b2' : '#c9e7bd'; g.fillRect(x, casaFine, 20, gy - casaFine); }
  g.fillStyle = '#e9dcc8'; g.fillRect(0, casaFine, W, 4);
  // vialetto di ghiaia con fontana al centro del giardino
  const midY = (casaFine + gy - 50) / 2;
  g.fillStyle = '#efe3d0'; g.beginPath(); g.ellipse(W / 2, midY + 20, 50, 12, 0, 0, 7); g.fill(); g.fillRect(W / 2 - 8, casaFine, 16, midY - casaFine + 10);
  P.put(g, D.SC.fontana, W / 2 - 32, midY - 20);
  P.put(g, D.SC.giardino, 0, gy - 70);
  P.put(g, D.LEI[lei.throwT > 0 ? 'lancio' : 'ferma'], lei.x, BALCONE - 40);
  P.put(g, D.SC.balaustra, 0, BALCONE - 16);
  // prato all'inglese a strisce
  for (let x = 0; x < W; x += 20) { g.fillStyle = (x / 20) % 2 ? '#7cc96f' : '#88d17a'; g.fillRect(x, gy - 2, 20, a.VH - gy + 2); }
  g.fillStyle = 'rgba(63,138,78,.35)'; g.fillRect(0, gy - 2, W, 2);
  for (const it of items) {
    g.save(); g.translate(it.x + it.img.w / 2, it.y + it.img.h / 2); g.rotate(it.rot); P.put(g, it.img, -it.img.w / 2, -it.img.h / 2); g.restore();
    // ombra che indica dove cade
    const k = Math.max(0, Math.min(1, it.y / gy)); g.fillStyle = `rgba(0,0,0,${0.08 + k * 0.12})`; g.beginPath(); g.ellipse(it.x + it.img.w / 2, gy + 2, 3 + k * 4, 1.5, 0, 0, 7); g.fill();
  }
  if (!(inv > 0 && Math.floor(a.t * 16) % 2)) {
    const set = eren.face < 0 ? D.ERENL : D.EREN, moving = a.state === 'play' && Math.abs(eren.tx - eren.x) > 2;
    const pose = eren.happy > 0 ? (Math.floor(a.t * 8) % 2 ? 'felice' : 'felice2') : moving ? (Math.floor(eren.run * 10) % 2 ? 'corsa1' : 'corsa2') : (Math.floor(a.t * 2) % 2 ? 'fermo' : 'fermo2');
    P.put(g, set[pose], eren.x, gy - set[pose].h + 4, eren.face < 0);
  }
  conf.draw(g); pops.draw(g);
  g.restore();
  if (a.state !== 'title') P.hud(g, W, score, hp);
}

P.game({ id: 'acchiappa', reset, step, draw, hint: 'Trascina il dito per muovere Eren',
  key(a, code) { if (code === 'ArrowLeft') eren.tx = eren.x - 30; if (code === 'ArrowRight') eren.tx = eren.x + 30; } });
})();
