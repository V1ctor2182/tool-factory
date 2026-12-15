const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const outQuint = (t) => 1 - (1 - t) ** 5;
const outCubic = (t) => 1 - (1 - t) ** 3;
const inOut3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const INK = { hub: '#5b6cff', update: '#4558c8', featured: '#8b98ff', hover: '#4bf08e', backdrop: '#030620' };
const EDGE_INKS = ['47 134 214', '111 251 179', '107 146 251'];
const EDGE_ALPHA = [1, 0.4, 0.4];
const BRIGHT_SPOKES = 12;
const LIT_INK = '75 240 142';
const INTRO_RATE = 1.18;

function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A thumbnail is a tiny monochrome screen: a dark or light panel with a few blocks of interface on it. Most are landscape.
function thumbnail(rand) {
  const c = document.createElement('canvas');
  const wide = rand() < 0.75;
  c.width = wide ? 36 : 22; c.height = wide ? 22 : 30;
  const x = c.getContext('2d');
  const light = rand() < 0.55;
  x.fillStyle = light ? '#f2f3f7' : '#0c1030';
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = light ? 'rgb(20 24 50 / 0.75)' : 'rgb(235 238 255 / 0.8)';
  const rows = 2 + Math.floor(rand() * 3);
  for (let k = 0; k < rows; k++) {
    const y = 4 + k * ((c.height - 6) / rows);
    x.fillRect(4, y, (c.width - 8) * (0.3 + rand() * 0.7), 2);
  }
  const accent = rand();
  if (accent < 0.15) { x.fillStyle = ['#e0443a', '#f2c53d', '#2a4cff', '#3ec98b'][Math.floor(rand() * 4)]; x.fillRect(c.width * 0.55, 4, c.width * 0.35, c.height - 8); }
  else if (accent < 0.55) { x.fillStyle = light ? 'rgb(20 24 50 / 0.25)' : 'rgb(235 238 255 / 0.3)'; x.fillRect(c.width * 0.55, 4, c.width * 0.35, c.height - 8); }
  else if (accent < 0.68) { x.fillStyle = '#161a33'; x.fillRect(0, 0, c.width, c.height); }
  return c;
}

