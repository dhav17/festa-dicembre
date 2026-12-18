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
      if (r < 0.5) { const n = Math.random() < 0.35 && dist > 60 ? 2 : 1; obs.push({ k: 'libri', x: a.VW + 4, n, w: 20, h: 8 * n }); }
      else if (r < 0.85) { const air = Math.random() < 0.3 && dist > 40; obs.push({ k: 'sveglia', x: a.VW + 4, w: 16, h: 17, air }); }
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
    if (!lei.flag && flagX < lei.x + 14) { lei.flag = true; got += 5; P.SFX.win(); conf.burst(lei.x + 14, lei.y); pops.add(lei.x + 14, lei.y - 8, 'Traguardo! +50', '#fff3a8'); }
    if (flagX < -20) { flagX = null; lei.flag = false; }
  }
  inv = Math.max(0, inv - dt);
  if (a.state === 'play') {
    const hb = { x: lei.x + 7, y: lei.y + 8, w: 14, h: lei.y + D.LEI.ferma.h - (lei.y + 8) - 2 };
    for (const o of obs) {
      const oy = o.k === 'sveglia' && o.air ? gy - o.h - 30 : gy - o.h;
      if (!o.hit && inv <= 0 && hb.x < o.x + o.w - 2 && hb.x + hb.w > o.x + 2 && hb.y < oy + o.h && hb.y + hb.h > oy + 2) {
        o.hit = true; hp--; inv = 1.2; P.SFX.hurt(); P.vibra(60); pops.add(lei.x + 14, lei.y - 4, 'Ahi!', '#ff5a6e');
      }
    }
    for (const b of bones) if (!b.got && Math.abs(b.x + 9 - (lei.x + 14)) < 14 && Math.abs(b.y + 5 - (lei.y + 18)) < 22) { b.got = true; got++; P.SFX.pick(); pops.add(b.x + 9, b.y, '+10', '#fff3a8'); }
    if (hp <= 0) { P.SFX.over(); a.end(Math.floor(dist) + got * 10, 'Che corsa!'); }
  }
  pops.step(dt); conf.step(dt);
}

function draw(a) {
  const g = a.g, gy = groundY(a), W = a.VW, off = dist * 8;
  P.sky(g, W, a.VH, '#8ec5ee', '#ffe6c4');
  // sole con alone e nuvole
  const sg = g.createRadialGradient(W - 34, 70, 4, W - 34, 70, 40); sg.addColorStop(0, 'rgba(255,240,180,.9)'); sg.addColorStop(1, 'rgba(255,240,180,0)');
  g.fillStyle = sg; g.fillRect(W - 80, 24, 92, 92);
  g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(W - 34, 70, 13, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)';
  for (let i = 0; i < 4; i++) { const x = ((i * 70 - off * 0.08) % 280 + 280) % 280 - 50, y = 50 + i * 22; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, 7); g.ellipse(x + 10, y - 5, 11, 7, 0, 0, 7); g.fill(); }
  // città lontana con cupola e campanili, poi l'ateneo (il traguardo) e il viale alberato
  const cyT = gy - 112;
  for (let x = -((off * 0.08) % 360); x < W; x += 360) P.put(g, D.SC.citta, x, cyT);
  g.fillStyle = '#c9d9e6'; g.fillRect(0, cyT + 99, W, gy - cyT - 99);
  const ux = ((W + 60 - (off * 0.05) % (W + 260)) + W + 260) % (W + 260) - 120;
  P.put(g, D.SC.ateneo, ux, gy - 106);
  for (let x = -((off * 0.45) % 240); x < W; x += 240) P.put(g, D.SC.viale, x, gy - 58);
  // marciapiede e strada in porfido
  g.fillStyle = '#efe3d0'; g.fillRect(0, gy - 1, W, 3);
  for (let x = -(off % 60); x < W; x += 60) P.put(g, D.SC.selciato, x, gy + 2);
  g.fillStyle = '#efe3d0'; g.fillRect(0, gy + 26, W, 3);
  // prato con fiori sotto la strada
  g.fillStyle = '#7cc96f'; g.fillRect(0, gy + 29, W, a.VH);
  for (let i = 0; i < 18; i++) { const x = ((i * 37 - off * 1.2) % (W + 20) + W + 20) % (W + 20) - 10, y = gy + 36 + (i * 23) % Math.max(10, a.VH - gy - 44); g.fillStyle = ['#ff5a6e', '#f4c64f', '#fff', '#f59ac0'][i % 4]; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); g.fillStyle = '#5fb36a'; g.fillRect(x - 0.5, y + 2, 1, 3); }
  if (flagX !== null) P.put(g, D.O.bandiera, flagX, gy - D.O.bandiera.h);
  for (const o of obs) {
    if (o.k === 'libri') for (let i = 0; i < o.n; i++) P.put(g, D.O['libro' + (1 + (i + o.n) % 3)], o.x, gy - 8 - i * 8);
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
