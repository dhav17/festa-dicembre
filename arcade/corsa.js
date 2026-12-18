// Arcade "Corsa al traguardo": lei corre verso la laurea, il bulldog la segue.
// Un tocco = salto, un altro tocco in aria = doppio salto. Libri e sveglie tolgono un cuore.
(function () {
'use strict';
const P = window.PX, C = P.C;
const DOG = P.dogSet(), GIRL = [P.girl(false), P.girl(true)];
let lei, eren, obs, bones, pops, hp, dist, got, speed, spawnT, inv, flagX, jumps;

const groundY = (a) => a.VH - 34;
function reset(a) {
  const gy = groundY(a);
  lei = { x: 46, y: gy - 30, vy: 0, ground: true, jumps: 0 };
  eren = { x: 10, y: gy - 22, vy: 0, ground: true };
  obs = []; bones = []; pops = []; jumps = [];
  hp = 3; dist = 0; got = 0; speed = 70; spawnT = 1.2; inv = 0; flagX = null;
}
function jump() {
  if (lei.ground) { lei.vy = -165; lei.ground = false; lei.jumps = 1; P.SFX.jump(); jumps.push(0.18); }
  else if (lei.jumps < 2) { lei.vy = -140; lei.jumps = 2; P.SFX.jump(); jumps.push(0.18); }
}
function pop(x, y, txt, col) { pops.push({ x, y, txt, col, l: 0.9 }); }

function step(a, dt) {
  const gy = groundY(a);
  if (a.state === 'play') {
    if (a.ptr.tapped) jump();
    speed = Math.min(170, 70 + dist * 0.18);
    dist += speed * dt / 8;
    spawnT -= dt;
    if (spawnT <= 0) {
      const r = Math.random();
      if (r < 0.5) { const n = Math.random() < 0.35 && dist > 60 ? 2 : 1; obs.push({ k: 'libri', x: a.VW + 4, n, w: 14, h: 9 * n + 3 }); }
      else if (r < 0.85) obs.push({ k: 'sveglia', x: a.VW + 4, w: 12, h: 13, air: Math.random() < 0.3 && dist > 40 });
      else bones.push({ x: a.VW + 4, y: gy - 40 - Math.random() * 30 });
      spawnT = Math.max(0.55, 1.35 - dist / 500) * (0.75 + Math.random() * 0.6);
    }
    // ogni 250 m una bandiera di traguardo: bonus
    if (flagX === null && Math.floor(dist) % 250 > 235) flagX = a.VW + 10;
  }
  // fisica di lei
  lei.vy += 480 * dt; lei.y += lei.vy * dt;
  if (lei.y >= gy - 30) { lei.y = gy - 30; lei.vy = 0; lei.ground = true; lei.jumps = 0; }
  // il bulldog ripete i salti di lei con un attimo di ritardo
  jumps = jumps.map((t) => t - dt);
  if (jumps.length && jumps[0] <= 0) { jumps.shift(); eren.vy = eren.ground ? -165 : -140; eren.ground = false; }
  eren.vy += 480 * dt; eren.y += eren.vy * dt;
  if (eren.y >= gy - 22) { eren.y = gy - 22; eren.vy = 0; eren.ground = true; }
  const mv = a.state === 'play' ? speed * dt : 0;
  for (const o of obs) o.x -= mv; obs = obs.filter((o) => o.x > -20);
  for (const b of bones) b.x -= mv; bones = bones.filter((b) => b.x > -12 && !b.got);
  if (flagX !== null) { flagX -= mv; if (flagX < lei.x + 10 && !lei.flag) { lei.flag = true; got += 5; P.SFX.win(); pop(lei.x + 10, lei.y - 6, '+50', '#fff3a8'); } if (flagX < -20) { flagX = null; lei.flag = false; } }
  inv = Math.max(0, inv - dt);
  if (a.state === 'play') {
    const hb = { x: lei.x + 5, y: lei.y + 6, w: 10, h: 23 };
    for (const o of obs) {
      const oy = o.k === 'sveglia' && o.air ? gy - o.h - 26 : gy - o.h;
      if (!o.hit && inv <= 0 && hb.x < o.x + o.w && hb.x + hb.w > o.x + 2 && hb.y < oy + o.h && hb.y + hb.h > oy + 2) {
        o.hit = true; hp--; inv = 1.2; P.SFX.hurt(); P.vibra(60); pop(lei.x + 8, lei.y - 4, '-', C.R1);
      }
    }
    for (const b of bones) if (!b.got && Math.abs(b.x + 5 - (lei.x + 10)) < 12 && Math.abs(b.y + 3 - (lei.y + 14)) < 18) { b.got = true; got++; P.SFX.pick(); pop(b.x, b.y, '+10', '#fff3a8'); }
    if (hp <= 0) { P.SFX.over(); a.end(Math.floor(dist) + got * 10, 'Che corsa!'); }
  }
  for (const p of pops) { p.l -= dt; p.y -= 18 * dt; } pops = pops.filter((p) => p.l > 0);
}

function draw(a) {
  const g = a.g, gy = groundY(a), off = dist * 8;
  P.sky(g, a.VW, a.VH, '#8fc7ef', '#ffe7c4');
  // colline e nuvole che scorrono piano
  g.fillStyle = '#fdf6ea';
  for (let i = 0; i < 4; i++) { const x = ((i * 70 - off * 0.1) % 280 + 280) % 280 - 50; g.fillRect(Math.round(x), 30 + i * 13, 24, 5); g.fillRect(Math.round(x) + 5, 27 + i * 13, 13, 3); }
  for (let x = 0; x < a.VW; x++) { const h = 22 + Math.sin((x + off * 0.25) * 0.05) * 8; g.fillStyle = '#7fbf86'; g.fillRect(x, gy - h, 1, h); }
  g.fillStyle = C.L1; g.fillRect(0, gy, a.VW, 4); g.fillStyle = '#b07a4f'; g.fillRect(0, gy + 4, a.VW, a.VH - gy);
  g.fillStyle = '#9a6740'; for (let x = -((off) % 16); x < a.VW; x += 16) g.fillRect(Math.round(x), gy + 10, 6, 2);
  if (flagX !== null) g.drawImage(P.FLAG, Math.round(flagX), gy - 30);
  for (const o of obs) {
    if (o.k === 'libri') for (let i = 0; i < o.n; i++) g.drawImage(P.BOOK[i % 3], Math.round(o.x) - 1, gy - 12 - i * 9);
    else g.drawImage(P.CLOCK, Math.round(o.x), (o.air ? gy - o.h - 26 : gy - o.h) + Math.round(Math.sin(a.t * 30) * (o.air ? 0 : 0.5)));
  }
  for (const b of bones) g.drawImage(P.BONE, Math.round(b.x), Math.round(b.y + Math.sin(a.t * 5 + b.x) * 1.5));
  const runFr = Math.floor(a.t * 12) % 4;
  P.blit(g, eren.ground ? DOG.run[runFr] : DOG.jump[0], eren.x, eren.y);
  if (!(inv > 0 && Math.floor(a.t * 16) % 2)) P.blit(g, GIRL[lei.ground ? 0 : 1], lei.x, lei.y + (lei.ground && a.state === 'play' ? (runFr % 2) : 0));
  for (const p of pops) { g.globalAlpha = Math.min(1, p.l * 2); P.text(g, p.txt, p.x - 4, p.y, p.col, 2); g.globalAlpha = 1; }
  if (a.state !== 'title') {
    P.hud(g, hp, Math.floor(dist) + got * 10, a.VW);
    g.fillStyle = 'rgba(14,10,28,.55)'; g.fillRect(2, 16, 38, 9); P.text(g, Math.floor(dist) + 'm', 4, 18, '#fdf6ea');
  }
}

P.game({ id: 'corsa', reset, step, draw,
  key(a, code) { if (code === 'Space' || code === 'ArrowUp') jump(); },
  cover(cA, cB) { cA.drawImage(DOG.run[0], 0, 0); cB.drawImage(GIRL[1], 0, 0); } });
})();
