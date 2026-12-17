// Sfondo "seta in movimento": pieghe di seta bordeaux e pulviscolo dorato, disegnati con WebGL.
// Leggero: mezza risoluzione, massimo 30 fotogrammi al secondo, pausa quando la pagina è nascosta.
// Se WebGL non c'è resta lo sfondo CSS; con "riduci movimento" si disegna un solo fotogramma fermo.
import { motionOk } from './motion.js';

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

// Il "pittore" di ogni pixel: rumore morbido deformato due volte (domain warping) = pieghe di tessuto
const FRAGMENT = `
precision highp float; // con mediump (16 bit sui telefoni) il rumore si azzera e lo sfondo sparisce
uniform vec2 r;     // dimensione del disegno in pixel
uniform float t;    // tempo in secondi

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / r.y;
  float time = t * 0.035;

  // due passaggi di deformazione: il rumore diventa morbido come seta
  vec2 q = vec2(fbm(uv * 1.1 + time), fbm(uv * 1.1 + vec2(5.2, 1.3) - time));
  vec2 w = vec2(fbm(uv * 1.3 + 2.2 * q + vec2(1.7, 9.2) + time * 0.7),
                fbm(uv * 1.3 + 2.2 * q + vec2(8.3, 2.8) - time * 0.5));
  float f = fbm(uv * 1.2 + 2.6 * w);

  vec3 fondo = vec3(0.071, 0.063, 0.071);    // #121012
  vec3 profondo = vec3(0.26, 0.06, 0.11);    // bordeaux scuro
  vec3 bordeaux = vec3(0.55, 0.137, 0.25);   // #8c2340

  float pieghe = smoothstep(0.30, 0.90, f);
  float creste = pow(smoothstep(0.50, 0.95, f * (0.55 + 0.7 * length(w))), 2.5);

  vec3 col = mix(fondo, profondo, pieghe * 0.8);
  col = mix(col, bordeaux, creste * 0.45);
  // filo di luce lungo il bordo delle pieghe, come il riflesso sulla seta
  float filo = smoothstep(0.045, 0.0, abs(f - 0.58)) * (0.35 + 0.65 * length(w));
  col = mix(col, bordeaux * 1.15, filo * 0.4);
  // valli più scure: le pieghe prendono profondità
  col *= mix(0.72, 1.0, smoothstep(0.2, 0.6, f));

  // centro più scuro: i testi restano leggibili
  vec2 c = gl_FragCoord.xy / r - 0.5;
  c.x *= r.x / r.y;
  float centro = smoothstep(0.75, 0.05, length(c * vec2(1.2, 0.8)));
  col = mix(col, fondo, centro * 0.55);

  // tetto di luminosità: mai oltre il limite controllato per il contrasto dei testi
  col = min(col, vec3(0.23, 0.095, 0.135));

  // riflesso champagne sottile sulle creste più alte
  col += vec3(0.86, 0.74, 0.53) * pow(creste, 4.0) * 0.07 * (1.0 - centro * 0.7);

  // pulviscolo dorato: un granello per cella, sale piano e ogni tanto brilla
  vec2 g = uv * 9.0 + vec2(0.0, -t * 0.06);
  vec2 cella = floor(g);
  vec2 pos = vec2(hash(cella), hash(cella + 3.1)) * 0.8 + 0.1;
  float d = length(fract(g) - pos);
  float fase = hash(cella + 7.7) * 6.2831;
  float luccica = pow(0.5 + 0.5 * sin(t * (0.6 + hash(cella + 1.9)) + fase), 10.0);
  float presente = step(0.55, hash(cella + 4.4)); // solo alcune celle hanno un granello
  float granello = smoothstep(0.09, 0.0, d) * luccica * presente;
  col += vec3(0.94, 0.85, 0.68) * granello * 0.55;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl, type, source) {
  const s = gl.createShader(type);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

export function startBackground() {
  const host = document.querySelector('.sfondo');
  if (!host) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'sfondo-seta';
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return; // niente WebGL: resta lo sfondo CSS
  // Serve la precisione alta (32 bit): se il telefono non ce l'ha, meglio lo sfondo CSS
  const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  if (!precision || precision.precision < 23) return;

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link');
  } catch {
    return; // il telefono non riesce a usare il disegno: resta lo sfondo CSS
  }
  gl.useProgram(program);

  // un rettangolo che copre tutto lo schermo
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(program, 'r');
  const uTime = gl.getUniformLocation(program, 't');

  const SCALE = 0.5; // mezza risoluzione: la seta è morbida, non serve di più
  function resize() {
    const w = Math.max(1, Math.round(innerWidth * SCALE));
    const hgt = Math.max(1, Math.round(innerHeight * SCALE));
    if (canvas.width !== w || canvas.height !== hgt) {
      canvas.width = w;
      canvas.height = hgt;
      gl.viewport(0, 0, w, hgt);
    }
    gl.uniform2f(uRes, w, hgt);
  }

  const start = performance.now();
  const offset = 37; // parte da un momento "bello" del movimento
  function draw(now) {
    resize();
    gl.uniform1f(uTime, offset + (now - start) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  host.append(canvas);
  host.classList.add('con-seta');

  if (!motionOk()) {
    // movimento ridotto: un solo fotogramma, ridisegnato solo se cambia la dimensione
    draw(start);
    addEventListener('resize', () => draw(start));
    return;
  }

  let last = 0;
  function loop(now) {
    if (now - last >= 33) { // circa 30 fotogrammi al secondo
      last = now;
      draw(now);
    }
    requestAnimationFrame(loop); // il browser lo sospende da solo quando la pagina è nascosta
  }
  requestAnimationFrame(loop);
}
