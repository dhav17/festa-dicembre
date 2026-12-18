// Arcade "Corsa al traguardo": lei corre verso la laurea, Eren la segue.
// Un tocco = salto, un altro tocco in aria = doppio salto. Libri e sveglie tolgono un cuore.
// Punti: metri percorsi + 10 per ogni osso + 50 a ogni bandiera.
(function () {
'use strict';
const P = window.PX, D = P.D;
let lei, eren, obs, bones, hp, dist, got, speed, spawnT, inv, flagX, jumps, flagDone;
const pops = P.pops(), conf = P.confetti();
const groundY = (a) => Math.round(Math.min(a.VH - 48, a.VH * 0.7));

function reset(a) {
  const gy = groundY(a);
  lei = { x: 62, y: gy - D.LEI.ferma.h, vy: 0, ground: true, jumps: 0 };
  eren = { x: 6, y: gy - D.EREN.fermo.h + 3, vy: 0, ground: true };
  obs = []; bones = []; jumps = []; pops.clear(); conf.clear();
  hp = 3; dist = 0; got = 0; speed = 75; spawnT = 1.4; inv = 0; flagX = null; flagDone = 0;
}
function jump() {
  if (lei.ground) { lei.vy = -180; lei.ground = false; lei.jumps = 1; P.SFX.jump(); jumps.push(0.2); }
  else if (lei.jumps < 2) { lei.vy = -155; lei.jumps = 2; P.SFX.jump(); jumps.push(0.2); }
}

function step(a, dt) {
  const gy = groundY(a);
  if (a.state === 'play') {
    if (a.ptr.tapped) jump();
    speed = Math.min(175, 75 + dist * 0.18);
    dist += speed * dt / 8;
    spawnT -= dt;
    if (spawnT <= 0) {
      const r = Math.random();
      if (r < 0.5) { const n = Math.random() < 0.35 && dist > 60 ? 2 : 1; obs.push({ k: 'libri', x: a.VW + 4, n, w: D.O['libri' + n].w, h: D.O['libri' + n].h }); }
      else if (r < 0.85) { const air = Math.random() < 0.3 && dist > 40; obs.push({ k: 'sveglia', x: a.VW + 4, w: D.O.sveglia.w, h: D.O.sveglia.h, air }); }
      else bones.push({ x: a.VW + 4, y: gy - 50 - Math.random() * 30 });
      spawnT = Math.max(0.6, 1.4 - dist / 500) * (0.75 + Math.random() * 0.6);
    }
    // ogni 250 metri una bandiera: bonus
    if (flagX === null && Math.floor(dist / 250) > flagDone) { flagX = a.VW + 10; flagDone = Math.floor(dist / 250); }
  }
  lei.vy += 520 * dt; lei.y += lei.vy * dt;
  const ly = gy - D.LEI.ferma.h; if (lei.y >= ly) { lei.y = ly; lei.vy = 0; lei.ground = true; lei.jumps = 0; }
  // Eren ripete i salti di lei con un attimo di ritardo
  jumps = jumps.map((t) => t - dt);
  if (jumps.length && jumps[0] <= 0) { jumps.shift(); eren.vy = eren.ground ? -180 : -155; eren.ground = false; }
  eren.vy += 520 * dt; eren.y += eren.vy * dt;
  const ey = gy - D.EREN.fermo.h + 3; if (eren.y >= ey) { eren.y = ey; eren.vy = 0; eren.ground = true; }
  const mv = a.state === 'play' ? speed * dt : 0;
  for (const o of obs) o.x -= mv; obs = obs.filter((o) => o.x > -24);
  for (const b of bones) b.x -= mv; bones = bones.filter((b) => b.x > -20 && !b.got);
  if (flagX !== null) {
    flagX -= mv;
    if (!lei.flag && flagX < lei.x + 14) { lei.flag = true; got += 5; P.SFX.win(); conf.burst(lei.x + 14, lei.y); pops.add(a.VW / 2, lei.y - 8, 'Traguardo! +50', '#fff3a8'); }
    if (flagX < -20) { flagX = null; lei.flag = false; }
  }
  inv = Math.max(0, inv - dt);
  if (a.state === 'play') {
    const LW = D.LEI.ferma.w, LH = D.LEI.ferma.h, hb = { x: lei.x + LW * 0.3, y: lei.y + LH * 0.12, w: LW * 0.4, h: LH * 0.84 };
    for (const o of obs) {
      const oy = o.k === 'sveglia' && o.air ? gy - o.h - 30 : gy - o.h;
      if (!o.hit && inv <= 0 && hb.x < o.x + o.w - 2 && hb.x + hb.w > o.x + 2 && hb.y < oy + o.h && hb.y + hb.h > oy + 2) {
        o.hit = true; hp--; inv = 1.2; P.SFX.hurt(); P.vibra(60); pops.add(lei.x + 14, lei.y - 4, 'Ahi!', '#ff5a6e');
      }
    }
    for (const b of bones) if (!b.got && Math.abs(b.x + 8 - (lei.x + LW / 2)) < 14 && Math.abs(b.y + 7 - (lei.y + LH * 0.4)) < 24) { b.got = true; got++; P.SFX.pick(); pops.add(b.x + 9, b.y, '+10', '#fff3a8'); }
    if (hp <= 0) { P.SFX.over(); a.end(Math.floor(dist) + got * 10, 'Che corsa!'); }
  }
  pops.step(dt); conf.step(dt);
}

function draw(a) {
  const g = a.g, gy = groundY(a), W = a.VW, off = dist * 8;
  // viale dell'università: l'immagine scorre piano, la strada in basso scorre alla velocità della corsa
  const im = D.SF.viale, Hb = gy / 0.88, sc = Hb / im.h, wD = im.w * sc;
  if (im.pronto) {
    for (let x = -((off * 0.35) % wD); x < W; x += wD) g.drawImage(im, x, 0, wD, Hb);
    const sy = im.h * 0.8, sh = im.h - sy;
    for (let x = -(off % wD); x < W; x += wD) {
      g.drawImage(im, 0, sy, im.w, sh - 6, x, Hb * 0.8, wD, (sh - 6) * sc);
      // la piazza in porfido continua sotto l'immagine
      for (let y = Hb * 0.8 + (sh - 6) * sc - 1; y < a.VH; y += im.h * 0.12 * sc - 1) g.drawImage(im, 0, im.h * 0.85, im.w, im.h * 0.12, x, y, wD, im.h * 0.12 * sc);
    }
  } else { g.fillStyle = '#e9d6b4'; g.fillRect(0, 0, W, a.VH); }
  if (flagX !== null) P.put(g, D.O.bandiera, flagX, gy - D.O.bandiera.h + 2);
  for (const o of obs) {
    if (o.k === 'libri') P.put(g, D.O['libri' + o.n], o.x, gy - o.h + 1);
    else P.put(g, D.O.sveglia, o.x, (o.air ? gy - o.h - 30 : gy - o.h) + Math.sin(a.t * 30) * 0.4);
  }
  for (const b of bones) P.put(g, D.O.osso, b.x, b.y + Math.sin(a.t * 5 + b.x) * 1.5);
  const runFr = Math.floor(a.t * 10) % 2, playing = a.state === 'play';
  P.put(g, D.EREN[eren.ground ? (playing ? (runFr ? 'corsa1' : 'corsa2') : 'fermo') : 'salto'], eren.x, eren.y);
  if (!(inv > 0 && Math.floor(a.t * 16) % 2)) P.put(g, D.LEI[lei.ground ? (playing ? (runFr ? 'corsa1' : 'corsa2') : 'ferma') : 'evviva'], lei.x, lei.y);
  conf.draw(g); pops.draw(g);
  if (a.state !== 'title') {
    P.hud(g, W, Math.floor(dist) + got * 10, hp);
    P.label(g, Math.floor(dist) + ' m', W / 2, 40, 8, '#2b2340', 'center', 'rgba(255,255,255,.8)');
  }
}

P.game({ id: 'corsa', reset, step, draw, hint: 'Tocca per saltare\nTocca ancora in aria: doppio salto',
  key(a, code) { if (code === 'Space' || code === 'ArrowUp') jump(); } });
})();
