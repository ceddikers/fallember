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

  // A red mark on the floor where an attack along the floor will land: it gathers until the moment.
  mark(o) { return this.add(Object.assign({ type: 'mark', floor: true, life: 0.8, rx: 21, ry: 5 }, o)); },
  // A shock wave along the floor from x0 to x1, reaching x1 after dur: rock shards burst up behind its front.
  wave(o) { return this.add(Object.assign({ type: 'wave', dur: 0.34 }, o, { life: (o.dur || 0.34) + 0.4 })); },

  // q counts in art pixels. t: the fight clock. Effects on the floor are drawn first, under the fighters.
  drawFloor(q, t) {
    for (const e of this.list) {
      if (!e.floor || t < e.t0 || t >= e.t0 + e.life) continue;
      const u = (t - e.t0) / e.life;
      if (e.type === 'mark') drawMark(q, e, u, t);
      else if (e.type === 'wave') drawWave(q, e, t - e.t0);
    }
  },
  draw(q, t) {
    this.list = this.list.filter(e => t < e.t0 + e.life);
    for (const e of this.list) {
      if (t < e.t0 || e.floor) continue;
      const u = (t - e.t0) / e.life;
      if (e.type === 'slash') drawSlash(q, e, u);
      else if (e.type === 'sparks') drawSparks(q, e, t - e.t0, u);
      else if (e.type === 'dust') drawDust(q, e, t - e.t0, u);
      else if (e.type === 'cut') drawCut(q, e, u);
      else if (e.type === 'star') drawStar(q, e, u);
      else if (e.type === 'wave') drawWave(q, e, t - e.t0);
    }
  },
};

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

// The shock wave: a glowing crack runs along the floor, and a crest of stone shards bursts up at its
// front and falls back behind it, with dust.
function drawWave(q, e, dt) {
  const span = e.x1 - e.x0, n = Math.ceil(Math.abs(span) / 2), dir = Math.sign(span);
  const tones = ['#f4ecdc', '#c8bfae', '#8a8276', '#4a4440'];
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = Math.round(e.x0 + span * k), born = k * e.dur, age = dt - born;
    if (age < 0) continue;
    // the crack: hot just behind the front, then dark
    const cy = Math.round(e.y + (hash2(i >> 1, e.seed, 1) - 0.5) * 2);
    if (age < 0.6) fxPx(q, x, cy, age < 0.08 ? '#ffe6a0' : age < 0.18 ? '#e8823c' : '#2a2422');
    // shards: a crest at the front, up fast, then down
    if (age < 0.3 && i % 3 !== 2) {
      const h = Math.round((5 + hash2(i, e.seed, 2) * 9) * Math.sin(Math.PI * age / 0.3));
      const lean = hash2(i, e.seed, 6) < 0.5 ? 0 : dir;
      for (let y = 0; y < h; y++) {
        const c = tones[Math.min(3, Math.floor(y / Math.max(1, h) * 2.5) + (age > 0.2 ? 1 : 0))];
        fxPx(q, x + (y > h * 0.6 ? lean : 0), cy - y, c);
        if (y < h - 2 && i % 3 === 0) fxPx(q, x + 1, cy - y, tones[3]);
      }
    }
    // dust rising behind
    if (age > 0.04 && age < 0.5 && hash2(i, e.seed, 4) < 0.5) {
      const r = 1 + age * 10, y0 = Math.round(cy - 2 - age * 18 - hash2(i, e.seed, 7) * 4);
      if (hash2(i, Math.floor(dt * 30), e.seed) < 0.75 - age) fxPx(q, x + Math.round((hash2(i, e.seed, 5) - 0.5) * r * 2), y0, age < 0.2 ? '#d8cfc4' : '#a89e9c');
    }
  }
}
