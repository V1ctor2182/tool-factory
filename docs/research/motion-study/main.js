import { createGraph } from './graph.js';
import { createFluid } from './fluid.js';
import { createStream } from './stream.js';
import { createDepthButton, createDepthMode, depthSupported } from './expo.js';

const SECTIONS = [
  { id: 'transform', title: 'Transform', color: '#0a24b4', n: 26, verbs: ['Cache', 'Hash', 'Diff', 'Normalise', 'Resize', 'Parse', 'Sort'], nouns: ['page bundles', 'steps files', 'screenshots', 'manifests', 'style tracks', 'DOM snapshots'], lead: 'Pure functions over files. The same input gives the same output, so every result is cached for good.', visual: 'wire', notes: [['Cache key', 'The hash of every input, nothing else.'], ['Literal test', 'The test asserts the exact bytes it expects.'], ['No network', 'A transform never reaches outside its inputs.']] },
  { id: 'model', title: 'Model', color: '#680cae', n: 18, verbs: ['Budget', 'Meter', 'Retry', 'Judge', 'Draft', 'Describe'], nouns: ['model calls', 'components', 'page frames', 'digests', 'rebuilds'], lead: 'One adapter and one budget. Every call is metered before it is made.', visual: 'bars', notes: [['Budget', 'Spend stops at the ceiling, not after it.'], ['Schema test', 'The output must fit the contract and name the required facts.'], ['One adapter', 'Swapping a provider touches one file.']] },
  { id: 'observe', title: 'Observe', color: '#a3125a', n: 31, verbs: ['Record', 'Fetch', 'Snapshot', 'Watch', 'Read', 'Map'], nouns: ['live pages', 'feeds', 'bundles', 'console eggs', 'aria labels', 'scroll stops'], lead: 'Read the world without changing it. Pages, feeds, and files come back as one record.', visual: 'orbit', notes: [['Recorder', 'A virtual clock makes every frame repeatable.'], ['Bot checks', 'Reported, never bypassed.'], ['Snapshots', 'Each run writes under its own folder.']] },
  { id: 'act', title: 'Act', color: '#b2410c', n: 12, verbs: ['Confirm', 'Publish', 'Send', 'Post', 'Log'], nouns: ['drafts', 'releases', 'messages', 'every run'], lead: 'Changes the world. It asks first, on every run, and a hook enforces it.', visual: 'wire', notes: [['Confirm', 'No silent sends, posts, or deletes.'], ['Dry run', 'Every act verb can show what it would do.'], ['Audit', 'Each run leaves a line in the log.']] },
  { id: 'kit', title: 'Kit', color: '#0f6b3c', n: 22, verbs: ['Share', 'Resolve', 'Wrap', 'Shape', 'Route', 'Load'], nouns: ['runtime paths', 'CLI errors', 'the model adapter', 'secrets', 'atom dirs', 'JSON output'], lead: 'Plumbing only. Paths, the CLI shell, and the shared model adapter.', visual: 'bars', notes: [['No domain logic', 'If two atoms need it, it moves here. Not before.'], ['Errors', 'One error shape across every atom.'], ['Paths', 'Runtime data lives outside the repo.']] },
  { id: 'contracts', title: 'Contracts', color: '#0a24b4', n: 16, verbs: ['Check', 'Version', 'Derive', 'Validate'], nouns: ['recordings', 'diffs', 'MCP tools', 'dashboard rows', 'skill docs'], lead: 'Every verb returns one schema. The manifest is the only copy.', visual: 'orbit', notes: [['One source', 'Tools, rows, and docs derive from the manifest.'], ['Checked', 'Every test validates its output against the schema.'], ['Versioned', 'A breaking change gets a new contract.']] },
  { id: 'factory', title: 'Factory', color: '#680cae', n: 38, verbs: ['List', 'Test', 'Doctor', 'Track', 'Price', 'Gate', 'Graph'], nouns: ['atoms', 'services', 'binaries', 'paid backends', 'kinds', 'failures'], lead: 'Lists, tests, and doctors every atom from one command line.', visual: 'wire', notes: [['List', 'Every atom and service, by kind.'], ['Doctor', 'Missing binaries and secrets, named.'], ['Status', 'What ran, what it cost, what failed.']] },
  { id: 'services', title: 'Services', color: '#141418', n: 52, verbs: ['Clone', 'Digest', 'Clip', 'Rebuild', 'Judge', 'Plan', 'Ship'], nouns: ['any site', 'YouTube', 'a component', 'a hero', 'a page map', 'a motion study'], lead: 'Each service does one job Victor recognizes, built only from atoms it lists.', visual: 'bars', notes: [['Uses', 'A service calls atom CLIs, never other services.'], ['One job', 'If it needs a second sentence, it is two services.'], ['Right away', 'Built to be used the same day.']] },
];
for (const s of SECTIONS) s.updates = Array.from({ length: s.n }, (_, i) => `${s.verbs[i % s.verbs.length]} ${s.nouns[(i * 5 + Math.floor(i / s.verbs.length)) % s.nouns.length]}`);

