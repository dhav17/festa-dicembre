// Arcade "Lancio del tocco": lei lancia il cappello di laurea, il bulldog prova a prenderlo.
// Si trascina il dito all'indietro (come una fionda) e si lascia. 5 lanci.
// Punti: 10 se il cane lo prende al volo, altrimenti di più quanto più cade vicino a lui.
(function () {
'use strict';
const P = window.PX, C = P.C;
const DOG = P.dogSet(), DOGL = P.dogSet(true), GIRL = [P.girl(false), P.girl(true)];
const LANCI = 5, G = 140;
let eren, cap, left, score, wait, pops, aimV, result, cheer;

const groundY = (a) => a.VH - 30;
const launchPoint = (a) => ({ x: 26, y: groundY(a) - 26 });
function newTarget(a) { eren.x = 70 + Math.random() * (a.VW - 100); eren.tx = eren.x; eren.face = -1; }
function reset(a) { eren = { x: 120, tx: 120, face: -1, happy: 0, run: 0 }; newTarget(a); cap = null; left = LANCI; score = 0; wait = 0; pops = []; aimV = null; result = null; cheer = 0; }
function pop(x, y, txt, col) { pops.push({ x, y, txt, col, l: 1.1 }); }
function velocity(a) {
  const dx = a.ptr.sx - a.ptr.x, dy = a.ptr.sy - a.ptr.y, len = Math.hypot(dx, dy);
  if (len < 6) return null;
  const k = Math.min(len, 70) / len * 2.3;
  return { vx: Math.max(10, dx * k), vy: Math.min(-10, dy * k) };
}
function landing(a, v) {
  // dove cadrà il cappello (per far correre il cane verso quel punto, senza barare troppo)
  const p = launchPoint(a), gy = groundY(a) - 14;
  const t = (v.vy + Math.sqrt(v.vy * v.vy + 2 * G * (gy - p.y))) / G;
  return p.x + v.vx * t;
}

function step(a, dt) {
  const gy = groundY(a);
  if (a.state === 'play') {
    if (!cap && wait <= 0) {
      aimV = a.ptr.down ? velocity(a) : null;
      if (a.ptr.released) {
        const v = velocity(a);
        if (v) {
          const p = launchPoint(a);
          cap = { x: p.x, y: p.y, vx: v.vx, vy: v.vy, rot: 0 }; left--; cheer = 0.5; P.SFX.throw(); aimV = null;
          // il cane parte un attimo dopo verso il punto di caduta, con un errore casuale
          eren.tx = Math.max(30, Math.min(a.VW - 26, landing(a, v) - 14 + (Math.random() - 0.5) * 30));
          eren.delay = 0.35;
        }
      }
    }
    if (cap) {
      cap.vy += G * dt; cap.x += cap.vx * dt; cap.y += cap.vy * dt; cap.rot += dt * 9;
      const mx = eren.face > 0 ? eren.x + 20 : eren.x + 8; // bocca
      if (cap.vy > 0 && Math.abs(cap.x + 8 - mx) < 11 && cap.y + 8 > gy - 20 && cap.y < gy - 6) {
        score += 10; result = 'preso'; eren.happy = 1.2; P.SFX.win(); P.vibra(30); pop(mx, gy - 34, '+10', '#fff3a8'); cap = null; wait = 1.3;
      } else if (cap.y > gy - 10 || cap.x > a.VW + 20) {
        const d = Math.abs(cap.x + 8 - mx), v = cap.x > a.VW ? 0 : Math.max(0, 6 - Math.floor(d / 12));
        score += v; result = v ? 'vicino' : 'lontano'; (v ? P.SFX.pick : P.SFX.hurt)(); pop(Math.min(a.VW - 20, cap.x), gy - 20, '+' + v, v ? '#fff3a8' : C.FG);
        cap = null; wait = 1.3;
      }
    }
    if (!cap && wait > 0) {
      wait -= dt;
      if (wait <= 0) { result = null; if (left <= 0) { a.end(score, score >= 30 ? 'Lancio da campionessa!' : 'Bel lancio!'); } else newTarget(a); }
    }
  }
  // il cane corre verso il punto scelto
  if (eren.delay > 0) eren.delay -= dt;
  else { const dx = eren.tx - eren.x; if (Math.abs(dx) > 1) { eren.x += Math.sign(dx) * Math.min(Math.abs(dx), 55 * dt); eren.face = Math.sign(dx); eren.run += dt; } else if (!cap) eren.face = -1; }
  eren.happy = Math.max(0, eren.happy - dt); cheer = Math.max(0, cheer - dt);
  for (const p of pops) { p.l -= dt; p.y -= 16 * dt; } pops = pops.filter((p) => p.l > 0);
}

function draw(a) {
  const g = a.g, gy = groundY(a), p = launchPoint(a);
  P.sky(g, a.VW, a.VH, '#6fa8dc', '#ffe0b8');
  // palazzo dell'università sullo sfondo
  g.fillStyle = '#e8d6c0'; g.fillRect(a.VW - 96, gy - 92, 90, 92);
  g.fillStyle = '#c9b49a'; g.beginPath(); g.moveTo(a.VW - 100, gy - 92); g.lineTo(a.VW - 51, gy - 118); g.lineTo(a.VW - 2, gy - 92); g.fill();
  for (let i = 0; i < 5; i++) { g.fillStyle = '#d7c3aa'; g.fillRect(a.VW - 90 + i * 18, gy - 84, 6, 84); }
  g.fillStyle = C.L1; g.fillRect(0, gy, a.VW, 4); g.fillStyle = '#6fae63'; g.fillRect(0, gy + 4, a.VW, a.VH - gy);
  P.blit(g, GIRL[cheer > 0 || result === 'preso' ? 1 : 0], 8, gy - 30);
  // mira: puntini della traiettoria
  if (a.state === 'play' && aimV && !cap) {
    g.fillStyle = '#fdf6ea';
    for (let i = 1; i <= 9; i++) { const t = i * 0.09; g.fillRect(Math.round(p.x + 8 + aimV.vx * t), Math.round(p.y + 4 + aimV.vy * t + G * t * t / 2), 2, 2); }
  }
  if (a.state === 'play' && !cap && wait <= 0 && !a.ptr.down) { g.drawImage(P.CAP, p.x - 2, p.y - 2 + Math.round(Math.sin(a.t * 4))); }
  if (cap) { g.save(); g.translate(Math.round(cap.x + 8), Math.round(cap.y + 5)); g.rotate(cap.rot); g.drawImage(P.CAP, -8, -5); g.restore(); }
  const S = eren.face < 0 ? DOGL : DOG;
  const fr = eren.happy > 0 ? S.happy[Math.floor(a.t * 8) % 2] : Math.abs(eren.tx - eren.x) > 1 && !(eren.delay > 0) ? S.run[Math.floor(eren.run * 12) % 4] : S.idle[Math.floor(a.t * 2) % 2];
  P.blit(g, fr, eren.x, gy - 22, eren.face < 0);
  if (eren.happy > 0) g.drawImage(P.CAP, Math.round(eren.x + (eren.face < 0 ? 4 : 8)), gy - 30);
  for (const q of pops) { g.globalAlpha = Math.min(1, q.l * 2); P.text(g, q.txt, q.x - 4, q.y, q.col, 2); g.globalAlpha = 1; }
  if (a.state !== 'title') {
    const s = String(score), w = P.textWidth(s, 2);
    g.fillStyle = 'rgba(14,10,28,.55)'; g.fillRect(a.VW / 2 - w / 2 - 3, 2, w + 6, 14); P.text(g, s, a.VW / 2 - w / 2, 4, '#fdf6ea', 2);
    // cappelli rimasti
    g.fillStyle = 'rgba(14,10,28,.55)'; g.fillRect(2, 18, 6 + LANCI * 17, 14);
    for (let i = 0; i < LANCI; i++) { g.globalAlpha = i < left ? 1 : 0.25; g.drawImage(P.CAP, 4 + i * 17, 20); } g.globalAlpha = 1;
  }
}

P.game({ id: 'tocco', reset, step, draw,
  cover(cA, cB) { cA.drawImage(DOG.happy[0], 0, 0); cB.drawImage(GIRL[1], 0, 0); } });
})();
