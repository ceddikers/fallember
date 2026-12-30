'use strict';
// (plan 35) What the signature boons, pair boons and new relics look like: each has its own moment on screen, drawn
// here from the 'sig' events js/engine.js sends (sigAfter and the rest), at the level of js/foes/sable-fx.js. Loaded after
// view.js and glossary.js: it adds its effects to FX_KINDS, a second cut to REACT (Return Cut), and wraps View.on,
// View.draw (the duelist's Afterimage), View.drawFx and View.drawAimFloor (what stays on a fighter: fire under it, Chill,
// a pin) and unitStatuses (their icons). Everything is a function of time and hashed noise, as in fx.js.

// ---------------------------------------------------------------- small drawing helpers
function sgPx(q, x, y, c, a = 1) { if (a <= 0) return; q.globalAlpha = Math.min(1, a); q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); q.globalAlpha = 1; }
// a point on a curve from (x0, y0) to (x1, y1) that rises h pixels at its middle, at k (0 .. 1)
function sgArc(e, k) { return { x: lerp(e.x0, e.x1, k), y: lerp(e.y0, e.y1, k) - (e.h || 0) * 4 * k * (1 - k) }; }
// whether a pixel survives a fade: f is how far the fade has gone (0 none .. 1 all), by its hashed place
const sgKeep = (x, y, s, f) => hash2(Math.round(x), Math.round(y), s) >= f;
const SG_FIRE = ['#2a0810', '#7a1620', '#d8402c', '#ff9a3a', '#ffe6a0', '#ffffff'];
const SG_FROST = ['#08222c', '#14606e', '#3cb8c0', '#a8f4ee', '#ffffff'];
const SG_GOLD = ['#3a2008', '#a8701c', '#f0a830', '#ffe9a8', '#ffffff'];
const SG_VIOLET = ['#1a0a34', '#4a2090', '#a060ff', '#e2ccff', '#ffffff'];
const SG_GREEN = ['#0e2408', '#2e6a1c', '#7ac84a', '#d8f8c0', '#ffffff'];
const SG_STEAM = ['#3a4450', '#7a8894', '#b8c6d0', '#e4eef4', '#ffffff'];
const SG_RED = ['#2a0810', '#6a1018', '#c8283a', '#ff8a8a', '#ffffff'];
const SG_GLASS = ['#2a3a5a', '#6a88c0', '#9ab8e8', '#e8f4ff', '#ffffff'];

