// A small tool factory drawn as black solids with white edges: a parts cabinet, a press, a robot arm, a conveyor, crates, and
// a drum. Each machine is built once in local units, y up from the ground, as quads to fill and segments to stroke.

const TAU = Math.PI * 2;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];

const STROKES = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.4], [0.8, 0.4]]],
  I: [[[0.5, 0], [0.5, 1]]],
  K: [[[0, 0], [0, 1]], [[1, 1], [0, 0.45], [1, 0]]],
  M: [[[0, 0], [0, 1], [0.5, 0.4], [1, 1], [1, 0]]],
  O: [[[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]],
  S: [[[1, 1], [0, 1], [0, 0.5], [1, 0.5], [1, 0], [0, 0]]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
};

function draw(label, h, build) {
  const quads = [], segs = [];
  const seg = (p, q) => segs.push([p, q]);
  const shape = {
    // A box at centre c along three axes.
    box(c, s, u = X, v = Y, w = Z) {
      const at = (a, b, d) => add(add(add(c, u, (a * s[0]) / 2), v, (b * s[1]) / 2), w, (d * s[2]) / 2);
      const P = [at(-1, -1, -1), at(1, -1, -1), at(1, 1, -1), at(-1, 1, -1), at(-1, -1, 1), at(1, -1, 1), at(1, 1, 1), at(-1, 1, 1)];
      for (const [a, b, e, f] of [[4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3], [5, 1, 2, 6], [7, 6, 2, 3], [0, 1, 5, 4]]) quads.push([P[a], P[b], P[e], P[f]]);
      for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) seg(P[a], P[b]);
    },
    // A beam between two points in the machine's xy plane.
    link(p, q, width, depth) {
      const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), u = [dx / len, dy / len, 0], v = [-dy / len, dx / len, 0];
      shape.box([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2] ?? 0], [len, width, depth], u, v, Z);
    },
    // A cylinder or cone from base c along an axis, with extra rings at the given fractions of its length.
    cyl(c, r, len, axis = Y, { top = r, ribs = [] } = {}) {
      const n = 16, e1 = axis === Y ? X : Y, e2 = axis === Z ? X : Z;
      const ring = (t, rad) => Array.from({ length: n }, (_, i) => add(add(add(c, axis, t * len), e1, rad * Math.cos((i / n) * TAU)), e2, rad * Math.sin((i / n) * TAU)));
      const low = ring(0, r), high = ring(1, top);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        quads.push([low[i], low[j], high[j], high[i]]);
        quads.push([high[0], high[i], high[j], high[j]], [low[0], low[j], low[i], low[i]]);
        seg(low[i], low[j]); seg(high[i], high[j]);
        if (i % 4 === 0) seg(low[i], high[i]);
      }
      for (const t of ribs) {
        const rib = ring(t, r + (top - r) * t);
        rib.forEach((p, i) => seg(p, rib[(i + 1) % n]));
      }
    },
    // An outline on a face, from a corner along two edges.
    rect(o, u, v) {
      const b = add(o, u), c = add(b, v), d = add(o, v);
      seg(o, b); seg(b, c); seg(c, d); seg(d, o);
    },
    // Stroked capitals on a face, left to right along u with height along v.
    text(o, word, u, v, gap = 0.3) {
      [...word].forEach((ch, i) => {
        const start = add(o, u, i * (1 + gap));
        for (const stroke of STROKES[ch]) stroke.slice(1).forEach((p, k) => {
          const pt = ([a, b]) => add(add(start, u, a), v, b);
          seg(pt(stroke[k]), pt(p));
        });
      });
    },
  };
  build(shape);
  // The local bounding box, so its height line can stand clear of it.
  const all = segs.flat(), extent = [0, 1, 2].map((k) => [Math.min(...all.map((p) => p[k])), Math.max(...all.map((p) => p[k]))]);
  return { label, h, extent, quads, segs };
}

