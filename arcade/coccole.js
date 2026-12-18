// Arcade "Coccole a Eren": Eren spunta da cuscini e scatole, si tocca per fargli le coccole.
// Toccare il gatto toglie un cuore. Partita di 40 secondi; 5 coccole di fila valgono doppio.
(function () {
'use strict';
const P = window.PX, D = P.D;
const DURATA = 40;
let holes = [], hp, score, time, spawnT, cheer, combo, shake;
const pops = P.pops(), conf = P.confetti();

function layout(a) {
  holes = [];
  const top = Math.max(120, a.VH * 0.36), bottom = a.VH - 30, rowH = (bottom - top) / 3;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const img = (r + c) % 2 ? D.O.scatola : D.O.cuscino;
    holes.push({ x: 9 + c * 58, y: Math.round(top + rowH * (r + 1) - 14), img, who: null, up: 0, t: 0, stay: 0, hit: false });
  }
}
function reset(a) { layout(a); hp = 3; score = 0; time = DURATA; spawnT = 0.7; cheer = 0; combo = 0; shake = 0; pops.clear(); conf.clear(); }
function spawn() {
  const free = holes.filter((h) => !h.who); if (!free.length) return;
  const h = free[Math.floor(Math.random() * free.length)], level = 1 - time / DURATA;
  h.who = Math.random() < 0.17 + level * 0.13 ? 'gatto' : 'eren';
  h.t = 0; h.up = 0; h.hit = false; h.stay = Math.max(0.6, 1.25 - level * 0.6) + Math.random() * 0.3;
  P.SFX.pop();
}

function step(a, dt) {
  if (a.state === 'play') {
    time -= dt; spawnT -= dt;
    if (spawnT <= 0) { spawn(); const level = 1 - time / DURATA; spawnT = Math.max(0.3, 0.8 - level * 0.45) * (0.6 + Math.random() * 0.8); }
    if (a.ptr.tapped) {
      const { x, y } = a.ptr;
      for (const h of holes) {
        if (!h.who || h.hit || h.up < 0.35) continue;
        const top = h.y - 30 * h.up;
        if (x > h.x - 4 && x < h.x + 48 && y > top - 10 && y < h.y + 16) {
          h.hit = true; h.stay = Math.min(h.stay, h.t + 0.4);
          if (h.who === 'eren') {
            combo++; const v = combo >= 5 ? 2 : 1; score += v; cheer = 0.5; (v > 1 ? P.SFX.big : P.SFX.pick)();
            pops.add(h.x + 22, top - 4, v > 1 ? '+2 Doppio!' : '+1', '#fff3a8'); if (combo === 5) conf.burst(h.x + 22, top);
          } else { combo = 0; hp--; shake = 0.3; P.SFX.hurt(); P.vibra(60); pops.add(h.x + 22, top - 4, 'Miao! -1', '#ff5a6e'); }
          break;
        }
      }
    }
    if (hp <= 0 || time <= 0) { time = Math.max(0, time); P.SFX[hp > 0 ? 'win' : 'over'](); a.end(score, hp > 0 ? 'Quante coccole!' : 'Il gatto ha vinto!'); }
  }
  cheer = Math.max(0, cheer - dt); shake = Math.max(0, shake - dt);
  for (const h of holes) {
    if (!h.who) continue;
    h.t += dt;
    if (h.t < h.stay) h.up = Math.min(1, h.up + dt * 7);
    else { h.up -= dt * 6; if (h.up <= 0) { if (h.who === 'eren' && !h.hit) combo = 0; h.who = null; h.up = 0; } }
  }
  pops.step(dt); conf.step(dt);
}

function draw(a) {
  const g = a.g, W = a.VW;
  g.save(); if (shake > 0) g.translate((Math.random() - 0.5) * 3, 0);
  // salone reale: parete con ritratto di Eren e finestra, parquet e tappeto con bordo dorato
  const floorY = holes[0].y - 34;
  g.fillStyle = '#f6dfe6'; g.fillRect(0, 0, W, floorY);
  P.put(g, D.SC.salone, 0, floorY - 170);
  g.fillStyle = '#c08a5c'; g.fillRect(0, floorY, W, a.VH - floorY);
  for (let y = floorY, r = 0; y < a.VH; y += 7, r++) for (let x = -((r % 2) * 9); x < W; x += 18) { g.fillStyle = (r + x / 18) % 2 ? '#d1a06f' : '#c99566'; g.fillRect(x + 0.4, y + 0.4, 17.2, 6.2); }
  const tx = 4, ty = floorY + 10, tw = W - 8, th = a.VH - floorY - 16;
  const tg = g.createRadialGradient(W / 2, ty + th / 2, 10, W / 2, ty + th / 2, th * 0.75);
  tg.addColorStop(0, '#b0304e'); tg.addColorStop(1, '#6e1626');
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.roundRect(tx + 1, ty + 2, tw, th, 8); g.fill();
  g.fillStyle = tg; g.beginPath(); g.roundRect(tx, ty, tw, th, 8); g.fill();
  g.strokeStyle = '#e8b64c'; g.lineWidth = 2; g.beginPath(); g.roundRect(tx + 4, ty + 4, tw - 8, th - 8, 6); g.stroke();
  g.lineWidth = 0.7; g.beginPath(); g.roundRect(tx + 8, ty + 8, tw - 16, th - 16, 4); g.stroke();
  g.fillStyle = 'rgba(232,182,76,.5)';
  for (let x = tx + 14; x < tx + tw - 10; x += 9) { g.beginPath(); g.arc(x, ty + 6, 0.9, 0, 7); g.arc(x, ty + th - 6, 0.9, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(232,182,76,.25)'; g.beginPath(); g.ellipse(W / 2, ty + th / 2, 34, 22, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(232,182,76,.6)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(W / 2, ty + th / 2, 30, 19, 0, 0, 7); g.stroke();
  // lei in alto a sinistra che fa il tifo
  P.put(g, D.LEI[cheer > 0 ? 'evviva' : 'ferma'], 9, floorY - 42);
  for (const h of holes) {
    if (h.who) {
      g.save(); g.beginPath(); g.rect(h.x - 6, 0, 56, h.y + 6); g.clip();
      const yy = h.y + 6 - 32 * h.up;
      if (h.who === 'eren') P.put(g, D.EREN[h.hit ? (Math.floor(a.t * 8) % 2 ? 'felice' : 'felice2') : 'fermo'], h.x + 3, yy - 2, false, 0.85);
      else P.put(g, D.O.gatto, h.x + 10, yy + 2);
      g.restore();
      if (h.hit && h.who === 'eren') P.put(g, D.O.cuore, h.x + 30, yy - 10 - h.t * 8, false, 1.2);
    }
    P.put(g, h.img, h.x, h.y);
  }
  conf.draw(g); pops.draw(g);
  g.restore();
  if (a.state !== 'title') {
    P.hud(g, W, score, hp);
    // barra del tempo sotto i cuori
    P.pill(g, W / 2 - 30, 33, 60, 6, 'rgba(43,35,64,.25)');
    P.pill(g, W / 2 - 29, 34, Math.max(4, 58 * Math.max(0, time) / DURATA), 4, time < 8 ? '#ff5a6e' : '#7b5cff');
  }
}

P.game({ id: 'coccole', reset, step, draw, resize: (a) => layout(a), hint: 'Tocca Eren appena spunta!' });
})();