Object.assign(FX_KINDS, {
  // Something thrown on a curve: its head, and a trail behind it that thins and breaks up with age. tones: dark to
  // white. shape: 'orb' (a ball of light) or 'mark' (one of the duelist's Marks, a diamond; gold: a gold one).
  // fly: the share of its life it takes to get there; it is gone when it arrives (its landing is another effect).
  sgComet(q, e, u, dt, t) {
    const k = clamp(u / (e.fly || 1), 0, 1);
    if (k >= 1) return;
    const T = e.tones, kk = e.ease === 'in' ? k * k : e.ease === 'out' ? easeOut(k) : smooth(k), len = e.trail || 0.4;
    for (let i = 0; i < 36; i++) {
      const s = i / 36, at = kk - s * len;
      if (at < 0) break;
      const p = sgArc(e, at), j = Math.round((hash2(i, Math.floor(t * 24), e.seed) - 0.5) * 2 * s * 3);
      if (!sgKeep(p.x + i, p.y, e.seed + Math.floor(t * 20), s * 0.9)) continue;
      sgPx(q, p.x, p.y + j, s < 0.12 ? T[4] : s < 0.3 ? T[3] : s < 0.6 ? T[2] : T[1]);
      if (s < 0.3) sgPx(q, p.x, p.y + j + 1, T[2]);
    }
    const p = sgArc(e, kk), x = Math.round(p.x), y = Math.round(p.y);
    if (e.shape === 'mark') {
      const M = e.gold ? SG_GOLD : T;
      for (const [dx, dy, c] of [[0, -2, 1], [-1, -1, 2], [0, -1, 3], [1, -1, 2], [-2, 0, 1], [-1, 0, 3], [0, 0, 4], [1, 0, 3], [2, 0, 1], [-1, 1, 2], [0, 1, 3], [1, 1, 2], [0, 2, 1]]) sgPx(q, x + dx, y + dy, M[c]);
      return;
    }
    const r = e.size || 1.6;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const d = Math.hypot(i, j);
      if (d > r + 0.6) continue;
      sgPx(q, x + i, y + j, d < r * 0.45 ? T[4] : d < r * 0.8 ? T[3] : T[2]);
    }
    if (Math.floor(t * 20) % 2) { sgPx(q, x - 3, y, T[3], 0.7); sgPx(q, x + 3, y, T[3], 0.7); sgPx(q, x, y - 3, T[3], 0.7); sgPx(q, x, y + 3, T[3], 0.7); }
  },

  // A landing: shards of light thrown out from (x, y) and slowing, a bright core that shrinks first. tones: dark to
  // white; n: how many shards; r: how far they go; ry: how flat (1 round, less along the floor).
  sgBloom(q, e, u, dt, t) {
    const T = e.tones, n = e.n || 10, R = e.r || 16, ry = e.ry || 1, k = easeOut(u);
    const core = Math.round((1 - u * 2.2) * (e.core == null ? 4 : e.core));
    for (let j = -core; j <= core; j++) for (let i = -core; i <= core; i++) if (i * i + j * j <= core * core) sgPx(q, e.x + i, e.y + j * ry, i * i + j * j < core * core * 0.3 ? T[4] : T[3]);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * TAU + hash2(i, 1, e.seed) * 0.6, far = R * (0.6 + 0.4 * hash2(i, 2, e.seed)), r1 = far * k, r0 = Math.max(0, r1 - 3 - 5 * (1 - u));
      const c = Math.cos(ang), s = Math.sin(ang) * ry;
      for (let d = r0; d <= r1; d += 0.7) {
        const f = (d - r0) / Math.max(1, r1 - r0);
        if (!sgKeep(e.x + c * d, e.y + s * d, e.seed + i, u * 1.1 - 0.15)) continue;
        sgPx(q, e.x + c * d, e.y + s * d, f > 0.7 ? T[u < 0.5 ? 4 : 3] : f > 0.3 ? T[2] : T[1]);
      }
    }
  },

  // A tongue of fire rising off a point (a heat field, skBlaze): hot at first, the source shrinking until it is
  // gone, so the flames lift and break away. w, h: its box; r: the source's size; heat: how hot it starts.
  sgPlume(q, e, u, dt, t) {
    // a few hot spots across the band (x, y), each flaring up and dying down a little after the last, as one body of
    // fire: the flames lick up off them and break away as they cool (the way skillfx.js tongues is made)
    const W = e.w || 24, H = e.h || 30, x0 = Math.round(e.x - W / 2), y1 = Math.round(e.y + 4), n = e.n || 5, rx = (e.r || 6) * 1.4, src = [];
    for (let i = 0; i < n; i++) {
      const late = hash2(i, e.seed, 3) * 0.2 * e.life, L = (e.life - late) * (0.6 + 0.4 * hash2(i, e.seed, 5)), a = dt - late;
      if (a <= 0 || a >= L) continue;
      const k = a / L, I = Math.min(1, a / 0.05) * (1 - k * k) * (e.heat || 1);
      src.push([e.x + (hash2(i, e.seed, 1) - 0.5) * 2 * rx, e.y + (hash2(i, e.seed, 2) - 0.5) * 4, (3 + (e.len || 14) * 0.18) * (0.7 + 0.5 * hash2(i, e.seed, 4)), I]);
    }
    if (!src.length) return;
    skBlaze(q, x0, y1 - H, W, H, (x, y) => {
      let h = 0;
      for (const [sx, sy, r, I] of src) { const d = Math.hypot((x - sx) / r, (y - sy) / (r * 0.5)); if (d < 1) h = Math.max(h, I * (1 - d * d) * 1.25); }
      return h;
    }, { t, len: (e.len || 14) * 1.45 * (1 - 0.4 * u), seed: e.seed, wind: e.wind || 0 });
  },


  // A crescent cut through the air: its head runs from a0 to a1 (degrees, 0 forward, 90 up) over sweep of its life,
  // a band behind it, brightest along the outside; then it burns away from the tail, in broken pixels.
  sgCrescent(q, e, u, dt, t) {
    const T = e.tones, sw = e.sweep || 0.35, k = easeOut(clamp(u / sw, 0, 1)), head = lerp(e.a0, e.a1, k), span = Math.abs(e.a1 - e.a0), dirA = Math.sign(e.a1 - e.a0);
    const fade = clamp((u - sw) / (1 - sw), 0, 1), len = span * (0.75 - 0.35 * fade), W = e.w || 5, dir = e.dir || 1;
    for (let s = 0; s <= len; s += 1.2) {
      if ((head - dirA * s - e.a0) * dirA < 0) break;
      const a = (head - dirA * s) * D2R, f = s / len, th = Math.max(1, W * Math.sin(Math.PI * Math.min(1, 0.15 + f * 0.95)) * (1 - f * 0.4));
      for (let r = e.r - th; r <= e.r; r += 0.8) {
        const x = e.x + Math.cos(a) * r * dir, y = e.y - Math.sin(a) * r * (e.ry || 1);
        if (!sgKeep(x, y, e.seed + Math.floor(t * 30), fade * 0.9 + f * 0.25)) continue;
        const out = (r - (e.r - th)) / th;
        sgPx(q, x, y, f < 0.1 && out > 0.5 ? T[5] || T[4] : out > 0.75 ? T[4] : out > 0.4 ? T[3] : f > 0.6 ? T[1] : T[2]);
      }
    }
  },

  // Shards that burst out, tumble under their weight and lie on the floor (floorY) before they fade: ice, glass.
  sgShards(q, e, u, dt, t) {
    const T = e.tones, n = e.n || 12;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (hash2(i, 1, e.seed) - 0.5) * (e.spread || 2.6), sp = (e.speed || 90) * (0.5 + hash2(i, 2, e.seed) * 0.7);
      const x = e.x + Math.cos(a) * sp * dt;
      let y = e.y + Math.sin(a) * sp * dt + 260 * dt * dt;
      const landed = y >= e.floorY;
      if (landed) y = e.floorY - (hash2(i, 5, e.seed) * 2 | 0);
      const L = 1 + (hash2(i, 3, e.seed) * 3 | 0), spin = landed ? hash2(i, 4, e.seed) * 3 : dt * (8 + i) + i, c = Math.cos(spin), s = Math.sin(spin), fa = u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
      for (let d = -L; d <= L; d++) sgPx(q, x + c * d, y + s * d, d === -L ? T[4] : d === L ? T[1] : T[3], fa);
      if (!landed && Math.floor(t * 20 + i) % 3 === 0) sgPx(q, x - c * (L + 1), y - s * (L + 1), T[4], fa);
    }
  },

  // A small rain cloud gathering over a fighter (x, top y0), rain falling from it to the floor (floorY) and
  // splashing, then the cloud thinning away.
  sgRain(q, e, u, dt, t) {
    const T = MFX.water, W = e.w || 30, grow = smooth(clamp(dt / 0.18, 0, 1)), thin = clamp((u - 0.7) / 0.3, 0, 1);
    for (let i = 0; i < 9; i++) {
      const cx = e.x + (i / 8 - 0.5) * W * 0.9, cy = e.y0 + (hash2(i, 1, e.seed) - 0.5) * 4, r = (3 + hash2(i, 2, e.seed) * 3) * grow;
      for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
        if (k * k + j * j > r * r) continue;
        const x = cx + k + Math.sin(t * 2 + i) * 0.6, y = cy + j * 0.7;
        if (!sgKeep(x, y, e.seed, thin)) continue;
        sgPx(q, x, y, j < -r * 0.4 ? '#c8d8e8' : j < r * 0.3 ? '#7a8ca8' : '#4a5a78', 0.95);
      }
    }
    if (dt < 0.15 || u > 0.92) return;
    for (let i = 0; i < 26; i++) {
      const ph = ((dt - 0.15) * 2.2 + hash2(i, 3, e.seed)) % 1, x = e.x + (hash2(i, 4, e.seed) - 0.5) * W, y = lerp(e.y0 + 4, e.floorY, ph);
      if (u > 0.8 && hash2(i, 6, e.seed) < (u - 0.8) * 5) continue;
      sgPx(q, x, y, T[3]); sgPx(q, x, y - 1, T[2]); sgPx(q, x, y - 2, T[1], 0.6);
      if (ph > 0.9) { sgPx(q, x - 1, e.floorY - 1, T[4]); sgPx(q, x + 1, e.floorY - 1, T[4]); }
    }
  },

  // An arrow, flying straight from (x0, y0) to (x1, y1) over fly of its life, a streak behind it; thorn: barbs along
  // the streak (Thornstring).
  sgArrow(q, e, u, dt, t) {
    const fly = e.fly || 0.5, k = clamp(u / fly, 0, 1), T = e.tones;
    const ang = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), c = Math.cos(ang), s = Math.sin(ang), hx = lerp(e.x0, e.x1, k), hy = lerp(e.y0, e.y1, k), D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0);
    const tail = Math.min(D * k, 46), fade = k >= 1 ? clamp((u - fly) / (1 - fly), 0, 1) : 0;
    for (let d = 0; d <= tail; d += 1) {
      const x = hx - c * d, y = hy - s * d, f = d / 46;
      if (!sgKeep(x, y, e.seed + Math.floor(t * 24), f * 0.8 + fade)) continue;
      sgPx(q, x, y, f < 0.15 ? T[4] : f < 0.45 ? T[3] : T[2]);
      if (e.thorn && Math.round(d) % 7 === 3 && d > 4) { sgPx(q, x - c * 2 - s * 2, y - s * 2 + c * 2, T[2]); sgPx(q, x - c * 2 + s * 2, y - s * 2 - c * 2, T[2]); }
    }
    if (k >= 1) return;
    for (let d = -6; d <= 2; d++) sgPx(q, hx + c * d, hy + s * d, d >= 1 ? '#ffffff' : d > -5 ? '#c8b088' : T[3]);
    sgPx(q, hx + c * 3, hy + s * 3, '#ffffff'); sgPx(q, hx - c * 6 - s, hy - s * 6 + c, T[3]); sgPx(q, hx - c * 6 + s, hy - s * 6 - c, T[3]);
  },

  // Lightning from (x0, y0) to (x1, y1): a forked line that jumps to a new shape 30 times a second, white at its core.
  sgBolt(q, e, u, dt, t) {
    if (u > 0.85 && Math.floor(t * 30) % 2) return;
    const T = e.tones || MFX.storm, n = 12, fr = Math.floor(t * 30), pts = [], dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1;
    for (let i = 0; i <= n; i++) {
      const k = i / n, off = i === 0 || i === n ? 0 : (hash2(i, fr, e.seed) - 0.5) * 14 * Math.sin(Math.PI * k);
      pts.push({ x: lerp(e.x0, e.x1, k) - dy / L * off, y: lerp(e.y0, e.y1, k) + dx / L * off });
    }
    const line = (a, b, c, w) => { const m = Math.max(1, Math.round(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)))); for (let i = 0; i <= m; i++) { const x = lerp(a.x, b.x, i / m), y = lerp(a.y, b.y, i / m); sgPx(q, x, y, c); if (w) { sgPx(q, x, y - 1, T[2], 0.8); sgPx(q, x, y + 1, T[1], 0.6); } } };
    for (let i = 0; i < n; i++) line(pts[i], pts[i + 1], u < 0.4 ? '#ffffff' : T[3], true);
    for (let i = 2; i < n - 1; i += 3) if (hash2(i, fr, e.seed + 5) < 0.6) { const a = pts[i]; line(a, { x: a.x + (hash2(i, fr, 7) - 0.5) * 16, y: a.y + 4 + hash2(i, fr, 8) * 10 }, T[2], false); }
  },

  // A chain of links lashing from (x0, y0) to (x1, y1) on a curve: link by link out, held, then dropping away.
  sgChain(q, e, u, dt, t) {
    const T = e.tones, D = Math.hypot(e.x1 - e.x0, e.y1 - e.y0), n = Math.max(4, Math.round(D / 4)), out = clamp(u / 0.35, 0, 1), drop = clamp((u - 0.6) / 0.4, 0, 1);
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      if (k > out) break;
      const p = sgArc(e, k), y = p.y + drop * drop * 30 * hash2(i, 1, e.seed);
      if (!sgKeep(p.x, y, e.seed + i, drop * 1.1 - 0.1)) continue;
      const c = k > out - 0.1 ? T[4] : T[3];
      if (i % 2 === 0) { sgPx(q, p.x - 1, y, c); sgPx(q, p.x + 1, y, c); sgPx(q, p.x, y - 1, T[2]); sgPx(q, p.x, y + 1, T[1]); }
      else { sgPx(q, p.x, y - 1, c); sgPx(q, p.x, y + 1, T[2]); sgPx(q, p.x, y, T[1]); }
    }
  },

  // A bell's note travelling from (x0, y0) to (x1, y1): rings of sound one after another along the line, widening.
  sgNote(q, e, u, dt, t) {
    const T = e.tones || SG_GOLD, ang = Math.atan2(e.y1 - e.y0, e.x1 - e.x0);
    for (let w = 0; w < 4; w++) {
      const k = clamp(u * 1.5 - w * 0.12, 0, 1);
      if (k <= 0 || k >= 1) continue;
      const x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), r = 3 + 7 * k;
      for (let a = -55; a <= 55; a += 7) {
        const A = ang + a * D2R, px = x + Math.cos(A) * r, py = y + Math.sin(A) * r * 1.2;
        if (!sgKeep(px, py, e.seed + w, k * 0.5)) continue;
        sgPx(q, px, py, Math.abs(a) < 20 ? T[4] : T[3]);
      }
    }
  },

  // A peal: upright rings round a point, widening (or closing, r1 < r0), with small notches of light on them.
  sgPeal(q, e, u, dt, t) {
    const T = e.tones || SG_GOLD;
    for (let w = 0; w < (e.rings || 2); w++) {
      const k = clamp(u * 1.3 - w * 0.18, 0, 1);
      if (k <= 0 || k >= 1) continue;
      const r = lerp(e.r0 || 4, e.r1 || 24, easeOut(k)), n = Math.ceil(r * 6);
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * (e.ry || 1);
        if (!sgKeep(x, y, e.seed + w, k * 0.9)) continue;
        sgPx(q, x, y, i % 9 === 0 ? T[4] : T[3]);
      }
    }
  },

  // A bell over someone: rung (it swings, slowing), then it fades.
  sgBell(q, e, u, dt, t) {
    const T = e.tones || SG_GOLD, R = ['....aa....', '...abbc...', '..abbbbc..', '..abbbbc..', '..abbbbc..', '.abbbbbbc.', '.abbbbbbc.', 'abbbbbbbbc', 'cccccccccc', '....dd....'];
    const sw = Math.sin(dt * 18) * 0.5 * Math.exp(-dt * 4), c = Math.cos(sw), s = Math.sin(sw), al = u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25, S = e.scale || 1;
    const pal = { a: T[4], b: T[3], c: T[1], d: T[2] };
    for (let j = 0; j < R.length; j++) for (let i = 0; i < 10; i++) {
      const ch = R[j][i]; if (ch === '.') continue;
      const lx = (i - 4.5) * S, ly = j * S;
      for (let m = 0; m < S; m++) for (let n = 0; n < S; n++) sgPx(q, e.x + (lx + m) * c - (ly + n) * s, e.y + (lx + m) * s + (ly + n) * c, pal[ch], al);
    }
  },

  // Steam: puffs swelling and rising off a point, white in the middle, grey at the edge, thinning as they go.
  sgSteam(q, e, u, dt, t) {
    const T = SG_STEAM, n = e.n || 6;
    for (let i = 0; i < n; i++) {
      const d0 = hash2(i, 1, e.seed) * 0.25, k = clamp((u - d0) / (1 - d0), 0, 1);
      if (k <= 0) continue;
      const r = 2 + (e.r || 8) * easeOut(k), cx = e.x + (hash2(i, 2, e.seed) - 0.5) * (e.w || 20) + Math.sin(k * 5 + i) * 2, cy = e.y - (e.rise || 26) * easeOut(k) - hash2(i, 3, e.seed) * 6;
      for (let j = -r; j <= r; j++) for (let m = -r; m <= r; m++) {
        const dd = Math.hypot(m, j) / r;
        if (dd > 1 || !sgKeep(cx + m, cy + j, e.seed + i, k * 0.95 + dd * 0.25 - 0.1)) continue;
        sgPx(q, cx + m, cy + j, dd < 0.4 ? T[4] : dd < 0.75 ? T[3] : T[2], 0.9);
      }
    }
  },

  // A pane of glass held up before someone: it grows into place, a glint runs down it, it flashes as the spell hits
  // (hit: when, seconds in), and splits with cracks (sgShards does the pieces).
  sgPane(q, e, u, dt, t) {
    const H = 30, W = 9, grow = easeOut(clamp(dt / 0.08, 0, 1)), hitK = e.hit != null ? clamp((dt - e.hit) / 0.1, 0, 1) : 0, cr = e.hit != null ? clamp((dt - e.hit) / 0.25, 0, 1) : 0;
    for (let j = 0; j <= H * grow; j++) {
      const y = e.y - H / 2 + j, half = Math.round(W * (1 - Math.abs(j / H - 0.5) * 2) * 0.5 + 1);
      for (let i = -half; i <= half; i++) {
        const x = e.x + i + (j - H / 2) * 0.15, edge = Math.abs(i) === half, gl = Math.abs(j - ((dt * 90) % (H + 20) - 10)) < 2;
        const crack = cr > 0 && (Math.abs(i - Math.round((j - H / 2) * 0.4)) < 1 || Math.abs(i + Math.round((j - H / 3) * 0.6)) < 1) && hash2(i, j, e.seed) < cr;
        const flash = hitK > 0 && hitK < 1;
        sgPx(q, x, y, crack || flash || gl ? '#ffffff' : edge ? '#e8f4ff' : '#9ab8e8', edge || gl || crack || flash ? 1 : 0.35);
      }
    }
  },

  // A beam of light thrown back along a line: a white core with red and violet edges, thinning from the near end.
  sgBeam(q, e, u, dt, t) {
    const L = Math.hypot(e.x1 - e.x0, e.y1 - e.y0) || 1, c = (e.x1 - e.x0) / L, s = (e.y1 - e.y0) / L, reach = easeOut(clamp(u / 0.3, 0, 1)), w = Math.max(0, 2.5 * (1 - u));
    for (let d = 0; d <= L * reach; d += 1) {
      const x = e.x0 + c * d, y = e.y0 + s * d, f = d / L;
      if (!sgKeep(x, y, e.seed + Math.floor(t * 30), (u - 0.3) * 1.3 * (1 - f))) continue;
      sgPx(q, x, y, '#ffffff');
      if (w > 0.5) { sgPx(q, x - s, y + c, '#ffb0c8'); sgPx(q, x + s, y - c, '#b8a8ff'); }
      if (w > 1.5) { sgPx(q, x - 2 * s, y + 2 * c, '#e04a6a', 0.7); sgPx(q, x + 2 * s, y - 2 * c, '#6a4ae0', 0.7); }
    }
  },

  // An hourglass over someone: its sand runs down, then it turns over with a flash.
  sgHourglass(q, e, u, dt, t) {
    const R = ['aaaaaaa', '.b...b.', '.b...b.', '..b.b..', '...b...', '..b.b..', '.b...b.', '.b...b.', 'aaaaaaa'], al = u < 0.8 ? 1 : 1 - (u - 0.8) / 0.2;
    const k = clamp(dt / 0.55, 0, 1), flip = clamp((dt - 0.55) / 0.12, 0, 1), ang = flip * Math.PI, c = Math.cos(ang), s = Math.sin(ang), S = 2;
    const put = (i, j, col) => { const lx = (i - 3) * S, ly = (j - 4) * S; for (let m = 0; m < S; m++) for (let n = 0; n < S; n++) sgPx(q, e.x + (lx + m) * c - (ly + n) * s, e.y + (lx + m) * s + (ly + n) * c, col, al); };
    for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) if (R[j][i] !== '.') put(i, j, R[j][i] === 'a' ? '#ffe9a8' : '#a8701c');
    const top = [[2, 2], [3, 2], [4, 2], [2, 1], [3, 1], [4, 1], [3, 3]], bot = [[3, 7], [2, 7], [4, 7], [3, 6], [2, 6], [4, 6], [3, 5]];
    top.forEach((p, i) => { if (i / top.length >= k) put(p[0], p[1], '#f0c060'); });
    bot.forEach((p, i) => { if (i / bot.length < k) put(p[0], p[1], '#f0c060'); });
    if (k < 1 && Math.floor(t * 20) % 2) put(3, 4, '#fff4c8');
    if (flip > 0.9 && dt < 0.8) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = 10 + (dt - 0.66) * 60; sgPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, '#fff4c8'); }
  },

  // Moths: pale wings beating round a fighter's head, closing in on it, dust falling off them.
  sgMoths(q, e, u, dt, t) {
    for (let i = 0; i < (e.n || 6); i++) {
      const a = dt * (3 + hash2(i, 1, e.seed) * 2) + i / 6 * TAU, r = (16 - 10 * easeOut(u)) * (0.8 + hash2(i, 2, e.seed) * 0.4), x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.5 + Math.sin(dt * 9 + i) * 2;
      const open = Math.floor(t * 16 + i) % 2, al = u > 0.8 ? 1 - (u - 0.8) / 0.2 : 1;
      sgPx(q, x, y, '#4a3a5a', al);
      if (open) { sgPx(q, x - 1, y - 1, '#e8e0ff', al); sgPx(q, x + 1, y - 1, '#e8e0ff', al); sgPx(q, x - 2, y - 1, '#b0a0d8', al); sgPx(q, x + 2, y - 1, '#b0a0d8', al); }
      else { sgPx(q, x - 1, y, '#d0c8f0', al); sgPx(q, x + 1, y, '#d0c8f0', al); }
      if (hash2(i, Math.floor(t * 12), e.seed) < 0.4) sgPx(q, x + (hash2(i, 3, Math.floor(t * 12)) - 0.5) * 3, y + 2 + (dt * 20 % 5), '#fff8e0', al * 0.7);
    }
  },

  // A ring on the floor closing in on a point and locking there (Pinned).
  sgLock(q, e, u, dt, t) {
    const T = e.tones || SG_GREEN, r = lerp(e.r0 || 30, e.r1 || 14, easeOut(clamp(u / 0.4, 0, 1))), n = Math.ceil(r * 6);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + dt * 2, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r * 0.3;
      if (!sgKeep(x, y, e.seed, u > 0.6 ? (u - 0.6) * 2.5 : 0)) continue;
      sgPx(q, x, y, i % 8 < 2 ? T[4] : T[2]);
    }
  },
});
FX_FLOOR.add('sgLock');
for (const k of ['sgPlume', 'sgBloom']) { FX_KINDS[k + 'Back'] = FX_KINDS[k]; FX_FLOOR.add(k + 'Back'); }          // (2026-12-13) the same two, drawn behind the fighters

