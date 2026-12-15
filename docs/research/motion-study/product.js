import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const COLORWAYS = [
  { name: 'Bone', body: '#e8e2d6', accent: '#2a4fd0' },
  { name: 'Rose', body: '#f1c6d2', accent: '#8f1d45' },
  { name: 'Ochre', body: '#e7c58a', accent: '#4f3300' },
];
const lerp = (a, b, t) => a + (b - a) * t;

// Each product is a group of part_* groups that slide along their own direction when exploded, and anchor_* empties that
// pin a data label to the part that owns it, the same split the measured page's glTF used.
export function createProduct(card, { reduced }) {
  const canvas = card.querySelector('canvas');
  const labelsEl = card.querySelector('.product-labels');
  const wiresEl = card.querySelector('.product-wires');
  const nameEl = card.querySelector('.product-name');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.8, 8);
  camera.lookAt(0, 0, 0);
  const key = new THREE.DirectionalLight('#ffffff', 1.4);
  key.position.set(3, 5, 4);
  scene.add(key);

  const mats = {
    body: new THREE.MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 }),
    accent: new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#dcdce2', metalness: 1, roughness: 0.18 }),
    dark: new THREE.MeshStandardMaterial({ color: '#1a1a1f', roughness: 0.55 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#0b0d12', roughness: 0.04, clearcoat: 1 }),
    glow: new THREE.MeshStandardMaterial({ color: '#fff6dc', emissive: '#ffd98a', emissiveIntensity: 1.4 }),
  };
  mats.bodyInside = mats.body.clone();
  mats.bodyInside.side = THREE.DoubleSide;

  const mesh = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos); m.rotation.set(...rot);
    return m;
  };

  function build(name, spec) {
    const root = new THREE.Group();
    const parts = [], anchors = [];
    for (const [part, dir, meshes, field, at] of spec) {
      const g = new THREE.Group();
      g.name = `part_${part}`;
      meshes.forEach((m) => g.add(m));
      root.add(g);
      parts.push({ g, dir: new THREE.Vector3(...dir) });
      if (field) {
        const o = new THREE.Object3D();
        o.name = `anchor_${field[0]}`;
        o.position.set(...at);
        g.add(o);
        anchors.push({ o, text: `${field[0]} · ${field[1]}` });
      }
    }
    return { name, root, parts, anchors };
  }

  const R = Math.PI / 2;
  const products = [
    build('page-record · observe', [
      ['body', [0, 0, 0], [mesh(new RoundedBoxGeometry(2.4, 1.5, 1, 6, 0.18), mats.body)], ['kind', 'observe'], [-1.1, 0.5, 0.5]],
      ['lens', [0, 0, 1.6], [mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.55, 48), mats.chrome, [0.15, -0.05, 0.76], [R, 0, 0]), mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 48), mats.glass, [0.15, -0.05, 1.05], [R, 0, 0])], ['cache', 'none'], [0.15, -0.05, 1.06]],
      ['film', [0, 0, -1.5], [mesh(new RoundedBoxGeometry(2, 1.2, 0.12, 4, 0.05), mats.dark, [0, 0, -0.56])], ['tests', 'literal'], [0, 0.3, -0.62]],
      ['cells', [0, -1.4, 0], [mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 24), mats.accent, [-0.45, -0.45, 0], [0, 0, R]), mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 24), mats.accent, [0.5, -0.45, 0], [0, 0, R])], ['cost', '$0'], [0.5, -0.45, 0]],
      ['flash', [0, 1.3, 0], [mesh(new RoundedBoxGeometry(0.6, 0.3, 0.5, 4, 0.06), mats.accent, [-0.75, 0.86, 0])]],
      ['shutter', [0.4, 1.4, 0], [mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 32), mats.chrome, [0.85, 0.83, 0.1])], ['guard', 'none'], [0.85, 0.92, 0.1]],
    ]),
    build('digest · model', [
      ['base', [0, -0.9, 0], [mesh(new THREE.CylinderGeometry(1, 1.05, 0.25, 64), mats.body, [0, -1.2, 0])], ['kind', 'model'], [1, -1.2, 0]],
      ['grille', [0, 0, 0], [mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.8, 64), mats.dark, [0, -0.15, 0])], ['cost', 'budget'], [0.95, -0.15, 0]],
      ['band', [0, 0.5, 0], [mesh(new THREE.TorusGeometry(0.97, 0.06, 16, 64), mats.accent, [0, 0.75, 0], [R, 0, 0])], ['tests', 'schema'], [-0.97, 0.75, 0]],
      ['cap', [0, 1.1, 0], [mesh(new THREE.CylinderGeometry(0.98, 0.95, 0.25, 64), mats.body, [0, 0.95, 0])], ['cache', 'by input'], [0, 1.08, 0.9]],
      ['knob', [0, 1.9, 0], [mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 32), mats.chrome, [0, 1.15, 0])], ['guard', 'none'], [0, 1.25, 0]],
    ]),
    build('publish · act', [
      ['base', [0, -0.8, 0], [mesh(new THREE.CylinderGeometry(0.9, 1, 0.18, 64), mats.body, [0, -1.3, 0])], ['kind', 'act'], [0.95, -1.3, 0]],
      ['stem', [0, 0, 0], [mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.6, 24), mats.chrome, [0, -0.45, 0])], ['tests', 'dry run'], [0.1, -0.5, 0]],
      ['bulb', [0, 0.6, 0], [mesh(new THREE.SphereGeometry(0.32, 32, 16), mats.glow, [0, 0.45, 0])], ['cost', 'per call'], [0, 0.45, 0.32]],
      ['cap', [0, 1.6, 0], [mesh(new THREE.SphereGeometry(1.2, 64, 32, 0, Math.PI * 2, 0, R), mats.bodyInside, [0, 0.3, 0]), mesh(new THREE.TorusGeometry(1.2, 0.05, 12, 64), mats.accent, [0, 0.3, 0], [R, 0, 0])], ['guard', 'confirm'], [0, 1.5, 0]],
    ]),
  ];

  const st = { idx: 0, rotY: -0.5, spin: 0, explode: 0, data: 0, mode: 'parts', hover: false, intro: 1, drag: null, w: 1, h: 1 };
  let labels = [];

  function show(i) {
    scene.remove(products[st.idx].root);
    st.idx = i;
    scene.add(products[i].root);
    st.intro = 1;
    nameEl.textContent = products[i].name;
    labelsEl.replaceChildren(...products[i].anchors.map((a) => Object.assign(document.createElement('span'), { textContent: a.text })));
    labels = [...labelsEl.children];
    wiresEl.innerHTML = products[i].anchors.map(() => '<line/><circle r="2.5"/>').join('');
  }

  function colorway(i) {
    mats.body.color.set(COLORWAYS[i].body);
    mats.bodyInside.color.set(COLORWAYS[i].body);
    mats.accent.color.set(COLORWAYS[i].accent);
    card.querySelectorAll('.swatches button').forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  }

  const swatches = card.querySelector('.swatches');
  COLORWAYS.forEach((c, i) => {
    const b = Object.assign(document.createElement('button'), { title: c.name, ariaLabel: c.name });
    b.style.setProperty('--c', c.accent);
    b.addEventListener('click', (e) => { e.stopPropagation(); colorway(i); });
    swatches.append(b);
  });
  card.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    st.mode = b.dataset.mode;
    card.querySelectorAll('.modes button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));

  card.addEventListener('pointerenter', () => { st.hover = true; });
  card.addEventListener('pointerleave', () => { st.hover = false; });
  card.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    st.drag = { x: e.clientX, travel: 0 };
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', (e) => {
    if (!st.drag) return;
    const dx = e.clientX - st.drag.x;
    st.drag.x = e.clientX; st.drag.travel += Math.abs(dx);
    st.rotY += dx * 0.012; st.spin = dx * 0.012;
  });
  card.addEventListener('pointerup', () => {
    if (st.drag && st.drag.travel < 5) show((st.idx + 1) % products.length);
    st.drag = null;
  });

  const box = canvas.parentElement;
  new ResizeObserver(() => {
    st.w = box.clientWidth; st.h = box.clientHeight;
    renderer.setSize(st.w, st.h, false);
    camera.aspect = st.w / st.h;
    camera.updateProjectionMatrix();
  }).observe(box);

  const v = new THREE.Vector3();
  function frame(dt) {
    if (!st.w || !st.h) return;
    const p = products[st.idx];
    if (!st.drag) { st.rotY += st.spin; st.spin *= 0.94; if (!reduced) st.rotY += dt * 0.3; }
    const goal = st.mode === 'data' ? 0.6 : st.hover ? 1 : 0;
    st.explode = lerp(st.explode, goal, Math.min(1, dt * 6));
    st.data = lerp(st.data, st.mode === 'data' ? 1 : 0, Math.min(1, dt * 6));
    st.intro *= Math.exp(-dt * 5);
    for (const part of p.parts) part.g.position.copy(part.dir).multiplyScalar(st.explode * 0.5);
    p.root.rotation.set(0.12, st.rotY + st.intro * 1.6, 0);
    p.root.scale.setScalar(0.5 * (1 - st.intro * 0.35));
    renderer.render(scene, camera);

    const lines = wiresEl.querySelectorAll('line'), dots = wiresEl.querySelectorAll('circle');
    p.anchors.forEach((a, i) => {
      a.o.getWorldPosition(v).project(camera);
      const x = (v.x * 0.5 + 0.5) * st.w, y = (-v.y * 0.5 + 0.5) * st.h;
      const ox = x - st.w / 2, oy = y - st.h / 2, len = Math.hypot(ox, oy) || 1;
      const lx = x + (ox / len) * 34, ly = y + (oy / len) * 30;
      labels[i].style.transform = `translate(${lx}px, ${ly}px) translate(${ox < 0 ? '-100%' : '0'}, -50%)`;
      labels[i].style.opacity = st.data;
      Object.entries({ x1: x, y1: y, x2: lx, y2: ly }).forEach(([k, n]) => lines[i].setAttribute(k, n));
      lines[i].style.opacity = st.data;
      dots[i].setAttribute('cx', x); dots[i].setAttribute('cy', y);
      dots[i].style.opacity = st.data;
    });
  }

  colorway(0);
  scene.add(products[0].root);
  show(0);
  return { frame };
}