// Root at the centre, one hub per section, and its updates on tethers around it. Hubs settle under repulsion, then their
// homes stretch to the frame's aspect. Updates hold a tether angle that slowly orbits, and spring back after the pointer
// pushes them. The camera, colour, and isolation come from the page's scroll state each frame.
export function createGraph({ canvas, labelsEl, sections, reduced }) {
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(26);
  const hubs = sections.map((s, i) => {
    const a = -Math.PI / 2 + (i / sections.length) * TAU;
    const jx = (rand() - 0.5) * 150, jy = (rand() - 0.5) * 120;
    return { i, kind: 'hub', title: s.title, count: s.updates.length, a, x: Math.cos(a) * 160 * 1.2 + jx, y: Math.sin(a) * 160 + jy, vx: 0, vy: 0, hx: 0, hy: 0, r: 4, glow: 0, born: i * 0.04, dir: i % 2 ? -1 : 1, orbit: 0, pull: 1, maxLen: 0 };
  });
  const updates = [];
  hubs.forEach((h, i) => {
    sections[i].updates.forEach((title, j, all) => {
      const roll = rand();
      const kind = roll < 0.18 ? 'image' : roll < 0.24 ? 'featured' : 'dot';
      const len = 80 * 4 ** rand();
      h.maxLen = Math.max(h.maxLen, len);
      updates.push({
        kind, title, hub: i, j, ang: h.a + (j / all.length) * TAU, len, r: kind === 'image' ? 8 : kind === 'featured' ? 4 : 2,
        ink: j % 3, bright: Math.floor((j * BRIGHT_SPOKES) / all.length) !== Math.floor(((j - 1) * BRIGHT_SPOKES) / all.length), seed: rand() * 1000, speed: (0.1 + Math.floor(rand() * 7) * 0.015) * 1.5,
        img: kind === 'image' ? thumbnail(rand) : null, born: h.born + 0.3 + j * 0.012,
        x: 0, y: 0, vx: 0, vy: 0, glow: 0, glowAt: 0, ring: 0, lit: 0, pull: 1,
      });
    });
  });
  const byHub = hubs.map((h) => updates.filter((u) => u.hub === h.i));
  const dust = Array.from({ length: 180 }, () => ({ x: (rand() - 0.5) * 2600, y: (rand() - 0.5) * 1800, a: 0.15 + rand() * 0.35 }));

  const st = { time: 0, introT: 0, t0: performance.now(), slow: 1, hoverHub: -1, hoverNode: null, flashes: [], nextFlash: 0, lastFlash: 0, related: [], pointer: null, pv: { x: 0, y: 0 }, lastP: null, pulseHub: -1, pulseAt: 0, nextPulse: 5, cam: null, dimHub: 0 };
  let W = 1, H = 1, dpr = 1, bbox = null, hubBox = null;

  const tetherTarget = (u, fan = 1) => {
    const h = hubs[u.hub];
    const a = u.ang + h.orbit;
    return { x: h.x + Math.cos(a) * u.len * u.pull * fan, y: h.y + Math.sin(a) * u.len * u.pull * fan };
  };

  function stepHubs(dt) {
    for (const h of hubs) {
      let ax = (h.hx - h.x) * 20, ay = (h.hy - h.y) * 20;
      for (const o of hubs) {
        if (o === h) continue;
        const dx = h.x - o.x, dy = h.y - o.y, d = Math.hypot(dx, dy) || 1;
        if (d < 240) { ax += (dx / d) * (6e4 / (d * d + 400)) * 4; ay += (dy / d) * (6e4 / (d * d + 400)) * 4; }
      }
      h.vx = (h.vx + ax * dt) * Math.exp(-2.5 * dt); h.vy = (h.vy + ay * dt) * Math.exp(-2.5 * dt);
      const sp = Math.hypot(h.vx, h.vy);
      if (sp > 1400) { h.vx *= 1400 / sp; h.vy *= 1400 / sp; }
      h.x += h.vx * dt; h.y += h.vy * dt;
    }
  }

  // Warm-up before first paint: hubs repel from the ellipse, then homes stretch so the graph fills a landscape frame.
  hubs.forEach((h) => { h.hx = h.x; h.hy = h.y; });
  for (let k = 0; k < 160; k++) { hubs.forEach((h) => { h.hx = h.x; h.hy = h.y; }); stepHubs(1 / 120); }
  {
    const xs = hubs.map((h) => Math.abs(h.x)), ys = hubs.map((h) => Math.abs(h.y));
    const sx = clamp(420 / Math.max(...xs), 1, 1.8), sy = clamp(300 / Math.max(...ys), 1, 1.8);
    hubs.forEach((h) => { h.hx = h.x *= sx; h.hy = h.y *= sy; h.vx = h.vy = 0; });
    updates.forEach((u) => { const t = tetherTarget(u); u.x = t.x; u.y = t.y; });
    const all = [...hubs, ...updates];
    const minX = Math.min(...all.map((n) => n.x)), maxX = Math.max(...all.map((n) => n.x));
    const minY = Math.min(...all.map((n) => n.y)), maxY = Math.max(...all.map((n) => n.y));
    bbox = { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, w: maxX - minX, h: maxY - minY };
    const hx = hubs.map((h) => h.x), hy = hubs.map((h) => h.y);
    hubBox = { cx: (Math.min(...hx) + Math.max(...hx)) / 2, cy: (Math.min(...hy) + Math.max(...hy)) / 2, w: Math.max(...hx) - Math.min(...hx), h: Math.max(...hy) - Math.min(...hy) };
  }

  // Labels are DOM, so they stay crisp and selectable. One per hub, and a small pool for hovered and related updates.
  labelsEl.innerHTML = hubs.map((h) => `<span class="gl gl-hub"><b>${h.title}</b><sup>${h.count}</sup></span>`).join('') +
    Array.from({ length: 7 }, () => '<span class="gl gl-up"></span>').join('');
  const hubLabels = [...labelsEl.querySelectorAll('.gl-hub')];
  const upLabels = [...labelsEl.querySelectorAll('.gl-up')];

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }

  // Intro placement: hubs travel out from the root and everything spins in, while the camera zooms down from 3.2x and
  // the marks shrink with it. Travel is set in screen terms (spread / zoom), so the graph opens at a steady pace on screen.
  const INTRO_ZOOM = 3.2;
  function introPose(t) {
    const zoom = lerp(INTRO_ZOOM, 1, outCubic(clamp(t / 1.2)));
    const spin = 1 - outQuint(clamp(t / 3));
    return { zoom, hubSpin: -Math.PI * spin, upSpin: (-67 * Math.PI / 180) * spin };
  }

  function placed(fan) {
    const t = reduced ? 99 : st.introT, ip = introPose(t);
    const rot = (x, y, a) => ({ x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) });
    const hp = hubs.map((h) => {
      const k = outCubic(clamp((t - h.born) / 1.2)) / ip.zoom;
      const p = rot(h.x * k, h.y * k, ip.hubSpin);
      return { x: p.x, y: p.y, k };
    });
    const up = updates.map((u) => {
      const h = hp[u.hub], hub = hubs[u.hub];
      const travel = clamp((t - u.born) / 1);
      const k = outCubic(travel) / ip.zoom;
      const o = rot((u.x - hub.x) * fan[u.hub], (u.y - hub.y) * fan[u.hub], ip.hubSpin + ip.upSpin);
      return { x: h.x + o.x * k, y: h.y + o.y * k, swell: travel <= 0 ? 0 : 1 + 0.7 * Math.sin(Math.PI * travel), alpha: clamp(travel * 6) };
    });
    return { hp, up, zoom: ip.zoom };
  }

  // Camera poses. Overview fits the hubs to most of the cover card and keeps that zoom while the frame opens, so the
  // expanding frame reveals more graph instead of rescaling it. Outer tethers run off the card's edges. A hub pose fits that hub's fanned star in the viewport.
  function hubZoom(i) { return (0.62 * Math.min(W, H)) / (hubs[i].maxLen * 1.65); }

  function camera(s, hp) {
    const fit = Math.min((s.slot.w * 0.78) / hubBox.w, (s.slot.h * 0.78) / hubBox.h);
    const frameC = { x: s.frame.x + s.frame.w / 2, y: s.frame.y + s.frame.h / 2 }, viewC = { x: W / 2, y: H / 2 };
    let zoom, cx, cy, anchor;
    if (s.journey) {
      const { from, to, pan } = s.journey;
      zoom = Math.exp(lerp(Math.log(hubZoom(from)), Math.log(hubZoom(to)), pan)) * (1 - 0.35 * Math.sin(Math.PI * pan)) * (1 + 0.28 * s.depth);
      cx = lerp(hp[from].x, hp[to].x, pan); cy = lerp(hp[from].y, hp[to].y, pan); anchor = viewC;
    } else {
      const f = s.focus;
      zoom = Math.exp(lerp(Math.log(fit), Math.log(hubZoom(0)), f)) * (1 + 0.28 * s.depth);
      cx = lerp(hubBox.cx, hp[0].x, f); cy = lerp(hubBox.cy, hp[0].y, f);
      anchor = { x: lerp(frameC.x, viewC.x, f), y: lerp(frameC.y, viewC.y, f) };
    }
    return { zoom, cx, cy, ax: anchor.x, ay: anchor.y, rot: s.rot };
  }

  const toScreen = (c, x, y) => {
    const dx = (x - c.cx) * c.zoom, dy = (y - c.cy) * c.zoom, cs = Math.cos(c.rot), sn = Math.sin(c.rot);
    return { x: c.ax + dx * cs - dy * sn, y: c.ay + dx * sn + dy * cs };
  };
  const toWorld = (c, x, y) => {
    const dx = x - c.ax, dy = y - c.ay, cs = Math.cos(-c.rot), sn = Math.sin(-c.rot);
    return { x: c.cx + (dx * cs - dy * sn) / c.zoom, y: c.cy + (dx * sn + dy * cs) / c.zoom };
  };

  function pointerForces(dt, c, uScreen) {
    const p = st.pointer;
    for (const n of [...hubs, ...updates]) n.glowTarget = 0;
    if (!p || reduced) return;
    const w = toWorld(c, p.x, p.y);
    // Pointer velocity only updates on mousemove, so it decays here or a resting pointer keeps pushing.
    const fade = Math.exp(-12 * dt);
    st.pv = { x: st.pv.x * fade, y: st.pv.y * fade };
    // Only a quick sweep pushes, and nodes near the pointer stay put so a slow approach can still hover them.
    const G = (265 * uScreen) / c.zoom, R = (160 * uScreen) / c.zoom, inner = (56 * uScreen) / c.zoom;
    const vel = { x: st.pv.x / c.zoom, y: st.pv.y / c.zoom }, speed = Math.hypot(st.pv.x, st.pv.y);
    const wake = speed > 450 * uScreen && !st.hoverNode && st.hoverHub < 0;
    for (const n of [...hubs, ...updates]) {
      const dx = n.x - w.x, dy = n.y - w.y, d = Math.hypot(dx, dy) || 1e-3;
      if (d < G) n.glowTarget = smooth(G, 0, d);
      if (wake && d > inner && d < R && (dx * vel.x + dy * vel.y) / (d * (speed / c.zoom) || 1) < 0.3) {
        const k = (1 - d / R) ** 2 * (n.kind === 'hub' ? 0.6 : 1);
        n.vx += ((dx / d) * 500 + vel.x * 0.8) * k * dt * 6;
        n.vy += ((dy / d) * 500 + vel.y * 0.8) * k * dt * 6;
      }
      if (n.kind !== 'hub' && d < (15 * uScreen) / c.zoom) { n.vx += (w.x - n.x) * 40 * dt; n.vy += (w.y - n.y) * 40 * dt; }
    }
  }

  function stepUpdates(dt) {
    for (const h of hubs) h.orbit += 0.02 * dt * h.dir;
    for (const u of updates) {
      const t = tetherTarget(u);
      u.vx = (u.vx + (t.x - u.x) * 60 * dt) * Math.exp(-6 * dt);
      u.vy = (u.vy + (t.y - u.y) * 60 * dt) * Math.exp(-6 * dt);
      const sp = Math.hypot(u.vx, u.vy);
      if (sp > 1800) { u.vx *= 1800 / sp; u.vy *= 1800 / sp; }
      u.x += u.vx * dt; u.y += u.vy * dt;
    }
  }

  function hover(c, pl, hidden) {
    st.hoverHub = -1; st.hoverNode = null;
    const p = st.pointer;
    if (!p) return;
    if (hidden) return;
    let best = Infinity;
    pl.hp.forEach((h, i) => {
      const s = toScreen(c, h.x, h.y), d = Math.hypot(s.x - p.x, s.y - p.y);
      if (d <= 12 && d < best) { best = d; st.hoverHub = i; }
    });
    if (st.hoverHub >= 0) return;
    updates.forEach((u, i) => {
      const q = pl.up[i];
      if (q.alpha <= 0) return;
      const s = toScreen(c, q.x, q.y);
      const hit = u.kind === 'image' ? Math.abs(s.x - p.x) <= 9 && Math.abs(s.y - p.y) <= 9 : Math.hypot(s.x - p.x, s.y - p.y) <= Math.max(10, u.r);
      const d = Math.hypot(s.x - p.x, s.y - p.y);
      if (hit && d < best) { best = d; st.hoverNode = u; }
    });
  }

  updates.forEach((u) => {
    const others = updates.filter((o) => o.hub !== u.hub);
    u.link = updates.indexOf(others[Math.floor(rand() * others.length)]);
  });
  function relatedTo(u) {
    return byHub[u.hub].filter((o) => o !== u).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y)).slice(0, 6);
  }

  function frame(dt, s) {
    st.time += dt;
    st.introT = ((performance.now() - st.t0) / 1000) * INTRO_RATE;
    st.slow = lerp(st.slow, st.hoverNode ? 0.2 : 1, clamp(dt * 10));
    const sdt = dt * st.slow;
    const uScreen = clamp(Math.min(W, H) / 741, 0.4, 3);

    if (!reduced && st.hoverHub < 0 && !st.hoverNode && st.introT > 4 && s.blend < 0.01 && st.time > st.nextPulse) {
      st.pulseHub = Math.floor(Math.random() * hubs.length); st.pulseAt = st.time; st.nextPulse = st.time + 5;
    }
    const pulse = st.pulseHub >= 0 && st.time - st.pulseAt < 2.5 ? st.pulseHub : -1;
    // A lit hub's tethers turn green from the hub out: the ambient pulse eases in and out, a hover holds it on.
    st.pulseNow = pulse;
    st.lit = hubs.map((_, i) => Math.max(st.hoverHub === i ? 1 : 0, pulse === i ? Math.sin((Math.PI * (st.time - st.pulseAt)) / 2.5) : 0));

    const fan = hubs.map((_, i) => 1 + 0.65 * (s.fan[i] ?? 0));
    hubs.forEach((h, i) => {
      updates.filter((u) => u.hub === i).forEach((u) => {
        const order = ((u.ang - h.a + TAU) % TAU) / TAU;
        const wantPull = st.hoverHub === i && st.time - st.hoverAt > order * 0.15 ? 0.75 : 1;
        u.pull = lerp(u.pull, wantPull, clamp(dt * 15));
        const wantRing = (st.hoverHub === i && st.time - st.hoverAt > 0.25 + order * 0.15) || (pulse === i && st.time - st.pulseAt > 0.3 + order * 0.15 && st.time - st.pulseAt < 2.2) ? 1 : 0;
        u.ring = lerp(u.ring, wantRing, clamp(dt * 12));
      });
    });

    if (!reduced) stepHubs(sdt * 0.5);
    let pl = placed(fan);
    const c = camera(s, pl.hp);
    c.zoom *= pl.zoom;
    const settle = (pl.zoom - 1) / (INTRO_ZOOM - 1);
    c.cx = lerp(c.cx, 0, settle); c.cy = lerp(c.cy, 0, settle);
    pointerForces(sdt, c, uScreen);
    if (!reduced) stepUpdates(sdt);
    pl = placed(fan);
    const prevHub = st.hoverHub;
    hover(c, pl, (s.lines ?? 1) < 0.3);
    if (st.hoverHub !== prevHub) st.hoverAt = st.time;
    st.related = st.hoverNode ? relatedTo(st.hoverNode) : [];
    st.dimHub = lerp(st.dimHub, st.hoverHub >= 0 ? 1 : 0, clamp(dt / 0.3));
    for (const n of [...hubs, ...updates]) {
      if (n.glowTarget > n.glow) { n.glow = lerp(n.glow, n.glowTarget, clamp(dt * 24)); n.glowAt = st.time; }
      else if (st.time - n.glowAt > hash(n.seed ?? n.i) * 0.35) n.glow = Math.max(n.glowTarget, n.glow - dt / 0.6);
    }
    st.cam = c;
    draw(c, pl, s, pulse, uScreen);
  }

  function draw(c, pl, s, pulse, uScreen) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = s.colour;
    ctx.fillRect(0, 0, W, H);
    if (s.wipe && s.wipe.t > 0) {
      const h = toScreen(c, pl.hp[s.wipe.hub].x, pl.hp[s.wipe.hub].y);
      const far = Math.hypot(Math.max(h.x, W - h.x), Math.max(h.y, H - h.y));
      // The new colour blooms out of its hub over the whole change. A point starts later and finishes later the farther it is
      // from the hub, easing out as it arrives (fitted to colour samples from the source page). Stops are opaque OKLab mixes.
      const stops = [];
      for (let k = 0; k <= WIPE_STOPS; k++) {
        const u = k / WIPE_STOPS, start = 0.25 * u, end = 0.65 + 0.35 * u, x = clamp((s.wipe.t - start) / (end - start));
        stops.push([u, mixOklab(s.colour, s.wipe.colour, x * x * (3 - 2 * x))]);
      }
      const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, far);
      for (const [u, c] of stops) g.addColorStop(u, c);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      s.wipe.css = `radial-gradient(circle ${far.toFixed(0)}px at ${h.x.toFixed(0)}px ${h.y.toFixed(0)}px, ${stops.map(([u, c]) => `${c} ${(u * 100).toFixed(1)}%`).join(', ')})`;
    }
    labelsEl.style.setProperty('--gbg', s.blend < 1 ? mix(INK.backdrop, toHex(s.colour), s.blend) : s.colour);
    if (s.blend < 1) {
      ctx.globalAlpha = 1 - s.blend;
      ctx.fillStyle = INK.backdrop;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    const lines = s.lines ?? 1;
    const hubA = hubs.map((_, i) => (s.alpha[i] ?? 1) * lines);
    const hs = pl.hp.map((h) => toScreen(c, h.x, h.y));
    const us = pl.up.map((q) => toScreen(c, q.x, q.y));
    const root = toScreen(c, 0, 0);
    const grow = 1 + (pl.zoom - 1) * 2;
    const mark = clamp(Math.sqrt(c.zoom / pl.zoom / Math.max(1e-3, Math.min((s.slot.w * 0.78) / hubBox.w, (s.slot.h * 0.78) / hubBox.h))), 1, 1.7);

    {
      ctx.fillStyle = s.blend < 0.5 ? 'rgb(90 110 230)' : 'rgb(170 185 255)';
      for (const d of dust) {
        const p = toScreen(c, d.x, d.y);
        if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) continue;
        ctx.globalAlpha = d.a * (0.5 + 0.5 * Math.abs(1 - 2 * s.blend)) * lines;
        ctx.fillRect(p.x, p.y, 1.2, 1.2);
      }
      ctx.globalAlpha = 1;
    }

    ctx.lineWidth = 0.45;
    hubs.forEach((h, i) => {
      ctx.strokeStyle = `rgb(255 255 255 / ${0.15 * hubA[i] * clamp(pl.hp[i].k * 2)})`;
      ctx.beginPath(); ctx.moveTo(root.x, root.y); ctx.lineTo(hs[i].x, hs[i].y); ctx.stroke();
    });

    ctx.lineWidth = 1;
    const inks = EDGE_INKS.map((ink) => ink.split(' ').map((v, k) => Math.round(lerp(+v, [225, 232, 255][k], s.blend * 0.75))).join(' '));
    updates.forEach((u, i) => {
      const q = pl.up[i];
      if (q.alpha <= 0) return;
      const lit = st.lit[u.hub];
      // Past the hero most spokes sink back and a few stay bright, as on the source page.
      const calm = lit > 0.01 ? 1 : lerp(1, u.bright ? 1 : 0.2, s.blend);
      const a = hubA[u.hub] * q.alpha * calm * (st.dimHub > 0 ? lerp(1, st.hoverHub === u.hub ? 1.4 : 0.5, st.dimHub) : 1);
      if (a <= 0.01) return;
      const h = hs[u.hub], p = us[i];
      const g = ctx.createLinearGradient(p.x, p.y, h.x, h.y);
      g.addColorStop(0, `rgb(${inks[u.ink]} / ${Math.min(1, EDGE_ALPHA[u.ink] * a)})`);
      if (lit > 0.01) g.addColorStop(0.55, `rgb(${LIT_INK} / ${Math.min(1, 0.35 * lit * a)})`);
      g.addColorStop(1, lit > 0.01 ? `rgb(${LIT_INK} / ${Math.min(1, (0.5 + 0.5 * lit) * a)})` : `rgb(91 108 255 / ${Math.min(1, 0.4 * a)})`);
      // Past the hero a lit spoke is one flat green, not a gradient out from the hub.
      const quiet = `rgb(225 232 255 / ${Math.min(1, (u.hub === s.sweep ? 0.15 : 0.3) * a)})`;
      ctx.strokeStyle = s.blend > 0.5 ? (lit > 0.01 ? `rgb(${LIT_INK} / ${Math.min(1, lit * a)})` : quiet) : g;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(h.x, h.y); ctx.stroke();
      if (reduced) return;
      for (let k = 0; k < 2; k++) {
        const head = (st.time * u.speed + k * 0.5 + hash(u.seed)) % 1, tail = Math.max(0, head - u.speed);
        const hx = lerp(h.x, p.x, head), hy = lerp(h.y, p.y, head), tx = lerp(h.x, p.x, tail), ty = lerp(h.y, p.y, tail);
        const pg = ctx.createLinearGradient(tx, ty, hx, hy);
        pg.addColorStop(0, 'rgb(255 255 255 / 0)');
        pg.addColorStop(1, `rgb(255 255 255 / ${0.45 * a * (1 - s.blend)})`);
        ctx.strokeStyle = pg;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      }
    });

    updates.forEach((u) => { u.flash = null; });
    if (s.sweep >= 0 && !reduced) {
      const hub = hs[s.sweep];
      const lit = updates.map((u, i) => ({ u, p: us[i], q: pl.up[i] })).filter(({ u }) => u.hub === s.sweep && u.bright);
      st.flashes = st.flashes.filter((f) => f.u.hub === s.sweep && st.time - f.at < SWEEP.branch);
      if (st.time >= st.nextFlash) {
        // One to three spokes at a time, each well away from the last one lit, after an uneven wait.
        const roll = Math.random(), count = roll < 0.6 ? 1 : roll < 0.92 ? 2 : 3;
        for (let n = 0; n < count; n++) {
          const free = lit.filter(({ u }) => !st.flashes.some((f) => f.u === u));
          const angle = ({ p }) => Math.atan2(p.y - hub.y, p.x - hub.x);
          const apart = free.filter((m) => Math.abs(((angle(m) - st.lastFlash + Math.PI * 3) % TAU) - Math.PI) > SWEEP.apart);
          const pool = apart.length ? apart : free;
          if (!pool.length) break;
          const pick = pool[Math.floor(Math.random() * pool.length)];
          st.flashes.push({ u: pick.u, at: st.time });
          st.lastFlash = angle(pick);
        }
        st.nextFlash = st.time + (Math.random() < 0.2 ? 0.9 + Math.random() * 0.9 : 0.15 + Math.random() * 0.45);
      }
      ctx.lineWidth = 1;
      lit.forEach(({ u, p, q }) => {
        const flash = st.flashes.find((f) => f.u === u);
        if (!flash) return;
        const age = st.time - flash.at, a = hubA[s.sweep] * q.alpha;
        if (a <= 0.01) return;
        const far = us[u.link];
        ctx.strokeStyle = flashInk(SWEEP.pale + age * ((SWEEP.line - SWEEP.pale) / SWEEP.branch), 0.4 * a);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(far.x, far.y); ctx.stroke();
        ctx.strokeStyle = flashInk(age, a);
        ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        const ring = flashInk(age, a, RING_FADE);
        if (u.kind === 'image') { u.flash = ring; return; }
        ctx.strokeStyle = ring;
        ctx.beginPath(); ctx.arc(p.x, p.y, lerp(6, 2.5, smooth(0.18, 0.42, age)), 0, TAU); ctx.stroke();
      });
    }

    if (st.hoverNode) {
      const i = updates.indexOf(st.hoverNode);
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = 'rgb(255 255 255 / 0.5)';
      for (const r of st.related) { const j = updates.indexOf(r); ctx.beginPath(); ctx.moveTo(us[i].x, us[i].y); ctx.lineTo(us[j].x, us[j].y); ctx.stroke(); }
    }

    updates.forEach((u, i) => {
      const q = pl.up[i], p = us[i];
      const a = hubA[u.hub] * q.alpha * lerp(1, u.bright || st.lit[u.hub] > 0.01 ? 1 : 0.25, s.blend);
      if (a <= 0.01) return;
      const lit = st.hoverNode === u || st.related.includes(u);
      ctx.globalAlpha = a;
      if (u.kind === 'image') {
        const k = 0.5 * mark * grow * q.swell, w = u.img.width * k, h = u.img.height * k;
        ctx.drawImage(u.img, p.x - w / 2, p.y - h / 2, w, h);
        ctx.lineWidth = 1;
        ctx.strokeStyle = u.flash ?? (lit || u.ring > 0.5 ? INK.hover : `rgb(255 255 255 / ${0.35 + u.glow * 0.55})`);
        ctx.strokeRect(p.x - w / 2 - 1.5, p.y - h / 2 - 1.5, w + 3, h + 3);
      } else {
        const r = (u.r + (st.hoverNode === u ? 1.5 : 0)) * q.swell * Math.min(mark, 1.3) * grow;
        ctx.fillStyle = st.hoverNode === u ? INK.hover : mix(u.kind === 'featured' ? INK.featured : INK.update, '#ffffff', u.glow);
        const open = s.blend > 0.5 && u.hub === s.sweep;
        ctx.beginPath(); ctx.arc(p.x, p.y, open ? lerp(2.5, 5, u.ring) : r, 0, TAU);
        // Past the hero the current hub's tips are small open rings.
        if (open) { ctx.lineWidth = 1; ctx.strokeStyle = 'rgb(255 255 255 / 0.75)'; ctx.stroke(); } else ctx.fill();
      }
      if (u.ring > 0.02 && u.kind !== 'image' && !(s.blend > 0.5 && u.hub === s.sweep)) {
        ctx.globalAlpha = a * u.ring;
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgb(255 255 255 / 0.7)';
        ctx.beginPath(); ctx.arc(p.x, p.y, (u.r + 3) * Math.min(mark, 1.3) * grow, 0, TAU); ctx.stroke();
      }
    });

    ctx.globalAlpha = lines;
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgb(58 78 230)';
    ctx.beginPath(); ctx.arc(root.x, root.y, 4, 0, TAU); ctx.stroke();
    hubs.forEach((h, i) => {
      const k = pl.hp[i].k;
      if (k <= 0) return;
      ctx.globalAlpha = hubA[i];
      const on = st.hoverHub === i || st.lit[i] > 0.5;
      const r = 4 * (st.hoverHub === i ? 1.3 : 1) * grow;
      ctx.fillStyle = on ? INK.hover : mix(INK.hub, '#ffffff', Math.max(h.glow * 0.6, s.blend * 0.8));
      ctx.fillRect(hs[i].x - r, hs[i].y - r, r * 2, r * 2);
    });
    ctx.globalAlpha = 1;

    placeLabels(hs, us, pl, hubA, s);
  }

  // A label that would overlap one already placed tries one to four rows up or down before it gives up and overlaps.
  function placeLabels(hs, us, pl, hubA, s) {
    const clampX = (x, w) => clamp(x, s.frame.x + 8, s.frame.x + s.frame.w - 8 - w);
    const taken = [];
    const fit = (x, y, w, h) => {
      for (const dy of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
        const ty = y + dy * (h + 2);
        if (!taken.some((r) => x < r.x + r.w && x + w > r.x && ty < r.y + r.h && ty + h > r.y)) { taken.push({ x, y: ty, w, h }); return ty; }
      }
      taken.push({ x, y, w, h });
      return y;
    };
    hubs.forEach((h, i) => {
      const el = hubLabels[i], k = pl.hp[i].k;
      const a = hubA[i] * smooth(0.5, 1, k) * smooth(0.8, 1.7, reduced ? 99 : st.introT) * (s.labels[i] ?? 1);
      el.style.opacity = a.toFixed(3);
      el.classList.toggle('on', st.hoverHub === i);
      if (a <= 0.01) return;
      const right = i === 0 || hs[i].x >= W / 2;
      const w = el.offsetWidth;
      const x = clampX(right ? hs[i].x + 8 : hs[i].x - 8 - w, w);
      el.style.transform = `translate(${x}px, ${fit(x, hs[i].y - el.offsetHeight / 2, w, el.offsetHeight)}px)`;
    });
    const pulsed = st.pulseNow >= 0 && st.hoverHub < 0 && s.blend < 0.01 ? byHub[st.pulseNow].filter((_, k) => k % 4 === 1).slice(0, 3) : [];
    const shown = st.hoverNode ? [st.hoverNode, ...st.related] : pulsed;
    upLabels.forEach((el, k) => {
      const u = shown[k];
      if (!u) { el.style.opacity = '0'; return; }
      const i = updates.indexOf(u), p = us[i];
      const main = k === 0 && !!st.hoverNode;
      if (el.dataset.key !== `${i}`) {
        el.dataset.key = `${i}`;
        el.textContent = main || u.title.length <= 24 ? u.title : `${u.title.slice(0, 24)}…`;
      }
      el.classList.toggle('main', main);
      el.style.opacity = `${hubA[u.hub] * pl.up[i].alpha * (st.hoverNode ? 1 : smooth(0.3, 0.8, st.lit[u.hub]))}`;
      const w = el.offsetWidth, off = (u.kind === 'image' ? 12 : u.r + 4);
      const right = p.x < W * 0.7;
      const x = clampX(right ? p.x + off : p.x - off - w, w);
      el.style.transform = `translate(${x}px, ${fit(x, p.y - el.offsetHeight / 2, w, el.offsetHeight)}px)`;
    });
  }

  return {
    resize,
    frame,
    get introTime() { return reduced ? 99 : st.introT; },
    pointer(x, y) {
      const now = performance.now();
      if (st.lastP) {
        const dt = Math.max(1, now - st.lastP.t) / 1000;
        st.pv = dt < 0.25 ? { x: (x - st.lastP.x) / dt, y: (y - st.lastP.y) / dt } : { x: 0, y: 0 };
      }
      st.lastP = { x, y, t: now };
      st.pointer = { x, y };
    },
    leave() { st.pointer = null; st.lastP = null; st.pv = { x: 0, y: 0 }; },
    // What the pointer is over, for the cursor and for clicks: a hub index, or the hub of the hovered update.
    target() { return st.hoverHub >= 0 ? st.hoverHub : st.hoverNode ? st.hoverNode.hub : -1; },
  };
}

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, t));
  return `rgb(${ch(16)} ${ch(8)} ${ch(0)})`;
}