// ---------------------------------------------------------------- the second cut (Return Cut): the counter, then up again
// The counter (REACT.riposte) to its follow-through, then he gathers low and cuts up through it a second time (the
// cutB of his Three cuts), and comes back. Fight seconds, like the counter: the return lands at SIG_RET_AT.
const SIG_RET_AT = 0.62;
// how far Burning Ground's fire spreads either side of a foe: by how wide it is drawn
const SG_GROUND_W = v => clamp(Math.round((v.art.hitX || 14) * 1.6), 16, 30);
REACT.riposte2 = { life: 1.12, keys: [[0, 'braced'], [0.07, 'counter'], [0.17, 'hfDraw'], [0.31, 'hfCoil'], [0.345, 'cutC'], [0.46, 'followC'], [0.55, 'gatherB'], [SIG_RET_AT, 'cutB'], [0.72, 'followB'], [0.88, 'settle'], [1.12, 'idle']],
  dx: (u, r) => { const q = u * 1.12; return q < 0.07 ? 3 * easeOut(q / 0.07) : q < 0.31 ? lerp(3, -6, smooth((q - 0.07) / 0.24)) : q < 0.345 ? lerp(-6, r.dist, easeOut((q - 0.31) / 0.035)) : q < 0.55 ? r.dist : q < SIG_RET_AT ? r.dist + 4 * easeOut((q - 0.55) / 0.07) : q < 0.8 ? r.dist + 4 : (r.dist + 4) * (1 - smooth((q - 0.8) / 0.32)); } };