// Stops in px per 900 px of viewport height, as measured on the source page.
const S = { blend: 252, expandX: 420, expandY: [252, 612], focus: 1152, open: [980, 1692] };
const BACKDROP_JUMP_MS = 1400;

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const desktopQ = matchMedia('(min-width: 940px)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (x, a, b) => (reduced ? (x > a ? 1 : 0) : clamp((x - a) / (b - a)));
const smooth = (x, a, b) => { const t = lin(x, a, b); return t * t * (3 - 2 * t); };
const outCubic = (t) => 1 - (1 - t) ** 3;
const inOut3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const inOut5 = (t) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const mixHex = (a, b, t) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, k) => Math.round(lerp(v, B[k], t))).join(' ')})`; };

function visual(kind) {
  if (kind === 'bars') return `<div class="visual bars">${Array.from({ length: 14 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`;
  if (kind === 'orbit') return '<div class="visual orbit"><i></i><i></i><i></i></div>';
  return `<div class="visual wire"><svg viewBox="0 0 400 225" preserveAspectRatio="none">
    <rect x="20" y="30" width="90" height="46" rx="4"/><rect x="20" y="150" width="90" height="46" rx="4"/><rect x="290" y="90" width="90" height="46" rx="4"/>
    <path d="M110 53 C200 53 200 113 290 113"/><path d="M110 173 C200 173 200 113 290 113"/><path d="M110 53 C200 53 200 113 290 113" class="pulse"/>
    <path d="M110 173 C200 173 200 113 290 113" class="pulse"/><path d="M110 53 C160 53 160 173 110 173" class="pulse"/></svg></div>`;
}

document.getElementById('sections').innerHTML = SECTIONS.map((s) => `
  <section id="${s.id}" class="sec" tabindex="-1" aria-labelledby="${s.id}-t">
    <h2 class="sec-title" id="${s.id}-t">${s.title}</h2>
    <article class="panel">
      <div class="panel-head">
        <h3 class="panel-k">${s.title} atoms</h3>
        <p>${s.lead}</p>
        <button class="back" data-jump="hero">Back to navigation</button>
      </div>
      ${visual(s.visual)}
      <aside class="rail">
        <p class="rail-k">Notes</p>
        <ul><li>Lives in atoms/&lt;name&gt;/ and owns one noun.</li><li>Declared in its manifest.json, the single source of truth.</li></ul>
      </aside>
    </article>
    <div class="cards">${s.notes.map(([h, p]) => `<article class="note"><h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
  </section>`).join('');
// The index numbers step left along an exponential curve, flat for the first rows and steep for the last.
const curve = (i) => Math.round((132 * (Math.exp(3.9 * (i / (SECTIONS.length - 1))) - 1)) / (Math.exp(3.9) - 1));
document.querySelector('.index ol').innerHTML = SECTIONS.map((s, i) => `<li><a href="#${s.id}" data-jump="${s.id}" style="--curve:${curve(i)}"><span>${s.title}</span><i>${String(i + 1).padStart(2, '0')}</i></a></li>`).join('');
document.querySelector('.side ol').innerHTML = SECTIONS.map((s) => `<li><a href="#${s.id}" data-jump="${s.id}">${s.title}</a></li>`).join('');
const sideRows = [...document.querySelectorAll('.side li')];
const sideLinks = [...document.querySelectorAll('.side a')];

// On hover an index number slides in next to its label, so each row needs the gap it travels.
document.querySelectorAll('.index a').forEach((a) => a.addEventListener('pointerenter', () => {
  const label = a.querySelector('span'), num = a.querySelector('i');
  a.style.setProperty('--shift', `${-(num.offsetLeft - label.offsetLeft - label.offsetWidth - 8)}px`);
  a.style.setProperty('--lw', `${label.offsetWidth}px`);
  a.style.setProperty('--nw', `${num.offsetWidth}px`);
}));

const lenis = window.Lenis && !reduced && finePointer ? new window.Lenis({ lerp: 0.1, autoRaf: false }) : null;
window.lenis = lenis;
const scrollToY = (y, smoothly) => (lenis ? lenis.scrollTo(y, { immediate: !smoothly, force: true, duration: 1.4 }) : window.scrollTo({ top: y, behavior: smoothly && !reduced ? 'smooth' : 'instant' }));

const stage = document.querySelector('.stage');
const bento = document.querySelector('.bento');
const slot = document.querySelector('.slot');
const wordmark = document.querySelector('.wordmark');
const sidebar = document.querySelector('.sidebar');
const cards = [...sidebar.children];
const graph = createGraph({ canvas: stage.querySelector('.graph'), labelsEl: stage.querySelector('.glabels'), sections: SECTIONS, reduced });
const fluid = reduced || !finePointer ? null : createFluid(stage.querySelector('.fluid'));
const stream = createStream(document.querySelector('.stream-card canvas'), { reduced });
let product = null;
import('./product.js').then(({ createProduct }) => { product = createProduct(document.querySelector('.product-card'), { reduced }); }).catch((e) => console.warn('3D card off', e));

// Depth mode needs the experimental HTML-in-canvas API, a mouse, and a desktop width, as on the source page.
const depth = depthSupported() && finePointer ? createDepthMode({
  host: document.querySelector('.page-host'), sideLinks, sections: SECTIONS, graphCanvas: stage.querySelector('.graph'),
  onChange: { changed: (on) => depthButton.pressed(on), settled: () => measure() },
}) : null;
const depthButton = depth ? createDepthButton({ onToggle: () => depth.toggle() }) : null;
// The backquote key toggles depth mode and Escape leaves it, unless focus is in a field.
addEventListener('keydown', (e) => {
  if (!depth || e.isComposing || e.defaultPrevented || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (e.key === 'Escape' && depth.on) { e.preventDefault(); depth.exit(); }
  else if (e.code === 'Backquote' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); depth.toggle(); }
});

let vh = innerHeight, vw = innerWidth, r = 1, tops = [], titleTops = [], heights = [], slotRect = null, fullRect = null;
function measure() {
  vh = innerHeight; vw = innerWidth; r = Math.max(1, vh / 900);
  // Inside depth mode's canvas client rects are scaled, so the page keeps its flat measurements until the mode ends.
  if (!depth?.active) {
    const sy = scrollY;
    const secs = [...document.querySelectorAll('.sec')];
    tops = secs.map((el) => el.getBoundingClientRect().top + sy);
    titleTops = secs.map((el) => el.querySelector('.sec-title').getBoundingClientRect().top + sy);
    heights = secs.map((el) => el.offsetHeight);
    // The sticky frame is pinned at top 0, so offsets inside it are its viewport rect even when the hero is scrolled away.
    slotRect = { x: bento.offsetLeft + slot.offsetLeft, y: bento.offsetTop + slot.offsetTop, w: slot.offsetWidth, h: slot.offsetHeight };
    fullRect = { x: bento.offsetLeft, y: bento.offsetTop, w: bento.offsetWidth, h: bento.offsetHeight };
  }
  graph.resize(); fluid?.resize(); stream.resize();
}
addEventListener('resize', measure);

// Faint wires: the current nav dot to each note on screen, and each panel's corner dot to its notes rail. The rail drifts at
// 0.86 of the scroll speed around 58% of the screen height (measured on the source page).
const RAIL_DRIFT = 0.14, RAIL_CENTRE = 0.58, HUB_REST = 0.16;
// The camera lands before the colour peaks, so the bloom opens around the screen's middle with all four edges still dark.
const JOURNEY = 0.85, PAN_END = 0.33;
// The graph only shows in the stretch between sections: it fades in as a section's content runs out and is gone once the next title lands (measured on the source page, in screens).
const LINES_IN = [1.15, 0.93], TITLE_OUT = [0.433, 0.655];
const sectionEls = [...document.querySelectorAll('.sec')].map((el) => ({ panel: el.querySelector('.panel'), rail: el.querySelector('.rail'), notes: [...el.querySelectorAll('.note')] }));
const wireLayer = document.querySelector('.wires');
const wirePaths = Array.from({ length: 5 }, () => {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path'), pulse = line.cloneNode();
  pulse.classList.add('pulse'); pulse.setAttribute('pathLength', '100');
  wireLayer.append(line, pulse);
  return [line, pulse];
});
function drawWires(current) {
  if (!reduced && !depth?.active) for (const { panel, rail } of sectionEls) {
    const top = panel.getBoundingClientRect().top;
    if (top < vh * 1.3 && top > -vh * 1.5) rail.style.translate = `0 ${(-(top + 64 - vh * RAIL_CENTRE) * RAIL_DRIFT).toFixed(1)}px`;
  }
  const paths = [];
  const sec = sectionEls[current];
  if (sec) {
    const a = sideLinks[current].getBoundingClientRect(), x0 = a.right - 2.5, y0 = a.top + a.height / 2;
    for (const note of sec.notes) {
      const r = note.getBoundingClientRect();
      if (r.top > vh || r.bottom < 50) continue;
      const mx = lerp(x0, r.left, 0.55);
      paths.push(`M${x0} ${y0}C${mx} ${y0} ${mx} ${r.top + 7} ${r.left + 1} ${r.top + 7}`);
    }
    const p = sec.panel.getBoundingClientRect(), q = sec.rail.getBoundingClientRect();
    if (p.top < vh && p.bottom > 50) paths.push(`M${p.right} ${p.top + 22}L${q.left - 7} ${q.top + 8}`);
  }
  wirePaths.forEach(([line, pulse], i) => {
    const d = paths[i] ?? '';
    if (line.getAttribute('d') !== d) { line.setAttribute('d', d); pulse.setAttribute('d', d); }
  });
}

let jump = null;
function endJump() {
  if (!jump) return;
  jump.anim?.finish();
  jump = null;
  ['wheel', 'touchstart', 'keydown'].forEach((e) => removeEventListener(e, endJump));
}
// From the top, an index link jumps straight to the section and plays the takeover as a 1400 ms transition instead of scrolling
// through it. Any wheel, touch, or key input ends the transition at its final state.
function jumpTo(id) {
  endJump();
  if (id === 'hero') return scrollToY(0, true);
  const i = SECTIONS.findIndex((s) => s.id === id), el = document.getElementById(id);
  const y = tops[i] - (vh * 0.4 - 51);
  history.pushState(null, '', `#${id}`);
  if (scrollY > 10 || reduced || !desktopQ.matches) { scrollToY(y, true); el.focus({ preventScroll: true }); return; }
  scrollToY(y, false);
  el.focus({ preventScroll: true });
  jump = { t0: performance.now(), i, anim: el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: BACKDROP_JUMP_MS, easing: 'cubic-bezier(.333,0,.667,1)' }) };
  setTimeout(() => ['wheel', 'touchstart', 'keydown'].forEach((e) => addEventListener(e, endJump, { passive: true })), 0);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-jump]');
  if (!a) return;
  e.preventDefault();
  jumpTo(a.dataset.jump);
});
addEventListener('popstate', endJump);

