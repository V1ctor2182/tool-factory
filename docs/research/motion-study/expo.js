// Depth mode: the live page drawn onto a strip in 3D. It uses Chrome's experimental HTML-in-canvas API (a layoutsubtree
// canvas and drawElementImage), so like the source page the corner button only shows where that API exists.

import { MACHINES, YARDS } from './machines.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inOut3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export const depthSupported = () => 'requestPaint' in HTMLCanvasElement.prototype && 'drawElementImage' in CanvasRenderingContext2D.prototype;

// The corner icon: a flat square with an exponential curve inside. Hovering turns it into a cube, tilted 24° and 30°, whose
// depth grows as the face shrinks from 19 to 13; the curve runs from the front face into the back and ends in a dot.
function cubeIcon(t) {
  const s = lerp(19, 13, t), d = s * t, pitch = t * 24 * Math.PI / 180, yaw = t * 30 * Math.PI / 180;
  const view = ([x, y, z]) => {
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
    return [x1, y * Math.cos(pitch) - z1 * Math.sin(pitch), y * Math.sin(pitch) + z1 * Math.cos(pitch)];
  };
  // Model space: x right, y up, z toward the viewer; the box is centred on the origin.
  const P = (u, v, w) => view([(u - 0.5) * s, (v - 0.5) * s, (0.5 - w) * d]);
  const pt = (p) => `${(+p[0].toFixed(3))} ${(+(-p[1]).toFixed(3))}`;
  const line = (a, b) => `M${pt(a)}L${pt(b)}`;
  let solid = '', hidden = '';
  if (d < 0.01) solid = `M${[P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)].map(pt).join('L')}Z`;
  else {
    // An edge is hidden when both faces that meet on it face away from the viewer.
    const facing = (n) => view(n)[2] > 1e-4;
    for (const a of [0, 1]) for (const b of [0, 1]) {
      const edges = [
        [P(0, a, b), P(1, a, b), [0, a ? 1 : -1, 0], [0, 0, b ? -1 : 1]],
        [P(a, 0, b), P(a, 1, b), [a ? 1 : -1, 0, 0], [0, 0, b ? -1 : 1]],
        [P(a, b, 0), P(a, b, 1), [a ? 1 : -1, 0, 0], [0, b ? 1 : -1, 0]],
      ];
      for (const [p, q, n1, n2] of edges) (facing(n1) || facing(n2) ? (solid += line(p, q)) : (hidden += line(p, q)));
    }
  }
  const inset = 3 / 19, span = 1 - inset * 2, K = 3.2, curve = [];
  for (let k = 0; k <= 40; k++) {
    const x = k / 40, y = (Math.exp(K * x) - 1) / (Math.exp(K) - 1);
    curve.push(P(inset + x * span, inset + y * span, lerp(inset * t, 1 - inset * t, x)));
  }
  return { solid, hidden, curve: `M${curve.map(pt).join('L')}`, shadow: line(P(inset, 0, inset * t), P(inset + span, 0, 1 - inset * t)), tip: curve[40] };
}

const GLYPHS = '0123456789';
// A label change types the new text in through random digits, left to right, over about 420 ms.
function scramble(el, text) {
  const t0 = performance.now();
  const step = (now) => {
    const k = clamp((now - t0) / 420), shown = Math.floor(k * text.length);
    el.textContent = text.slice(0, shown) + [...text.slice(shown)].map((c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * 10) | 0])).join('');
    if (k < 1) requestAnimationFrame(step); else el.textContent = text;
  };
  requestAnimationFrame(step);
}

export function createDepthButton({ label = 'Depth mode', back = 'Back', onToggle }) {
  const dock = document.createElement('div');
  dock.className = 'depth-dock';
  dock.innerHTML = `<button type="button" class="depth-btn" aria-label="${label}" aria-pressed="false">
    <svg viewBox="-12 -12 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path class="h"/><path class="sh"/><path class="s"/><path class="c"/><circle r="1" fill="currentColor" stroke="none"/></svg>
    <span class="depth-tip" aria-hidden="true"></span></button>`;
  document.body.append(dock);
  const btn = dock.querySelector('button'), tip = dock.querySelector('.depth-tip');
  const [hid, sh, sol, cur] = btn.querySelectorAll('path'), dot = btn.querySelector('circle');
  let t = 0, target = 0, pressed = false, raf = 0, last = 0, shownLabel = '';

  const draw = () => {
    const e = Math.max(inOut3(t), pressed ? 1 : 0), g = cubeIcon(e);
    hid.setAttribute('d', g.hidden); hid.setAttribute('opacity', (0.35 * e).toFixed(3));
    sh.setAttribute('d', g.shadow); sh.setAttribute('opacity', (0.35 * e).toFixed(3));
    sol.setAttribute('d', g.solid); cur.setAttribute('d', g.curve);
    dot.setAttribute('cx', g.tip[0].toFixed(3)); dot.setAttribute('cy', (-g.tip[1]).toFixed(3));
  };
  // The cube opens and closes at a constant 600 ms for the full travel, and reverses mid-way without a jump.
  const tick = (now) => {
    const dt = last ? now - last : 16; last = now;
    t = target > t ? Math.min(target, t + dt / 600) : Math.max(target, t - dt / 600);
    draw();
    raf = t === target ? 0 : requestAnimationFrame(tick);
    if (!raf) last = 0;
  };
  const aim = (v) => { target = v; if (!raf) raf = requestAnimationFrame(tick); };
  const setLabel = (text) => { if (text !== shownLabel) { shownLabel = text; scramble(tip, text); } };

  btn.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && aim(1));
  btn.addEventListener('pointerleave', () => aim(btn.matches(':focus-visible') ? 1 : 0));
  btn.addEventListener('focus', () => btn.matches(':focus-visible') && aim(1));
  btn.addEventListener('blur', () => aim(btn.matches(':hover') ? 1 : 0));
  btn.addEventListener('click', () => onToggle());
  draw();

  return {
    // Scroll reveal: the dock slides in from the left and fades with the side nav, and the label types in once it arrives.
    reveal(k) {
      dock.style.setProperty('--o', k.toFixed(3));
      dock.toggleAttribute('data-arrived', k >= 0.5);
      if (k >= 0.5) setLabel(pressed ? back : label);
      else if (!pressed) { shownLabel = ''; tip.textContent = ''; }
    },
    pressed(on) {
      pressed = on;
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute('aria-label', on ? back : label);
      setLabel(on ? back : label);
      draw();
    },
  };
}

// ---- The 3D view ---------------------------------------------------------------------------------------------------------
// Geometry is in CSS px. The page lies on a strip of width W that runs away from the camera along -z, earlier rows farther
// away, so the flat state is the page as it sits on screen. Arc length a runs from A0 (near) to A1 (far). Entering bends the
// far end up until it faces the camera, with the bend gathered near the far end along expm1(6.54u) (numbers read from the
// source page's code; the code itself is our own).
const SEGS = 64, SHARP = 6.54, CAM_BACK = 1.3;
const outCubic = (t) => 1 - (1 - t) ** 3;
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

const VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUV; layout(location=2) in vec3 aInfo;
uniform mat4 uMVP; out vec2 vUV; out vec3 vInfo;
void main() { vUV = aUV; vInfo = aInfo; gl_Position = uMVP * vec4(aPos, 1.0); }`;
// aInfo: x = shade, y = kind, z = page row. Kinds: 0 strip, 1 slab, 2 title layer, 3 shadow, 4 solid (rgb in uv and shade),
// 5 title shadow, 7 soft smear.
const FS = `#version 300 es
precision highp float;
in vec2 vUV; in vec3 vInfo; out vec4 o;
uniform sampler2D uTex, uBack; uniform vec4 uBands[10], uTitles[16], uFrame; uniform int uNB, uNT;
uniform float uDocH, uRise, uBackMix, uFade; uniform vec2 uRes;
void main() {
  float kind = vInfo.y;
  if (kind > 6.5) { vec2 d = abs(vUV - 0.5) * 2.0; o = vec4(0.0, 0.0, 0.03, (1.0 - smoothstep(0.45, 1.0, d.x)) * (1.0 - smoothstep(0.3, 1.0, d.y)) * 0.55 * uRise); return; }
  if (kind > 4.5) { o = vec4(0.0, 0.0, 0.03, texture(uTex, vUV, 3.0).a * 0.42 * uRise); return; }
  if (kind > 3.5) { o = vec4(vUV, vInfo.x, 1.0); return; }
  if (kind > 2.5) { o = vec4(0.0, 0.0, 0.03, 0.34 * uRise); return; }
  if (kind < 0.5 && vInfo.z > uDocH) discard;
  vec4 t = vInfo.z < 0.0 && kind < 0.5 ? vec4(0.0) : texture(uTex, vUV);
  if (kind > 1.5) { if (t.a < 0.45) discard; o = vec4(vec3(vInfo.x), 1.0); return; }
  if (kind < 0.5) for (int i = 0; i < 16; i++) { if (i >= uNT) break; vec4 r = uTitles[i]; if (vUV.x > r.x && vUV.x < r.z && vUV.y > r.y && vUV.y < r.w) t = vec4(0.0); }
  vec3 fill = uBands[0].rgb;
  for (int i = 1; i < 10; i++) { if (i >= uNB) break; if (vInfo.z >= uBands[i].w) fill = uBands[i].rgb; }
  if (uBackMix > 0.0) {
    vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
    vec4 b = texture(uBack, uv);
    if (uv.x > uFrame.x && uv.y > uFrame.y && uv.x < uFrame.z && uv.y < uFrame.w) fill = mix(fill, b.rgb + fill * (1.0 - b.a), uBackMix);
  }
  o = vec4((fill * (1.0 - t.a) + t.rgb) * vInfo.x, 1.0);
}`;
const GVS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec2 aXR; layout(location=2) in float aS;
uniform mat4 uMVP; out vec2 vXR; out vec3 vPos; out float vS;
void main() { vXR = aXR; vS = aS; vPos = aPos; gl_Position = uMVP * vec4(aPos, 1.0); }`;
// The void's ground. A fine grid of W/60 cells with a heavier line every tenth scrolls with the page. Rings and radial lines
// stay fixed around a point beyond the strip, and bright pulses run along a few of the rings.
const GFS = `#version 300 es
precision highp float;
in vec2 vXR; in vec3 vPos; in float vS; out vec4 o;
uniform float uCell, uFade, uFog, uRing, uTime, uCentre; uniform vec3 uEye;
float grid(vec2 p, float w) { vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p); return 1.0 - clamp(min(g.x, g.y) - w, 0.0, 1.0); }
float hash(float n) { return fract(sin(n * 91.17) * 43758.5453); }
void main() {
  vec2 p = vXR / uCell;
  float a = grid(p, 0.0) * 0.05 + grid(p / 10.0, 0.2) * 0.07;
  vec2 c = vec2(vXR.x, vS - uCentre);
  float r = length(c), th = atan(c.x, -c.y) / 6.2831853 + 0.5, q = r / uRing;
  float ring = abs(fract(q - 0.5) - 0.5) / fwidth(q), id = floor(q + 0.5);
  a += (1.0 - clamp(ring - 0.3, 0.0, 1.0)) * 0.16;
  float n = th * 24.0, ray = abs(fract(n - 0.5) - 0.5) / fwidth(n);
  a += (1.0 - clamp(ray - 0.2, 0.0, 1.0)) * 0.1;
  float seed = hash(id);
  if (seed > 0.55 && id > 0.5) {
    float head = fract(uTime * 495.0 / (6.2831853 * id * uRing) * (seed > 0.78 ? 1.0 : -1.0) + seed * 7.0);
    float d = fract((seed > 0.78 ? head - th : th - head)), len = 1500.0 / (6.2831853 * id * uRing);
    a += (1.0 - clamp(ring - 1.4, 0.0, 1.0)) * smoothstep(len, 0.0, d) * smoothstep(0.0, 0.004, d) * 0.85;
  }
  a *= uFade * (1.0 - smoothstep(uFog * 0.6, uFog, length(vPos - uEye)));
  o = vec4(vec3(a), a);
}`;
const LVS = `#version 300 es
layout(location=0) in vec3 aPos; uniform mat4 uMVP; void main() { gl_Position = uMVP * vec4(aPos, 1.0); }`;
const LFS = `#version 300 es
precision highp float; uniform vec4 uColor; out vec4 o; void main() { o = uColor; }`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ''); u[name] = gl.getUniformLocation(p, name); }
  return { p, u };
}

// A buffer of interleaved floats, re-filled each frame.
function mesh(gl, layout) {
  const vao = gl.createVertexArray(), buf = gl.createBuffer(), stride = layout.reduce((s, n) => s + n, 0);
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  let off = 0;
  layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); off += n; });
  gl.bindVertexArray(null);
  return { vao, buf, stride, data: [], push(...v) { for (const x of v) this.data.push(x); }, upload() { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.data), gl.DYNAMIC_DRAW); return this.data.length / stride; } };
}

// Wireframe props, generated in unit space. One floats beside the strip every 2000 px, alternating sides.
function propShapes() {
  const curve = (f, n) => { const out = []; for (let i = 0; i < n; i++) out.push(f(i / n), f((i + 1) / n)); return out; };
  const torus = [];
  const tp = (i, j) => { const u = (i / 40) * Math.PI * 2, v = (j / 14) * Math.PI * 2; return [(0.36 + 0.14 * Math.cos(v)) * Math.cos(u), 0.14 * Math.sin(v), (0.36 + 0.14 * Math.cos(v)) * Math.sin(u)]; };
  for (let i = 0; i < 40; i++) for (let j = 0; j < 14; j++) torus.push(tp(i, j), tp(i + 1, j), tp(i, j), tp(i, j + 1));
  const ico = [], g = (1 + Math.sqrt(5)) / 2, V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map((v) => v.map((c) => c / (2 * Math.hypot(1, g))));
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(Math.hypot(...V[i].map((c, k) => c - V[j][k])) - 1 / Math.hypot(1, g)) < 1e-3) ico.push(V[i], V[j]);
  const knot = (t) => { const u = t * Math.PI * 2; return [(Math.sin(u) + 2 * Math.sin(2 * u)) / 6, -Math.sin(3 * u) / 6, (Math.cos(u) - 2 * Math.cos(2 * u)) / 6]; };
  const trefoil = [];
  const tube = (i, j) => { const c = knot(i / 90), a = (j / 6) * Math.PI * 2; return [c[0] + 0.045 * Math.cos(a), c[1] + 0.045 * Math.sin(a), c[2] + 0.045 * Math.cos(a + 1.3)]; };
  for (let i = 0; i < 90; i++) for (let j = 0; j < 6; j++) trefoil.push(tube(i, j), tube(i + 1, j), tube(i, j), tube(i, j + 1));
  const helix = curve((t) => [0.3 * Math.cos(t * Math.PI * 10), t - 0.5, 0.3 * Math.sin(t * Math.PI * 10)], 200);
  const sphere = [];
  for (let k = 1; k < 8; k++) sphere.push(...curve((t) => { const a = (k / 8) * Math.PI, u = t * Math.PI * 2; return [0.5 * Math.sin(a) * Math.cos(u), 0.5 * Math.cos(a), 0.5 * Math.sin(a) * Math.sin(u)]; }, 40));
  for (let k = 0; k < 8; k++) sphere.push(...curve((t) => { const a = t * Math.PI, u = (k / 8) * Math.PI; return [0.5 * Math.sin(a) * Math.cos(u), 0.5 * Math.cos(a), 0.5 * Math.sin(a) * Math.sin(u)]; }, 24));
  return [torus, ico, trefoil, sphere, helix];
}