const WIPE_STOPS = 32;
// The current hub's bright spokes light at random. A spoke's tip sends a longer-lived line to a node of another hub.
const SWEEP = { pale: 0.3, line: 0.6, branch: 0.9, apart: Math.PI / 3 };
const RING_FADE = 0.7;
// A flashed line lands on full green, pales by 0.3 s, and sinks back into its resting line by 0.6 s.
function flashInk(age, a, end = SWEEP.line) {
  const x = clamp((age - 0.05) / (SWEEP.pale - 0.05));
  const rgb = [75, 240, 142].map((v, i) => Math.round(lerp(v, [190, 180, 225][i], x)));
  const k = clamp(age / 0.03) * (1 - clamp((age - SWEEP.pale) / (end - SWEEP.pale)));
  return `rgb(${rgb.join(' ')} / ${k * a})`;
}
const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const gamma = (c) => Math.round(255 * clamp(c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
function toOklab(hex) {
  const n = parseInt(hex.slice(1), 16), r = linear(n >> 16), g = linear((n >> 8) & 255), b = linear(n & 255);
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), o = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * o, 1.9781 * l - 2.4286 * m + 0.4506 * o, 0.0259 * l + 0.7828 * m - 0.8087 * o];
}
function mixOklab(from, to, t) {
  const A = toOklab(from), B = toOklab(to), [L, a, b] = A.map((v, i) => v + (B[i] - v) * t);
  const l = (L + 0.3963 * a + 0.2158 * b) ** 3, m = (L - 0.1056 * a - 0.0639 * b) ** 3, o = (L - 0.0895 * a - 1.2915 * b) ** 3;
  return `rgb(${gamma(4.0767 * l - 3.3077 * m + 0.2310 * o)} ${gamma(-1.2684 * l + 2.6097 * m - 0.3413 * o)} ${gamma(-0.0042 * l - 0.7034 * m + 1.7076 * o)})`;
}

function toHex(c) {
  if (c.startsWith('#')) return c;
  return `#${c.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('')}`;
}
