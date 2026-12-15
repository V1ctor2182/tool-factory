// A small stable-fluids solver on WebGL2: advect, splat, project with Jacobi pressure, advect dye. It is never shown as smoke.
// The show pass cuts the frame into character cells and draws each one as a glyph whose density follows the dye. Cells where
// the flow is fast flicker to a random glyph, and a slow noise field keeps a few faint glyphs alive when nothing moves.
const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = {
  advect: `uniform sampler2D u_vel, u_src; uniform vec2 u_texel; uniform float u_dt, u_keep;
    void main() { vec2 from = uv - u_dt * texture(u_vel, uv).xy * u_texel; o = u_keep * texture(u_src, from); }`,
  splat: `uniform sampler2D u_src; uniform vec2 u_at; uniform vec3 u_add; uniform float u_r, u_aspect;
    void main() { vec2 d = uv - u_at; d.x *= u_aspect; o = vec4(texture(u_src, uv).rgb + exp(-dot(d, d) / u_r) * u_add, 1.0); }`,
  divergence: `uniform sampler2D u_vel; uniform vec2 u_texel;
    void main() {
      float l = texture(u_vel, uv - vec2(u_texel.x, 0)).x, r = texture(u_vel, uv + vec2(u_texel.x, 0)).x;
      float b = texture(u_vel, uv - vec2(0, u_texel.y)).y, t = texture(u_vel, uv + vec2(0, u_texel.y)).y;
      o = vec4(0.5 * (r - l + t - b), 0, 0, 1);
    }`,
  jacobi: `uniform sampler2D u_p, u_div; uniform vec2 u_texel;
    void main() {
      float l = texture(u_p, uv - vec2(u_texel.x, 0)).x, r = texture(u_p, uv + vec2(u_texel.x, 0)).x;
      float b = texture(u_p, uv - vec2(0, u_texel.y)).x, t = texture(u_p, uv + vec2(0, u_texel.y)).x;
      o = vec4((l + r + b + t - texture(u_div, uv).x) * 0.25, 0, 0, 1);
    }`,
  subtract: `uniform sampler2D u_p, u_vel; uniform vec2 u_texel;
    void main() {
      float l = texture(u_p, uv - vec2(u_texel.x, 0)).x, r = texture(u_p, uv + vec2(u_texel.x, 0)).x;
      float b = texture(u_p, uv - vec2(0, u_texel.y)).x, t = texture(u_p, uv + vec2(0, u_texel.y)).x;
      o = vec4(texture(u_vel, uv).xy - 0.5 * vec2(r - l, t - b), 0, 1);
    }`,
  scale: `uniform sampler2D u_src; uniform float u_keep; void main() { o = u_keep * texture(u_src, uv); }`,
  show: `uniform sampler2D u_src, u_vel, u_atlas; uniform vec2 u_cells; uniform vec3 u_tone; uniform float u_alpha, u_time, u_n;
    float h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
    }
    void main() {
      vec2 g = uv * u_cells, cell = floor(g), f = fract(g), at = (cell + 0.5) / u_cells;
      float dye = clamp(texture(u_src, at).r * 4.0, 0.0, 1.0);
      float ambient = smoothstep(0.7, 0.98, noise(cell * vec2(0.0375, 0.06) + vec2(u_time * 0.05, u_time * 0.031))) * 0.3;
      float level = max(dye, ambient);
      if (level < 0.05) { o = vec4(0); return; }
      float idx = floor(min(level, 0.999) * (u_n - 1.0)) + 1.0;
      if (length(texture(u_vel, at).xy) > 40.0 && h2(cell + floor(u_time * 18.0)) > 0.5) idx = 1.0 + floor(h2(cell * 1.7 + floor(u_time * 18.0)) * (u_n - 1.0));
      float a = texture(u_atlas, vec2((idx + f.x) / u_n, 1.0 - f.y)).a;
      o = vec4(u_tone, a * (dye >= ambient ? u_alpha : 0.0));
    }`,
};

