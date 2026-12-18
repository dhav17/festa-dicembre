// Arcade "Coccole a Eren": Eren spunta da cuscini e scatole, si tocca per fargli le coccole.
// Toccare il gatto toglie un cuore. Partita di 40 secondi; 5 coccole di fila valgono doppio.
(function () {
'use strict';
const P = window.PX, D = P.D;
const DURATA = 40;
let holes = [], hp, score, time, spawnT, cheer, combo, shake;
const pops = P.pops(), conf = P.confetti();

// cuscini e scatole in 3 file sul tappeto dello sfondo
function layout(a) {
  holes = [];
  const f = P.fit(D.SF.salone, a.VW, a.VH), top = f.y + f.h * 0.6, bot = f.y + f.h * 0.9;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const img = (r + c) % 2 ? D.O.scatola : D.O.cuscino;
    const base = Math.round(top + (bot - top) * (r + 0.5) / 3 + 10);
    holes.push({ cx: 31 + c * 59, base, img, who: null, up: 0, t: 0, stay: 0, hit: false });
  }
}
// punto da cui spunta Eren (poco sotto il bordo alto dell'oggetto) e altezza massima della testa
const bocca = (h) => h.base - h.img.h * 0.8;
const ES = 0.85, EH = () => D.EREN.fermo.h * ES;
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
        const top = bocca(h) - EH() * h.up;
        if (x > h.cx - 24 && x < h.cx + 24 && y > top - 10 && y < h.base + 4) {
          h.hit = true; h.stay = Math.min(h.stay, h.t + 0.4);
          if (h.who === 'eren') {
            combo++; const v = combo >= 5 ? 2 : 1; score += v; cheer = 0.5; (v > 1 ? P.SFX.big : P.SFX.pick)();
            pops.add(h.cx, top - 4, v > 1 ? '+2 Doppio!' : '+1', '#fff3a8'); if (combo === 5) conf.burst(h.cx, top);
          } else { combo = 0; hp--; shake = 0.3; P.SFX.hurt(); P.vibra(60); pops.add(h.cx, top - 4, 'Miao! -1', '#ff5a6e'); }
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
  // salone reale (immagine intera); lei a destra, vicino al ritratto di Eren, fa il tifo
  const f = P.cover(g, D.SF.salone, W, a.VH);
  const L = D.LEI[cheer > 0 ? 'evviva' : 'ferma'];
  P.put(g, L, W - L.w * 0.75 - 2, f.y + f.h * 0.545 - L.h * 0.75, false, 0.75);
  for (const h of holes) {
    const ox = h.cx - h.img.w / 2, oy = h.base - h.img.h, by = bocca(h);
    if (h.who) {
      g.save(); g.beginPath(); g.rect(h.cx - 30, 0, 60, by); g.clip();
      if (h.who === 'eren') {
        const E = D.EREN[h.hit ? (Math.floor(a.t * 8) % 2 ? 'felice' : 'felice2') : 'fermo'];
        P.put(g, E, h.cx - E.w * ES / 2, by - EH() * h.up, false, ES);
      } else P.put(g, D.O.gatto, h.cx - D.O.gatto.w / 2, by - D.O.gatto.h * h.up);
      g.restore();
      if (h.hit && h.who === 'eren') P.put(g, D.O.cuore, h.cx + 10, by - EH() - h.t * 8, false, 1.2);
    }
    P.put(g, h.img, ox, oy);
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