export const MACHINES = {
  cabinet: draw('1.8 m', 2.42, ({ box, rect, text, cyl }) => {
    box([0, 0.06, 0], [1.3, 0.12, 0.9]);
    box([0, 1.2, 0], [1.16, 2.16, 0.76]);
    box([0, 2.33, 0], [1.28, 0.14, 0.88]);
    const face = 0.385;
    rect([-0.5, 1.92, face], [1, 0, 0], [0, 0.3, 0]);
    text([-0.37, 1.97, face], 'ATOMS', [0.12, 0, 0], [0, 0.2, 0]);
    for (let col = 0; col < 3; col++) for (let row = 0; row < 7; row++) {
      const x = -0.53 + col * 0.36, y = 0.22 + row * 0.235;
      rect([x, y, face], [0.34, 0, 0], [0, 0.21, 0]);
      rect([x + 0.11, y + 0.08, face], [0.12, 0, 0], [0, 0.04, 0]);
    }
    for (let k = 0; k < 4; k++) box([0.585, 0.5 + k * 0.5, 0], [0.03, 0.34, 0.5]);
    cyl([0, 2.4, 0.2], 0.06, 0.1);
    cyl([-0.32, 2.4, 0], 0.09, 0.06);
  }),
  press: draw('2.1 m', 2.75, ({ box, cyl, rect, link }) => {
    box([0, 0.08, 0], [1.6, 0.16, 1.0]);
    box([0, 0.26, 0], [1.1, 0.2, 0.8]);
    box([0, 0.42, 0], [0.7, 0.12, 0.56]);
    for (const x of [-0.6, 0.6]) {
      cyl([x, 0.16, -0.26], 0.07, 2.02);
      cyl([x, 0.16, 0.26], 0.07, 2.02);
      cyl([x, 1.5, -0.26], 0.1, 0.1);
      cyl([x, 1.5, 0.26], 0.1, 0.1);
    }
    box([0, 2.28, 0], [1.56, 0.34, 0.86]);
    box([0, 1.55, 0], [1.42, 0.18, 0.82]);
    cyl([0, 2.45, 0], 0.26, 0.3, Y, { top: 0.2, ribs: [0.33, 0.66] });
    cyl([0, 0.98, 0], 0.13, 0.48);
    box([0, 0.87, 0], [0.62, 0.2, 0.46]);
    rect([-0.26, 0.8, 0.232], [0.52, 0, 0], [0, 0.14, 0]);
    link([0.8, 1.2, 0.5], [1.15, 1.45, 0.5], 0.05, 0.05);
    box([1.28, 1.48, 0.5], [0.3, 0.44, 0.14]);
    rect([1.17, 1.54, 0.572], [0.22, 0, 0], [0, 0.14, 0]);
    for (const x of [1.21, 1.28, 1.35]) cyl([x, 1.36, 0.57], 0.024, 0.03, Z);
    box([-1.05, 0.05, 0.42], [0.36, 0.1, 0.5]);
  }),
  arm: draw('1.4 m', 1.9, ({ box, cyl, link }) => {
    box([0, 0.05, 0], [0.86, 0.1, 0.86]);
    for (const [x, z] of [[-0.34, -0.34], [0.34, -0.34], [-0.34, 0.34], [0.34, 0.34]]) cyl([x, 0.1, z], 0.04, 0.03);
    cyl([0, 0.1, 0], 0.27, 0.34, Y, { top: 0.22, ribs: [0.5] });
    cyl([0, 0.44, 0], 0.26, 0.12);
    cyl([0, 0.72, -0.18], 0.17, 0.36, Z, { ribs: [0.5] });
    link([0, 0.72], [-0.34, 1.42], 0.2, 0.2);
    cyl([-0.34, 1.42, -0.14], 0.13, 0.28, Z);
    link([-0.34, 1.42], [0.42, 1.68], 0.15, 0.16);
    cyl([0.42, 1.68, -0.1], 0.1, 0.2, Z);
    link([0.42, 1.68], [0.68, 1.34], 0.1, 0.12);
    box([0.73, 1.28, 0], [0.26, 0.05, 0.22]);
    for (const z of [-0.08, 0.08]) link([0.74, 1.27, z], [0.82, 1.08, z], 0.03, 0.03);
    box([0.84, 0.94, 0], [0.22, 0.22, 0.22]);
  }),
  conveyor: draw('0.9 m', 1.2, ({ box, cyl, rect, text }) => {
    box([0, 0.72, 0], [2.3, 0.08, 0.72]);
    for (const x of [-1, 0, 1]) for (const z of [-0.3, 0.3]) box([x, 0.34, z], [0.07, 0.68, 0.07]);
    box([0, 0.26, 0], [2.08, 0.04, 0.68]);
    for (let k = 0; k < 11; k++) cyl([-1.1 + k * 0.22, 0.81, -0.34], 0.05, 0.68, Z);
    box([-0.62, 1.06, 0], [0.42, 0.38, 0.46]);
    rect([-0.74, 0.98, 0.232], [0.24, 0, 0], [0, 0.22, 0]);
    text([-0.71, 1.02, 0.232], 'KIT', [0.05, 0, 0], [0, 0.14, 0]);
    box([0.42, 1.02, 0], [0.32, 0.3, 0.38]);
    box([1.28, 0.42, 0.5], [0.22, 0.84, 0.18]);
    rect([1.2, 0.56, 0.592], [0.16, 0, 0], [0, 0.18, 0]);
  }),
  crate: draw('0.5 m', 0.62, ({ box, rect }) => {
    box([0, 0.31, 0], [0.74, 0.62, 0.62]);
    for (const y of [0.06, 0.26, 0.46]) rect([-0.37, y, 0.31], [0.74, 0, 0], [0, 0.1, 0]);
    for (const x of [-0.37, 0.27]) rect([x, 0, 0.312], [0.1, 0, 0], [0, 0.62, 0]);
    box([0.1, 0.72, -0.04], [0.36, 0.2, 0.34]);
  }),
  drum: draw('0.6 m', 0.86, ({ cyl, box }) => {
    box([0, 0.03, 0], [0.82, 0.06, 0.82]);
    cyl([0, 0.06, 0], 0.3, 0.76, Y, { ribs: [0.04, 0.34, 0.66, 0.96] });
    cyl([0.14, 0.82, 0.04], 0.05, 0.04);
  }),
};

// Each yard stands on one side of the strip: x runs away from it and z along it, in machine units.
export const YARDS = [
  [{ kit: 'cabinet', at: [0.8, 0] }, { kit: 'arm', at: [2.5, 1.2] }, { kit: 'crate', at: [0.4, -1.5] }, { kit: 'drum', at: [1.9, -1.4] }],
  [{ kit: 'press', at: [1.2, 0] }, { kit: 'conveyor', at: [3.3, -1.4] }, { kit: 'drum', at: [0.1, -1.5] }, { kit: 'crate', at: [1.4, 1.7] }],
  [{ kit: 'conveyor', at: [1.5, -0.3] }, { kit: 'cabinet', at: [3.0, 1.5] }, { kit: 'crate', at: [0.5, 1.2] }, { kit: 'arm', at: [1.2, -2] }],
];
