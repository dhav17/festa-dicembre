// Arcade "Lancio del tocco": lei lancia il cappello di laurea, Eren prova a prenderlo.
// Si trascina il dito all'indietro (come una fionda) e si lascia. 5 lanci.
// Punti: 10 se Eren lo prende al volo, altrimenti fino a 5 quanto più cade vicino a lui.
(function () {
'use strict';
const P = window.PX, D = P.D;
const LANCI = 5, G = 140;
let eren, cap, left, score, wait, aimV, result, cheer;
const pops = P.pops(), conf = P.confetti();
const groundY = (a) => a.VH - 44;
const launchPoint = (a) => ({ x: 30, y: groundY(a) - 36 });
const EW = () => D.EREN.fermo.w;

function newTarget(a) { eren.x = 80 + Math.random() * (a.VW - 80 - EW()); eren.tx = eren.x; eren.face = -1; }
function reset(a) { eren = { x: 120, tx: 120, face: -1, happy: 0, run: 0, delay: 0 }; newTarget(a); cap = null; left = LANCI; score = 0; wait = 0; aimV = null; result = null; cheer = 0; pops.clear(); conf.clear(); }
function velocity(a) {
  const dx = a.ptr.sx - a.ptr.x, dy = a.ptr.sy - a.ptr.y, len = Math.hypot(dx, dy);
  if (len < 6) return null;
  const k = Math.min(len, 70) / len * 2.3;
  return { vx: Math.max(10, dx * k), vy: Math.min(-10, dy * k) };
}
function landing(a, v) {
  const p = launchPoint(a), gy = groundY(a) - 14;
  const t = (v.vy + Math.sqrt(v.vy * v.vy + 2 * G * (gy - p.y))) / G;
  return p.x + v.vx * t;
}
const mouth = () => (eren.face > 0 ? eren.x + EW() * 0.82 : eren.x + EW() * 0.18);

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
          // Eren parte un attimo dopo verso il punto di caduta, con un piccolo errore
          eren.tx = Math.max(30, Math.min(a.VW - EW() + 6, landing(a, v) - EW() * 0.2 + (Math.random() - 0.5) * 30));
          eren.delay = 0.35;
        }
      }
    }
    if (cap) {
      cap.vy += G * dt; cap.x += cap.vx * dt; cap.y += cap.vy * dt; cap.rot += dt * 9;
      const mx = mouth(), my = gy - D.EREN.fermo.h * 0.55;
      if (cap.vy > 0 && Math.abs(cap.x + 9 - mx) < 13 && cap.y + 6 > my - 12 && cap.y + 6 < my + 8) {
        score += 10; result = 'preso'; eren.happy = 1.4; P.SFX.win(); P.vibra(30); conf.burst(mx, my); pops.add(mx, my - 16, 'Preso! +10', '#fff3a8'); cap = null; wait = 1.4;
      } else if (cap.y > gy - 10 || cap.x > a.VW + 20) {
        const d = Math.abs(cap.x + 9 - mx), v = cap.x > a.VW ? 0 : Math.max(0, 5 - Math.floor(d / 12));
        score += v; result = v ? 'vicino' : 'lontano'; (v ? P.SFX.pick : P.SFX.hurt)();
        pops.add(Math.min(a.VW - 24, Math.max(24, cap.x)), gy - 22, v ? (v >= 4 ? 'Vicino! +' + v : '+' + v) : 'Troppo lontano', v ? '#fff3a8' : '#ff9fb0');
        cap = null; wait = 1.4;
      }
    }
    if (!cap && wait > 0) {
      wait -= dt;
      if (wait <= 0) { result = null; if (left <= 0) { a.end(score, score >= 30 ? 'Lancio da campionessa!' : 'Bel lancio!'); } else newTarget(a); }
    }
  }
  if (eren.delay > 0) eren.delay -= dt;
  else { const dx = eren.tx - eren.x; if (Math.abs(dx) > 1) { eren.x += Math.sign(dx) * Math.min(Math.abs(dx), 60 * dt); eren.face = Math.sign(dx); eren.run += dt; } else if (!cap) eren.face = -1; }
  eren.happy = Math.max(0, eren.happy - dt); cheer = Math.max(0, cheer - dt);
  pops.step(dt); conf.step(dt);
}