// ---------------------------------------------------------------- their moments
const SigFx = {
  echoes: [],          // Afterimage: the duelist's copies being drawn { v, t0, x, y }
  body(V, u) { const v = V.of(u); if (!v) return { x: u.x, y: u.y - 22 }; return u.side === 'enemy' ? { x: v.x, y: V.hitY(v, v.art.hitY || 25) } : { x: v.x, y: v.y + Math.min(0, v.lift || 0) - 22 }; },
  feet(V, u) { const v = V.of(u); return { x: v ? v.x : u.x, y: v ? v.y : u.y }; },
  // a fighter struck by one of these: a flinch, a flash, its number, and its fall if it falls
  struck(V, h, T, by, kind, dir) {
    if (!h || !h.unit) return;
    const u = h.unit, v = V.of(u); if (!v) return;
    let number;
    if (h.dmg > 0) {
      v.hit = { t0: T, amp: 3.5, dir: dir || 1, fl: 0.7 }; v.flashT = T; v.lagT = T + 0.45;
      const c = this.body(V, u); number = V.num(u, c.x, c.y, h.dmg, kind || 'good', T, { by });
    }
    if (h.killed) { v.fallT = T + 0.08; Sfx.play('down', Math.max(0, T - V.F.t) + 0.08); }
    return number;
  },
  light(V, x, y, r, col, a, T, life) { V.lights.push({ x, y, r, col, a, t0: T, life }); },

  on(V, e) {
    const id = e.id, u = e.unit, from = e.from, t = e.t, d = q => Math.max(0, t + q - V.F.t);
    const sd = Math.round(t * 97) & 1023;
    switch (id) {
      // ---- the hero
      case 'ground': {          // fire left on the ground under it (drawn while it lasts: drawFloor below)
        const p = this.feet(V, u), v = V.of(u); if (v) v.sgGround0 = t + 0.05;
        Fx.kind('sgBloom', { x: p.x, y: p.y, r: 26, ry: 0.3, n: 14, core: 0, tones: SG_FIRE, life: 0.35, t0: t + 0.05, seed: sd, floor: true });
        Sfx.play('ignite', d(0.05));
        V.num(u, null, 0, 'FIRE BELOW', 'word', t + 0.15);
        break;
      }
      case 'groundBurn': {          // its turn, standing in it: the fire leaps up round it
        const p = this.feet(V, u), v = V.of(u); if (v) v.sgFlare = t;
        Fx.kind('sgPlume', { x: p.x, y: p.y, w: 40, h: 46, r: 12, heat: 1, len: 22, life: 0.55, t0: t, seed: sd });
        this.light(V, p.x, p.y - 12, 50, [255, 140, 70], 0.35, t, 0.4);
        Sfx.play('ignite'); if (e.out) V.num(u, null, 0, 'FIRE OUT', 'word', t + 0.5);
        break;
      }
      case 'flare': {          // the last cut bursts: fire flies off it to every other enemy
        const c = this.body(V, u);
        Fx.kind('sgBloom', { x: c.x, y: c.y, r: 22, n: 16, core: 6, tones: SG_FIRE, life: 0.3, t0: t + 0.02, seed: sd });
        Fx.kind('sgPlume', { x: c.x, y: c.y + 10, w: 30, h: 40, r: 9, len: 18, life: 0.45, t0: t + 0.02, seed: sd + 1 });
        this.light(V, c.x, c.y, 70, [255, 170, 90], 0.45, t, 0.3);
        V.shake = { t0: t + 0.02, amp: 4, dir: 1, len: 0.25 };
        Sfx.play('flare', d(0.02)); Sfx.play('crack', d(0.04));
        V.num(u, null, 0, 'FLARE', 'word', t + 0.06);
        e.hits.forEach((h, i) => {
          const b = this.body(V, h.unit), T = t + 0.3 + i * 0.05, fly = 0.28;
          Fx.kind('sgComet', { x0: c.x, y0: c.y - 4, x1: b.x, y1: b.y, h: 26 + 12 * i, tones: SG_FIRE.slice(1), size: 2.8, fly: 1, life: fly, t0: T - fly, seed: sd + 5 + i, ease: 'in', trail: 0.75 });
          Fx.kind('sgBloom', { x: b.x, y: b.y, r: 22, n: 14, core: 5, tones: SG_FIRE, life: 0.32, t0: T, seed: sd + 9 + i });
          Fx.kind('sgPlume', { x: b.x, y: b.y + 12, w: 40, h: 54, r: 12, len: 22, life: 0.5, t0: T, seed: sd + 13 + i });
          this.light(V, b.x, b.y, 44, [255, 150, 80], 0.3, T, 0.25);
          Sfx.play('ignite', d(T - t)); this.struck(V, h, T, from, 'good', 1);
        });
        break;
      }
      case 'return': {          // after the counter he cuts up through it again
        const hv = V.of(from);
        if (!hv) break;
        if (hv.react && hv.react.kind === 'riposte') hv.react.kind = 'riposte2';
        const t0 = hv.react ? hv.react.t0 : t, T = t0 + SIG_RET_AT, R = q => V.realAfter(q);
        const hx = from.x + ((hv.react && hv.react.dist) || 0) + 4, y = from.y - 20;
        Fx.kind('sgCrescent', { x: hx + 6, y, r: 30, w: 7, a0: -110, a1: 75, dir: 1, ry: 0.95, sweep: 0.25, tones: SG_FIRE, life: 0.42, t0: T - 0.06, seed: sd });
        Fx.kind('sgPlume', { x: hx + 26, y: y + 18, w: 34, h: 44, r: 8, len: 20, life: 0.4, t0: T, seed: sd + 1, wind: 0.2 });
        const c = this.body(V, u);
        Fx.kind('sgBloom', { x: c.x, y: c.y, r: 20, n: 14, core: 5, tones: SG_FIRE, life: 0.3, t0: T, seed: sd + 2 });
        this.light(V, c.x, c.y, 60, [255, 160, 90], 0.4, T, 0.25);
        Sfx.real('whoosh', R(SIG_RET_AT - 0.04)); Sfx.real('hitClean', R(SIG_RET_AT)); Sfx.real('ignite', R(SIG_RET_AT + 0.02));
        this.struck(V, e, T, from, 'counter', 1);
        V.num(u, null, 0, 'RETURN CUT', 'word', T + 0.04);
        if (e.dmg > 0) V.shake = { t0: T, amp: 5, dir: 1 };
        break;
      }
      // ---- the mage
      case 'overflow': {          // a smaller copy of her spell flies off to another enemy
        const a = this.body(V, e.at0), b = this.body(V, u), T = MFX[e.el] || MFX.wisp, fly = 0.3, T1 = t + 0.12 + fly;
        Fx.kind('sgBloom', { x: a.x, y: a.y, r: 10, n: 8, core: 3, tones: T, life: 0.2, t0: t + 0.1, seed: sd });
        Fx.kind('sgComet', { x0: a.x, y0: a.y - 6, x1: b.x, y1: b.y, h: u === e.at0 ? 46 : 34, tones: T, size: 3.2, fly: 1, life: fly, t0: t + 0.12, seed: sd + 1, trail: 0.8 });
        Fx.kind('sgPeal', { x: a.x, y: a.y - 6, r0: 4, r1: 16, rings: 1, tones: T, life: 0.25, t0: t + 0.1, seed: sd + 3 });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 26, n: 16, core: 6, tones: T, life: 0.36, t0: T1, seed: sd + 2 });
        if (e.el === 'frost' || e.el === 'earth' || e.el === 'water') Fx.kind('sgShards', { x: b.x, y: b.y, floorY: u.y + 2, n: 12, speed: 90, tones: T, life: 0.7, t0: T1, seed: sd + 4 });
        else if (e.el === 'storm') Fx.kind('sgBolt', { x0: b.x, y0: b.y - 40, x1: b.x, y1: b.y, tones: T, life: 0.22, t0: T1 - 0.04, seed: sd + 4 });
        else if (e.el === 'wind') Fx.kind('sgSteam', { x: b.x, y: b.y + 6, n: 5, r: 6, w: 18, rise: 14, life: 0.5, t0: T1, seed: sd + 4 });
        this.light(V, b.x, b.y, 50, MFX_LIT[e.el] || MFX_LIT.wisp, 0.35, T1, 0.25);
        Sfx.play('wisp', d(0.12)); Sfx.play(e.el === 'frost' ? 'frost' : e.el === 'water' ? 'splash' : e.el === 'storm' ? 'zap' : 'wispBig', d(T1 - t));
        V.num(u, null, 0, 'OVERFLOW', 'word', T1 + 0.04);
        this.struck(V, e, T1, from, 'good', 1);
        break;
      }
      case 'chill': {          // frost creeps up its legs (it stays: drawFx below)
        const v = V.of(u), p = this.feet(V, u); if (v) v.sgChill0 = t + 0.1;
        Fx.kind('sgBloom', { x: p.x, y: p.y, r: 20, ry: 0.3, n: 12, core: 0, tones: SG_FROST, life: 0.35, t0: t + 0.08, seed: sd });
        Sfx.play('frost', d(0.08));
        break;
      }
      case 'shatter': {          // a physical hit breaks the Chill: the ice bursts off it
        const v = V.of(u), p = this.feet(V, u), c = this.body(V, u), T = t + 0.02;
        if (v) v.sgChill0 = null;
        Fx.kind('sgShards', { x: c.x, y: c.y + 6, floorY: p.y + 2, n: 18, speed: 110, tones: SG_FROST, life: 0.9, t0: T, seed: sd });
        Fx.kind('sgBloom', { x: c.x, y: c.y + 4, r: 18, n: 12, core: 5, tones: SG_FROST, life: 0.25, t0: T, seed: sd + 1 });
        this.light(V, c.x, c.y, 50, [170, 240, 250], 0.4, T, 0.25);
        Sfx.play('hbShatter', d(0.02)); Sfx.play('crack', d(0.03));
        V.num(u, null, 0, 'SHATTER +' + e.dmg, 'word', T + 0.08);
        break;
      }
      case 'rain': {          // a small cloud over the one hurt most, rain on them
        const p = this.feet(V, u), T = t + 0.15;
        Fx.kind('sgRain', { x: p.x, y0: p.y - 66, floorY: p.y, w: 30, life: 1.1, t0: T, seed: sd });
        Sfx.play('splash', d(0.4)); Sfx.play('mend', d(0.55));
        V.num(u, null, 0, '+' + e.heal, 'heal', T + 0.5);
        break;
      }
      case 'steam': {          // water on fire: steam bursts off every enemy
        const a = this.body(V, u);
        Fx.kind('sgSteam', { x: a.x, y: a.y + 8, n: 10, r: 10, w: 26, rise: 30, life: 0.9, t0: t + 0.05, seed: sd });
        Sfx.play('sbHiss', d(0.05));
        V.num(u, null, 0, 'STEAM', 'word', t + 0.1);
        e.hits.forEach((h, i) => {
          const b = this.body(V, h.unit), T = t + 0.2 + i * 0.06;
          Fx.kind('sgSteam', { x: b.x, y: b.y + 10, n: 7, r: 8, w: 22, rise: 22, life: 0.75, t0: T, seed: sd + 3 + i });
          Fx.kind('sgBloom', { x: b.x, y: b.y, r: 14, n: 10, core: 4, tones: SG_STEAM, life: 0.25, t0: T, seed: sd + 7 + i });
          this.struck(V, h, T, from, 'good', 1);
        });
        break;
      }
      // ---- the duelist
      case 'step': {          // he slips the blow and leaves his Marks on it
        const a = this.body(V, from), b = this.body(V, u);
        for (let i = 0; i < e.n; i++) {
          const T = t + 0.12 + i * 0.07, x1 = b.x - 4 * (e.n - 1) / 2 + i * 4;
          Fx.kind('sgComet', { x0: a.x, y0: a.y - 4, x1, y1: b.y - 6, h: 14, tones: SG_VIOLET, shape: 'mark', fly: 1, life: 0.2, t0: T, seed: sd + i, trail: 0.6 });
          Fx.kind('sgBloom', { x: x1, y: b.y - 6, r: 8, n: 6, core: 2, tones: SG_VIOLET, life: 0.2, t0: T + 0.2, seed: sd + 4 + i });
          Sfx.play('ting', d(T + 0.2 - t));
        }
        V.num(u, null, 0, '+' + e.n + ' MARK' + (e.n > 1 ? 'S' : ''), 'word', t + 0.35);
        break;
      }
      case 'encore': {          // the Marks lift off the fallen enemy and leap on to the next
        const a = this.body(V, e.at0), b = this.body(V, u), gold = u.gold || 0;
        for (let i = 0; i < e.n; i++) {
          const T = t + 0.35 + i * 0.08, g = i >= e.n - gold, o = (i - (e.n - 1) / 2) * 4;
          Fx.kind('sgComet', { x0: a.x + o, y0: a.y - 10, x1: b.x + o, y1: b.y - 8, h: 34, tones: SG_VIOLET, gold: g, shape: 'mark', fly: 1, life: 0.32, t0: T, seed: sd + i, trail: 0.7 });
          Fx.kind('sgBloom', { x: b.x + o, y: b.y - 8, r: 9, n: 6, core: 2, tones: g ? SG_GOLD : SG_VIOLET, life: 0.22, t0: T + 0.32, seed: sd + 9 + i });
          Sfx.play('ting', d(T + 0.32 - t));
        }
        Sfx.play('whoosh', d(0.35));
        V.num(u, null, 0, 'ENCORE', 'word', t + 0.7);
        break;
      }
      case 'echo': {          // a violet copy of him repeats the last cut from the far side
        const av = V.of(u), hv = V.of(from), T = t + 0.32;
        if (!av || !hv) break;
        this.echoes.push({ v: hv, t0: t + 0.08, x: u.x + 30, y: u.y });
        const c = this.body(V, u);
        Fx.kind('sgCrescent', { x: u.x + 18, y: u.y - 22, r: 24, w: 5, a0: 160, a1: 10, dir: -1, ry: 0.6, sweep: 0.3, tones: SG_VIOLET.concat(['#ffffff']), life: 0.4, t0: T - 0.08, seed: sd });
        Fx.kind('sgBloom', { x: c.x, y: c.y, r: 16, n: 12, core: 4, tones: SG_VIOLET, life: 0.28, t0: T, seed: sd + 1 });
        this.light(V, c.x, c.y, 46, [170, 120, 255], 0.35, T, 0.25);
        Sfx.play('skate', d(0.08)); Sfx.play('hitClean', d(T - t));
        V.num(u, null, 0, 'AFTERIMAGE', 'word', T + 0.04);
        this.struck(V, e, T, from, 'good', -1);
        break;
      }
      case 'chain': {          // (Wyrmchain Foil) a chain lashes out from the one he cut to another
        const a = this.body(V, e.at0), b = this.body(V, u), T = t + 0.22;
        Fx.kind('sgChain', { x0: a.x, y0: a.y, x1: b.x, y1: b.y, h: 16, tones: SG_VIOLET, life: 0.6, t0: t + 0.04, seed: sd });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 12, n: 8, core: 3, tones: SG_VIOLET, life: 0.24, t0: T, seed: sd + 1 });
        Sfx.play('whoosh', d(0.04)); Sfx.play('hitGood', d(T - t));
        this.struck(V, e, T, from, 'good', 1);
        break;
      }
      // ---- the archer
      case 'ricochet': {          // the arrow glances off and on to the next
        const a = this.body(V, e.at0), b = this.body(V, u), same = u === e.at0, fly = 0.16, T = t + 0.06 + fly + (same ? 0.12 : 0);
        Fx.kind('sgBloom', { x: a.x, y: a.y, r: 8, n: 6, core: 2, tones: SG_GREEN, life: 0.16, t0: t + 0.02, seed: sd });
        if (same) Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: a.x + 2, y1: a.y + 2, h: 38, tones: SG_GREEN, size: 1.2, fly: 1, life: fly + 0.12, t0: t + 0.06, seed: sd + 1, trail: 0.7 });
        else Fx.kind('sgArrow', { x0: a.x, y0: a.y, x1: b.x, y1: b.y, tones: SG_GREEN, fly: 0.5, life: fly * 2, t0: t + 0.06, seed: sd + 1 });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 12, n: 8, core: 3, tones: SG_GREEN, life: 0.22, t0: T, seed: sd + 2 });
        Sfx.play('ting', d(0.02)); Sfx.play('hitGood', d(T - t));
        this.struck(V, e, T, from, 'good', 1);
        break;
      }
      case 'pin': {          // a clean Pinning Shot holds it down: a ring locks on its feet (it stays: drawFloor below)
        const v = V.of(u), p = this.feet(V, u);
        if (v) v.sgPin0 = t;
        Fx.kind('sgLock', { x: p.x, y: p.y + 1, r0: 48, r1: SG_GROUND_W(v || { art: {} }) + 2, tones: SG_GREEN, life: 0.5, t0: t + 0.02, seed: sd });
        Sfx.play('pcPin', d(0.02));
        V.num(u, null, 0, 'PINNED', 'word', t + 0.1);
        break;
      }
      case 'unpin': {          // its turn: the pin comes loose
        const v = V.of(u), p = this.feet(V, u); if (v) v.sgPin0 = null;
        Fx.kind('sgShards', { x: p.x - ((v && v.art.hitX) || 14) - 8, y: p.y - 6, floorY: p.y + 1, n: 6, speed: 60, tones: ['#2a1a10', '#5a3a20', '#8a6038', '#c09060', '#e8d0a8'], life: 0.6, t0: t, seed: sd });
        break;
      }
      case 'fireArrow': {          // her arrow catches the fire he left: Burn
        const c = this.body(V, u);
        Fx.kind('sgPlume', { x: c.x, y: c.y + 10, w: 26, h: 36, r: 7, len: 16, life: 0.45, t0: t + 0.02, seed: sd });
        Fx.kind('sgBloom', { x: c.x, y: c.y, r: 12, n: 10, core: 3, tones: SG_FIRE, life: 0.24, t0: t + 0.02, seed: sd + 1 });
        Sfx.play('ignite', d(0.02));
        break;
      }
      case 'hunt': {          // her arrow through his Mark: one more
        const c = this.body(V, u);
        Fx.kind('sgComet', { x0: c.x, y0: c.y - 16, x1: c.x, y1: c.y - 6, h: 0, tones: SG_VIOLET, shape: 'mark', fly: 1, life: 0.12, t0: t + 0.04, seed: sd });
        Fx.kind('sgBloom', { x: c.x, y: c.y - 6, r: 10, n: 8, core: 2, tones: SG_VIOLET, life: 0.22, t0: t + 0.16, seed: sd + 1 });
        Sfx.play('ting', d(0.16));
        V.num(u, null, 0, '+1 MARK', 'word', t + 0.2);
        break;
      }
      case 'thorn': {          // (Thornstring) hit, she shoots back at once
        const a = this.body(V, from), b = this.body(V, u), fly = 0.14, T = t + 0.12 + fly;
        Fx.kind('sgArrow', { x0: a.x + 6, y0: a.y, x1: b.x, y1: b.y, tones: SG_RED, thorn: true, fly: 0.5, life: fly * 2, t0: t + 0.12, seed: sd });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 12, n: 9, core: 3, tones: SG_RED, life: 0.22, t0: T, seed: sd + 1 });
        Sfx.play('twang', d(0.12)); Sfx.play('hitGood', d(T - t));
        this.struck(V, e, T, from, 'good', 1);
        break;
      }
      // ---- the healer
      case 'ring': {          // the last note of her song rings on into the front enemy
        const a = this.body(V, from), b = this.body(V, u), T = t + 0.38;
        Fx.kind('sgNote', { x0: a.x + 6, y0: a.y - 4, x1: b.x, y1: b.y, tones: SG_GOLD, life: 0.42, t0: t + 0.06, seed: sd });
        Fx.kind('sgPeal', { x: b.x, y: b.y, r0: 4, r1: 22, rings: 2, tones: SG_GOLD, life: 0.4, t0: T, seed: sd + 1 });
        this.light(V, b.x, b.y, 44, [255, 220, 140], 0.3, T, 0.25);
        Sfx.play('bell', d(0.06)); Sfx.play('bellHit', d(T - t));
        this.struck(V, e, T, from, 'good', 1);
        break;
      }
      case 'cup': {          // the heal runs over: a shield of the extra
        const c = this.body(V, u);
        Fx.kind('sgComet', { x0: c.x, y0: c.y - 24, x1: c.x, y1: c.y - 2, h: 0, tones: SG_GOLD, size: 1.4, fly: 1, life: 0.16, t0: t + 0.04, seed: sd + 1 });
        Fx.kind('sgPeal', { x: c.x, y: c.y + 2, r0: 20, r1: 13, rings: 2, ry: 1.3, tones: SG_GOLD, life: 0.5, t0: t + 0.16, seed: sd });
        Sfx.play('ward', d(0.16));
        V.num(u, null, 0, e.n, 'ward', t + 0.22);
        break;
      }
      case 'toll': {          // her third song: the bell rings for everyone, Focus to all
        const a = this.body(V, u);
        Fx.kind('sgBell', { x: a.x, y: a.y - 36, tones: SG_GOLD, scale: 2, life: 0.9, t0: t + 0.02, seed: sd });
        Fx.kind('sgPeal', { x: a.x, y: a.y - 22, r0: 8, r1: 120, rings: 3, ry: 0.5, tones: SG_GOLD, life: 0.8, t0: t + 0.12, seed: sd + 1 });
        Sfx.play('bell', d(0.05)); Sfx.play('focusUp', d(0.3));
        e.hits.forEach((h, i) => V.num(h.unit, null, 0, '+' + e.n + ' FOCUS', 'haste', t + 0.3 + i * 0.05));
        break;
      }
      case 'lantern': {          // (Lantern Fire) an ember from her lantern to him: Heat
        const a = this.body(V, from), b = this.body(V, u), T = t + 0.42;
        Fx.kind('sgComet', { x0: a.x, y0: a.y - 6, x1: b.x, y1: b.y, h: 26, tones: SG_FIRE.slice(1), size: 1.6, fly: 1, life: 0.32, t0: t + 0.1, seed: sd, trail: 0.6 });
        Fx.kind('sgPlume', { x: b.x, y: b.y + 18, w: 22, h: 30, r: 6, len: 14, life: 0.4, t0: T, seed: sd + 1 });
        Sfx.play('ignite', d(T - t));
        V.num(u, null, 0, '+1 HEAT', 'haste', T + 0.04);
        break;
      }
      // ---- the relics
      case 'oath': {          // (Oathbell) a block made clean: the bell rings over them
        const a = this.body(V, u);
        Fx.kind('sgBell', { x: a.x, y: a.y - 30, tones: SG_GOLD, scale: 1, life: 0.6, t0: t, seed: sd });
        Fx.kind('sgPeal', { x: a.x, y: a.y - 24, r0: 4, r1: 18, rings: 2, tones: SG_GOLD, life: 0.4, t0: t + 0.03, seed: sd + 1 });
        Sfx.play('bell');
        break;
      }
      case 'cinder': {          // (Cinder Reliquary) below half: they burst into flame, fire to every enemy
        // (2026-12-13) it went off on the same frame as the blow that set it off, with only CINDER over them, and read as an
        // enemy's attack. Now the blow is seen first; then the fire, behind them, with the relic's whole name and what it does
        const p = this.feet(V, u), a = this.body(V, u), T0 = t + 0.5;
        Fx.kind('sgPlumeBack', { x: p.x, y: p.y, w: 40, h: 58, r: 14, len: 26, life: 0.7, t0: T0, seed: sd });
        Fx.kind('sgBloomBack', { x: p.x, y: p.y, r: 40, ry: 0.3, n: 18, core: 0, tones: SG_FIRE, life: 0.4, t0: T0 + 0.04, seed: sd + 1 });
        this.light(V, a.x, a.y, 80, [255, 140, 70], 0.3, T0, 0.5);
        Sfx.play('ignite', d(0.5)); Sfx.play('flare', d(0.55));
        V.sayLines = (V.sayLines || []).filter(s => s.t0 + s.life > t - 1);
        V.sayLines.push({ u, text: 'Cinder Reliquary: every enemy burns', t0: T0, life: 2, color: '#ffb060', plain: true });
        e.hits.forEach((h, i) => {
          const b = this.body(V, h.unit), T = T0 + 0.32 + i * 0.05;
          Fx.kind('sgComet', { x0: a.x, y0: a.y - 8, x1: b.x, y1: b.y, h: 30, tones: SG_FIRE.slice(1), size: 1.8, fly: 1, life: 0.3, t0: T - 0.3, seed: sd + 3 + i, trail: 0.5 });
          Fx.kind('sgPlume', { x: b.x, y: b.y + 10, w: 26, h: 34, r: 7, len: 16, life: 0.4, t0: T, seed: sd + 7 + i });
        });
        break;
      }
      case 'mirror': {          // (Mirrorpane Mail) a pane catches the spell and throws it back
        const a = this.body(V, from), b = this.body(V, u), x = a.x + 14, T = t + 0.16;
        Fx.kind('sgPane', { x, y: a.y, hit: 0.04, life: 0.34, t0: t - 0.04, seed: sd });
        Fx.kind('sgShards', { x, y: a.y, floorY: from.y + 1, n: 14, speed: 70, spread: 3.4, tones: SG_GLASS, life: 0.8, t0: t + 0.3, seed: sd + 1 });
        Fx.kind('sgBeam', { x0: x, y0: a.y, x1: b.x, y1: b.y, life: 0.4, t0: t + 0.04, seed: sd + 2 });
        Fx.kind('sgBloom', { x: b.x, y: b.y, r: 16, n: 12, core: 5, tones: ['#2a3a5a', '#6a88c0', '#b8a8ff', '#e8f4ff', '#ffffff'], life: 0.28, t0: T, seed: sd + 3 });
        this.light(V, x, a.y, 50, [200, 220, 255], 0.4, t, 0.3);
        Sfx.play('ting'); Sfx.play('crack', d(0.3)); Sfx.play('hitClean', d(T - t));
        V.num(from, null, 0, 'REFLECTED', 'word', t + 0.05);
        this.struck(V, e, T, from, 'good', 1);
        break;
      }
      case 'hourglass': {          // (Hunter's Hourglass) a knockout: the next turn at once
        const a = this.body(V, u);
        Fx.kind('sgHourglass', { x: a.x, y: a.y - 32, life: 0.9, t0: t + 0.2, seed: sd });
        Sfx.play('haste', d(0.75));
        V.num(u, null, 0, 'GO AGAIN', 'haste', t + 0.8);
        break;
      }
      case 'lens': {          // (Stormglass Lens) lightning from the broken enemy to every other
        const a = this.body(V, u);
        e.hits.forEach((h, i) => {
          const b = this.body(V, h.unit), T = t + 0.3 + i * 0.07;
          Fx.kind('sgBolt', { x0: h.self ? a.x - 18 : a.x, y0: h.self ? a.y - 120 : a.y, x1: b.x, y1: b.y, tones: MFX.storm, life: 0.3, t0: T, seed: sd + i });
          Fx.kind('sgBloom', { x: b.x, y: b.y, r: 12, n: 10, core: 3, tones: MFX.storm, life: 0.25, t0: T + 0.02, seed: sd + 4 + i });
          this.light(V, b.x, b.y, 46, [180, 150, 255], 0.35, T, 0.2);
          Sfx.play('zap', d(T - t));
          const v = V.of(h.unit); if (v) { v.hit = { t0: T, amp: 2.5, dir: 1, fl: 0.5 }; v.flashT = T; }
          if (h.broke) V.breaks(h.unit, T + 0.05);
        });
        break;
      }
      case 'moth': {          // (Moth-Glass Lantern) a clean block: moths in its eyes, Blind
        const a = this.body(V, u);
        Fx.kind('sgMoths', { x: a.x, y: a.y - 8, n: 7, life: 0.9, t0: t + 0.05, seed: sd });
        Sfx.play('wisp', d(0.05));
        break;
      }
    }
  },

  // what stays on a fighter between turns, under it (art pixels, the floor layer): the fire of Burning Ground, the lock
  // of a pin
  drawFloor(V, q, t) {
    for (const v of V.vis) {
      if (!v || v.u.side !== 'enemy' || v.u.down) continue;
      const u = v.u;
      if (u.ground) {
        // the scorched ring it stands in (the flames are drawn over it, drawFx below)
        const g0 = v.sgGround0 != null ? v.sgGround0 : t - 1, k = smooth(clamp((t - g0) / 0.3, 0, 1)), half = SG_GROUND_W(v) * k;
        for (let i = 0; i < 56; i++) { const a = i / 56 * TAU, r = half + 2 + hash2(i, u.id, 8) * 3, x = v.x + Math.cos(a) * r, y = v.y + 1 + Math.sin(a) * r * 0.2; if (hash2(i, u.id, 9) < 0.75) sgPx(q, x, y, i % 3 ? '#4a0c10' : '#9a2018', 0.85); }
        for (let i = 0; i < 30; i++) { const x = v.x + (hash2(i, 1, u.id + 50) - 0.5) * 2 * half, y = v.y + (hash2(i, 2, u.id + 50) - 0.5) * 5; sgPx(q, x, y, Math.floor(t * 8 + i) % 5 ? '#e0481c' : '#ffc050', 0.9); }
      }
      if (u.pinned && v.sgPin0 != null) {
        const n = 44, r = SG_GROUND_W(v) + 2;
        for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.6, x = v.x + Math.cos(a) * r, y = v.y + 1 + Math.sin(a) * r * 0.3; if (i % 6 === 5) continue; sgPx(q, x, y, i % 6 === 0 ? SG_GREEN[4] : Math.sin(a) > 0 ? SG_GREEN[2] : SG_GREEN[1]); }
      }
    }
  },
  // what stays on a fighter between turns, over it: Chill's frost, the arrow pinning it
  drawFx(V, q, t) {
    for (const v of V.vis) {
      if (!v || v.u.down || !v.p) continue;
      const u = v.u;
      if (u.ground && u.side === 'enemy') {
        // Burning Ground: low flames licking up round its legs, leaping up as its turn starts there (sgFlare)
        const g0 = v.sgGround0 != null ? v.sgGround0 : t - 1, k = smooth(clamp((t - g0) / 0.3, 0, 1)), up = v.sgFlare != null ? Math.max(0, 1 - (t - v.sgFlare) / 0.6) : 0;
        if (k > 0) {
          const n = u.ground.n, half = SG_GROUND_W(v) * k, W = Math.round(half * 2 + 12), H = 26 + Math.round(up * 22), x0 = Math.round(v.x - W / 2), y0 = Math.round(v.y - H + 3);
          skBlaze(q, x0, y0, W, H, (x, y) => { if (y < v.y - 1) return 0; const dx = Math.abs(x - v.x); return dx < half ? (0.62 + 0.06 * n + up * 0.4) * (1 - dx / half * 0.45) * (0.7 + 0.3 * hash2(x >> 2, Math.floor(t * 6), 3)) : 0; }, { t, len: 7 + 2 * n + up * 14, seed: 41 + u.id, wisp: 0.9 });
        }
      }
      if (u.chill) {
        const c0 = v.sgChill0 != null ? v.sgChill0 : t - 1, k = smooth(clamp((t - c0) / 0.4, 0, 1)), H = 20 * k;
        for (let i = 0; i < 34; i++) {
          const x = v.x + (hash2(i, 1, u.id) - 0.5) * 26, y = v.y - hash2(i, 2, u.id) * H;
          if (hash2(i, 3, u.id) > 0.75 - 0.2 * (y - v.y + H) / Math.max(1, H)) continue;
          sgPx(q, x, y, i % 5 === 0 ? SG_FROST[4] : i % 2 ? SG_FROST[3] : SG_FROST[2], 0.85);
          if (i % 7 === 0) sgPx(q, x, y + 1, SG_FROST[1], 0.85);
        }
        // the cold coming off it, rising slowly
        for (let i = 0; i < 6; i++) { const ph = (t * 0.5 + hash2(i, 4, u.id)) % 1, x = v.x + (hash2(i, 5, u.id) - 0.5) * 22 + Math.sin(t * 2 + i) * 2, y = v.y - 4 - ph * 30; sgPx(q, x, y, SG_FROST[3], (1 - ph) * 0.6 * k); }
      }
      if (u.pinned && v.sgPin0 != null) {
        // the arrow, driven into the floor in front of it, leaning back the way it came
        const x = v.x - (v.art.hitX || 14) - 4, y = v.y + 1, k = clamp((t - v.sgPin0) / 0.06, 0, 1);
        for (let d = 0; d < 13 * k; d++) sgPx(q, x - d * 0.55, y - d, d < 1 ? '#e8e8f0' : d > 10 ? SG_GREEN[3] : '#8a6038');
        if (k >= 1) { sgPx(q, x - 7.5, y - 12, SG_GREEN[2]); sgPx(q, x - 5, y - 12, SG_GREEN[2]); if (Math.floor(t * 3) % 2) sgPx(q, x, y - 1, SG_GREEN[4]); }
      }
    }
  },
  // Afterimage: the violet copy of the duelist, its pose from the cut's three moments, on the far side of the enemy
  drawEchoes(V, g, t) {
    this.echoes = this.echoes.filter(E => t < E.t0 + 0.6);
    for (const E of this.echoes) {
      if (t < E.t0) continue;
      const v = E.v, P = v.art.poses, s = t - E.t0, K = [[0, 'axB2'], [0.2, 'axL'], [0.4, 'axF']];
      if (!P || !P.axL) continue;
      let p = P[K[0][1]];
      for (let i = 1; i < K.length; i++) { const [t0, a] = K[i - 1], [t1, b] = K[i]; if (s >= t1) { p = P[b]; continue; } const k = smooth((s - t0) / (t1 - t0)), A = P[a], B = P[b]; p = {}; for (const c in A) p[c] = A[c] + ((B[c] == null ? A[c] : B[c]) - A[c]) * k; break; }
      const key = Object.values(p).map(n => Math.round(n * 4)).join();
      E.st = E.st || {};
      if (E.key !== key) { E.key = key; v.art.draw(p, E.st, { tint: { color: '#a060ff', a: 0.72 } }); }
      const al = (s < 0.06 ? s / 0.06 : 1) * (s > 0.4 ? 1 - (s - 0.4) / 0.2 : 1) * 0.85, dx = -Math.round(10 * easeOut(clamp(s / 0.25, 0, 1))), fl = !((p.fl || 0) > 0.5);
      sprDraw(g, E.st, E.x + dx + 6, E.y, { flip: fl, alpha: al * 0.4 });
      sprDraw(g, E.st, E.x + dx, E.y, { flip: fl, alpha: al });
    }
  },
};

