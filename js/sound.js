// Suoni leggeri generati dal browser (Web Audio): nessun file audio da scaricare.
// Si possono spegnere; la scelta resta salvata sul telefono.
const KEY = 'laurea.suoni';
let ctx = null;

export function soundOn() {
  try { return localStorage.getItem(KEY) !== 'no'; } catch { return true; }
}

export function setSound(on) {
  try { localStorage.setItem(KEY, on ? 'si' : 'no'); } catch { /* ignora */ }
}

// Il contesto audio si crea al primo tocco (i browser lo richiedono)
function audio() {
  if (!soundOn()) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// Una nota con attacco rapido e coda che sfuma
function tone(a, freq, start, duration, volume, type = 'sine') {
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

const SOUNDS = {
  // Tocco: un "tic" breve e morbido
  tocco(a, t) { tone(a, 1800, t, 0.05, 0.04, 'triangle'); },
  // Risposta giusta: tintinnio di due calici (note alte con armoniche)
  giusto(a, t) {
    for (const [f, d] of [[1318.5, 0], [1975.5, 0.09]]) {
      tone(a, f, t + d, 0.9, 0.09);
      tone(a, f * 2.76, t + d, 0.35, 0.025); // armonica "di vetro"
    }
  },
  // Risposta sbagliata: due note basse e brevi, discrete
  sbagliato(a, t) { tone(a, 220, t, 0.18, 0.08, 'triangle'); tone(a, 174.6, t + 0.12, 0.28, 0.07, 'triangle'); },
  // Medaglia sbloccata: piccolo arpeggio ascendente
  medaglia(a, t) { [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(a, f, t + i * 0.08, 0.6, 0.07)); },
  // Invio riuscito (foto o dedica)
  inviato(a, t) { tone(a, 880, t, 0.25, 0.06); tone(a, 1318.5, t + 0.07, 0.4, 0.06); },
};

export function play(name) {
  const a = audio();
  if (!a || !SOUNDS[name]) return;
  try { SOUNDS[name](a, a.currentTime + 0.01); } catch { /* audio non disponibile */ }
}
