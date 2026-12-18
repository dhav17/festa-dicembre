// Arcade "Eren acchiappa tutto": lei lancia palline e ossi dal balcone, Eren li prende al volo.
// Si trascina il dito per spostarlo. Le ciabatte tolgono un cuore, come una palla o un osso che cade.
(function () {
'use strict';
const P = window.PX, D = P.D;
let eren, lei, items, hp, score, next, inv, shake, combo;
const pops = P.pops(), conf = P.confetti();
const groundY = (a) => a.VH - 40;
let BALCONE = 140; // dove appoggiano i piedi di lei, dietro la balaustra (preso dallo sfondo)
const SCALA_LEI = 0.55; // in proporzione con porte e finestre del castello
// lei cammina solo sul balcone centrale, tra le due colonnine: x dell'immagine 0..756
const SPOT = [215, 250, 380, 520, 545];
const balcone = (a) => { const f = P.fit(D.SF.castello, a.VW, a.VH); return Math.round(f.y + f.h * (463 + 58) / 1344); };
const imgX = (a, px) => { const f = P.fit(D.SF.castello, a.VW, a.VH); return f.x + f.w * px / 756; };
const leiW = () => D.LEI.ferma.w * SCALA_LEI, leiH = () => D.LEI.ferma.h * SCALA_LEI;

function reset(a) {
  BALCONE = balcone(a);
  eren = { x: a.VW / 2 - 18, tx: a.VW / 2 - 18, face: 1, run: 0, happy: 0 };
  lei = { x: imgX(a, 380) - leiW() / 2, tx: imgX(a, 380) - leiW() / 2, throwT: 0, face: 1, walk: 0 };
  items = []; hp = 3; score = 0; next = 1.2; inv = 0; shake = 0; combo = 0; pops.clear(); conf.clear();
}
function throwItem(a) {
  const level = Math.min(1, score / 50), r = Math.random();
  const kind = r < 0.16 + level * 0.16 ? 'ciabatta' : r < 0.55 ? 'osso' : 'palla';
  items.push({ kind, img: D.O[kind], x: lei.x + leiW() / 2 - D.O[kind].w / 2, y: BALCONE - leiH() * 0.75, vx: (Math.random() - 0.5) * (30 + level * 40), vy: -50 - Math.random() * 30, rot: 0, spin: (Math.random() - 0.5) * 8 });
  lei.throwT = 0.3; P.SFX.throw();
  next = Math.max(0.5, 1.3 - level * 0.75) * (0.7 + Math.random() * 0.6);
  // dopo il lancio va verso un altro punto del balcone (a volte resta lì)
  if (Math.random() < 0.75) lei.tx = imgX(a, SPOT[Math.floor(Math.random() * SPOT.length)] + (Math.random() - 0.5) * 30) - leiW() / 2;
}

function step(a, dt) {
  const gy = groundY(a);
  if (a.state === 'play') {
    if (a.ptr.down) eren.tx = a.ptr.x - D.EREN.fermo.w / 2;
    const dx = eren.tx - eren.x, sp = Math.max(-180, Math.min(180, dx * 10));
    eren.x = Math.max(-8, Math.min(a.VW - D.EREN.fermo.w + 8, eren.x + sp * dt));
    if (Math.abs(sp) > 10) { eren.face = sp > 0 ? 1 : -1; eren.run += dt; }
    const ldx = lei.tx - lei.x;
    if (Math.abs(ldx) > 0.8) { const v = Math.sign(ldx) * Math.min(45, Math.abs(ldx) * 4); lei.x += v * dt; lei.face = v > 0 ? 1 : -1; lei.walk += dt; }
    else lei.walk = 0;
    next -= dt; if (next <= 0 && lei.walk === 0) throwItem(a); // lancia solo da ferma
    else if (next <= 0) next = 0.05;
  }
  lei.throwT = Math.max(0, lei.throwT - dt); eren.happy = Math.max(0, eren.happy - dt);
  inv = Math.max(0, inv - dt); shake = Math.max(0, shake - dt);
  const grav = 80 + Math.min(1, score / 50) * 50;
  for (const it of items) {
    it.vy += grav * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.spin * dt;
    if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx); } if (it.x > a.VW - it.img.w) { it.x = a.VW - it.img.w; it.vx = -Math.abs(it.vx); }
    const cx = it.x + it.img.w / 2, cy = it.y + it.img.h / 2;
    const EW = D.EREN.fermo.w, EH = D.EREN.fermo.h;
    const mx = eren.face > 0 ? eren.x + EW * 0.8 : eren.x + EW * 0.2, my = gy - EH * 0.5; // bocca di Eren
    if (a.state === 'play' && !it.done && Math.abs(cx - mx) < 14 && cy > my - 14 && cy < my + 12) {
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
  // castello con balcone, giardino e prato (immagine intera)
  P.cover(g, D.SF.castello, W, a.VH);
  BALCONE = balcone(a);
  // lei sta DIETRO la balaustra: prima lei, poi ridisegno sopra la balaustra presa dallo sfondo
  const cammina = lei.walk > 0 && a.state === 'play';
  const L = D.LEI[lei.throwT > 0 ? 'lancio' : cammina ? (Math.floor(lei.walk * 7) % 2 ? 'corsa1' : 'corsa2') : 'ferma'];
  const lh = L.h * SCALA_LEI, lw = L.w * SCALA_LEI, ly = BALCONE - lh + (cammina ? -Math.abs(Math.sin(lei.walk * 7 * Math.PI)) * 0.8 : 0);
  // ombra morbida sul pavimento del balcone
  g.fillStyle = 'rgba(60,40,20,.25)'; g.beginPath(); g.ellipse(lei.x + leiW() / 2, BALCONE - 1, leiW() * 0.45, 1.6, 0, 0, 7); g.fill();
  P.put(g, L, lei.x + (leiW() - lw) / 2, ly, cammina && lei.face < 0, SCALA_LEI);
  const R = D.SF.ringhiera, f = P.fit(D.SF.castello, W, a.VH);
  if (R.pronto) g.drawImage(R, f.x, f.y + f.h * (463 + 16) / 1344, f.w, f.h * 50 / 1344);
  for (const it of items) {
    // prospettiva: dal balcone (lontano) gli oggetti partono piccoli e crescono mentre cadono verso Eren
    const pz = 0.5 + 0.5 * Math.max(0, Math.min(1, (it.y - BALCONE + 20) / (gy - BALCONE)));
    g.save(); g.translate(it.x + it.img.w / 2, it.y + it.img.h / 2); g.rotate(it.rot); g.scale(pz, pz); P.put(g, it.img, -it.img.w / 2, -it.img.h / 2); g.restore();
    // ombra che indica dove cade
    const k = Math.max(0, Math.min(1, it.y / gy)); g.fillStyle = `rgba(0,0,0,${0.08 + k * 0.12})`; g.beginPath(); g.ellipse(it.x + it.img.w / 2, gy + 2, 3 + k * 4, 1.5, 0, 0, 7); g.fill();
  }
  if (!(inv > 0 && Math.floor(a.t * 16) % 2)) {
    const set = eren.face < 0 ? D.ERENL : D.EREN, moving = a.state === 'play' && Math.abs(eren.tx - eren.x) > 2;
    const pose = eren.happy > 0 ? (Math.floor(a.t * 8) % 2 ? 'felice' : 'felice2') : moving ? (Math.floor(eren.run * 10) % 2 ? 'corsa1' : 'corsa2') : (Math.floor(a.t * 2) % 2 ? 'fermo' : 'fermo2');
    P.put(g, set[pose], eren.x, gy - set[pose].h + 3);
  }
  conf.draw(g); pops.draw(g);
  g.restore();
  if (a.state !== 'title') P.hud(g, W, score, hp);
}

P.game({ id: 'acchiappa', reset, step, draw, hint: 'Trascina il dito per muovere Eren',
  key(a, code) { if (code === 'ArrowLeft') eren.tx = eren.x - 30; if (code === 'ArrowRight') eren.tx = eren.x + 30; } });
})();