stage.addEventListener('pointermove', (e) => {
  graph.pointer(e.clientX, e.clientY);
  if (fluid && last) {
    const dt = (e.timeStamp - last.t) / 1000;
    if (dt > 0 && dt < 0.25) {
      const speed = Math.hypot(e.clientX - last.x, e.clientY - last.y) / dt;
      fluid.splat(e.clientX / vw, e.clientY / vh, (e.clientX - last.x) / vw, (e.clientY - last.y) / vh, 0.15 * Math.min(1, speed / 400), dt);
    }
  }
  last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
});
let last = null;
stage.addEventListener('pointerleave', () => { graph.leave(); last = null; });
stage.addEventListener('click', () => { const h = graph.target(); if (h >= 0) jumpTo(SECTIONS[h].id); });

const rectLerp = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

function heroState(u, it) {
  // Chrome entrance: the graph first fills the hero, then narrows into its column while the cards and wordmark slide in.
  const card = (k) => (reduced ? 1 : inOut5(clamp((it - 1.4 - k * 0.068 * 1.18) / (1.02 * 1.18))));
  const enter = card(0);
  const word = reduced ? 1 : inOut5(clamp((it - 1.48) / (0.89 * 1.18)));
  const cover = rectLerp(fullRect, slotRect, enter);
  let exX = smooth(u, 0, S.expandX), exY = smooth(u, ...S.expandY);
  return { card, word, cover, exX, exY };
}

