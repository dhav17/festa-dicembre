// Arcade "Corsa al traguardo": lei corre verso la laurea, Eren la segue.
// Un tocco = salto, un altro tocco in aria = doppio salto. Libri e sveglie tolgono un cuore.
// Punti: metri percorsi + 10 per ogni osso + 50 a ogni bandiera.
(function () {
'use strict';
const P = window.PX, D = P.D;
let lei, eren, obs, bones, hp, dist, got, speed, spawnT, inv, flagX, jumps, flagDone, buf, ultimo;
// altezze in unità: salto singolo ~31, lei è alta ~63 (testa a ~55 da terra per gli urti)
const VOLO = 62; // le sveglie volanti stanno più in alto della sua testa: si passa sotto
const pops = P.pops(), conf = P.confetti();
const groundY = (a) => Math.round(Math.min(a.VH - 48, a.VH * 0.7));

function reset(a) {
  const gy = groundY(a);
  lei = { x: 62, y: gy - D.LEI.ferma.h, vy: 0, ground: true, jumps: 0, fase: 0 };
  eren = { x: 6, y: gy - D.EREN.fermo.h + 3, vy: 0, ground: true };
  obs = []; bones = []; jumps = []; pops.clear(); conf.clear();
  hp = 3; dist = 0; got = 0; speed = 75; spawnT = 1.4; inv = 0; flagX = null; flagDone = 0; buf = 0; ultimo = '';
}
function jump() {
  if (lei.ground) { lei.vy = -180; lei.ground = false; lei.jumps = 1; P.SFX.jump(); jumps.push(0.2); }
  else if (lei.jumps < 2) { lei.vy = -155; lei.jumps = 2; P.SFX.jump(); jumps.push(0.2); }
  else buf = 0.15; // tocco appena prima di atterrare: salta appena tocca terra
}
// gruppi di ostacoli: ognuno lascia sempre lo spazio per atterrare e ripartire
function gruppo(a, gy) {
  const X = a.VW + 4, scelte = ['libri1', 'sveglia', 'libri1', 'osso'];
  if (dist > 40) scelte.push('libri2', 'volante');
  if (dist > 120) scelte.push('ossiSopra', 'volante');
  if (dist > 220) scelte.push('doppio');
  let k = scelte[Math.floor(Math.random() * scelte.length)];
  if (k === ultimo && k !== 'libri1') k = 'libri1';
  ultimo = k;
  const terra = (tipo, x) => {
    const n = tipo === 'libri2' ? 2 : 1, im = tipo === 'sveglia' ? D.O.sveglia : D.O['libri' + n];
    obs.push({ k: tipo === 'sveglia' ? 'sveglia' : 'libri', n, x, w: im.w, h: im.h, air: false });
    return im.w;
  };
  if (k === 'libri1' || k === 'libri2' || k === 'sveglia') terra(k, X);
  else if (k === 'osso') { bones.push({ x: X, y: gy - 52 }); return 0.6 + Math.random() * 0.4; }
  else if (k === 'ossiSopra') {
    const w = terra(Math.random() < 0.5 ? 'libri1' : 'sveglia', X);
    [[-16, 46], [w / 2 - 8, 56], [w + 2, 46]].forEach(([dx, h]) => bones.push({ x: X + dx, y: gy - h }));
  } else if (k === 'volante') {
    obs.push({ k: 'sveglia', x: X, w: D.O.sveglia.w, h: D.O.sveglia.h, air: true });
    bones.push({ x: X + 1, y: gy - 38 }); // osso sotto la sveglia: premio per chi non salta
  } else if (k === 'doppio') {
    // due ostacoli bassi con lo spazio giusto per atterrare in mezzo
    const w = terra('libri1', X); terra('sveglia', X + w + Math.max(80, speed * 0.95));
  }
  const durata = k === 'doppio' ? 1.0 : 0;
  // pausa minima: il tempo di un salto (0,7 s) più un margine che cala piano
  return durata + Math.max(0.85, 1.6 - dist / 700) + Math.random() * 0.6;
}

function step(a, dt) {
  const gy = groundY(a);
  if (a.state === 'play') {
    if (a.ptr.tapped) jump();
    speed = Math.min(175, 75 + dist * 0.18);
    dist += speed * dt / 8;
    spawnT -= dt;
    if (spawnT <= 0) spawnT = gruppo(a, gy);
    // ogni 250 metri una bandiera: bonus
    if (flagX === null && Math.floor(dist / 250) > flagDone) { flagX = a.VW + 10; flagDone = Math.floor(dist / 250); }
  }
  if (lei.ground) lei.fase = (lei.fase || 0) + dt * 11 * (0.75 + speed / 300); // passi al secondo, crescono con la velocità
  lei.vy += 520 * dt; lei.y += lei.vy * dt;
  buf = Math.max(0, buf - dt);
  const ly = gy - D.LEI.ferma.h; if (lei.y >= ly) { lei.y = ly; lei.vy = 0; lei.ground = true; lei.jumps = 0; if (buf > 0 && a.state === 'play') { buf = 0; jump(); } }
  // Eren ripete i salti di lei con un attimo di ritardo
  jumps = jumps.map((t) => t - dt);
  if (jumps.length && jumps[0] <= 0) { jumps.shift(); eren.vy = eren.ground ? -180 : -155; eren.ground = false; }
  eren.vy += 520 * dt; eren.y += eren.vy * dt;
  const ey = gy - D.EREN.fermo.h + 3; if (eren.y >= ey) { eren.y = ey; eren.vy = 0; eren.ground = true; }
  const mv = a.state === 'play' ? speed * dt : 0;
  for (const o of obs) o.x -= mv; obs = obs.filter((o) => o.x > -30);
  for (const b of bones) b.x -= mv; bones = bones.filter((b) => b.x > -20 && !b.got);
  if (flagX !== null) {
    flagX -= mv;
    if (!lei.flag && flagX < lei.x + 14) { lei.flag = true; got += 5; P.SFX.win(); conf.burst(lei.x + 14, lei.y); pops.add(a.VW / 2, lei.y - 8, 'Traguardo! +50', '#fff3a8'); }
    if (flagX < -20) { flagX = null; lei.flag = false; }
  }
  inv = Math.max(0, inv - dt);
  if (a.state === 'play') {
    const LW = D.LEI.ferma.w, LH = D.LEI.ferma.h, hb = { x: lei.x + LW * 0.32, y: lei.y + LH * 0.12, w: LW * 0.36, h: LH * 0.84 };
    for (const o of obs) {
      const oy = o.air ? gy - VOLO - o.h : gy - o.h;
      if (!o.hit && inv <= 0 && hb.x < o.x + o.w - 3 && hb.x + hb.w > o.x + 3 && hb.y < oy + o.h - 2 && hb.y + hb.h > oy + 3) {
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
    const sy = im.h * 0.83, sh = im.h - sy; // la strada parte sotto le basi dei lampioni: i lampioni restano interi nello sfondo
    for (let x = -(off % wD); x < W; x += wD) {
      g.drawImage(im, 0, sy, im.w, sh - 6, x, Hb * 0.83, wD, (sh - 6) * sc);
      // la piazza in porfido continua sotto l'immagine
      for (let y = Hb * 0.83 + (sh - 6) * sc - 1; y < a.VH; y += im.h * 0.12 * sc - 1) g.drawImage(im, 0, im.h * 0.85, im.w, im.h * 0.12, x, y, wD, im.h * 0.12 * sc);
    }
  } else { g.fillStyle = '#e9d6b4'; g.fillRect(0, 0, W, a.VH); }
  if (flagX !== null) P.put(g, D.O.bandiera, flagX, gy - D.O.bandiera.h + 2);
  for (const o of obs) {
    // ombra a terra: dice dove sta l'ostacolo anche quando vola
    g.fillStyle = 'rgba(40,25,10,' + (o.air ? 0.16 : 0.28) + ')';
    g.beginPath(); g.ellipse(o.x + o.w / 2, gy + 1, o.w * (o.air ? 0.35 : 0.55), 2.2, 0, 0, Math.PI * 2); g.fill();
    if (o.k === 'libri') { P.put(g, D.O['libri' + o.n], o.x, gy - o.h + 1); continue; }
    const im = D.O.sveglia; if (!im.pronto) continue;
    const cy = o.air ? gy - VOLO - o.h / 2 + Math.sin(a.t * 4 + o.x * 0.05) * 2.5 : gy - o.h / 2;
    const vicina = o.x - lei.x < 90 && o.x > lei.x - 10;
    const ang = Math.sin(a.t * (vicina ? 42 : 14)) * (vicina ? 0.14 : 0.05); // squilla più forte quando è vicina
    g.save(); g.translate(o.x + o.w / 2, cy); g.rotate(ang); g.drawImage(im, -o.w / 2, -o.h / 2, o.w, o.h); g.restore();
    if (vicina && Math.floor(a.t * 8) % 2) { // trilli
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2; g.beginPath();
      g.moveTo(o.x - 3, cy - o.h / 2); g.lineTo(o.x - 6, cy - o.h / 2 - 4);
      g.moveTo(o.x + o.w + 3, cy - o.h / 2); g.lineTo(o.x + o.w + 6, cy - o.h / 2 - 4); g.stroke();
    }
  }
  for (const b of bones) P.put(g, D.O.osso, b.x, b.y + Math.sin(a.t * 5 + b.x) * 1.5);
  const runFr = Math.floor(a.t * 10) % 2, playing = a.state === 'play';
  P.put(g, D.EREN[eren.ground ? (playing ? (runFr ? 'corsa1' : 'corsa2') : 'fermo') : 'salto'], eren.x, eren.y);
  // corsa di lei: appoggio → passo → volo, sempre in avanti (mai all'indietro), più veloce quando corre di più
  const tre = D.LEI.passo && D.LEI.passo.pronto && D.LEI.volo && D.LEI.volo.pronto;
  const ciclo = tre ? ['corsa1', 'passo', 'volo'] : ['corsa1', 'corsa2'];
  const fr = ciclo[Math.floor(lei.fase) % ciclo.length];
  const rimbalzo = tre ? 0 : (lei.ground && playing ? -Math.abs(Math.sin(lei.fase * Math.PI)) * 2 : 0);
  if (!(inv > 0 && Math.floor(a.t * 16) % 2)) P.put(g, D.LEI[lei.ground ? (playing ? fr : 'ferma') : 'evviva'], lei.x, lei.y + rimbalzo);
  conf.draw(g); pops.draw(g);
  if (a.state !== 'title') {
    P.hud(g, W, Math.floor(dist) + got * 10, hp);
    P.label(g, Math.floor(dist) + ' m', W / 2, 40, 8, '#2b2340', 'center', 'rgba(255,255,255,.8)');
  }
}

P.game({ id: 'corsa', reset, step, draw, hint: 'Tocca per saltare libri e sveglie\nSveglie in volo: passaci sotto!',
  key(a, code) { if (code === 'Space' || code === 'ArrowUp') jump(); } });
})();