// ---------------------------------------------------------------- hooked into the view
(function () {
  const on = View.on, draw = View.draw, drawFx = View.drawFx, floor = View.drawAimFloor, reset = View.reset;
  View.on = function (e) { if (e.type === 'sig') { try { SigFx.on(this, e); } catch (err) { console.error(err); } return; } return on.call(this, e); };
  View.draw = function (g, t) { const r = draw.call(this, g, t); SigFx.drawEchoes(this, g, t); return r; };
  View.drawFx = function (q, t) { const r = drawFx.call(this, q, t); SigFx.drawFx(this, q, t); return r; };
  View.drawAimFloor = function (q, t) { SigFx.drawFloor(this, q, t); return floor.call(this, q, t); };
  View.reset = function (F) { SigFx.echoes = []; return reset.call(this, F); };
})();

// ---------------------------------------------------------------- their icons (main.js unitStatuses) and glossary
if (typeof GLOSSARY !== 'undefined' && typeof GLOSS !== 'undefined' && !GLOSS.chill) {
  const add = e => { const i = GLOSSARY.findIndex(q => q.id === 'burn'); e.tab = GLOSS.burn ? GLOSS.burn.tab : undefined; GLOSSARY.splice(i < 0 ? GLOSSARY.length : i + 1, 0, e); GLOSS[e.id] = e; };          // (with Burn, among the harmful ones)
  add({ id: 'chill', name: 'Chill', icon: 'chill', short: 'The next physical hit shatters it and does more damage.',
    full: "Left by Sophie's frost spells when she has Brittle. The next physical hit on it (like a cut or an arrow) shatters the Chill and deals more damage: 80%, 120% or 160% more, by Brittle's level." });
  add({ id: 'fireBelow', name: 'Fire below', icon: 'fireBelow', unit: 'turn', short: 'Gets Burn at the start of each of its turns.',
    full: "Left by {hero}'s Three cuts when he has Burning Ground. While it stands in the fire, it gets Burn when each of its turns starts. The fire lasts 1, 2 or 3 of its turns, by Burning Ground's level." });
  add({ id: 'pinnedDown', name: 'Pinned down', icon: 'pinnedDown', short: 'Its next turn comes later.',
    full: "Left by Tess's clean Pinning Shot when she has Pinned. Its next turn is pushed back even further. The arrow comes loose when that turn arrives." });
}
if (typeof document !== 'undefined') {
  const sgIcons = () => {
    if (typeof STATUS_ART !== 'undefined') Object.assign(STATUS_ART, {
      chill:      { pal: { a: '#ffffff', b: '#a8f4ee', c: '#3cb8c0', d: '#14606e' }, rows: ['...a...', '.a.b.a.', '..bcb..', 'abcdcba', '..bcb..', '.a.b.a.', '...a...'] },
      fireBelow:  { pal: { a: '#fff4cc', b: '#ffc050', c: '#e0481c', d: '#6a3a2a' }, rows: ['..a....', '..ba.a.', '.abb.b.', '.bcbbc.', 'bccbcc.', 'ddddddd', '.d.d.d.'] },
      pinnedDown: { pal: { a: '#ffffff', b: '#7ac84a', c: '#8a6038', d: '#2e6a1c' }, rows: ['b......', '.c.....', '..c....', '...c...', '....a..', 'd.dbd.d', '.ddddd.'] },
    });
    if (typeof unitStatuses === 'function' && !unitStatuses.sg) {
      const base = unitStatuses;
      unitStatuses = function (F, u) {
        const L = base(F, u), add = (id, n) => { const G = GLOSS[id]; if (G) L.push({ id, icon: G.icon, n: n || 0, name: G.name, desc: G.short, unit: G.unit }); };
        if (u.side === 'enemy' && !u.down) { if (u.chill) add('chill'); if (u.ground) add('fireBelow', u.ground.n); if (u.pinned) add('pinnedDown'); }
        return L;
      };
      unitStatuses.sg = true;
    }
  };
  if (typeof unitStatuses === 'function' && typeof STATUS_ART !== 'undefined') sgIcons(); else document.addEventListener('DOMContentLoaded', sgIcons);
}
