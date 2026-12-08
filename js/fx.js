'use strict';
// Effects, drawn as chunky pixels at art resolution: slashes, sparks, dust and cut lines.
// Everything here is a function of time and hashed noise (never Math.random), so effects can never
// change a fight, and the same moment always looks the same.

const Fx = {
  list: [], seed: 1,

  clear() { this.list.length = 0; },
  add(o) { o.seed = this.seed++; this.list.push(o); return o; },

  // A slash: a pixel crescent swept round (x, y) from angle a0 to a1 (degrees, 0 = forward, 90 = up).
  // dir: 1 facing right, -1 facing left. r: outer radius. w: thickness. tones: [edge, light, deep].
  slash(o) { return this.add(Object.assign({ type: 'slash', life: 0.2, ry: 0.92, dir: 1, tones: ['#fff6e6', '#ffc48a', '#d8603c'] }, o)); },
  // Square sparks thrown from (x, y), mostly along (dx, dy).
  sparks(o) { return this.add(Object.assign({ type: 'sparks', life: 0.34, n: 8, speed: 130, dx: 1, dy: -0.4, tones: ['#fff6dc', '#ffd27a', '#e8823c'] }, o)); },
  // A puff of dust at floor level.
  dust(o) { return this.add(Object.assign({ type: 'dust', life: 0.42, n: 5, dir: 1 }, o)); },
  // A thin bright line through the target on a clean hit.
  cut(o) { return this.add(Object.assign({ type: 'cut', life: 0.14, len: 22, ang: 30 }, o)); },
  // A small four-point star at the point of contact.
  star(o) { return this.add(Object.assign({ type: 'star', life: 0.1, size: 5 }, o)); },

  // A ring: bright leading edge, ragged deep back edge, flattened onto the floor by ry, breaking into
  // arcs as it fades. r0 to r1 over its life.
  ring(o) { return this.add(Object.assign({ type: 'ring', life: 0.36, r0: 4, r1: 30, ry: 0.36, tones: ['#fff6e2', '#ffb070', '#c8402e'] }, o)); },
  // A streak: a beam of light run straight through from x0 to x1 at height y, thinning as it fades.
  streak(o) { return this.add(Object.assign({ type: 'streak', life: 0.3, tones: ['#ffffff', '#ffd08a', '#e8583a', '#7a1424'] }, o)); },

  // A loose feather: drifts down, rocking side to side and turning, settles on the floor and fades.
  feather(o) { return this.add(Object.assign({ type: 'feather', life: 2.2, floorY: o.y + 40, tones: ['#3a3248', '#1e1a2a', '#0c0a14'] }, o)); },
  // A red mark on the floor where an attack along the floor will land: it gathers until the moment.
  mark(o) { return this.add(Object.assign({ type: 'mark', floor: true, life: 0.8, rx: 21, ry: 5 }, o)); },
  // A shock wave along the floor from x0 to x1, reaching x1 after dur: rock shards burst up behind its front.
  wave(o) { return this.add(Object.assign({ type: 'wave', dur: 0.34 }, o, { life: (o.dur || 0.34) + 0.75 })); },

  // q counts in art pixels. t: the fight clock. Effects on the floor are drawn first, under the fighters.
  drawFloor(q, t) {
    for (const e of this.list) {
      if (!e.floor || t < e.t0 || t >= e.t0 + e.life) continue;
      if (e.place) { Object.assign(e, e.place()); e.place = null; }          // (v0.70.8) e.place: where it goes, found when it first shows
      const u = (t - e.t0) / e.life;
      if (e.type === 'mark') drawMark(q, e, u, t);
      else if (e.type === 'wave') drawWave(q, e, t - e.t0);
      else if (typeof FX_KINDS !== 'undefined' && FX_KINDS[e.type]) FX_KINDS[e.type](q, e, u, t - e.t0, t);
    }
  },
  draw(q, t) {
    this.list = this.list.filter(e => t < e.t0 + e.life);
    this.lastT = t;
    for (const e of this.list) {
      if (t < e.t0 || e.floor || e.over) continue;
      if (e.place) { Object.assign(e, e.place()); e.place = null; }          // (v0.70.8) placed on the pose it shows on, not the one before
      const u = (t - e.t0) / e.life;
      if (e.type === 'slash') drawSlash(q, e, u);
      else if (e.type === 'sparks') drawSparks(q, e, t - e.t0, u);
      else if (e.type === 'dust') drawDust(q, e, t - e.t0, u);
      else if (e.type === 'cut') drawCut(q, e, u);
      else if (e.type === 'star') drawStar(q, e, u);
      else if (e.type === 'wave') drawWave(q, e, t - e.t0);
      else if (e.type === 'ring') drawRing(q, e, u);
      else if (e.type === 'streak') drawStreak(q, e, u);
      else if (e.type === 'feather') drawFeather(q, e, t - e.t0, u);
      else if (typeof FX_KINDS !== 'undefined' && FX_KINDS[e.type]) FX_KINDS[e.type](q, e, u, t - e.t0, t);
    }
  },
  // (v0.72.0, Night Hunt) effects marked over: drawn by a field over everything else, its front layer included (the
  // night's dark, and what shows through it), on the clock of the last draw
  drawOver(q) {
    const t = this.lastT; if (t == null) return;
    for (const e of this.list) {
      if (!e.over || t < e.t0 || t >= e.t0 + e.life) continue;
      if (e.place) { Object.assign(e, e.place()); e.place = null; }
      if (typeof FX_KINDS !== 'undefined' && FX_KINDS[e.type]) FX_KINDS[e.type](q, e, (t - e.t0) / e.life, t - e.t0, t);
    }
  },
};