export function createFluid(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;

  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vert = shader(gl.VERTEX_SHADER, VERT);
  const programs = Object.fromEntries(Object.entries(FRAG).map(([name, body]) => {
    const prog = gl.createProgram();
    gl.attachShader(prog, vert);
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float; in vec2 uv; out vec4 o;\n${body}`));
    gl.bindAttribLocation(prog, 0, 'p');
    gl.linkProgram(prog);
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) {
      const { name: n } = gl.getActiveUniform(prog, i);
      u[n] = gl.getUniformLocation(prog, n);
    }
    return [name, { prog, u }];
  }));

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const target = (w, h) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  };
  const pair = (w, h) => ({ read: target(w, h), write: target(w, h), swap() { [this.read, this.write] = [this.write, this.read]; } });

  // The ramp runs from sparse to dense. Index 0 is blank and never drawn.
  const RAMP = [' ', '·', ':', '-', '=', '+', '×', '*', '≈', '∑', '∫', '∂', '∇', '#', '▓', '█'];
  const atlas = (() => {
    const c = document.createElement('canvas');
    c.width = RAMP.length * 30; c.height = 48;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.font = '300 36px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
    RAMP.forEach((ch, i) => x.fillText(ch, i * 30 + 15, 25));
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    return { tex };
  })();

  let sim, vel, dye, pressure, div, aspect = 1, cells = [1, 1], time = 0, tone = [1, 1, 1];
  const splats = [];

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * Math.min(devicePixelRatio, 1.5)); canvas.height = Math.round(h * Math.min(devicePixelRatio, 1.5));
    aspect = w / h;
    cells = [Math.floor(w / (7 * 30 / 48)), Math.floor(h / 7)];
    sim = { w: Math.round(128 * Math.max(aspect, 1)), h: Math.round(128 / Math.min(aspect, 1)) };
    const dyeW = Math.round(512 * Math.max(aspect, 1)), dyeH = Math.round(512 / Math.min(aspect, 1));
    vel = pair(sim.w, sim.h); pressure = pair(sim.w, sim.h); div = target(sim.w, sim.h); dye = pair(dyeW, dyeH);
  }

  function pass(name, out, uniforms) {
    const { prog, u } = programs[name];
    gl.useProgram(prog);
    let unit = 0;
    for (const [k, v] of Object.entries(uniforms)) {
      if (v && v.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(u[k], unit++); }
      else if (typeof v === 'number') gl.uniform1f(u[k], v);
      else if (v.length === 2) gl.uniform2fv(u[k], v);
      else gl.uniform3fv(u[k], v);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.fb : null);
    gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function step(dt) {
    const texel = [1 / sim.w, 1 / sim.h];
    pass('advect', vel.write, { u_vel: vel.read, u_src: vel.read, u_texel: texel, u_dt: dt, u_keep: 0.985 }); vel.swap();
    for (const s of splats.splice(0)) {
      pass('splat', vel.write, { u_src: vel.read, u_at: s.at, u_add: [s.dx, s.dy, 0], u_r: s.r, u_aspect: aspect }); vel.swap();
      pass('splat', dye.write, { u_src: dye.read, u_at: s.at, u_add: s.color, u_r: s.r, u_aspect: aspect }); dye.swap();
    }
    pass('divergence', div, { u_vel: vel.read, u_texel: texel });
    pass('scale', pressure.write, { u_src: pressure.read, u_keep: 0.8 }); pressure.swap();
    for (let i = 0; i < 20; i++) { pass('jacobi', pressure.write, { u_p: pressure.read, u_div: div, u_texel: texel }); pressure.swap(); }
    pass('subtract', vel.write, { u_p: pressure.read, u_vel: vel.read, u_texel: texel }); vel.swap();
    pass('advect', dye.write, { u_vel: vel.read, u_src: dye.read, u_texel: texel, u_dt: dt, u_keep: Math.exp(-4 * dt) }); dye.swap();
    time += dt;
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT);
    pass('show', null, { u_src: dye.read, u_vel: vel.read, u_atlas: atlas, u_cells: cells, u_tone: tone, u_alpha: 0.4, u_time: time, u_n: RAMP.length });
  }

  resize();
  return {
    resize,
    frame: step,
    tone(rgb) { tone = rgb; },
    // x and y are 0..1 from the top left. dx and dy are the pointer's move in the same units over dt. amount is dye.
    splat(x, y, dx, dy, amount, dt = 1 / 60, r = 0.0012) {
      splats.push({ at: [x, 1 - y], dx: (dx * sim.w * 0.6) / dt, dy: (-dy * sim.h * 0.6) / dt, color: [amount, amount, amount], r });
    },
  };
}
