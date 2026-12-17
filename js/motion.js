// Animazioni: passaggi tra schermate, numeri che salgono, confetti, riordino della classifica
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
export const motionOk = () => !reduced.matches;

const EASE = 'cubic-bezier(.22,1,.36,1)';

// Cambia schermata con una transizione fluida (View Transitions se il browser la supporta)
export async function swap(update, direction = 'avanti') {
  document.documentElement.dataset.direzione = direction;
  if (document.startViewTransition && motionOk() && document.visibilityState === 'visible') {
    let ran = false;
    const t = document.startViewTransition(() => { ran = true; return update(); });
    try { await t.updateCallbackDone; } catch { /* transizione annullata */ }
    // Se il browser ha annullato la transizione prima di aggiornare, aggiorniamo noi:
    // la schermata nuova deve comparire sempre, anche senza animazione
    if (!ran) await update();
    try { await t.finished; } catch { /* animazione saltata */ }
    return;
  }
  await update();
}

// Fa comparire gli elementi uno dopo l'altro (solo quelli con data-entra)
export function stagger(root, delayStep = 45) {
  if (!motionOk()) return;
  root.querySelectorAll('[data-entra]').forEach((el, i) => {
    el.animate([{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }],
      { duration: 520, delay: 60 + i * delayStep, easing: EASE, fill: 'backwards' });
  });
}

// Numero che sale da "from" a "to"
export function countUp(el, from, to, duration = 900) {
  if (!motionOk() || from === to) { el.textContent = String(to); return; }
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(from + (to - from) * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Confetti dorati e bordeaux che esplodono da un punto
export function confetti(originEl) {
  if (!motionOk()) return;
  const r = originEl ? originEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
  const x0 = r.left + r.width / 2;
  const y0 = r.top + r.height / 2;
  const layer = document.createElement('div');
  layer.className = 'pioggia';
  layer.setAttribute('aria-hidden', 'true');
  document.body.append(layer);
  const colors = ['#dcbd86', '#f0dcb4', '#f5f1ec', '#dcbd86', '#cf4766'];
  const anims = [];
  for (let i = 0; i < 46; i++) {
    const p = document.createElement('span');
    p.style.background = colors[i % colors.length];
    p.style.left = `${x0}px`;
    p.style.top = `${y0}px`;
    if (i % 3 === 0) p.classList.add('striscia');
    layer.append(p);
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 190;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed - 120;
    const spin = (Math.random() - 0.5) * 900;
    anims.push(p.animate([
      { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${spin / 2}deg) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx * 1.3}px), calc(-50% + ${dy + 420}px)) rotate(${spin}deg) scale(.9)`, opacity: 0 },
    ], { duration: 1400 + Math.random() * 600, easing: 'cubic-bezier(.15,.6,.4,1)', fill: 'forwards' }));
  }
  Promise.all(anims.map((a) => a.finished)).then(() => layer.remove(), () => layer.remove());
}

// "+12" che vola verso il contatore dei confetti
export function flyPoints(fromEl, toEl, text) {
  if (!motionOk() || !fromEl || !toEl) return;
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const tag = document.createElement('span');
  tag.className = 'punti-volanti';
  tag.textContent = text;
  tag.style.left = `${a.left + a.width / 2}px`;
  tag.style.top = `${a.top + a.height / 2}px`;
  document.body.append(tag);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  tag.animate([
    { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
    { transform: 'translate(-50%,-120%) scale(1.15)', opacity: 1, offset: 0.25 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5)`, opacity: 0.2 },
  ], { duration: 1000, easing: EASE, fill: 'forwards' }).finished.then(() => tag.remove(), () => tag.remove());
}

// Riordino animato: ogni riga scivola dalla vecchia alla nuova posizione (tecnica FLIP)
export function flip(container, update) {
  const before = new Map();
  container.querySelectorAll('[data-chiave]').forEach((el) => before.set(el.dataset.chiave, el.getBoundingClientRect().top));
  update();
  if (!motionOk()) return;
  container.querySelectorAll('[data-chiave]').forEach((el) => {
    const old = before.get(el.dataset.chiave);
    if (old === undefined) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      return;
    }
    const delta = old - el.getBoundingClientRect().top;
    if (Math.abs(delta) > 1) {
      el.animate([{ transform: `translateY(${delta}px)` }, { transform: 'none' }], { duration: 650, easing: EASE });
    }
  });
}

// Piccola vibrazione (solo telefoni Android che la supportano)
export function haptic(pattern = 12) {
  if (motionOk() && navigator.vibrate) navigator.vibrate(pattern);
}

// Scuote un elemento (errore)
export function shake(el) {
  if (!motionOk() || !el) return;
  el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' },
    { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 380, easing: 'ease-out' });
}