function drawRing(q, e, u) {
  const r = lerp(e.r0, e.r1, easeOut(u)), w = Math.max(1, 3 * (1 - u)), n = Math.ceil(r * 7), cx = e.x, cy = e.y;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU;
    if (u > 0.4 && hash2(Math.floor(a * 5), e.seed, 2) < (u - 0.4) * 1.6) continue;          // breaks into arcs
    for (let d = 0; d < w; d++) {
      const rr = r - d, x = Math.round(cx + Math.cos(a) * rr), y = Math.round(cy + Math.sin(a) * rr * e.ry);
      fxPx(q, x, y, e.tones[d < 1 ? (u < 0.5 ? 0 : 1) : d < 2 ? 1 : 2]);
    }
  }
}

function drawStreak(q, e, u) {
  const n = Math.round(Math.abs(e.x1 - e.x0)), dir = Math.sign(e.x1 - e.x0) || 1, grow = easeOut(u / 0.25), half = Math.max(0, Math.round(2.5 * (1 - u)));
  for (let i = 0; i <= n * grow; i++) {
    const x = Math.round(e.x0 + dir * i), k = i / n;
    if (u > 0.5 && hash2(i >> 1, e.seed, 3) < (u - 0.5) * 2) continue;
    for (let d = -half - 1; d <= half + 1; d++) {
      const ad = Math.abs(d), c = ad === 0 ? e.tones[u < 0.4 ? 0 : 1] : ad <= half ? e.tones[ad === 1 ? 1 : 2] : e.tones[3];
      if (ad > half && hash2(i, d, e.seed) < 0.5) continue;
      fxPx(q, x, Math.round(e.y + d + Math.sin(k * 9 + e.seed) * 0.4), c);
    }
  }
}

const fxPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(x, y, 1, 1); };

