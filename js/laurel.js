// Corona d'alloro in SVG: due rami che si "disegnano" dal basso verso l'alto
import { svg } from './dom.js';

export function laurel() {
  const cx = 150, cy = 150, r = 124;
  const start = 102, end = 246;
  const point = (deg, rad = r) => {
    const a = (deg * Math.PI) / 180;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)];
  };

  const branch = svg('g', {});
  const [x1, y1] = point(start);
  const [x2, y2] = point(end);
  const stem = svg('path', { d: `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`, pathLength: 1, class: 'gambo' });
  branch.append(stem);

  // Foglie alternate dentro/fuori dal gambo, più piccole verso l'alto
  let side = 1;
  let i = 0;
  for (let deg = start + 6; deg <= end; deg += 9) {
    const t = (deg - start) / (end - start);
    const size = 1 - t * 0.42;
    const [x, y] = point(deg, r + side * 8 * size);
    const tilt = deg + 90 + side * 36;
    const leaf = svg('path', {
      // foglia a mandorla
      d: `M${-16 * size} 0 Q0 ${-7 * size} ${16 * size} 0 Q0 ${7 * size} ${-16 * size} 0Z`,
      transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})`,
      pathLength: 1, class: 'foglia',
    });
    leaf.style.setProperty('--i', String(i++));
    branch.append(leaf);
    side = -side;
  }
  const [bx, by] = point(end + 3);
  const berry = svg('circle', { cx: bx, cy: by, r: 3, class: 'bacca' });
  berry.style.setProperty('--i', String(i));
  branch.append(berry);

  const mirror = branch.cloneNode(true);
  mirror.setAttribute('transform', 'translate(300 0) scale(-1 1)');
  return svg('svg', { viewBox: '0 0 300 300', 'aria-hidden': 'true', class: 'corona-svg' }, branch, mirror);
}
