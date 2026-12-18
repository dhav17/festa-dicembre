// Arcade "Coccole a Eren": il bulldog spunta da cuscini e scatole, si tocca per fargli le coccole.
// Toccare il gatto toglie un cuore. Partita di 40 secondi.
(function () {
'use strict';
const P = window.PX, C = P.C;
const DOG = P.dogSet(), GIRL = [P.girl(false), P.girl(true)];
const DURATA = 40;
let holes = [], hp, score, time, spawnT, pops, cheer, combo;

function layout(a) {
  holes = [];
  const top = Math.max(90, a.VH * 0.3), bottom = a.VH - 24, rowH = (bottom - top) / 3;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    holes.push({ x: 7 + c * 57, y: Math.round(top + rowH * (r + 1) - 8), img: (r + c) % 2 ? P.BOX : P.CUSHION, who: null, up: 0, t: 0, stay: 0, hit: false });
  }
}
function reset(a) { layout(a); hp = 3; score = 0; time = DURATA; spawnT = 0.6; pops = []; cheer = 0; combo = 0; }
function spawn() {
  const free = holes.filter((h) => !h.who); if (!free.length) return;
  const h = free[Math.floor(Math.random() * free.length)];
  const level = 1 - time / DURATA;
  h.who = Math.random() < 0.18 + level * 0.12 ? 'gatto' : 'eren';
  h.t = 0; h.up = 0; h.hit = false; h.stay = Math.max(0.55, 1.2 - level * 0.6) + Math.random() * 0.3;
  P.SFX.pop();
}
function pop(x, y, txt, col) { pops.push({ x, y, txt, col, l: 0.9 }); }

function step(a, dt) {
  if (a.state === 'play') {
    time -= dt; spawnT -= dt;
    if (spawnT <= 0) { spawn(); const level = 1 - time / DURATA; spawnT = Math.max(0.28, 0.75 - level * 0.45) * (0.6 + Math.random() * 0.8); }
    if (a.ptr.tapped) {
      const { x, y } = a.ptr;
      for (const h of holes) {
        if (!h.who || h.hit || h.up < 0.4) continue;
        const top = h.y - 22 * h.up;
        if (x > h.x - 2 && x < h.x + 36 && y > top - 6 && y < h.y + 12) {
          h.hit = true; h.stay = Math.min(h.stay, h.t + 0.35);
          if (h.who === 'eren') { combo++; const v = combo >= 5 ? 2 : 1; score += v; cheer = 0.4; (v > 1 ? P.SFX.big : P.SFX.pick)(); pop(h.x + 14, top, '+' + v, '#fff3a8'); }
          else { combo = 0; hp--; P.SFX.hurt(); P.vibra(60); pop(h.x + 14, top, '-', C.R1); }
          break;
        }
      }
    }
    if (hp <= 0 || time <= 0) { time = Math.max(0, time); P.SFX[hp > 0 ? 'win' : 'over'](); a.end(score, hp > 0 ? 'Quante coccole!' : 'Il gatto ha vinto!'); }
  }
  cheer = Math.max(0, cheer - dt);
  for (const h of holes) {
    if (!h.who) continue;
    h.t += dt;
    if (h.t < h.stay) h.up = Math.min(1, h.up + dt * 7);
    else { h.up -= dt * 6; if (h.up <= 0) { if (h.who === 'eren' && !h.hit) combo = 0; h.who = null; h.up = 0; } }
  }
  for (const p of pops) { p.l -= dt; p.y -= 18 * dt; } pops = pops.filter((p) => p.l > 0);
}

function draw(a) {
  const g = a.g;
  P.sky(g, a.VW, a.VH, '#3a2d63', '#7a4f8c');
  // stanza: tappeto e lucine
  g.fillStyle = '#5a3f6e'; g.fillRect(0, holes[0].y - 30, a.VW, a.VH);
  for (let x = 6; x < a.VW; x += 14) { g.fillStyle = (x / 14) % 2 < 1 ? C.GD : C.PK; g.fillRect(x, 30 + Math.round(Math.sin(x) * 2), 3, 3); }
  P.blit(g, GIRL[cheer > 0 ? 1 : 0], 6, holes[0].y - 64);
  for (const h of holes) {
    if (h.who) {
      g.save(); g.beginPath(); g.rect(h.x - 4, 0, 44, h.y + 6); g.clip();
      const yy = h.y + 4 - 22 * h.up;
      if (h.who === 'eren') P.blit(g, h.hit ? DOG.happy[Math.floor(a.t * 8) % 2] : DOG.idle[Math.floor(a.t * 3) % 2], h.x + 3, yy - 2);
      else g.drawImage(P.CAT, h.x + 8, yy + 4);
      g.restore();
      if (h.hit && h.who === 'eren') g.drawImage(P.HEART, h.x + 22, Math.round(yy - 8 - h.t * 6));
    }
    g.drawImage(h.img, h.x, h.y);
  }
  for (const p of pops) { g.globalAlpha = Math.min(1, p.l * 2); P.text(g, p.txt, p.x - 4, p.y, p.col, 2); g.globalAlpha = 1; }
  if (a.state !== 'title') {
    P.hud(a.g, hp, score, a.VW);
    // barra del tempo
    g.fillStyle = 'rgba(14,10,28,.55)'; g.fillRect(4, 18, 60, 4);
    g.fillStyle = time < 8 ? C.R1 : C.GD; g.fillRect(5, 19, Math.round(58 * Math.max(0, time) / DURATA), 2);
  }
}

P.game({ id: 'coccole', reset, step, draw, resize: (a) => layout(a),
  cover(cA, cB) { cA.drawImage(DOG.happy[1], 0, 0); cB.drawImage(GIRL[0], 0, 0); } });
})();