function drawSlash(q, e, u) {
  const span = e.a1 - e.a0, R = e.r, W = e.w * (1 - 0.45 * u);
  // the leading end sweeps across in the first third; the trailing end follows it
  const head = easeOut(u / 0.3), tail = smooth((u - 0.22) / 0.78);
  if (head <= tail) return;
  const cx = Math.round(e.x), cy = Math.round(e.y), fade = u > 0.78 ? 2 : u > 0.56 ? 1 : 0;
  for (let y = -R - 1; y <= R + 1; y++) {
    for (let x = -R - 1; x <= R + 1; x++) {
      const dx = (x + 0.5) * e.dir, dy = -(y + 0.5) / e.ry, rad = Math.sqrt(dx * dx + dy * dy);
      if (rad > R || rad < R - W - 1) continue;
      let rel = Math.atan2(dy, dx) * 180 / Math.PI - e.a0;
      if (span < 0) { while (rel > 0) rel -= 360; while (rel <= -360) rel += 360; } else { while (rel < 0) rel += 360; while (rel >= 360) rel -= 360; }
      const s = rel / span;
      if (s < tail || s > head) continue;
      // thickest two thirds of the way along, pointed at both ends
      const k = (s - tail) / (head - tail), thick = W * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.8)), 0.75);
      const depth = R - rad;
      if (depth > thick) continue;
      // a ragged trailing edge and inner edge
      const hx = cx + x, hy = cy + y;
      if (k < 0.3 && hash2(hx, hy, e.seed) < (0.3 - k) * 2.2) continue;
      if (depth > thick - 1.5 && hash2(hx >> 1, hy, e.seed + 1) < 0.45) continue;
      if (fade === 2 && ((hx + hy) & 1)) continue;
      if (fade === 1 && bayer(hx, hy) < 0.25) continue;
      fxPx(q, hx, hy, depth < 1.6 ? e.tones[0] : depth < thick * 0.55 ? e.tones[1] : e.tones[2]);
    }
  }
}

function drawSparks(q, e, dt, u) {
  for (let i = 0; i < e.n; i++) {
    const a = Math.atan2(e.dy, e.dx) + (hash2(i, e.seed, 1) - 0.5) * 2.2, sp = e.speed * (0.4 + hash2(i, e.seed, 2) * 0.9);
    const life = 0.5 + hash2(i, e.seed, 3) * 0.5, k = u / life;
    if (k >= 1) continue;
    // fast at first, then dragged down
    const d = sp * (1 - Math.exp(-dt * 7)) / 7;
    const x = Math.round(e.x + Math.cos(a) * d), y = Math.round(e.y + Math.sin(a) * d + 120 * dt * dt);
    const c = k < 0.3 ? e.tones[0] : k < 0.65 ? e.tones[1] : e.tones[2], big = k < 0.45 && hash2(i, e.seed, 4) < 0.6;
    if (big) { q.fillStyle = c; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); } else fxPx(q, x, y, c);
  }
}

function drawDust(q, e, dt, u) {
  const T = ['#d8cfc4', '#a89e9c', '#6f6878'];
  for (let i = 0; i < e.n; i++) {
    const vx = -e.dir * (10 + hash2(i, e.seed, 5) * 26), r = (2 + hash2(i, e.seed, 6) * 3) * (0.6 + u * 0.7);
    const cx = e.x + vx * (1 - Math.exp(-dt * 5)) / 2.2 + (hash2(i, e.seed, 7) - 0.5) * 8, cy = e.y - 1 - dt * (6 + hash2(i, e.seed, 8) * 12) - r * 0.5;
    for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) {
      const d = Math.hypot(x, y * 1.3) / r;
      if (d > 1) continue;
      const hx = Math.round(cx + x), hy = Math.round(cy + y);
      if (hash2(hx, hy, e.seed + i) < u * 1.15 - 0.1 + d * 0.25) continue;      // holes that grow as it thins
      fxPx(q, hx, hy, T[y < -r * 0.3 ? 0 : d > 0.7 ? 2 : 1]);
    }
  }
}

function drawCut(q, e, u) {
  const a = e.ang * Math.PI / 180, n = Math.round(e.len * (u < 0.3 ? u / 0.3 : 1)), c = u < 0.45 ? '#ffffff' : u < 0.75 ? '#ffe2b0' : '#e8823c';
  for (let i = -n; i <= n; i++) {
    if (u > 0.6 && hash2(i, e.seed, 9) < (u - 0.6) * 2) continue;
    fxPx(q, Math.round(e.x + Math.cos(a) * i * e.dir), Math.round(e.y - Math.sin(a) * i), c);
  }
}