function draw(a) {
  const g = a.g, gy = groundY(a), p = launchPoint(a), W = a.VW;
  P.sky(g, W, a.VH, '#8ec5ee', '#ffe6c4');
  g.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 3; i++) { const x = ((i * 90 + a.t * 5) % (W + 60)) - 40, y = 60 + i * 26; g.beginPath(); g.ellipse(x, y, 18, 6, 0, 0, 7); g.ellipse(x + 10, y - 5, 11, 7, 0, 0, 7); g.fill(); }
  // cortile dell'università: facciata con portico, orologio e stendardi, limoni in vaso
  P.put(g, D.SC.cortile, 0, gy - 188);
  P.put(g, D.SC.limone, 44, gy - 38); P.put(g, D.SC.limone, W - 26, gy - 38);
  // ghiaia e prato a scacchi
  g.fillStyle = '#efe3d0'; g.fillRect(0, gy - 2, W, 6);
  for (let y = gy + 4, r = 0; y < a.VH; y += 12, r++) for (let x = 0, c = 0; x < W; x += 15, c++) { g.fillStyle = (r + c) % 2 ? '#7cc96f' : '#88d17a'; g.fillRect(x, y, 15, 12); }
  // bersaglio: cerchio sotto Eren
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(mouth(), gy + 2, 16, 4, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,90,110,.6)'; g.beginPath(); g.ellipse(mouth(), gy + 2, 7, 2, 0, 0, 7); g.fill();
  P.put(g, D.LEI[cheer > 0 || result === 'preso' ? 'lancio' : 'ferma'], 10, gy - D.LEI.ferma.h);
  // mira: puntini della traiettoria e freccia
  if (a.state === 'play' && aimV && !cap) {
    for (let i = 1; i <= 10; i++) { const t = i * 0.09; g.fillStyle = `rgba(255,255,255,${1 - i / 12})`; g.beginPath(); g.arc(p.x + 9 + aimV.vx * t, p.y + 5 + aimV.vy * t + G * t * t / 2, 1.6, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(123,92,255,.6)'; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(a.ptr.sx, a.ptr.sy); g.lineTo(a.ptr.x, a.ptr.y); g.stroke(); g.setLineDash([]);
  }
  if (a.state === 'play' && !cap && wait <= 0) P.put(g, D.O.tocco, p.x, p.y + Math.sin(a.t * 4));
  if (cap) { g.save(); g.translate(cap.x + 9, cap.y + 5); g.rotate(cap.rot); P.put(g, D.O.tocco, -9, -5); g.restore(); }
  const set = eren.face < 0 ? D.ERENL : D.EREN, moving = Math.abs(eren.tx - eren.x) > 1 && !(eren.delay > 0);
  const pose = eren.happy > 0 ? (Math.floor(a.t * 8) % 2 ? 'felice' : 'felice2') : moving ? (Math.floor(eren.run * 10) % 2 ? 'corsa1' : 'corsa2') : (Math.floor(a.t * 2) % 2 ? 'fermo' : 'fermo2');
  P.put(g, set[pose], eren.x, gy - set[pose].h + 4, eren.face < 0);
  if (eren.happy > 0) P.put(g, D.O.tocco, eren.x + EW() / 2 - 9, gy - D.EREN.fermo.h - 4);
  conf.draw(g); pops.draw(g);
  if (a.state !== 'title') {
    P.hud(g, W, score);
    // cappelli rimasti
    for (let i = 0; i < LANCI; i++) { g.globalAlpha = i < left ? 1 : 0.25; P.put(g, D.O.tocco, W / 2 - 46 + i * 19, 23); }
    g.globalAlpha = 1;
  }
}

P.game({ id: 'tocco', reset, step, draw, hint: 'Trascina il dito indietro e lascia\nper lanciare il cappello a Eren' });
})();