let prev = performance.now();
function frame(now) {
  const dt = Math.min(1 / 30, (now - prev) / 1000);
  prev = now;
  lenis?.raf(now);
  const y = scrollY, u = y / r, desktop = desktopQ.matches, it = graph.introTime;
  const h = heroState(u, it);
  const j = jump ? now - jump.t0 : null;
  if (j !== null && j > BACKDROP_JUMP_MS) endJump();
  if (jump) {
    h.exX = Math.min(h.exX, inOut3(clamp(j / 480)));
    h.exY = Math.min(h.exY, inOut3(clamp((j - 288) / 412)));
  }

  const travel = wordmark.offsetWidth + sidebar.offsetWidth + 20;
  const push = -travel * h.exX;
  wordmark.style.transform = `translateX(${push + (1 - h.word) * -140}px)`;
  wordmark.style.opacity = h.word;
  cards.forEach((c, k) => { const p = h.card(k); c.style.transform = `translateX(${push - (1 - p) * travel * 1.11}px)`; c.style.opacity = Math.min(1, p * 2); });
  const hidden = h.exX >= 1;
  wordmark.style.visibility = sidebar.style.visibility = hidden ? 'hidden' : '';

  let frameRect = h.cover;
  if (desktop) {
    const l = lerp(h.cover.x, 0, h.exX), rgt = lerp(h.cover.x + h.cover.w, vw, h.exX);
    const t = lerp(h.cover.y, 0, h.exY), b = lerp(h.cover.y + h.cover.h, vh, h.exY);
    frameRect = { x: l, y: t, w: rgt - l, h: b - t };
  } else {
    const s = slot.getBoundingClientRect();
    frameRect = { x: s.left, y: s.top, w: s.width, h: s.height };
  }
  stage.style.setProperty('--cl', `${frameRect.x}px`);
  stage.style.setProperty('--ct', `${frameRect.y}px`);
  stage.style.setProperty('--cr', `${vw - frameRect.x - frameRect.w}px`);
  stage.style.setProperty('--cb', `${vh - frameRect.y - frameRect.h}px`);

  const focusLin = desktop ? lin(u, 0, S.focus) : 0;
  const focus = outCubic(focusLin);
  const open = desktop ? lin(u, ...S.open) : 0;
  const iso = smooth(focusLin, 0.28, 0.48);
  const n = SECTIONS.length;
  const s = {
    frame: frameRect, slot: slotRect, blend: lin(u, 0, S.blend), focus, depth: clamp(open / 0.72), rot: (-20 * Math.PI / 180) * focus * (1 - open),
    journey: null, colour: SECTIONS[0].color, wipe: null, sweep: -1,
    alpha: Array.from({ length: n }, (_, i) => (i === 0 ? 1 : 1 - 0.94 * iso)),
    fan: Array.from({ length: n }, (_, i) => (i === 0 ? focus : 0)),
    labels: Array.from({ length: n }, () => 1 - smooth(focusLin, 0.05, 0.2)),
  };

  // Past the hero, each section's journey runs over the 0.85 screens before it docks (its scroll-margin): the camera flies hub
  // to hub, the new colour wipes out from the new hub, and the old hub fades. Ending at the dock means a section at rest is settled.
  let page = SECTIONS[0].color;
  if (desktop && tops.length) {
    const dock = (i) => tops[i] - (vh * 0.4 - 51);
    s.lines = depth?.active ? 1 : Math.max(...tops.map((_, i) => (i ? smooth(y, dock(i) - vh * LINES_IN[0], dock(i) - vh * LINES_IN[1]) : 1) * smooth(titleTops[i] - y, vh * TITLE_OUT[0], vh * TITLE_OUT[1])));
    let k = 0;
    for (let i = 1; i < n; i++) if (y >= dock(i) - vh * JOURNEY) k = i;
    if (k > 0 || y > tops[0]) {
      const p = k > 0 ? clamp((y - (dock(k) - vh * JOURNEY)) / (vh * JOURNEY)) : 1;
      const from = k > 0 ? k - 1 : 0, to = k;
      const pan = from === to ? 0 : inOut3(clamp(p / PAN_END)), colourT = from === to ? 0 : clamp((p - 0.1) / 0.9), fade = clamp(p / 0.35);
      s.journey = { from, to, pan };
      s.sweep = to;
      s.depth = 1; s.rot = 0;
      s.colour = SECTIONS[from].color;
      s.wipe = colourT > 0 ? { hub: to, colour: SECTIONS[to].color, t: colourT } : null;
      s.alpha = s.alpha.map((_, i) => (i === to ? 1 : i === from ? lerp(1, HUB_REST, fade) : HUB_REST));
      s.fan = s.fan.map((_, i) => (i === to ? (from === to ? 1 : pan) : i === from ? 1 - pan : 0));
      s.labels = s.labels.map(() => 0);
      page = colourT > 0 ? mixHex(SECTIONS[from].color, SECTIONS[to].color, colourT) : SECTIONS[from].color;
    }
  }
  if (jump) {
    const t = clamp(j / 480);
    s.colour = mixHex(SECTIONS[0].color, SECTIONS[jump.i].color, t);
    page = s.colour;
  }
  root.style.setProperty('--page', page);

  // Scrolling, each side-nav row fades in over 80 px from 885, one row 5.6 px after the last (measured on the source page).
  const navRow = (i) => (jump ? clamp((clamp((j - 700) / 700) - i * 0.05) / 0.45) : desktop ? clamp((u - 885 - i * 5.6) / 80) : 0);
  sideRows.forEach((row, i) => row.style.setProperty('--o', (depth?.active ? 1 : navRow(i)).toFixed(3)));
  depthButton?.reveal(depth?.active ? 1 : desktop ? navRow(0) : 0);
  let current = -1;
  tops.forEach((t, i) => { if (y >= t - vh * 0.5) current = i; });
  sideLinks.forEach((a, i) => a.setAttribute('aria-current', String(i === current)));
  drawWires(desktop && !depth?.active ? current : -1);
  root.toggleAttribute('data-page-graph-intro', navRow(0) < 0.55);
  root.toggleAttribute('data-hero-expanded', h.exY >= 1);

  const visible = frameRect.h > 1 && frameRect.y < vh && frameRect.y + frameRect.h > 0;
  if (visible) {
    graph.frame(dt, s);
    if (s.wipe?.css) root.style.setProperty('--bar-fill', s.wipe.css); else root.style.removeProperty('--bar-fill');
    stage.style.cursor = graph.target() >= 0 ? 'pointer' : '';
    if (fluid) { fluid.tone(page.match(/\d+/g)?.length === 3 ? page.match(/\d+/g).map((v) => lerp(v / 255, 1, 0.55)) : rgb(page).map((v) => lerp(v / 255, 1, 0.55))); fluid.frame(dt); }
  }
  if (h.exX < 1 && u < 900) { stream.frame(dt); product?.frame(dt); }
  if (depth?.active) depth.frame(dt, { frame: frameRect });
  requestAnimationFrame(frame);
}

document.fonts.ready.then(() => {
  measure();
  if (location.hash.length > 1 && document.getElementById(location.hash.slice(1))) {
    const i = SECTIONS.findIndex((s) => s.id === location.hash.slice(1));
    if (i >= 0) scrollToY(tops[i] - (vh * 0.4 - 51), false);
  }
  requestAnimationFrame(frame);
});