function drawStar(q, e, u) {
  const s = Math.max(1, Math.round(e.size * (u < 0.4 ? 0.6 + u : 1.2 - u * 0.8))), x = Math.round(e.x), y = Math.round(e.y);
  q.fillStyle = u < 0.6 ? '#ffffff' : '#ffe2b0';
  q.fillRect(x - s, y, s * 2 + 1, 1); q.fillRect(x, y - s, 1, s * 2 + 1);
  q.fillRect(x - 1, y - 1, 3, 3);
}

// The floor mark: a ring of red pixels that fills in toward its middle as the attack comes, and pulses.
function drawMark(q, e, u, t) {
  const fill = smooth(u / 0.85), pulse = Math.floor(t * 12) % 2, cx = Math.round(e.x), cy = Math.round(e.y);
  for (let y = -e.ry - 1; y <= e.ry + 1; y++) {
    for (let x = -e.rx - 1; x <= e.rx + 1; x++) {
      const d = Math.hypot(x / e.rx, y / e.ry);
      if (d > 1.04) continue;
      const ring = d > 0.82, k = 1 - d;
      if (ring) { if (u < 0.92 || pulse) fxPx(q, cx + x, cy + y, pulse ? '#ff6a4a' : '#d8282a'); continue; }
      if (bayer(cx + x, cy + y) < fill * (0.35 + k * 0.5)) fxPx(q, cx + x, cy + y, k > 0.6 && fill > 0.7 ? '#ff8a5a' : '#a8181e');
    }
  }
}

