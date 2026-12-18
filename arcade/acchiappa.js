// Arcade "Eren acchiappa tutto": lei lancia palline e biscotti dal balcone, il bulldog li prende al volo.
// Si trascina il dito per spostarlo. Le ciabatte tolgono un cuore, come un oggetto buono che cade.
(function () {
'use strict';
const P = window.PX, C = P.C;
const DOG = P.dogSet(), DOGL = P.dogSet(true), GIRL = [P.girl(false), P.girl(true)];
let eren, lei, items, pops, hp, score, next, inv, shake;

function reset(a) {
  eren = { x: a.VW / 2 - 14, tx: a.VW / 2 - 14, face: 1, run: 0, happy: 0 };
  lei = { x: a.VW / 2 - 10, tx: a.VW / 2, throwT: 0 };
  items = []; pops = []; hp = 3; score = 0; next = 1; inv = 0; shake = 0;
}
const groundY = (a) => a.VH - 26;
function throwItem(a) {
  const level = Math.min(1, score / 60);
  const r = Math.random();
  const kind = r < 0.18 + level * 0.14 ? 'ciabatta' : r < 0.55 ? 'osso' : 'palla';
  const img = kind === 'osso' ? P.BONE : kind === 'palla' ? P.BALL : P.SLIPPER;
  items.push({ kind, img, x: lei.x + 6, y: 40, vx: (Math.random() - 0.5) * (30 + level * 40), vy: -40 - Math.random() * 30, rot: 0 });
  lei.throwT = 0.25; P.SFX.throw();
  next = Math.max(0.45, 1.25 - level * 0.75) * (0.7 + Math.random() * 0.6);
  lei.tx = 10 + Math.random() * (a.VW - 40);
}
function pop(x, y, txt, col) { pops.push({ x, y, txt, col, l: 0.9 }); }

function step(a, dt) {
  if (a.state === 'play') {
    if (a.ptr.down) eren.tx = a.ptr.x - 14;
    const dx = eren.tx - eren.x, sp = Math.max(-170, Math.min(170, dx * 9));
    eren.x = Math.max(-4, Math.min(a.VW - 24, eren.x + sp * dt));
    if (Math.abs(sp) > 8) { eren.face = sp > 0 ? 1 : -1; eren.run += dt; }
    lei.x += Math.max(-60, Math.min(60, (lei.tx - lei.x) * 3)) * dt;
    next -= dt; if (next <= 0) throwItem(a);
  }
  lei.throwT = Math.max(0, lei.throwT - dt); eren.happy = Math.max(0, eren.happy - dt);
  inv = Math.max(0, inv - dt); shake = Math.max(0, shake - dt);
  const gy = groundY(a), g = 70 + Math.min(1, score / 60) * 50;
  for (const it of items) {
    it.vy += g * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += dt * 6;
    if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx); } if (it.x > a.VW - 12) { it.x = a.VW - 12; it.vx = -Math.abs(it.vx); }
    const cx = it.x + it.img.width / 2, cy = it.y + it.img.height / 2;
    // bocca del cane: la testa è verso il lato in cui guarda
    const hx = eren.face > 0 ? eren.x + 20 : eren.x + 8, hy = gy - 16;
    if (a.state === 'play' && !it.done && Math.abs(cx - hx) < 12 && cy > hy - 8 && cy < hy + 12) {
      it.done = true;
      if (it.kind === 'ciabatta') { hp--; inv = 1; shake = 0.25; P.SFX.hurt(); P.vibra(60); pop(cx, cy, '-', C.R1); }
      else { const v = it.kind === 'osso' ? 2 : 1; score += v; eren.happy = 0.4; (v > 1 ? P.SFX.big : P.SFX.pick)(); pop(cx, cy, '+' + v, '#fff3a8'); }
    } else if (!it.done && cy > gy) {
      it.done = true;
      if (a.state === 'play' && it.kind !== 'ciabatta') { hp--; inv = 1; shake = 0.2; P.SFX.hurt(); P.vibra(40); pop(cx, gy - 6, '-', C.R1); }
    }
  }
  items = items.filter((it) => !it.done);
  for (const p of pops) { p.l -= dt; p.y -= 18 * dt; } pops = pops.filter((p) => p.l > 0);
  if (a.state === 'play' && hp <= 0) { P.SFX.over(); a.end(score, 'Che scorpacciata!'); }
}

function draw(a) {
  const g = a.g, gy = groundY(a), sx = shake > 0 ? (Math.random() - 0.5) * 3 : 0;
  g.save(); g.translate(Math.round(sx), 0);
  P.sky(g, a.VW, a.VH, '#ffb59a', '#ffe7c4');
  // finestre e muro di casa
  g.fillStyle = '#e9c9b0'; g.fillRect(0, 60, a.VW, gy - 60);
  for (let x = 14; x < a.VW; x += 56) { g.fillStyle = '#8fc7ef'; g.fillRect(x, 90, 26, 34); g.fillStyle = '#fdf6ea'; g.fillRect(x + 12, 90, 2, 34); g.fillRect(x, 106, 26, 2); }
  // balcone in alto
  g.fillStyle = '#7a4a3a'; g.fillRect(0, 58, a.VW, 4);
  for (let x = 2; x < a.VW; x += 8) { g.fillStyle = '#5c3529'; g.fillRect(x, 48, 2, 10); }
  g.fillStyle = '#8a5a3c'; g.fillRect(0, 46, a.VW, 3);
  P.blit(g, GIRL[lei.throwT > 0 ? 1 : 0], lei.x, 28 + (lei.throwT > 0 ? -1 : 0));
  // pavimento
  g.fillStyle = '#b07a4f'; g.fillRect(0, gy, a.VW, a.VH - gy);
  g.fillStyle = '#9a6740'; for (let x = 0; x < a.VW; x += 24) g.fillRect(x, gy, 1, a.VH - gy);
  for (const it of items) {
    g.save(); g.translate(Math.round(it.x + it.img.width / 2), Math.round(it.y + it.img.height / 2));
    g.rotate(it.kind === 'palla' ? 0 : Math.sin(it.rot) * 0.6); g.drawImage(it.img, -Math.round(it.img.width / 2), -Math.round(it.img.height / 2)); g.restore();
  }
  if (!(inv > 0 && Math.floor(a.t * 16) % 2)) {
    const S = eren.face < 0 ? DOGL : DOG;
    const fr = eren.happy > 0 ? S.happy[Math.floor(a.t * 8) % 2] : Math.abs(eren.tx - eren.x) > 2 && a.state === 'play' ? S.run[Math.floor(eren.run * 12) % 4] : S.idle[Math.floor(a.t * 2) % 2];
    P.blit(g, fr, eren.x, gy - 22, eren.face < 0);
  }
  for (const p of pops) { g.globalAlpha = Math.min(1, p.l * 2); P.text(g, p.txt, p.x - 4, p.y, p.col, 2); g.globalAlpha = 1; }
  g.restore();
  if (a.state !== 'title') P.hud(g, hp, score, a.VW);
}

P.game({ id: 'acchiappa', reset, step, draw,
  key(a, code) { if (code === 'ArrowLeft') eren.tx = eren.x - 30; if (code === 'ArrowRight') eren.tx = eren.x + 30; },
  cover(cA, cB) { cA.drawImage(DOG.happy[0], 0, 0); cB.drawImage(GIRL[1], 0, 0); } });
})();
