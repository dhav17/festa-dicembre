// Aiutanti per creare elementi in modo sicuro:
// i testi diventano sempre nodi di testo, mai HTML (niente XSS)

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  append(el, children);
  return el;
}

export function append(el, children) {
  for (const child of [children].flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function svg(tag, attrs = {}, ...children) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
  for (const child of children) el.append(child);
  return el;
}

// Piccolo confetto rosso (icona dei punti)
export function confettoIcon() {
  return svg('svg', { viewBox: '0 0 20 14', class: 'icona-confetto', 'aria-hidden': 'true' },
    svg('ellipse', { cx: 10, cy: 7, rx: 9, ry: 6, fill: 'currentColor' }),
    svg('ellipse', { cx: 7, cy: 5, rx: 3, ry: 1.4, fill: '#fff', opacity: 0.45 }));
}
