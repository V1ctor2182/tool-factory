const LANES = ['#ffffff', '#cfd6ff', '#9fe8ff', '#7ef2b8'];

// Particles wander in as a crowd, hit a guard line, and either vanish (rejected) or snap into one of four lanes.
export function createStream(canvas, { reduced }) {
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, flash = 0, clock = 0;
  const ps = [];

  function resize() {
    dpr = Math.min(devicePixelRatio, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }

  function frame(dt) {
    clock += dt;
    const line = W * 0.5;
    while (clock > 0.045) {
      clock -= 0.045;
      ps.push({ x: -6, y: H * (0.1 + Math.random() * 0.8), vx: 45 + Math.random() * 35, vy: (Math.random() - 0.5) * 30, lane: Math.floor(Math.random() * 4), bad: Math.random() < 0.12, ordered: false });
    }
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      if (!p.ordered) {
        if (!reduced) p.vy = (p.vy + (Math.random() - 0.5) * 260 * dt) * 0.97;
        if (p.x > line - 3) {
          if (p.bad) { ps.splice(i, 1); flash = 1; continue; }
          p.ordered = true;
        }
      } else {
        p.vy = (H * (0.2 + p.lane * 0.2) - p.y) * 5;
        p.vx += (120 - p.vx) * Math.min(1, dt * 2);
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x > W + 10) ps.splice(i, 1);
    }
    flash *= Math.exp(-dt * 6);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgb(0 0 0 / 0.32)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = `rgb(255 ${Math.round(255 - flash * 170)} ${Math.round(255 - flash * 170)} / ${0.35 + flash * 0.6})`;
    ctx.lineWidth = 1.5 + flash * 2;
    ctx.beginPath(); ctx.moveTo(line, 0); ctx.lineTo(line, H); ctx.stroke();
    for (const p of ps) {
      ctx.fillStyle = p.ordered ? LANES[p.lane] : p.bad ? 'rgb(255 120 120 / 0.9)' : 'rgb(242 239 232 / 0.75)';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.ordered ? 2.2 : 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  return { resize, frame };
}