// Our own formulas for the plots on the ground, one every 700 px, alternating sides. φ follows the scroll.
const FORMULAS = [
  ['y = sin(x + φ)', (x, p) => Math.sin(x * 6 + p)],
  ['y = e^(−x²/2)', (x, p) => Math.exp(-((x * 6 - 3 - Math.sin(p)) ** 2) / 2) * 2 - 1],
  ['y = e^(−x) cos(ωx + φ)', (x, p) => Math.exp(-x * 2.5) * Math.cos(x * 18 + p)],
  ['y = 1 / (1 + e^(−x))', (x, p) => 2 / (1 + Math.exp(-(x * 12 - 6) + Math.sin(p))) - 1],
  ['y = x³ − x', (x, p) => { const u = x * 2.4 - 1.2; return (u ** 3 - u) * 1.4 * Math.cos(p * 0.3); }],
  ['y = Σ sin((2k+1)x)/(2k+1)', (x, p) => [0, 1, 2, 3].reduce((s, k) => s + Math.sin((2 * k + 1) * (x * 8 + p)) / (2 * k + 1), 0)],
];

// A section's star, seeded from its index: tethers of uneven length, every fifth ending in a thumbnail.
function starOf(i, n) {
  let seed = 1000 + i * 77;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const inks = [[0.88, 0.27, 0.23], [0.95, 0.77, 0.24], [0.16, 0.3, 1], [0.24, 0.79, 0.55], [0.09, 0.1, 0.2]];
  return Array.from({ length: Math.min(n, 30) }, (_, k) => {
    const a = (k / Math.min(n, 30)) * Math.PI * 2 + rand() * 0.5, len = 50 * 3.4 ** rand();
    return { dx: Math.cos(a) * len, dy: Math.sin(a) * len * 0.8, thumb: k % 5 === 2, ink: inks[Math.floor(rand() * inks.length)], tall: rand() < 0.3 };
  });
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createDepthMode({ host, sideLinks, sections: sectionData, graphCanvas, onChange }) {
  const glCanvas = document.createElement('canvas'), overlay = document.createElement('canvas');
  glCanvas.className = 'depth-gl'; overlay.className = 'depth-overlay';
  document.body.append(glCanvas, overlay);
  const gl = glCanvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true }), octx = overlay.getContext('2d');
  const prog = program(gl, VS, FS), gprog = program(gl, GVS, GFS), lprog = program(gl, LVS, LFS);
  const page = mesh(gl, [3, 2, 3]), shadows = mesh(gl, [3, 2, 3]), solids = mesh(gl, [3, 2, 3]), ground = mesh(gl, [3, 2, 1]), lines = mesh(gl, [3]), lineShadows = mesh(gl, [3]);
  const tex = gl.createTexture(), backTex = gl.createTexture(), aniso = gl.getExtension('EXT_texture_filter_anisotropic'), maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const shapes = propShapes(), stars = sectionData.map((s, i) => starOf(i, s.n));

  // The page is slotted under a layoutsubtree canvas through a shadow root, so its live layout can be drawn as an image.
  const band = document.createElement('canvas'), bctx = band.getContext('2d'), drawable = document.createElement('div');
  // Chrome 155 renamed layoutsubtree to content="drawable". Older Chrome still reads the old name.
  band.setAttribute('content', 'drawable');
  band.setAttribute('layoutsubtree', '');
  // These live in the shadow root, where the page's stylesheet does not reach. The band stays opaque (an invisible subtree is
  // not painted) and sits under the 3D canvas.
  band.style.cssText = 'position:sticky;top:0;display:block;width:100%;height:100vh;pointer-events:none';
  // Chrome 156 ignores absolute position here and lays this out narrower than the canvas, so the width is explicit.
  drawable.style.cssText = 'position:absolute;inset:0 0 auto;width:100vw';
  const slotEl = document.createElement('slot');
  drawable.append(slotEl);
  band.append(drawable);
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  shadow.replaceChildren(document.createElement('slot'));

  let on = false, t = 0, dir = 0, W = innerWidth, H = innerHeight, docH = 0, wanted = false, lastUpload = 0, lastCollect = 0, lastState = null;
  let tile = null; // { top, rows, scale } of the uploaded band
  let boxes = [], titles = [], cards = [], panels = [], sections = [], clickables = [], slotBox = null;
  let wire = { id: null, t0: 0 }, hits = [], frameNo = 0, heroHubs = [];

  // Rows the band holds: from 3.9 screens before the centre row to 1.6 after, plus 0.7 of slack each way so the
  // texture can slide with the scroll between uploads.
  const bandOf = (cRow) => { const top = Math.max(0, Math.round(cRow - 4.6 * H)); return { top, rows: Math.min(docH, Math.round(cRow + 2.3 * H)) - top }; };

  const RAISED = '.card, .panel, .visual, .back, .modes, .swatches, .index a';
  function collect() {
    // Older Chrome scales client rects inside this canvas by its CSS size over its bitmap size, and Chrome 156 does not, so measure the ratio.
    const base = drawable.getBoundingClientRect(), sx = drawable.offsetWidth / base.width, sy = drawable.offsetHeight / base.height;
    const rect = (r) => ({ x: (r.left - base.left) * sx, y: (r.top - base.top) * sy, w: r.width * sx, h: r.height * sy });
    const rel = (el) => rect(el.getBoundingClientRect());
    const roots = slotEl.assignedElements();
    const q = (sel) => roots.flatMap((e) => [...e.querySelectorAll(sel)]);
    const all = new Map();
    let seed = 1;
    // Raised boxes: cards and panels lift a little, nested ones half as much again; small buttons float 22 px (read on the
    // source page).
    for (const el of q(RAISED)) {
      const r = rel(el);
      if (r.w < 4 || r.h < 4 || r.w > 0.95 * W || r.x < 0 || r.x + r.w > W) continue;
      const parent = all.get(el.parentElement?.closest(RAISED));
      seed = (seed * 16807) % 2147483647;
      all.set(el, { ...r, parent, k: parent ? parent.k / 2 : 0.45 + 0.55 * (seed / 2147483647), button: el.matches('.back, .modes, .index a'), el });
    }
    boxes = [...all.values()];
    titles = q('.sec-title').map((el) => {
      const prev = titles.find((p) => p.el === el), node = el.firstChild, letters = [], range = document.createRange();
      for (let i = 0; i < node.length; i++) { range.setStart(node, i); range.setEnd(node, i + 1); const r = rect(range.getBoundingClientRect()); letters.push({ x: r.x, w: r.w }); }
      return { el, ...rel(el), size: parseFloat(getComputedStyle(el).fontSize), letters, waveAt: prev?.waveAt ?? -9 };
    });
    cards = q('.note').map((el) => ({ box: { ...rel(el), k: 0, el }, sec: el.closest('.sec')?.id }));
    panels = boxes.filter((b) => b.el.matches('.panel')).map((b) => ({ box: b, label: b.el.querySelector('.panel-k')?.textContent ?? '' }));
    sections = q('.sec').map((el) => ({ id: el.id, y: rel(el).y, title: el.querySelector('.sec-title')?.textContent ?? '', data: sectionData.findIndex((s) => s.id === el.id), titleY: rel(el.querySelector('.sec-title')).y }));
    clickables = q('a, button').map((el) => ({ el, ...rel(el) })).filter((c) => c.w > 2 && c.h > 2);
    const slot = q('.slot')[0];
    slotBox = slot ? rel(slot) : null;
  }

  band.addEventListener('paint', () => {
    if (!wanted) return;
    wanted = false;
    const b = bandOf(scrollY + H / 2), scale = Math.min(1.25, devicePixelRatio, maxTex / Math.max(1, b.rows), maxTex / W);
    band.width = Math.round(W * scale); band.height = Math.max(1, Math.round(b.rows * scale));
    bctx.reset();
    bctx.scale(scale, scale);
    bctx.drawElementImage(drawable, 0, -b.top, W, drawable.offsetHeight);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, band);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const first = !tile;
    tile = { ...b, scale };
    const now = performance.now();
    // Layout rarely moves in this mode, so its boxes refresh twice a second, not on every upload.
    if (first || now - lastCollect > 500) { collect(); lastCollect = now; }
    lastUpload = now;
    if (lastState) frame(0, lastState);
  });

  function resize() {
    W = innerWidth; H = innerHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    for (const c of [glCanvas, overlay]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (on) { lastCollect = 0; wanted = true; band.requestPaint(); }
  }
  addEventListener('resize', resize);
  resize();

  // ---- Bend and camera ----
  const A0 = () => -0.6 * H, A1 = () => 4.4 * H;
  const camAt = (e) => {
    // Flat: looking straight down from H/2/tan(25°), fov 50°, so the strip fills the screen exactly. 3D: fov 45°, pitched
    // 30.2° down. Both look at the screen's centre row. The source's 1.015 H up and H back is stretched 1.3× so the strip's
    // near edge spans 0.79 W, as measured on its screenshots.
    return { aC: 0.743 * H, fov: lerp(50, 45, e) * Math.PI / 180, pitch: lerp(90, 30.2, e) * Math.PI / 180, dist: lerp(H / 2 / Math.tan(25 * Math.PI / 180), CAM_BACK * Math.hypot(1.015, 1.743) * H, e) };
  };
  function profile(e, cam) {
    const a0 = A0(), a1 = A1(), ds = (a1 - a0) / SEGS;
    // The far end turns until it faces the camera: 90° less the angle the camera sees it at from the flat state.
    const target = Math.PI / 2 - Math.atan2(CAM_BACK * 1.015 * H, a1 + CAM_BACK * 1.743 * H - cam.aC);
    const ys = [0], zs = [-a0], th = [];
    for (let i = 0; i < SEGS; i++) {
      const g = e * (Math.expm1(SHARP * ((i + 0.5) / SEGS)) / Math.expm1(SHARP)) * target;
      th.push(g); ys.push(ys[i] + Math.sin(g) * ds); zs.push(zs[i] - Math.cos(g) * ds);
    }
    return { a0, ds, ys, zs, th, cam };
  }
  // A strip point (x across, arc a, elevation) in world space.
  function bend(P, x, a, elev = 0) {
    const f = (a - P.a0) / P.ds;
    let i = Math.floor(f);
    if (i < 0) return [x, elev, P.zs[0] - (a - P.a0)];
    if (i >= SEGS) i = SEGS - 1;
    const g = P.th[i], d = a - (P.a0 + i * P.ds);
    return [x, P.ys[i] + Math.sin(g) * d + Math.cos(g) * elev, P.zs[i] - Math.cos(g) * d + Math.sin(g) * elev];
  }
  const thetaAt = (P, a) => P.th[clamp(Math.floor((a - P.a0) / P.ds), 0, SEGS - 1)];

  function matrices(P) {
    const c = P.cam, tgt = bend(P, 0, c.aC, 0);
    const eye = [0, tgt[1] + c.dist * Math.sin(c.pitch), tgt[2] + c.dist * Math.cos(c.pitch)];
    const f = [0, -Math.sin(c.pitch), -Math.cos(c.pitch)], up = [0, Math.cos(c.pitch), -Math.sin(c.pitch)], r = [1, 0, 0];
    const view = [r[0], up[0], -f[0], 0, r[1], up[1], -f[1], 0, r[2], up[2], -f[2], 0,
      -(r[0] * eye[0] + r[1] * eye[1] + r[2] * eye[2]), -(up[0] * eye[0] + up[1] * eye[1] + up[2] * eye[2]), f[0] * eye[0] + f[1] * eye[1] + f[2] * eye[2], 1];
    const n = 10, fa = 1e5, k = 1 / Math.tan(c.fov / 2), asp = W / H;
    const proj = [k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0];
    const m = new Array(16).fill(0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let q = 0; q < 4; q++) m[j * 4 + i] += proj[q * 4 + i] * view[j * 4 + q];
    return { mvp: m, eye };
  }
  const project = (M, p) => {
    const m = M.mvp, x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return w <= 1 ? null : [(x / w + 1) * W / 2, (1 - y / w) * H / 2, w];
  };

  const dimMarks = new Map();
  const lineSeg = (m, p, q) => m.push(p[0], p[1], p[2], q[0], q[1], q[2]);
  const solidQuad = (m, kind, ink, shade, a, b, c, d) => { for (const p of [a, b, c, a, c, d]) m.push(p[0], p[1], p[2], ink[0], ink[1], shade, kind, 0); };

  // A machine stood on the ground at c, turned by yaw, in world space. Returns its bounding corners.
  function placeMachine(kit, c, yaw, size) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const v = ([x, y, z]) => [c[0] + (x * cs + z * sn) * size, c[1] + y * size, c[2] + (-x * sn + z * cs) * size];
    for (const q of kit.quads) solidQuad(solids, 4, [0, 0], 0, v(q[0]), v(q[1]), v(q[2]), v(q[3]));
    for (const [p, q] of kit.segs) lineSeg(lines, v(p), v(q));
    const [ex, ey, ez] = kit.extent;
    return ex.flatMap((x) => ey.flatMap((y) => ez.map((z) => v([x, y, z]))));
  }

  // ---- Frame ----
  function frame(dt, state) {
    if (!on && t === 0) return;
    lastState = state;
    if (!tile) return;
    t = reducedMotion() ? (dir > 0 ? 1 : 0) : clamp(t + (dir * dt) / 0.8);
    if (t === 0 && dir < 0) return finishExit();
    frameNo++;
    const e = inOut3(t), fade = Math.min(1, 3 * t), rise = outCubic(clamp((t - 0.35) / 0.65));
    const cRow = scrollY + H / 2, now = performance.now() / 1000;
    // Upload a fresh band every 80 ms, or sooner when the scroll nears the edge of the slack.
    if (on && (performance.now() - lastUpload > 80 || cRow - 3.9 * H < tile.top - 1 || cRow + 1.6 * H > tile.top + tile.rows + 1)) { wanted = true; band.requestPaint(); }
    const cam = camAt(e), P = profile(e, cam), M = matrices(P);
    const rowOf = (a) => cRow - (a - cam.aC), aOf = (row) => cam.aC + (cRow - row);
    const uv = (x, row) => [x / W, (row - tile.top) / tile.rows];
    const x0 = -W / 2;
    const liveHits = [];

    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    // Ground, the same profile run 7 W to each side and 3 H nearer.
    ground.data = [];
    const gx = 7 * W, steps = [];
    for (let a = P.a0 - 3 * H; a < P.a0; a += H / 4) steps.push(a);
    for (let i = 0; i <= SEGS; i++) steps.push(P.a0 + i * P.ds);
    for (let i = 0; i < steps.length - 1; i++) {
      const a = steps[i], b = steps[i + 1];
      for (const [x, s] of [[-gx, a], [gx, a], [gx, b], [-gx, a], [gx, b], [-gx, b]]) ground.push(...bend(P, x, s, -2), x, rowOf(s), s);
    }
    gl.useProgram(gprog.p);
    gl.uniformMatrix4fv(gprog.u.uMVP, false, M.mvp);
    gl.uniform1f(gprog.u.uCell, W / 60); gl.uniform1f(gprog.u.uFade, fade); gl.uniform3fv(gprog.u.uEye, M.eye); gl.uniform1f(gprog.u.uFog, 10 * H);
    gl.uniform1f(gprog.u.uRing, 0.62 * H); gl.uniform1f(gprog.u.uTime, reducedMotion() ? 0 : now); gl.uniform1f(gprog.u.uCentre, 4.2 * H);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.bindVertexArray(ground.vao); gl.drawArrays(gl.TRIANGLES, 0, ground.upload());
    gl.depthMask(true); gl.disable(gl.BLEND);

    // The strip, darkened as it bends up.
    page.data = []; shadows.data = []; solids.data = []; lines.data = []; lineShadows.data = [];
    const shadeAt = (a) => 1 - 0.215 * e * Math.max(Math.sin(thetaAt(P, a)), 0);
    for (let i = 0; i < SEGS; i++) {
      const a = P.a0 + i * P.ds, b = a + P.ds;
      for (const [x, s] of [[0, a], [W, a], [W, b], [0, a], [W, b], [0, b]]) page.push(...bend(P, x0 + x, s), ...uv(x, rowOf(s)), shadeAt(s), 0, rowOf(s));
    }
    // Slabs: each box bends with the strip, its top and walls sampling the page at their own pixels. Lift grows with
    // distance so far boxes stand taller.
    const liftOf = (b) => {
      if (b.Lframe === frameNo) return b.L;
      const far = Math.max(0, cRow - (b.y + b.h / 2)) / H;
      const own = b.button ? 22 : 0.005 * H * (1 + 4 * far) * b.k * 4;
      b.L = ((b.parent ? liftOf(b.parent) : 0) + own) * rise; b.Lframe = frameNo;
      return b.L;
    };
    const inBand = (y, h) => y + h > tile.top && y < tile.top + tile.rows;
    const rowsBetween = (r0, r1) => { const out = [r0]; const aa = aOf(r0), ab = aOf(r1); for (let i = 0; i <= SEGS; i++) { const s = P.a0 + i * P.ds; if (s < aa && s > ab) out.push(rowOf(s)); } out.push(r1); return out.sort((p, q) => p - q); };
    const quadStrip = (fn) => { for (let i = 0; i < fn.length - 1; i++) { const [p0, p1] = fn[i], [q0, q1] = fn[i + 1]; page.push(...p0, ...q0, ...q1, ...p0, ...q1, ...p1); } };
    for (const b of boxes) {
      if (!inBand(b.y, b.h)) continue;
      const L = liftOf(b), base = b.parent ? liftOf(b.parent) : 0;
      if (L - base < 0.3) continue;
      const rs = rowsBetween(b.y, b.y + b.h), xa = x0 + b.x, xb = xa + b.w;
      const v = (x, row, el, shade) => [...bend(P, x, aOf(row), el), ...uv(x - x0, row), shade, 1, row];
      quadStrip(rs.map((row) => [v(xa, row, L, shadeAt(aOf(row))), v(xb, row, L, shadeAt(aOf(row)))]));
      // Walls: the left and near walls face the key light; the right and far walls take 0.73.
      quadStrip(rs.map((row) => [v(xa, row, base, 0.95), v(xa, row, L, 0.95)]));
      quadStrip(rs.map((row) => [v(xb, row, L, 0.73), v(xb, row, base, 0.73)]));
      for (const [row, sh] of [[b.y, 0.73], [b.y + b.h, 0.95]]) page.push(...v(xa, row, base, sh), ...v(xb, row, base, sh), ...v(xb, row, L, sh), ...v(xa, row, base, sh), ...v(xb, row, L, sh), ...v(xa, row, L, sh));
      // A shadow cast right and back, away from the key light.
      const off = L - base;
      if (b.button) {
        // A floating button smears to the right on the strip below it.
        const sx = xa + 0.9 * off, sw = b.w + 2.2 * off, sy = b.y - 4, sh = b.h + 12;
        for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) shadows.push(...bend(P, sx + u * sw, aOf(sy + w * sh), base + 0.5), u, w, 1, 7, 0);
      } else for (const [x, row] of [[xa, b.y], [xb, b.y], [xb, b.y + b.h], [xa, b.y], [xb, b.y + b.h], [xa, b.y + b.h]]) shadows.push(...bend(P, x + off * 0.7, aOf(row - off * 0.6), base + 0.5), 0, 0, 1, 3, 0);
      // Crisp outlines on panels: the top face, and the near edge of the slab under it.
      if (b.el.matches('.panel')) {
        const ol = (x, row, el) => bend(P, x, aOf(row), el);
        for (let i = 0; i < rs.length - 1; i++) { lineSeg(lines, ol(xa, rs[i], L), ol(xa, rs[i + 1], L)); lineSeg(lines, ol(xb, rs[i], L), ol(xb, rs[i + 1], L)); }
        lineSeg(lines, ol(xa, b.y, L), ol(xb, b.y, L)); lineSeg(lines, ol(xa, b.y + b.h, L), ol(xb, b.y + b.h, L));
        lineSeg(lines, ol(xa, b.y + b.h, base), ol(xb, b.y + b.h, base));
        lineSeg(lines, ol(xa, b.y + b.h, base), ol(xa, b.y + b.h, L)); lineSeg(lines, ol(xb, b.y + b.h, base), ol(xb, b.y + b.h, L));
      }
    }
    // Titles stand up on a hinge at their baseline and float 60 px, extruded 34 px per 120 px of type in layers. A click spins
    // each letter around its own axis, one after the next.
    const titleRects = [];
    for (const ti of titles) {
      if (!inBand(ti.y, ti.h)) continue;
      titleRects.push(ti.x / W, (ti.y - tile.top) / tile.rows, (ti.x + ti.w) / W, (ti.y + ti.h - tile.top) / tile.rows);
      const phi = (Math.PI / 2) * rise, hingeRow = ti.y + ti.h - 30, ah = aOf(hingeRow), g = thetaAt(P, ah);
      const T = [0, Math.sin(g), -Math.cos(g)], N = [0, Math.cos(g), Math.sin(g)], hinge = bend(P, 0, ah, 0);
      const depth = (34 * ti.size) / 120, layers = 16;
      const at = (x, row, dz) => {
        const h = hingeRow - row, along = h * Math.cos(phi) + dz * Math.sin(phi), up = h * Math.sin(phi) - dz * Math.cos(phi) + 60 * rise;
        return [x0 + x, hinge[1] + T[1] * along + N[1] * up, hinge[2] + T[2] * along + N[2] * up];
      };
      ti.letters.forEach((l, i) => {
        const w = clamp((now - ti.waveAt - i * 0.045) / 0.55), spin = w > 0 && w < 1 ? inOut3(w) * Math.PI * 2 : 0;
        const cs = Math.cos(spin), sn = Math.sin(spin), cx = l.x + l.w / 2, pad = 3;
        const spun = (x, row, dz) => at(cx + (x - cx) * cs + dz * sn, row, -(x - cx) * sn + dz * cs);
        for (let k = layers; k >= 0; k--) {
          const dz = (k / layers) * depth * rise, shade = k === 0 ? 1 : 0.63 - 0.1 * (k / layers);
          const a = l.x - pad, b = l.x + l.w + pad, c = [[a, ti.y], [b, ti.y], [b, ti.y + ti.h], [a, ti.y], [b, ti.y + ti.h], [a, ti.y + ti.h]];
          for (const [x, row] of c) page.push(...spun(x, row, dz), ...uv(x, row), shade, 2, row);
        }
      });
      // Its blurred shadow on the strip, cast right and back.
      for (const [x, row] of [[ti.x, ti.y], [ti.x + ti.w, ti.y], [ti.x + ti.w, ti.y + ti.h], [ti.x, ti.y], [ti.x + ti.w, ti.y + ti.h], [ti.x, ti.y + ti.h]]) {
        const h = hingeRow - row;
        shadows.push(...bend(P, x0 + x + (h + 80) * 0.9 * rise, ah + (h + 60) * 0.4 * rise, 0.6), ...uv(x, row), 1, 5, 0);
      }
      const cA = at(ti.x, ti.y, 0), cB = at(ti.x + ti.w, ti.y, 0), cC = at(ti.x + ti.w, ti.y + ti.h, 0), cD = at(ti.x, ti.y + ti.h, 0);
      const poly = [cA, cB, cC, cD].map((p) => project(M, p));
      if (poly.every(Boolean)) liveHits.push({ poly, title: ti });
    }
    // Each section's star floats over the strip above its title, with its shadow below. Tethers run from a white hub to dots
    // and small thumbnails.
    const flatQuad = (m, kind, ink, shade, x, row, w, h, el) => {
      const c = (cx, cy) => bend(P, x + cx, aOf(row + cy), el);
      solidQuad(m, kind, ink, shade, c(-w / 2, -h / 2), c(w / 2, -h / 2), c(w / 2, h / 2), c(-w / 2, h / 2));
    };
    const drawStar = (star, hx, hr, scale, E, hubSize) => {
      for (const s of star) {
        const tx = hx + s.dx * scale, tr = hr + s.dy * scale;
        lineSeg(lines, bend(P, hx, aOf(hr), E), bend(P, tx, aOf(tr), E));
        lineSeg(lineShadows, bend(P, hx + E * 0.8, aOf(hr - E * 0.4), 0.8), bend(P, tx + E * 0.8, aOf(tr - E * 0.4), 0.8));
        if (s.thumb) {
          const w = (s.tall ? 22 : 36) * Math.max(scale, 0.6), h = (s.tall ? 30 : 22) * Math.max(scale, 0.6);
          flatQuad(page, 4, [0.95, 0.95], 0.97, tx, tr, w, h, E + 2);
          flatQuad(page, 4, s.ink.slice(0, 2), s.ink[2], tx, tr + h * 0.12, w * 0.7, h * 0.4, E + 3);
          flatQuad(shadows, 3, [0, 0], 1, tx + E * 0.8, tr - E * 0.4, w, h, 0.8);
        } else flatQuad(page, 4, [0.55, 0.62], 1, tx, tr, 6 * Math.max(scale, 0.7), 6 * Math.max(scale, 0.7), E + 1);
      }
      flatQuad(page, 4, [1, 1], 1, hx, hr, hubSize, hubSize, E + 4);
    };
    if (rise > 0.01) {
      for (const sec of sections) {
        const hr = sec.titleY - 150;
        if (sec.data < 0 || !inBand(hr, 1) || aOf(hr) > A1() || aOf(hr) < P.a0) continue;
        sec.hx = x0 + W * 0.62; sec.hr = hr;
        drawStar(stars[sec.data], sec.hx, hr, 1.4, 60 * rise, 16);
      }
      // The hero's graph sits straight on the strip, spilling past the top of the page: a hub per section in a ring around
      // the centre, each with a circle and a numbered label.
      heroHubs = [];
      if (slotBox && aOf(slotBox.y + slotBox.h) < A1()) {
        const cx = x0 + slotBox.x + slotBox.w / 2, cy = slotBox.y + slotBox.h * 0.3, rx = slotBox.w * 0.46, ry = slotBox.h * 0.8;
        stars.forEach((star, i) => {
          const a = (i / stars.length) * Math.PI * 2 + 0.4, hx = cx + Math.cos(a) * rx, hr = cy + Math.sin(a) * ry;
          lineSeg(lines, bend(P, cx, aOf(cy), 1), bend(P, hx, aOf(hr), 1));
          for (let k = 0; k < 40; k++) {
            const ring = (q) => bend(P, hx + Math.cos(q) * 62, aOf(hr + Math.sin(q) * 62), 1);
            lineSeg(lines, ring((k / 40) * Math.PI * 2), ring(((k + 1) / 40) * Math.PI * 2));
          }
          drawStar(star, hx, hr, 0.62, 14 * rise, 8);
          heroHubs.push({ hx, hr, label: `${String(i + 1).padStart(2, '0')} ${sectionData[i].title}` });
        });
      }
    }
    // Props: one wireframe every 2000 px, alternating sides, 0.23 W across, lifted 0.11 H and bobbing.
    for (let row = 1000; row < docH; row += 2000) {
      const a = aOf(row);
      if (a < P.a0 - H || a > A1()) continue;
      const k = Math.round(row / 2000), side = k % 2 ? 1 : -1, shape = shapes[k % shapes.length], size = 0.23 * W;
      const c = bend(P, side * (W / 2 + 0.6 * W), a, 0.11 * H + 0.05 * H * Math.sin(0.6 * now + k));
      const yaw = 0.3 * now + k, tilt = 0.45 + 0.2 * Math.sin(now * 0.4 + k);
      for (const p of shape) {
        const x1 = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), z1 = -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw);
        const y2 = p[1] * Math.cos(tilt) - z1 * Math.sin(tilt), z2 = p[1] * Math.sin(tilt) + z1 * Math.cos(tilt);
        lines.push(c[0] + x1 * size, c[1] + y2 * size, c[2] + z2 * size);
      }
    }
    // Machines stand on the ground on both sides, 1.25 screens into each section.
    const dims = [];
    sections.forEach((sec, si) => {
      const row = sec.y + 1.25 * H * 0.75, a = aOf(row);
      if (a < P.a0 || a > A1() || !fade) return;
      [-1, 1].forEach((side, n) => {
        const size = 0.085 * W, yaw = side * -0.62;
        for (const { kit: name, at } of YARDS[(si + n) % YARDS.length]) {
          const kit = MACHINES[name], ground = a + at[1] * size;
          if (ground < P.a0 || ground > A1()) continue;
          const c = bend(P, side * (W / 2 + 0.06 * W + at[0] * size), ground);
          const corners = placeMachine(kit, c, yaw, size);
          dims.push({ key: `${si}:${side}:${name}`, c, top: [c[0], c[1] + kit.h * size, c[2]], label: kit.label, side, corners, edge: bend(P, side * W / 2, ground) });
        }
      });
    });

    // Draw: page, then blended shadows, then machine solids, then lines.
    gl.useProgram(prog.p);
    gl.uniformMatrix4fv(prog.u.uMVP, false, M.mvp);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(prog.u.uTex, 0);
    // Under the flat state sits the fixed graph layer. Its pixels carry into the strip and fade out as the void fades in, so
    // the swap does not pop.
    const backMix = 1 - fade;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, backTex); gl.uniform1i(prog.u.uBack, 1);
    if (backMix > 0 && graphCanvas.width) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, graphCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.activeTexture(gl.TEXTURE0);
    const fr = state.frame;
    gl.uniform1f(prog.u.uBackMix, backMix); gl.uniform2f(prog.u.uRes, glCanvas.width, glCanvas.height);
    gl.uniform4f(prog.u.uFrame, fr.x / W, fr.y / H, (fr.x + fr.w) / W, (fr.y + fr.h) / H);
    gl.uniform1f(prog.u.uDocH, docH); gl.uniform1f(prog.u.uRise, rise); gl.uniform1f(prog.u.uFade, fade);
    // Each section keeps its own colour along the strip, so the fill changes where the section starts.
    const bands = [...hexRgb(sectionData[0].color), 0];
    for (const sec of sections) if (sec.data >= 0) bands.push(...hexRgb(sectionData[sec.data].color), sec.y);
    gl.uniform4fv(prog.u.uBands, new Float32Array(bands.slice(0, 40))); gl.uniform1i(prog.u.uNB, Math.min(10, bands.length / 4));
    gl.uniform1i(prog.u.uNT, Math.min(16, titleRects.length / 4));
    if (titleRects.length) gl.uniform4fv(prog.u.uTitles, new Float32Array(titleRects.slice(0, 64)));
    gl.bindVertexArray(page.vao); gl.drawArrays(gl.TRIANGLES, 0, page.upload());
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -4);
    gl.bindVertexArray(shadows.vao); gl.drawArrays(gl.TRIANGLES, 0, shadows.upload());
    gl.polygonOffset(1, 2);
    gl.bindVertexArray(solids.vao); gl.drawArrays(gl.TRIANGLES, 0, solids.upload());
    gl.disable(gl.POLYGON_OFFSET_FILL);

    gl.useProgram(lprog.p);
    gl.uniformMatrix4fv(lprog.u.uMVP, false, M.mvp);
    const shA = 0.3 * rise;
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4f(lprog.u.uColor, 0, 0, 0.03, shA);
    gl.bindVertexArray(lineShadows.vao); gl.drawArrays(gl.LINES, 0, lineShadows.upload());
    gl.uniform4f(lprog.u.uColor, 1, 1, 1, 0.8 * fade);
    gl.bindVertexArray(lines.vao); gl.drawArrays(gl.LINES, 0, lines.upload());
    gl.disable(gl.BLEND);

    // Interactive targets: page links and buttons at their raised position.
    for (const c of clickables) {
      if (!inBand(c.y, c.h)) continue;
      const box = boxes.find((b) => b.el === c.el), L = box ? liftOf(box) : 0, xa = x0 + c.x;
      const poly = [[xa, c.y], [xa + c.w, c.y], [xa + c.w, c.y + c.h], [xa, c.y + c.h]].map(([x, row]) => project(M, bend(P, x, aOf(row), L)));
      if (poly.every(Boolean)) liveHits.push({ poly, el: c.el });
    }
    hits = liveHits;
    drawOverlay(P, M, { fade, rise, cRow, aOf, liftOf, now, dims });
  }

  // ---- Overlay: rulers, section names, formulas, card labels and callouts, wires from the side nav ----
  function drawOverlay(P, M, { fade, rise, cRow, aOf, liftOf, now, dims }) {
    const c = octx;
    c.clearRect(0, 0, W, H);
    if (fade <= 0) return;
    const SANS = '"Inter Tight", system-ui, sans-serif', MONO = '"JetBrains Mono", monospace';
    const proj = (x, row, el = 0) => project(M, bend(P, x, aOf(row), el));
    const scaleAt = (x, row) => { const p = proj(x, row), q = proj(x + 10, row); return p && q ? Math.hypot(q[0] - p[0], q[1] - p[1]) / 10 : 0; };
    const visible = (row) => { const a = aOf(row); return a > P.a0 && a < A1(); };
    const seg = (p, q) => { if (p && q) { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); } };
    const text = (s, x, row, px, align, alpha, { el = 0, font = MONO, weight = 300, min = 0.75, max = 1.5, dx = 0, dy = 0 } = {}) => {
      const p = proj(x, row, el), k = clamp(scaleAt(x, row), min, max);
      if (!p) return;
      c.globalAlpha = alpha * fade; c.font = `${weight} ${px * k}px ${font}`; c.textAlign = align; c.fillText(s, p[0] + dx, p[1] + dy);
    };
    c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 1; c.textBaseline = 'middle';
    // Rulers: a tick every 100 px down both edges, longer every 500 with the page offset beside it.
    c.globalAlpha = 0.45 * fade; c.beginPath();
    const r0 = Math.max(0, Math.ceil((cRow - 4.4 * H) / 100) * 100);
    for (let row = r0; row < Math.min(docH, cRow + 1.4 * H); row += 100) {
      if (!visible(row)) continue;
      const long = row % 500 === 0 ? 10 : 5;
      for (const s of [-1, 1]) seg(proj(s * W / 2, row), proj(s * (W / 2 + long), row));
    }
    c.stroke();
    for (let row = Math.ceil(r0 / 500) * 500; row < Math.min(docH, cRow + 1.4 * H); row += 500) {
      if (!visible(row) || sections.some((s) => Math.abs(s.titleY - row) < 70)) continue;
      text(String(row), -W / 2 - 18, row, 11, 'right', 0.5, { font: SANS, weight: 400 }); text(String(row), W / 2 + 18, row, 11, 'left', 0.5, { font: SANS, weight: 400 });
    }
    // Section names sit at their title's row just outside the rulers, joined by a tick.
    for (const s of sections) {
      if (!visible(s.titleY)) continue;
      c.globalAlpha = 0.6 * fade; c.beginPath();
      for (const d of [-1, 1]) seg(proj(d * W / 2, s.titleY), proj(d * (W / 2 + 12), s.titleY));
      c.stroke();
      text(s.title, -W / 2 - 18, s.titleY, 13, 'right', 0.72, { font: SANS, weight: 400 }); text(s.title, W / 2 + 18, s.titleY, 13, 'left', 0.72, { font: SANS, weight: 400 });
    }
    // Formulas: a 150 px plot 110 px out from the edge, the formula above and φ below.
    for (let row = 700, k = 0; row < docH; row += 700, k++) {
      // A machine's height covers the rows beyond it on screen, so the gap runs further that way.
      if (!visible(row) || sections.some((s) => row > s.y + 0.94 * H - 900 && row < s.y + 0.94 * H + 350)) continue;
      const side = k % 2 ? 1 : -1, [label, f] = FORMULAS[k % FORMULAS.length], phi = (cRow / 240) % (Math.PI * 2), xs = side * (W / 2 + 130);
      c.globalAlpha = 0.65 * fade; c.beginPath();
      let prev = null;
      for (let i = 0; i <= 32; i++) { const s = i / 32, p = proj(xs + side * s * 170, row - f(s, phi) * 22); if (prev && p) { c.moveTo(prev[0], prev[1]); c.lineTo(p[0], p[1]); } prev = p; }
      c.stroke();
      text(label, xs + side * 85, row - 38, 12, 'center', 0.75, { max: 1.7 }); text(`φ ${phi.toFixed(2)}`, xs + side * 85, row + 38, 10, 'center', 0.55, { max: 1.7 });
    }
    // Machines carry a height line and a label in metres, beside the machine and clear of the others, the strip, and the nav.
    // A line with no clear side fades out.
    const screenBox = (pts) => { const q = pts.map((p) => project(M, p)); return q.every(Boolean) ? { l: Math.min(...q.map((p) => p[0])), r: Math.max(...q.map((p) => p[0])), t: Math.min(...q.map((p) => p[1])), b: Math.max(...q.map((p) => p[1])) } : null; };
    const overlaps = (u, v) => u.l < v.r && v.l < u.r && u.t < v.b && v.t < u.b;
    const placed = dims.map((d) => ({ d, box: screenBox(d.corners), a: project(M, d.c), b: project(M, d.top), e: project(M, d.edge) })).filter((m) => m.box && m.a && m.b && m.e);
    const taken = [{ l: 0, r: 150, t: 0.36 * H, b: 0.6 * H }, ...placed.map((m) => m.box)];
    placed.sort((m, n) => n.b[1] - n.a[1] - (m.b[1] - m.a[1]));
    const seen = new Set();
    for (const { d, box, a, b, e } of placed) {
      const size = clamp(13000 / a[2], 9, 15), textW = size * 2.6, t = Math.min(a[1], b[1]), bot = Math.max(a[1], b[1]);
      const shape = (dir) => {
        const x = dir > 0 ? box.r + 10 : box.l - 10;
        return { x, rect: dir > 0 ? { l: x - 4, r: x + 8 + textW, t, b: bot } : { l: x - 8 - textW, r: x + 4, t, b: bot } };
      };
      const clear = (dir) => {
        const { rect } = shape(dir);
        return rect.l > 0 && rect.r < W && (d.side > 0 ? rect.l > e[0] : rect.r < e[0]) && !taken.some((o) => o !== box && overlaps(rect, o));
      };
      const mark = dimMarks.get(d.key) ?? { dir: d.side, alpha: 0 };
      const dir = [mark.dir, -mark.dir].find(clear);
      if (dir && mark.alpha < 0.02) mark.dir = dir;
      const on = dir === mark.dir;
      mark.alpha = lerp(mark.alpha, on ? 1 : 0, 0.15);
      dimMarks.set(d.key, mark); seen.add(d.key);
      if (on) taken.push(shape(mark.dir).rect);
      if (mark.alpha < 0.02) continue;
      const { x } = shape(mark.dir);
      c.globalAlpha = 0.7 * fade * mark.alpha; c.beginPath(); seg([x, a[1]], [x, b[1]]); seg([x - 3, a[1]], [x + 3, a[1]]); seg([x - 3, b[1]], [x + 3, b[1]]); c.stroke();
      c.font = `500 ${size}px ${SANS}`; c.textAlign = mark.dir > 0 ? 'left' : 'right'; c.globalAlpha = 0.9 * fade * mark.alpha;
      c.fillText(d.label, x + mark.dir * 6, (a[1] + b[1]) / 2);
    }
    for (const key of dimMarks.keys()) if (!seen.has(key)) dimMarks.delete(key);
    for (const h of heroHubs) text(h.label, h.hx, h.hr + 78, 10, 'center', 0.85, { max: 1.4, min: 0.6 });
    // Each hub's name sits beside its square in the star.
    for (const s of sections) {
      if (s.hr === undefined || !visible(s.hr)) continue;
      text(s.title, s.hx - 16, s.hr, 12, 'right', 0.95, { el: 64 * rise, max: 1.4 });
      const n = sectionData[s.data]?.n;
      if (n) text(String(n), s.hx + 12, s.hr - 6, 9, 'left', 0.6, { el: 64 * rise, max: 1.4 });
    }
    // Panels: a bold label off the top right corner with a leader and underline, a Δx line under the slab, and an axis triad
    // at its near corner, z rising to the slab top with an arc for θ.
    for (const { box: b, label } of panels) {
      if (!visible(b.y) && !visible(b.y + b.h)) continue;
      const L = liftOf(b), xa = -W / 2 + b.x, xb = xa + b.w, ye = b.y + b.h;
      if (visible(b.y)) {
        const k = clamp(scaleAt(xb, b.y), 0.55, 1.6), corner = proj(xb, b.y, L);
        if (corner) {
          const px = 14.5 * k * rise || 1, knee = [corner[0] + 26 * k, corner[1] - 24 * k];
          c.font = `600 ${px}px ${SANS}`;
          const w = c.measureText(label).width + 2;
          c.globalAlpha = 0.95 * fade * rise; c.beginPath(); c.moveTo(corner[0], corner[1]); c.lineTo(knee[0], knee[1]); c.lineTo(knee[0] + w, knee[1]); c.stroke();
          c.beginPath(); c.arc(corner[0], corner[1], 2.6, 0, Math.PI * 2); c.stroke();
          c.textAlign = 'left'; c.fillText(label, knee[0] + 1, knee[1] - px * 0.62);
        }
      }
      if (visible(ye)) {
        c.globalAlpha = 0.72 * fade * rise; c.beginPath();
        const yb = ye + 22;
        seg(proj(xa, yb), proj(xb, yb)); seg(proj(xa, yb - 5), proj(xa, yb + 5)); seg(proj(xb, yb - 5), proj(xb, yb + 5));
        const o = [xb + 16, ye];
        seg(proj(...o), proj(o[0] + 72, o[1])); seg(proj(...o), proj(o[0], o[1] - 110)); seg(proj(...o), proj(o[0], o[1], L + 24));
        c.stroke();
        c.beginPath();
        let prev = null;
        for (let i = 0; i <= 12; i++) { const a = (i / 12) * 0.9, p = proj(o[0] + Math.cos(a) * 44, o[1] - Math.sin(a) * 44); if (prev && p) { c.moveTo(prev[0], prev[1]); c.lineTo(p[0], p[1]); } prev = p; }
        c.stroke();
        text('Δx', (xa + xb) / 2, yb + 13, 10, 'center', 0.7 * rise, { max: 1.5 });
        text('x(t)', o[0] + 84, o[1], 9, 'left', 0.65 * rise); text('y(t)', o[0], o[1] - 122, 9, 'center', 0.65 * rise); text('z(t)', o[0] + 8, o[1], 9, 'left', 0.65 * rise, { el: L + 24 });
        text(`θ ${(51 + 6 * Math.sin(cRow / 300)).toFixed(0)}°`, o[0] + 50, o[1] - 24, 8, 'left', 0.55 * rise);
      }
    }
    // Wires: from the current side-nav dot to each card of that section, the head growing over 0.32 s and fading to a dot.
    const link = sideLinks.find((a) => a.getAttribute('aria-current') === 'true');
    const id = link?.getAttribute('href')?.slice(1) ?? null;
    if (id !== wire.id) wire = { id, t0: now };
    const grow = outCubic(clamp((now - wire.t0) / 0.32)) * rise;
    if (link && grow > 0) {
      const lr = link.getBoundingClientRect(), s0 = [lr.right - 3, lr.top + lr.height / 2];
      for (const { box: b, sec } of cards) {
        if (sec !== id || !visible(b.y)) continue;
        const p3 = proj(-W / 2 + b.x - 8, b.y + 8, liftOf(b));
        if (!p3) continue;
        const mx = s0[0] + (p3[0] - s0[0]) * 0.55, pts = [];
        for (let i = 0; i <= 24; i++) {
          const u = (i / 24) * grow, m = 1 - u;
          pts.push([m ** 3 * s0[0] + 3 * m * m * u * mx + 3 * m * u * u * mx + u ** 3 * p3[0], m ** 3 * s0[1] + 3 * m * m * u * s0[1] + 3 * m * u * u * p3[1] + u ** 3 * p3[1]]);
        }
        c.globalAlpha = 0.75 * fade; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke();
        const head = pts.at(-1); c.globalAlpha = 0.95 * fade; c.beginPath(); c.arc(head[0], head[1], 2.4, 0, Math.PI * 2); c.fill();
      }
    }
    c.globalAlpha = 1;
  }

  // ---- Pointer: real clicks reach links and buttons at their 3D position, and a title click spins its letters ----
  const inside = (poly, x, y) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  const hitAt = (x, y) => { for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i].poly, x, y)) return hits[i]; return null; };
  const uiTarget = (e) => e.target.closest?.('.bar, .side, .depth-dock');
  addEventListener('pointermove', (e) => {
    if (!on) return;
    const h = uiTarget(e) ? null : hitAt(e.clientX, e.clientY);
    document.documentElement.style.cursor = h?.el ? 'pointer' : '';
  }, { passive: true });
  addEventListener('click', (e) => {
    if (!on || !e.isTrusted || uiTarget(e)) return;
    const h = hitAt(e.clientX, e.clientY);
    if (h?.title) h.title.waveAt = performance.now() / 1000;
    else if (h?.el) h.el.click();
  });

  // ---- Enter and exit ----
  // The swap happens on the click. The band's paint fires in the same rendering step and draws the first 3D frame, so nothing
  // waits. (Awaiting that paint inside a view transition deadlocks: rendering is paused until the callback resolves.)
  function enter() {
    if (on) return;
    on = true; dir = 1; tile = null;
    docH = host.offsetHeight;
    host.style.height = `${docH}px`;
    shadow.replaceChildren(band);
    document.documentElement.toggleAttribute('data-depth', true);
    wanted = true; band.requestPaint();
    onChange.changed(true);
  }
  function exit() { if (on) { on = false; dir = -1; document.documentElement.style.cursor = ''; onChange.changed(false); } }
  function finishExit() {
    shadow.replaceChildren(document.createElement('slot'));
    host.style.height = '';
    document.documentElement.toggleAttribute('data-depth', false);
    octx.clearRect(0, 0, W, H);
    tile = null; dir = 0; hits = [];
    onChange.settled();
  }

  return { enter, exit, toggle: () => (on ? exit() : enter()), frame, get on() { return on; }, get active() { return on || t > 0; } };
}