// The shock wave (redrawn in v0.8.6: it was a row of thin one-pixel ticks, close to the specks the user
// turned down for fire). The floor itself heaves: slabs of paving are thrown up one after another along
// the line, each a solid wedge of stone tipped toward the way the wave runs, lit along its top edge and
// dark beneath, bigger the further it has run; a seam glows under each as it breaks and cools; chips fly
// off the top; dust rolls up behind. Slabs are of uneven width and unevenly spaced (even spacing reads as
// a fence). Each stands a moment and sinks back. The front still reaches x1 exactly dur after the start.
function drawWave(q, e, dt) {
  const span = e.x1 - e.x0, L = Math.abs(span), dir = Math.sign(span) || 1;
  const T = ['#efe4f2', '#bfaeca', '#8d7c9c', '#5a4b69', '#271f2e'], HOT = ['#fff0c0', '#ffa63a', '#a0501c'];
  for (let x = 5, i = 0; x < L; i++) {
    const w = 8 + Math.floor(hash2(i, e.seed, 1) * 11), gap = 1 + Math.floor(hash2(i, e.seed, 2) * 9), k = x / L, age = dt - k * e.dur;
    const cx = e.x0 + dir * (x + w / 2), y0 = Math.round(e.y + (hash2(i, e.seed, 5) - 0.5) * 4);
    x += w + gap;
    if (age < 0) continue;
    // up fast, held, and back down
    const H = (6 + 11 * hash2(i, e.seed, 4)) * (0.7 + 0.8 * k), up = age < 0.06 ? easeOut(age / 0.06) : age < 0.2 ? 1 : 1 - smooth((age - 0.2) / 0.34);
    const h = Math.round(H * up), lean = dir * (1 + hash2(i, e.seed, 6) * 4), notch = hash2(i, e.seed, 7);
    // the seam it broke along: white-hot, amber, then a dark crack that goes in a flicker
    if (age < 0.7 && !(age > 0.5 && ((Math.round(cx) + Math.floor(dt * 30)) & 1))) {
      q.fillStyle = age < 0.05 ? HOT[0] : age < 0.13 ? HOT[1] : age < 0.26 ? HOT[2] : T[4];
      q.fillRect(Math.round(cx - w / 2) - 1, y0, w + 2, 1);
      if (age < 0.13) { q.fillStyle = HOT[2]; q.fillRect(Math.round(cx - w / 2), y0 + 1, w, 1); }
    }
    // the slab: a wedge, widest at the floor, its top a broken edge
    for (let r = 0; r < h; r++) {
      const f = r / Math.max(1, H), ww = Math.max(2, Math.round(w * (1 - 0.6 * f))), mx = cx + lean * f, x0 = Math.round(mx - ww / 2), y = y0 - 1 - r;
      const top = r === h - 1;
      for (let c = 0; c < ww; c++) {
        if (top && ((c === 1 && notch < 0.5) || (c === ww - 2 && notch > 0.3))) continue;          // the broken edge
        const lit = dir > 0 ? c < ww * 0.4 : c > ww * 0.6;                                          // the side the wave came from catches the light
        fxPx(q, x0 + c, y, top || (r === h - 2 && c === (dir > 0 ? 0 : ww - 1)) ? T[0] : r === 0 ? T[4] : lit ? T[1] : c === (dir > 0 ? ww - 1 : 0) ? T[3] : T[2]);
      }
    }
    // chips off the top, thrown on ahead
    for (let j = 0; j < 2; j++) {
      const vx = dir * (14 + hash2(i, j, e.seed) * 46) - 8, vy = 62 + hash2(i, j + 3, e.seed) * 60, px = cx + vx * age, py = y0 - H * 0.7 - vy * age + 230 * age * age;
      if (py < y0 && age < 0.6) { q.fillStyle = j ? T[1] : T[2]; q.fillRect(Math.round(px), Math.round(py), hash2(i, j, 9) < 0.5 ? 2 : 1, hash2(i, j, 9) < 0.5 ? 2 : 1); }
    }
    // dust rolling up behind it, thinning as it rises
    if (age > 0.03 && age < 0.6 && i % 2 === 0) {
      const rr = 2.5 + age * 11, px = cx - dir * (4 + age * 14), py = y0 - 3 - age * 16;
      for (let yy = -Math.ceil(rr); yy <= Math.ceil(rr); yy++) for (let xx = -Math.ceil(rr); xx <= Math.ceil(rr); xx++) {
        const d = Math.hypot(xx, yy * 1.3) / rr;
        if (d > 1) continue;
        const hx = Math.round(px + xx), hy = Math.round(py + yy);
        if (hy > y0 || hash2(hx, hy, e.seed + i) < age * 1.9 - 0.1 + d * 0.3) continue;
        fxPx(q, hx, hy, yy < -rr * 0.3 ? '#d8cfc4' : d > 0.7 ? '#6f6878' : '#a89e9c');
      }
    }
  }
}

function drawFeather(q, e, dt, u) {
  // falls slowly, swinging like a pendulum; its angle follows the swing; three frames of a small blade
  const fall = Math.min(e.floorY - e.y, dt * 16), sw = Math.sin(dt * 3.4 + e.seed), x = Math.round(e.x + sw * 6 + dt * 3), y = Math.round(e.y + fall);
  if (u > 0.8 && ((x + y + Math.floor(dt * 12)) & 1)) return;
  const down = fall >= e.floorY - e.y - 0.5, f = down ? 0 : sw > 0.35 ? 1 : sw < -0.35 ? 2 : 0;
  const shapes = [[[-2, 0], [-1, 0], [0, 0], [1, 0], [2, -1]], [[-2, -1], [-1, -1], [0, 0], [1, 0], [2, 1]], [[-2, 1], [-1, 0], [0, 0], [1, -1], [2, -1]]];
  shapes[f].forEach(([dx, dy], i) => fxPx(q, x + dx, y + dy, i === 0 ? (e.red ? '#b8282e' : e.tones[0]) : i < 3 ? e.tones[1] : e.tones[2]));
}
