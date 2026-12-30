'use strict';
// Effects, drawn as chunky pixels at art resolution: slashes, sparks, dust and cut lines.
// Everything here is a function of time and hashed noise (never Math.random), so effects can never
// change a fight, and the same moment always looks the same.

const Fx = {
  list: [], seed: 1, fr: 0, newest: {},

  clear() { this.list.length = 0; },
  // (2026-12-23) an effect made afresh every frame (a trail, a halo, a glow that follows something) lives 1/30 s of the fight's clock: two copies of
  // it, one frame apart. In slow motion that clock crawls, and on a fast screen frames are shorter, so ten copies lay over each other and a soft
  // glow burnt solid (the Stranger's Vault). fr counts the frames; copies older than their life at 60 a second go as a new one comes.
  add(o) {
    o.seed = this.seed++; if (FX_HIDE) return o;
    if (o.life > 0.0002 && o.life <= 0.06) { const n = this.fr; o.fr = n; if (this.newest[o.type] !== n) { this.newest[o.type] = n; if (this.list.some(e => e.type === o.type && e.fr != null)) this.list = this.list.filter(e => e.type !== o.type || e.fr == null || n - e.fr < Math.max(1, Math.round(e.life * 60))); } }
    this.list.push(o); return o;
  },          // (plan 59: FX_HIDE, below)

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
  star(o) { return this.add(Object.assign({ type: 'star', life: HITS_C16 ? 0.24 : 0.1, size: 5 }, o)); },
  // (v0.89.1, plan 43, sheet C16 row 2) A heavy blow's burst: a ragged star of fire, white at its heart, that swells,
  // then tears into dark red curls that drift off. r: how far it reaches; tones as the fire's (hot to cool).
  burst(o) { return this.add(Object.assign({ type: 'burst', life: 0.42, r: 14, tones: ['#ffffff', '#fff0b8', '#ffc24a', '#ff7a1e', '#d8401a', '#8a1c14'] }, o)); },
  // (sheet C16 row 4) Sparks struck off steel: blue-white streaks fanning out of one point, and the edge that took it
  // glinting. ang: where they fan toward (degrees); tones: [white, light, mid, deep].
  spray(o) { return this.add(Object.assign({ type: 'spray', life: 0.36, n: 12, speed: 240, ang: 150, spread: 0.7, tones: ['#ffffff', '#cfe8ff', '#6aa8ff', '#2a5ad8'] }, o)); },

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
      if (t < e.t0 || e.floor || e.over || e.hitBehind) continue;
      this.drawOne(q, e, t);
    }
  },
  // (2026-12-13) effects marked hitBehind (a fighter): drawn just behind that fighter and in front of whoever stands behind them, so
  // a hit's burst never covers the one it lands on (View.draw asks for them, fighter by fighter)
  drawBehind(q, u, t) { for (const e of this.list) if (e.hitBehind === u && !e.floor && !e.over && t >= e.t0 && t < e.t0 + e.life) this.drawOne(q, e, t); },
  drawOne(q, e, t) {
    {
      if (e.place) { Object.assign(e, e.place()); e.place = null; }          // (v0.70.8) placed on the pose it shows on, not the one before
      const u = (t - e.t0) / e.life;
      if (e.type === 'slash') drawSlash(q, e, u);
      else if (e.type === 'sparks') drawSparks(q, e, t - e.t0, u);
      else if (e.type === 'dust') drawDust(q, e, t - e.t0, u);
      else if (e.type === 'cut') drawCut(q, e, u);
      else if (e.type === 'star') drawStar(q, e, u);
      else if (e.type === 'burst') drawBurst(q, e, u, t - e.t0, t);
      else if (e.type === 'spray') drawSpray(q, e, t - e.t0, u);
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

// A broken inner arc follows the blade. Chips leave the outer edge on
// tangents at the instant the sweep reaches them (inverse cubic ease-out).
function drawSlashWake(q, e, u, head, tail) {
  const span = (e.a1 - e.a0) * Math.PI / 180, start = e.a0 * Math.PI / 180;
  const r = e.r - e.w - 2, count = Math.min(12, Math.ceil(e.r * Math.abs(span) / 14));
  const steps = Math.ceil(r * Math.abs(span) * 1.5);
  for (let j = Math.ceil(tail * steps); j < head * steps; j++) {
    const s = j / steps, k = (s - tail) / (head - tail);
    if (k < 0.09 || (k > 0.26 && k < 0.33) || k > 0.76) continue;
    const a = start + s * span, radius = r + 3 * k;
    const x = Math.round(e.x + e.dir * radius * Math.cos(a));
    const y = Math.round(e.y - e.ry * radius * Math.sin(a));
    if (u < 0.48 || bayer(x, y) > (u - 0.48) * 2.5)
      fxPx(q, x, y, e.tones[k > 0.5 && u < 0.45 ? 1 : 2]);
  }
  for (let i = 0; i < count; i++) {
    const s = (i + hash2(i, e.seed, 21)) / count;
    const age = (u - 0.3 * (1 - Math.cbrt(1 - s))) / (0.4 + 0.36 * hash2(i, e.seed, 22));
    if (age <= 0 || age >= 1) continue;
    const a = start + s * span, c = Math.cos(a), h = Math.sin(a);
    const travel = e.r * (0.22 + 0.31 * hash2(i, e.seed, 23));
    const d = travel * (2 - age) * age, len = Math.min(d, 5 * (1 - age) ** 2);
    const dx = -e.dir * h * Math.sign(span), dy = -e.ry * c * Math.sign(span);
    const x = e.x + e.dir * c * (e.r + 2) + dx * d;
    const y = e.y - e.ry * h * (e.r + 2) + dy * d + 5 * age * age;
    fxLine(q, Math.round(x - dx * len), Math.round(y - dy * len), Math.round(x), Math.round(y), e.tones[age < 0.35 ? 1 : 2]);
    if (age < 0.7) fxPx(q, Math.round(x), Math.round(y), e.tones[age < 0.28 ? 0 : 1]);
  }
}

function drawSlash(q, e, u) {
  const span = e.a1 - e.a0, R = e.r, W = e.w * (1 - 0.45 * u);
  // the leading end sweeps across in the first third; the trailing end follows it
  const head = easeOut(u / 0.3), tail = smooth((u - 0.22) / 0.78);
  if (head <= tail) return;
  if (e.type === 'slash' && R >= 20 && e.w >= 4 && R > e.w + 5)
    drawSlashWake(q, e, u, head, tail);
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
    if (HITS_C16) {
      // (v0.89.1, sheet C16) a streak along its flight: from where it was a moment ago to where it is, longest while fast
      const db = sp * (1 - Math.exp(-Math.max(0, dt - 0.035) * 7)) / 7, dtb = Math.max(0, dt - 0.035);
      const bx = Math.round(e.x + Math.cos(a) * db), by = Math.round(e.y + Math.sin(a) * db + 120 * dtb * dtb);
      fxLine(q, bx, by, x, y, k < 0.5 ? e.tones[1] : e.tones[2]); fxPx(q, x, y, c);
      if (big) fxPx(q, x + Math.sign(x - bx), y, c);
      continue;
    }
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
  if (HITS_C16) return drawCutC16(q, e, u);
  const a = e.ang * Math.PI / 180, n = Math.round(e.len * (u < 0.3 ? u / 0.3 : 1)), c = u < 0.45 ? '#ffffff' : u < 0.75 ? '#ffe2b0' : '#e8823c';
  for (let i = -n; i <= n; i++) {
    if (u > 0.6 && hash2(i, e.seed, 9) < (u - 0.6) * 2) continue;
    fxPx(q, Math.round(e.x + Math.cos(a) * i * e.dir), Math.round(e.y - Math.sin(a) * i), c);
  }
}

function drawStar(q, e, u) {
  if (HITS_C16) return drawStarC16(q, e, u);
  const s = Math.max(1, Math.round(e.size * (u < 0.4 ? 0.6 + u : 1.2 - u * 0.8))), x = Math.round(e.x), y = Math.round(e.y);
  q.fillStyle = u < 0.6 ? '#ffffff' : '#ffe2b0';
  q.fillRect(x - s, y, s * 2 + 1, 1); q.fillRect(x, y - s, 1, s * 2 + 1);
  q.fillRect(x - 1, y - 1, 3, 3);
}

// ---- (v0.89.1, plan 43) hits after the user's sheet C16. ?hits=old in the address shows the hits as they were.
const HITS_C16 = !(typeof location !== 'undefined' && /[?&]hits=old\b/.test(location.search));
// ---- (plan 59) the animation kit pass. Every change it makes checks ANIM59 first; ?kit=old in the address draws
// those moves as they were, so old and new can be filmed side by side and a family can be put back on its own.
// ?nofx=1 (for films only): no effects are added, so a body's weight and outline can be judged bare, as the kit asks
const FX_HIDE = typeof location !== 'undefined' && /[?&]nofx=1\b/.test(location.search);
const ANIM59 = !(typeof location !== 'undefined' && /[?&]kit=old\b/.test(location.search));
// ---- (plan 62, 2026-12-17) the wait and the finish: the poses of every move, checked one at a time. ?kit=61 shows the
// game as it was before this plan (plan 61's motion), ?kit=old as it was before plan 59.
const ANIM62 = ANIM59 && !(typeof location !== 'undefined' && /[?&]kit=61\b/.test(location.search));
// (plan 63: hits that land hard, bigger poses, js/anim63.js) on unless ?kit=62 (plan 62's game) or ?kit=61
const ANIM63 = ANIM62 && !(typeof location !== 'undefined' && /[?&]kit=62\b/.test(location.search));
function fxLine(q, x0, y0, x1, y1, col) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) fxPx(q, Math.round(x0 + (x1 - x0) * (n ? i / n : 0)), Math.round(y0 + (y1 - y0) * (n ? i / n : 0)), col);
}
// a long thin diamond along angle a (radians, art y down) through (x, y): half-length l, half-width h
function fxDiamond(q, x, y, a, l, h, col) {
  const c = Math.cos(a), s = Math.sin(a), R = Math.ceil(l) + 1;
  const w = Math.max(0.5, h), x0 = Math.round(x), y0 = Math.round(y);
  // Project the four tips onto y, then clip each row to the strip |ac| <= w.
  // Leave a pixel of rounding room and let the original test decide every edge.
  const rows = l > 0 ? Math.min(R, Math.ceil(Math.max(Math.abs(l * s), Math.abs(w * c))) + 1) : R;
  const trim = l > 0 && Math.abs(s) * R > w, span = trim ? w / Math.abs(s) : R;
  for (let j = -rows; j <= rows; j++) {
    const mid = trim ? j * c / s : 0;
    const left = Math.max(-R, Math.floor(mid - span) - 1), right = Math.min(R, Math.ceil(mid + span) + 1);
    for (let i = left; i <= right; i++) {
      const al = i * c + j * s, ac = -i * s + j * c;
      if (Math.abs(al) / l + Math.abs(ac) / w <= 1) fxPx(q, x0 + i, y0 + j, col);
    }
  }
}
// Row 1: the cut. A blade of light through the target, an arrowhead of streaks: the long middle one white with a
// cream edge, shorter ones beside it set back along the line, like the strokes of a brush; quick in, then it thins
// and breaks into dashes that slide on the way it was cut.
function drawCutC16(q, e, u) {
  const a = -e.ang * Math.PI / 180, ca = Math.cos(a) * e.dir, sa = Math.sin(a), A = Math.atan2(sa, ca), px = -sa, py = ca;
  const grow = u < 0.25 ? easeOut(u / 0.25) : 1, thin = u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6, slide = u * e.len * 0.5;
  const L = e.len * 1.25, S = [[0, 0, 1, 2.2], [-5, -0.42, 0.62, 1.3], [4, -0.3, 0.7, 1.4], [-9, -0.7, 0.4, 0.9], [8, -0.62, 0.45, 0.9]];
  for (let k = 0; k < S.length; k++) {
    const [off, back, len, wid] = S[k];
    if (k > 2 && e.len < 26) continue;
    const l = L * len * grow * (0.75 + 0.25 * thin), w = wid * thin, cx = e.x + ca * (back * L * 0.5 + slide) + px * off, cy = e.y + sa * (back * L * 0.5 + slide) + py * off;
    if (w < 0.35) continue;
    if (u > 0.55) {
      // broken into dashes
      for (let d = -l; d < l; d += 6) { if (hash2(Math.round(d), k, e.seed) < (u - 0.55) * 1.8) continue; fxLine(q, Math.round(cx + ca * d), Math.round(cy + sa * d), Math.round(cx + ca * (d + 3)), Math.round(cy + sa * (d + 3)), k ? '#e8c890' : '#fff0d0'); }
      continue;
    }
    fxDiamond(q, cx, cy, A, l, w + 1, k ? '#d8b070' : '#ffe2b0');
    fxDiamond(q, cx, cy, A, l * 0.9, w, k ? '#fff0d0' : '#ffffff');
  }
}
// Row 3: the gold star of a clean or critical hit. A cross of long rays on the diagonals with short ones between,
// white in the middle and gold out along them; from size 7 a broken ring opens round it with small sparkles on it;
// then the rays thin to gold lines and the ring breaks up.
function drawStarC16(q, e, u) {
  const S = e.size, x = Math.round(e.x), y = Math.round(e.y), grow = u < 0.18 ? easeOut(u / 0.18) : 1, fade = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55;
  const L = S * 2.4 * grow * (1 + 0.15 * u), W = Math.max(0.5, (S / 5) * 1.3 * fade);
  const gold = ['#fff4c8', '#ffd860', '#e0a020', '#9a6810'];
  for (const [ang, f] of [[Math.PI / 4, 1], [-Math.PI / 4, 1], [0, 0.55], [Math.PI / 2, 0.55]]) {
    fxDiamond(q, x, y, ang, L * f, W + (u < 0.5 ? 1 : 0.3), u < 0.5 ? gold[1] : gold[2]);
    if (u < 0.6) fxDiamond(q, x, y, ang, L * f * 0.85, W * 0.6, u < 0.3 ? '#ffffff' : gold[0]);
  }
  if (u < 0.35) { q.fillStyle = '#ffffff'; q.fillRect(x - 1, y - 1, 3, 3); }
  if (S >= 7) {
    const R = S * (1.4 + 1.2 * easeOut(u)), n = Math.ceil(R * 6);
    for (let i = 0; i < n; i++) {
      const t = i / n * Math.PI * 2;
      if ((i >> 1) % 3 === 2 || hash2(i, e.seed, 3) < u * 0.9) continue;
      fxPx(q, Math.round(x + Math.cos(t) * R), Math.round(y + Math.sin(t) * R), u < 0.5 ? gold[1] : gold[2]);
    }
    for (let i = 0; i < 4; i++) {
      if (hash2(i, e.seed, 5) < u) continue;
      const t = (i + 0.5) / 4 * Math.PI * 2 + hash2(i, e.seed, 6), sx = Math.round(x + Math.cos(t) * R * 1.05), sy = Math.round(y + Math.sin(t) * R * 1.05), s = 2;
      q.fillStyle = gold[0]; q.fillRect(sx - s, sy, s * 2 + 1, 1); q.fillRect(sx, sy - s, 1, s * 2 + 1);
    }
  }
}
// The burst's distance, angle and spike sector depend only on integer offsets.
// Keep doubles so the colour thresholds match the direct calculation for larger bursts.
const fxBurstGrid = (() => {
  const half = 64, width = half * 2 + 1;
  const dist = new Float64Array(width * width), phase = new Float64Array(width * width), sector = new Uint8Array(width * width);
  for (let j = -half; j <= half; j++) for (let i = -half; i <= half; i++) {
    const k = (j + half) * width + i + half, th = Math.atan2(j, i);
    dist[k] = Math.hypot(i, j * 1.15); phase[k] = th * 5.5;
    sector[k] = Math.floor((th + Math.PI) / (Math.PI * 2) * 11);
  }
  return { half, width, dist, phase, sector };
})();
// Row 2: the burst. A ragged star of fire, its spikes uneven and changing, white-hot in the middle through gold,
// orange and red to a crimson rim, with flecks thrown off; at its height it tears: the middle goes out first and what
// is left curls up as dark red wisps that drift and thin away.
function drawBurst(q, e, u, dt, t) {
  const T = e.tones, R = e.r, x0 = Math.round(e.x), y0 = Math.round(e.y), tick = Math.floor(t * 20);
  const swell = u < 0.3 ? easeOut(u / 0.3) : 1, tear = u < 0.4 ? 0 : (u - 0.4) / 0.6;
  // Spike is at most 1.17. Round outward and retain the original loop's signed zero at the centre.
  const outer = R >= 0 && u >= 0 && u <= 1 && Number.isFinite(e.seed) ? Math.ceil(R * swell * 1.18 * (1 + 0.25 * tear)) : Infinity;
  const RR = Math.min(Math.ceil(R * 1.6), Math.max(1, outer));
  const { half, width, dist, phase, sector } = fxBurstGrid, cached = RR > 0 && RR <= half;
  for (let j = -RR; j <= RR; j++) for (let i = -RR; i <= RR; i++) {
    const index = (j + half) * width + i + half, d = cached ? dist[index] : Math.hypot(i, j * 1.15);
    if (d > outer) continue;
    const th = cached ? 0 : Math.atan2(j, i), sp = cached ? sector[index] : Math.floor((th + Math.PI) / (Math.PI * 2) * 11);
    const spike = 0.62 + 0.55 * hash2(sp, e.seed, tick >> 1) * (0.5 + 0.5 * Math.abs(Math.cos((cached ? phase[index] : th * 5.5) + e.seed)));
    const edge = R * swell * spike * (1 + 0.25 * tear);
    if (d > edge) continue;
    let k = d / edge;          // 0 the middle, 1 the rim
    if (tear > 0) {
      // the middle burns out first; holes open through the rest
      if (k < tear * 0.9) continue;
      if (hash2(i >> 1, j >> 1, e.seed + (tick >> 1)) < tear * 0.8) continue;
      k = Math.min(1, k + tear * 0.6);
    }
    const c = k < 0.25 ? T[0] : k < 0.42 ? T[1] : k < 0.58 ? T[2] : k < 0.74 ? T[3] : k < 0.9 ? T[4] : T[5];
    fxPx(q, x0 + i, y0 + j, c);
  }
  // flecks thrown off it, and then the curls rising
  for (let i = 0; i < 8; i++) {
    const a = hash2(i, e.seed, 1) * Math.PI * 2, v = R * (1.3 + hash2(i, e.seed, 2) * 1.2) * easeOut(Math.min(1, u * 1.6));
    if (u > 0.7 && hash2(i, e.seed, 4) < (u - 0.7) * 3) continue;
    fxPx(q, Math.round(x0 + Math.cos(a) * v), Math.round(y0 + Math.sin(a) * v * 0.85 - dt * 10), u < 0.4 ? T[2] : T[4]);
  }
  if (tear > 0) for (let i = 0; i < 4; i++) {
    const a = (i / 4 + hash2(i, e.seed, 7) * 0.2) * Math.PI * 2, r0 = R * 0.6, up = tear * R * 0.9;
    const bx = x0 + Math.cos(a) * r0, by = y0 + Math.sin(a) * r0 * 0.7 - up;
    for (let s = 0; s < 7; s++) {
      if (hash2(i * 9 + s, e.seed, 8) < tear * 0.7) continue;
      const cx = Math.round(bx + Math.sin(s * 0.9 + i + tear * 4) * 3), cy = Math.round(by - s * 1.6);
      fxPx(q, cx, cy, tear < 0.5 ? T[4] : T[5]); if (s < 3) fxPx(q, cx + 1, cy, T[5]);
    }
  }
}
// Row 4: sparks off steel. The edge that took it glints (a short bright bar across the line of the sparks), and from
// it streaks fan out, long and blue-white at first, shorter and deeper blue as they slow and fall.
function drawSpray(q, e, dt, u) {
  const T = e.tones, A = e.ang * Math.PI / 180, x0 = Math.round(e.x), y0 = Math.round(e.y);
  if (u < 0.5) {
    const ga = A + Math.PI / 2, gl = 5 * (1 - u);
    fxLine(q, Math.round(x0 - Math.cos(ga) * gl), Math.round(y0 + Math.sin(ga) * gl), Math.round(x0 + Math.cos(ga) * gl), Math.round(y0 - Math.sin(ga) * gl), u < 0.2 ? T[0] : '#a8b4c8');
  }
  for (let i = 0; i < e.n; i++) {
    const a = A + (hash2(i, e.seed, 1) - 0.5) * 2 * e.spread, sp = e.speed * (0.45 + hash2(i, e.seed, 2) * 0.8), life = 0.55 + hash2(i, e.seed, 3) * 0.45, k = u / life;
    if (k >= 1) continue;
    const go = s => sp * (1 - Math.exp(-s * 8)) / 8;
    const d = go(dt), db = go(Math.max(0, dt - 0.08 * (1 - k * 0.7)));
    const x = Math.round(x0 + Math.cos(a) * d), y = Math.round(y0 - Math.sin(a) * d + 90 * dt * dt);
    const bx = Math.round(x0 + Math.cos(a) * db), by = Math.round(y0 - Math.sin(a) * db + 90 * Math.max(0, dt - 0.08 * (1 - k * 0.7)) ** 2);
    fxLine(q, bx, by, x, y, k < 0.35 ? T[1] : k < 0.7 ? T[2] : T[3]);
    if (k < 0.45) fxLine(q, bx, by + 1, x, y + 1, T[2]);          // thick while fast
    fxPx(q, x, y, k < 0.5 ? T[0] : T[2]);
  }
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
