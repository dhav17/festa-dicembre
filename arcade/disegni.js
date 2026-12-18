// Disegni dei mini arcade: lei (principessa o laureata), il bulldog francese Eren e gli oggetti.
// Ogni disegno è un SVG trasformato in immagine ad alta risoluzione.
// Eren non ha l'occhio destro: guardando a destra si vede il lato sinistro (occhio sano),
// la versione "lato destro" (da girare quando guarda a sinistra) ha la cicatrice sull'occhio vicino.
(function () {
'use strict';
const INK = '#2b2340', INKP = '#3a2630';
const S = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;

// ---------- lei. stile: 'principessa' | 'laureata'. pose: ferma, evviva, lancio, corsa1, corsa2
function lei(stile, pose, id) {
  const P = stile === 'principessa';
  const skin = '#f7d7c2', skinS = '#e9b89c';
  const uid = id || (stile + pose);
  const defs = `<defs>
    <linearGradient id="cap${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a7044"/><stop offset=".22" stop-color="#d9b06a"/><stop offset=".6" stop-color="#f4d892"/><stop offset="1" stop-color="#fbe8b4"/></linearGradient>
    <linearGradient id="abito${uid}" x1="0" y1="0" x2="0" y2="1">${P
      ? '<stop offset="0" stop-color="#b0304e"/><stop offset=".55" stop-color="#8f1f3a"/><stop offset="1" stop-color="#5e1226"/>'
      : '<stop offset="0" stop-color="#8f1f3a"/><stop offset="1" stop-color="#5e1226"/>'}</linearGradient>
    <radialGradient id="viso${uid}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fbe3d3"/><stop offset="1" stop-color="${skin}"/></radialGradient>
    <linearGradient id="oro${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e8b64c"/><stop offset="1" stop-color="#b8862c"/></linearGradient>
  </defs>`;
  const arm = (x0, y0, dx, dy, side) => `<path d="M${x0} ${y0} q${dx * 0.3 + side * 3} ${dy * 0.55} ${dx} ${dy}" stroke="${skin}" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="${x0 + dx}" cy="${y0 + dy}" r="3.8" fill="${skin}"/><path d="M${x0 + dx - 1.5} ${y0 + dy + 2.5} l1 1.6 M${x0 + dx + 1.2} ${y0 + dy + 2.8} l0.6 1.6" stroke="#b3283a" stroke-width="1.6" stroke-linecap="round"/>`;
  const A = {
    ferma: [[-10, 30], [10, 30]], evviva: [[-14, -26], [14, -26]], lancio: [[-10, 30], [16, -24]],
    corsa1: [[-14, 20], [12, -10]], corsa2: [[-12, -10], [14, 20]],
  }[pose] || [[-10, 30], [10, 30]];
  const happy = pose === 'evviva' || pose === 'lancio';
  // gambe (solo laureata, gonna al ginocchio)
  const lg = { corsa1: [[-6, 5], [6, -5]], corsa2: [[-6, -5], [6, 5]] }[pose] || [[-6, 0], [6, 0]];
  const gambe = P ? '' : lg.map(([x, d]) => `<path d="M${60 + x} 132 l${d} 22" stroke="${skin}" stroke-width="6.5" stroke-linecap="round"/><path d="M${60 + x + d - 4} 156 q4 -4 9 0 l-1 2 h-8 z" fill="#2a1a22"/><path d="M${60 + x + d + 4} 156 v4" stroke="#2a1a22" stroke-width="1.6"/>`).join('');
  const abito = P
    ? `<path d="M48 80 q12 -6 24 0 l4 22 q22 30 26 56 q-42 12 -84 0 q4 -26 26 -56 z" fill="url(#abito${uid})"/>
       <path d="M40 130 q20 10 40 0 M33 148 q27 10 54 0" stroke="#e8b64c" stroke-width="1.6" fill="none" opacity=".8"/>
       <path d="M44 100 q16 6 32 0" stroke="url(#oro${uid})" stroke-width="3.4" fill="none"/>
       <path d="M46 80 q14 10 28 0" stroke="#f2c9d4" stroke-width="3" fill="none"/>
       <circle cx="60" cy="100" r="2.6" fill="#fff1b8" stroke="#b8862c" stroke-width=".8"/>
       <path d="M52 104 q-6 24 -12 46 M68 104 q6 24 12 46" stroke="#5e1226" stroke-width="1.2" fill="none" opacity=".5"/>`
    : `<path d="M48 80 q12 -6 24 0 l3 22 l8 30 q-23 8 -46 0 l8 -30 z" fill="url(#abito${uid})"/>
       <path d="M50 80 l10 12 l10 -12" fill="none" stroke="#f7d7c2" stroke-width="3"/>
       <path d="M45 102 h30" stroke="url(#oro${uid})" stroke-width="3"/>
       <path d="M60 104 v26" stroke="#5e1226" stroke-width="1.2" opacity=".5"/>`;
  const occhi = happy
    ? `<path d="M48 60 q5 -5 10 0" stroke="#3a2630" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M63 60 q5 -5 10 0" stroke="#3a2630" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    : `<g><ellipse cx="53" cy="60" rx="4.6" ry="4" fill="#fff"/><circle cx="53.5" cy="60" r="3.1" fill="#6f7d4e"/><circle cx="53.5" cy="60" r="1.5" fill="#2a1a22"/><circle cx="54.6" cy="58.8" r="1" fill="#fff"/>
       <ellipse cx="68" cy="60" rx="4.6" ry="4" fill="#fff"/><circle cx="67.5" cy="60" r="3.1" fill="#6f7d4e"/><circle cx="67.5" cy="60" r="1.5" fill="#2a1a22"/><circle cx="68.6" cy="58.8" r="1" fill="#fff"/>
       <path d="M48.5 57.4 q4.5 -2.6 9.5 -0.6 M63 56.8 q5 -2 9.5 0.6" stroke="#2a1a22" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M47.5 52.6 q5 -3.2 10.5 -1 M62.5 51.6 q5.5 -2.2 10.5 1" stroke="#4a3224" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const bocca = happy
    ? `<path d="M55 70 q5 7 11 0 q-5 2 -11 0 z" fill="#9e3a36"/><path d="M56.5 70.6 q4 2 8 0" stroke="#fff" stroke-width="1.4" fill="none"/>`
    : `<path d="M55.5 70 q2.5 -2 5 -0.6 q2.5 -1.4 5 0.6 q-2.6 4 -5 4 q-2.4 0 -5 -4 z" fill="#a8433f"/><path d="M57.5 71.8 q3 1 6 0" stroke="#d9837a" stroke-width="1" fill="none"/>`;
  const testa = P
    ? `<path d="M46 40 l4 -9 l5 6 l5 -9 l5 9 l5 -6 l4 9 q-14 -3 -28 0 z" fill="url(#oro${uid})" stroke="#b8862c" stroke-width=".8"/><circle cx="60" cy="31" r="2.4" fill="#d8414b" stroke="#fff" stroke-width=".6"/><circle cx="50.5" cy="35" r="1.3" fill="#fff"/><circle cx="69.5" cy="35" r="1.3" fill="#fff"/>`
    : `<g stroke="#2f6e3b" stroke-width=".7">${[[-17, 46, -62], [-14, 41, -42], [-9, 38, -22], [-3, 37, -6], [3, 37, 6], [9, 38, 22], [14, 41, 42], [17, 46, 62]].map(([dx, y, r], i) => `<ellipse cx="${60 + dx}" cy="${y}" rx="5.2" ry="2.4" transform="rotate(${r} ${60 + dx} ${y})" fill="${i % 2 ? '#4f9a5c' : '#6cbf74'}"/>`).join('')}</g>
       <path d="M43 49 q-3 6 -7 9 M77 49 q3 6 7 9" stroke="#b3283a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const oggetto = !P && (pose === 'ferma') ? `<g transform="translate(${60 + A[1][0] - 3} ${80 + A[1][1] - 6}) rotate(20)"><rect x="0" y="0" width="16" height="6" rx="3" fill="#fbf3dc" stroke="#c9b48a" stroke-width=".8"/><path d="M7 0 v6" stroke="#b3283a" stroke-width="2"/></g>` : '';
  return S(120, 170, `${defs}
    <ellipse cx="60" cy="164" rx="30" ry="4" fill="rgba(0,0,0,.18)"/>
    <path d="M60 36 q-26 0 -28 30 q-4 40 4 66 q24 10 48 0 q8 -26 4 -66 q-2 -30 -28 -30 z" fill="url(#cap${uid})"/>
    <path d="M38 70 q-2 30 4 56 M82 70 q2 30 -4 56 M44 80 q0 24 4 44 M76 80 q0 24 -4 44" stroke="#c99a52" stroke-width="1" fill="none" opacity=".7"/>
    ${gambe}
    ${abito}
    ${arm(48, 84, A[0][0], A[0][1], -1)}${arm(72, 84, A[1][0], A[1][1], 1)}
    <path d="M55 70 h10 v12 h-10 z" fill="${skinS}"/>
    <ellipse cx="60" cy="58" rx="16" ry="19" fill="url(#viso${uid})"/>
    <ellipse cx="49" cy="66" rx="3.6" ry="2" fill="#f2a1a0" opacity=".45"/><ellipse cx="71" cy="66" rx="3.6" ry="2" fill="#f2a1a0" opacity=".45"/>
    <path d="M58.6 62 q1.4 4 -0.6 5.6 q1.6 .8 3 0" stroke="${skinS}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    ${occhi}${bocca}
    <circle cx="66.8" cy="73.4" r=".9" fill="#5a3a2a"/>
    <path d="M60 38 q-20 -2 -24 22 q-2 18 2 34 q3 -20 6 -32 q6 -14 16 -22 z" fill="url(#cap${uid})"/>
    <path d="M60 38 q20 -2 24 22 q2 18 -2 34 q-3 -20 -6 -32 q-6 -14 -16 -22 z" fill="url(#cap${uid})"/>
    <path d="M44 46 q-4 12 -4 34 M77 46 q4 12 4 34" stroke="#fff3c4" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M60 38 v4" stroke="#9a7044" stroke-width="1.4"/>
    ${testa}${oggetto}`);
}

// ---------- Eren: bulldog francese bianco. destro=true: si vede il lato destro (occhio chiuso)
function eren(pose, destro, id) {
  const uid = id || ((destro ? 'd' : 's') + pose);
  const legs = {
    fermo: [[38, 0], [50, 0], [80, 0], [92, 0]], fermo2: [[38, 0], [50, 0], [80, 0], [92, 0]],
    felice: [[38, 0], [50, 0], [80, 0], [92, 0]], felice2: [[38, 0], [50, 0], [80, 0], [92, 0]],
    corsa1: [[33, -7], [53, 7], [76, 7], [96, -7]], corsa2: [[40, 7], [48, -7], [84, -7], [90, 7]],
    salto: [[30, -12], [44, -10], [84, 12], [98, 12]],
  }[pose];
  const happy = pose.startsWith('felice'), mouthOpen = happy || pose.startsWith('corsa') || pose === 'salto';
  const ear = pose === 'fermo2' || pose === 'felice2' ? 2 : 0;
  const leg = ([x, d], far) => `<path d="M${x} 66 q${d * 0.4} 12 ${d} 24" stroke="url(#${far ? 'pz' : 'pv'}${uid})" stroke-width="12.5" stroke-linecap="round" fill="none"/>
    <path d="M${x + d - 6.5} 91 q6.5 -5 13 0 q0 3.4 -6.5 3.4 q-6.5 0 -6.5 -3.4 z" fill="${far ? '#ddd3e2' : '#fffdfa'}" stroke="${INKP}" stroke-width="1.6"/>
    <path d="M${x + d - 2} 92.6 v1.6 M${x + d + 2} 92.6 v1.6" stroke="#3a2630" stroke-width="1"/>`;
  // occhio vicino: sano (lato sinistro) o chiuso, coperto di pelo (lato destro)
  const near = destro
    ? `<path d="M92 40 q5 -2.5 10 0.5" stroke="#7a5a60" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M91 37 q6 -3 12 0" stroke="#e8dde6" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="97" cy="41" rx="6" ry="4" fill="#f0c9cf" opacity=".35"/>`
    : happy
      ? `<path d="M91 41 q5.5 -6 11 0" stroke="#2a1a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="97" cy="40" rx="7" ry="7.4" fill="#b88a7a" opacity=".55"/><circle cx="97.5" cy="40" r="5.6" fill="#1f1418"/><circle cx="99.5" cy="37.8" r="2.1" fill="#fff"/><circle cx="95.6" cy="42.4" r=".9" fill="#fff" opacity=".7"/>`;
  // occhio lontano: dal lato sinistro non si vede (è quello che manca); dal lato destro si intravede quello sano
  const far = destro ? (happy ? `<path d="M113 39 q2.5 -3 5 0" stroke="#2a1a22" stroke-width="2" fill="none"/>` : `<ellipse cx="115.5" cy="39" rx="2.6" ry="3.6" fill="#1f1418"/><circle cx="116.3" cy="37.6" r=".9" fill="#fff"/>`) : '';
  return S(130, 110, `<defs>
    <linearGradient id="pv${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ece4ef"/></linearGradient>
    <linearGradient id="pz${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e1ec"/><stop offset="1" stop-color="#d3c8da"/></linearGradient>
    <radialGradient id="corpo${uid}" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f1f4"/><stop offset="1" stop-color="#e2d8e6"/></radialGradient>
    <linearGradient id="orecchio${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9b9c0"/><stop offset="1" stop-color="#f3d0d4"/></linearGradient>
  </defs><g transform="translate(0 10)">
    <ellipse cx="66" cy="95" rx="46" ry="4.5" fill="rgba(0,0,0,.18)"/>
    ${leg(legs[0], true)}${leg(legs[2], true)}
    <path d="M24 ${46 - ear} q-7 -2 -6 -8 q5 1 8 5 z" fill="#fffdfa" stroke="${INKP}" stroke-width="2"/>
    <path d="M26 50 q2 -20 30 -22 l34 0 q16 4 14 28 q-2 16 -16 20 q-8 2 -16 -2 q-14 4 -30 2 q-18 -4 -16 -26 z" fill="url(#corpo${uid})" stroke="${INKP}" stroke-width="2.2"/>
    <path d="M50 74 q12 6 24 0" stroke="#d9cfe0" stroke-width="2" fill="none"/>
    <path d="M86 32 q-6 18 0 40" stroke="#e8dfea" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${leg(legs[1], false)}${leg(legs[3], false)}
    <path d="M104 ${18 + ear} q2 -20 12 -20 q6 6 0 24 z" fill="#efe7ef" stroke="${INKP}" stroke-width="2"/>
    <path d="M83 ${20 - ear} q-8 -22 4 -24 q12 0 12 22 z" fill="#fffdfa" stroke="${INKP}" stroke-width="2"/>
    <path d="M86.5 ${17 - ear} q-4 -14 2.5 -15.5 q7 1 7 15 z" fill="url(#orecchio${uid})"/>
    <path d="M78 30 q2 -18 24 -18 q20 0 22 18 q2 10 -2 18 q4 6 2 12 q-6 10 -22 10 q-14 0 -22 -8 q-6 -10 -2 -32 z" fill="url(#corpo${uid})" stroke="${INKP}" stroke-width="2.2"/>
    <path d="M92 24 q8 -3 16 0 M94 28 q6 -2 12 0" stroke="#e2d6e2" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${near}${far}
    <path d="M108 50 q10 -8 16 -2 q2 8 -4 12 q-8 4 -14 -2 z" fill="#fffdfa" stroke="${INKP}" stroke-width="1.8"/>
    <path d="M116 44 q6 -4 10 0 q0 5 -5 6 q-5 -1 -5 -6 z" fill="#2a1e24"/><path d="M118 44.6 q2 -1 4 0" stroke="#6a5a62" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M110 56 q6 4 13 0" stroke="#3a2630" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    ${mouthOpen ? `<path d="M112 57 q3 9 8 2 z" fill="#f07c8c" stroke="#3a2630" stroke-width="1.2"/>` : ''}
    <path d="M81 34 q-3 16 3 32" stroke="#b3283a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M81 34 q-3 16 3 32" stroke="#d8414b" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="84.5" cy="67" r="3.6" fill="#f4c64f" stroke="#9a6b1c" stroke-width="1.2"/></g>`);
}


// ---------- oggetti
const OGG = {
  palla: S(40, 40, `<circle cx="20" cy="20" r="17" fill="#4fa3e0" stroke="${INK}" stroke-width="2.5"/><path d="M4 18 q16 8 32 0" stroke="#fff" stroke-width="4" fill="none"/><circle cx="13" cy="11" r="4" fill="#bfe3ff"/>`),
  osso: S(52, 28, `<g fill="#f3d39b" stroke="${INK}" stroke-width="2.5"><path d="M12 9 h28 v10 h-28 z"/><circle cx="9" cy="8" r="6.5"/><circle cx="9" cy="20" r="6.5"/><circle cx="43" cy="8" r="6.5"/><circle cx="43" cy="20" r="6.5"/></g><rect x="9" y="10" width="34" height="8" fill="#f3d39b"/><path d="M14 11 h18" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>`),
  ciabatta: S(56, 30, `<path d="M6 18 q0 -12 22 -12 q24 0 24 12 q0 8 -24 8 q-22 0 -22 -8 z" fill="#8e6bd1" stroke="${INK}" stroke-width="2.5"/><path d="M14 16 q10 -14 24 0" fill="#f29aa6" stroke="${INK}" stroke-width="2.5"/><circle cx="26" cy="9" r="3" fill="#fff"/>`),
  sveglia: S(48, 52, `<circle cx="12" cy="10" r="7" fill="#f4c64f" stroke="${INK}" stroke-width="2.5"/><circle cx="36" cy="10" r="7" fill="#f4c64f" stroke="${INK}" stroke-width="2.5"/><path d="M14 46 l-4 5 M34 46 l4 5" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="28" r="19" fill="#d8414b" stroke="${INK}" stroke-width="2.5"/><circle cx="24" cy="28" r="14" fill="#fdf6ea"/><path d="M24 28 v-9 M24 28 h7" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
  libro1: S(56, 22, `<rect x="2" y="3" width="52" height="17" rx="2.5" fill="#3d5aa8" stroke="#1f2f66" stroke-width="2"/><rect x="47" y="5.5" width="6" height="12" fill="#fbf3dc"/><path d="M48 8 h5 M48 11 h5 M48 14 h5" stroke="#e3d6b8" stroke-width=".8"/><path d="M9 3 v17 M40 3 v17" stroke="#e8b64c" stroke-width="2"/><rect x="16" y="8.5" width="18" height="6" rx="1" fill="none" stroke="#e8b64c" stroke-width="1.2"/><path d="M4 5 h40" stroke="rgba(255,255,255,.35)" stroke-width="1.4"/>`),
  libro2: S(56, 22, `<rect x="2" y="3" width="52" height="17" rx="2.5" fill="#2f6e3b" stroke="#174022" stroke-width="2"/><rect x="47" y="5.5" width="6" height="12" fill="#fbf3dc"/><path d="M48 8 h5 M48 11 h5 M48 14 h5" stroke="#e3d6b8" stroke-width=".8"/><path d="M9 3 v17 M40 3 v17" stroke="#e8b64c" stroke-width="2"/><rect x="16" y="8.5" width="18" height="6" rx="1" fill="none" stroke="#e8b64c" stroke-width="1.2"/><path d="M4 5 h40" stroke="rgba(255,255,255,.35)" stroke-width="1.4"/>`),
  libro3: S(56, 22, `<rect x="2" y="3" width="52" height="17" rx="2.5" fill="#8f1f3a" stroke="#4a0e1c" stroke-width="2"/><rect x="47" y="5.5" width="6" height="12" fill="#fbf3dc"/><path d="M48 8 h5 M48 11 h5 M48 14 h5" stroke="#e3d6b8" stroke-width=".8"/><path d="M9 3 v17 M40 3 v17" stroke="#e8b64c" stroke-width="2"/><rect x="16" y="8.5" width="18" height="6" rx="1" fill="none" stroke="#e8b64c" stroke-width="1.2"/><path d="M4 5 h40" stroke="rgba(255,255,255,.35)" stroke-width="1.4"/>`),
  tocco: S(64, 40, `<path d="M32 4 l28 11 l-28 11 l-28 -11 z" fill="#2b2340" stroke="#120d24" stroke-width="2"/><path d="M16 21 v10 q16 8 32 0 v-10 l-16 6 z" fill="#3a2f52" stroke="#120d24" stroke-width="2"/><path d="M32 15 q14 2 18 10 v8" stroke="#f4c64f" stroke-width="2.5" fill="none"/><path d="M47 33 l3 7 l3 -7 z" fill="#f4c64f"/>`),
  gatto: S(60, 52, `<path d="M10 20 l4 -16 l12 10 h8 l12 -10 l4 16 q6 18 -8 28 h-24 q-14 -10 -8 -28 z" fill="#8e8aa0" stroke="${INK}" stroke-width="2.5"/><ellipse cx="22" cy="26" rx="4" ry="5" fill="#9be36b"/><ellipse cx="38" cy="26" rx="4" ry="5" fill="#9be36b"/><path d="M22 22 v8 M38 22 v8" stroke="${INK}" stroke-width="2"/><path d="M27 34 l3 3 l3 -3" fill="#f29aa6" stroke="${INK}" stroke-width="1.5"/><path d="M4 32 h12 M4 37 h12 M44 32 h12 M44 37 h12" stroke="#fdf6ea" stroke-width="1.5"/><path d="M20 12 l-4 -6 M40 12 l4 -6" stroke="#f29aa6" stroke-width="3" stroke-linecap="round"/>`),
  cuscino: S(100, 40, `<defs><radialGradient id="vc" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#f6b3c6"/><stop offset="1" stop-color="#c4567a"/></radialGradient></defs>
    <path d="M6 22 q0 -16 44 -16 q44 0 44 16 q0 14 -44 14 q-44 0 -44 -14 z" fill="url(#vc)" stroke="#7a2848" stroke-width="2"/>
    <path d="M10 24 q40 9 80 0" stroke="#e8b64c" stroke-width="2.2" fill="none"/>
    ${[26, 50, 74].map((x) => `<circle cx="${x}" cy="18" r="2.4" fill="#f4c64f" stroke="#a87824" stroke-width=".8"/><path d="M${x - 6} 15 l6 3 l6 -3 M${x - 6} 21 l6 -3 l6 3" stroke="#b04a70" stroke-width=".8" fill="none"/>`).join('')}
    <path d="M6 22 l-4 7 M94 22 l4 7" stroke="#e8b64c" stroke-width="2.4" stroke-linecap="round"/><circle cx="2" cy="31" r="2.4" fill="#e8b64c"/><circle cx="98" cy="31" r="2.4" fill="#e8b64c"/>
    <path d="M18 12 q10 -4 20 -4" stroke="#ffe0ea" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
  scatola: S(100, 40, `<defs><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8284a"/><stop offset="1" stop-color="#6e1626"/></linearGradient><linearGradient id="so" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8862c"/><stop offset=".5" stop-color="#fff1b8"/><stop offset="1" stop-color="#b8862c"/></linearGradient></defs>
    <rect x="8" y="12" width="84" height="25" rx="2" fill="url(#sb)" stroke="#4a0e1c" stroke-width="2"/>
    <rect x="4" y="5" width="92" height="10" rx="2" fill="#b0304e" stroke="#4a0e1c" stroke-width="2"/>
    <rect x="44" y="5" width="12" height="32" fill="url(#so)"/>
    <path d="M50 5 q-14 -10 -16 -2 q0 5 16 2 z M50 5 q14 -10 16 -2 q0 5 -16 2 z" fill="url(#so)" stroke="#a87824" stroke-width="1"/>
    ${[18, 30, 70, 82].map((x) => `<circle cx="${x}" cy="26" r="1.6" fill="#f4c64f" opacity=".8"/>`).join('')}`),
  bandiera: S(48, 90, `<defs><linearGradient id="bo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e8b64c"/><stop offset="1" stop-color="#a87824"/></linearGradient></defs><rect x="6" y="4" width="4" height="84" rx="2" fill="url(#bo)"/><circle cx="8" cy="4" r="3.4" fill="url(#bo)"/><path d="M10 8 h32 v26 l-16 -6 l-16 6 z" fill="#8f1f3a" stroke="#4a0e1c" stroke-width="1.6"/><path d="M12 10 h28 v20 l-14 -5 l-14 5 z" fill="none" stroke="#e8b64c" stroke-width="1"/><g fill="#6cbf74" stroke="#2f6e3b" stroke-width=".5">${[0,1,2,3].map((i)=>`<ellipse cx="${19 - i * .5}" cy="${13 + i * 3}" rx="2.6" ry="1.2" transform="rotate(${-50 + i * 18} ${19 - i * .5} ${13 + i * 3})"/><ellipse cx="${33 + i * .5}" cy="${13 + i * 3}" rx="2.6" ry="1.2" transform="rotate(${50 - i * 18} ${33 + i * .5} ${13 + i * 3})"/>`).join('')}</g><circle cx="26" cy="18" r="2.6" fill="url(#bo)"/>`),
  cuore: S(36, 32, `<path d="M18 30 q-16 -10 -16 -20 q0 -8 8 -8 q6 0 8 6 q2 -6 8 -6 q8 0 8 8 q0 10 -16 20 z" fill="#ff5a6e" stroke="${INK}" stroke-width="2.5"/><circle cx="10" cy="9" r="2.5" fill="#ffc4cc"/>`),
  cuoreVuoto: S(36, 32, `<path d="M18 30 q-16 -10 -16 -20 q0 -8 8 -8 q6 0 8 6 q2 -6 8 -6 q8 0 8 8 q0 10 -16 20 z" fill="rgba(255,255,255,.35)" stroke="${INK}" stroke-width="2.5"/>`),
};

// trasforma un SVG in una tela ad alta risoluzione (4 volte la misura indicata)
function bitmap(svg, w, h, k = 4) {
  const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k;
  cv.w = w; cv.h = h; cv.pronto = false;
  const img = new Image();
  img.onload = () => { cv.getContext('2d').drawImage(img, 0, 0, w * k, h * k); cv.pronto = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  cv.svg = img.src;
  return cv;
}

// misure in unità di gioco (lo schermo è largo 180 unità)
// lei: principessa o laureata, scelto dalla pagina con <html data-lei="...">
const STILE = document.documentElement.dataset.lei === 'laureata' ? 'laureata' : 'principessa';
const LEI = {}, EREN = {}, ERENL = {}, O = {};
['ferma', 'evviva', 'corsa1', 'corsa2', 'lancio'].forEach((p) => { LEI[p] = bitmap(lei(STILE, p), 30, 42); });
['fermo', 'fermo2', 'corsa1', 'corsa2', 'salto', 'felice', 'felice2'].forEach((p) => {
  EREN[p] = bitmap(eren(p, false), 48, 40); ERENL[p] = bitmap(eren(p, true), 48, 40);
});
const MIS = { palla: [13, 13], osso: [18, 10], ciabatta: [19, 10], sveglia: [16, 17], libro1: [20, 8], libro2: [20, 8], libro3: [20, 8], tocco: [18, 11], gatto: [24, 21], cuscino: [44, 17], scatola: [44, 17], bandiera: [12, 22], cuore: [9, 8], cuoreVuoto: [9, 8] };
for (const [k, [w, h]] of Object.entries(MIS)) O[k] = bitmap(OGG[k], w, h);

window.DIS = { LEI, EREN, ERENL, O, bitmap, S, STILE };
})();
