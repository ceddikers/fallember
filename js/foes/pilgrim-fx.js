'use strict';
// THE ASH PILGRIM'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: pilgrim-moves.js; body and sword: pilgrim.js).
//
// His signature is ash that still has fire in it: every swing leaves the path its edge took, hot along the edge and cooling
// to grey ash behind, torn as it goes. The cloud round him is one rolling body of smoke, thicker with each Ash he has, and
// lit from inside when it is charged. Each move shapes it another way: the ground split open (Shoulder Drop), a flat wheel of
// it (Millwheel), a tilted ring (Yoke Spin), the sword itself in the ground (Grave Marker), a line scored white hot and a
// wave of fire off it (Ember Grind), banks of ash (Shake Off), lightning along the ground (Dirty Thunder) and lightning left
// standing (The Long Road). His storm is violet, dirty with ash.

const PG_ASH = ['#cabdb0', '#978b82', '#685e58', '#433b38', '#282322', '#151213'];
const PG_HOT = ['#fff6d8', '#ffc860', '#f07a20', '#a84420', '#6a5048', '#3a302e'], PG_FIRE = ['#fffbe6', '#ffd870', '#ff9428', '#e0500e', '#8a2008', '#3a120a'];
const PG_CLOUD = ['#9c8f84', '#776c65', '#57504c', '#3d3735', '#282322', '#171414'], PG_VTR = ['#eee6ff', '#b898ff', '#8258dc', '#5c3ca0', '#423560', '#2a2434'];          // (his own cloud is darker than ash in the light; the violet trails keep white for the very edge)
const PG_VIO = ['#ffffff', '#e6dcff', '#b094f6', '#7048c0', '#4a3a66', '#2a2434'], PG_BOLT = ['#1a0e34', '#4c2c9c', '#9a7cf4', '#e4dcff', '#ffffff'];

// One body of smoke out of discs S [x, y, r]: each a lump, lit from the upper left, melting into the next. T tones (light to
// dark); cut 0..1 how far it has thinned; lit: violet light inside it (0..1), k: a number that changes as it flickers
function pgSmoke(q, S, o) {
  if (!S.length) return;
  const T = o.T || PG_ASH, VT = o.vt || PG_VIO, sd = o.seed || 1, t = o.t, cut = o.cut || 0, lit = o.lit || 0, al = o.a == null ? 1 : o.a;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y, r] of S) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1); if (o.floor != null) y1 = Math.min(y1, o.floor);
  const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 2 || h < 2 || w * h > 90000) return;
  const Z = new Float32Array(w * h), N = new Float32Array(w * h), D = new Float32Array(w * h);          // (weight, light, thickness: all added up)
  for (const [cx, cy, r] of S) {
    if (r < 1) continue;
    for (let y = Math.max(y0, Math.floor(cy - r)); y <= Math.min(y1, cy + r); y++) for (let x = Math.max(x0, Math.floor(cx - r)); x <= Math.min(x1, cx + r); x++) {
      const a = (x - cx) / r, b = (y - cy) / r, d = a * a + b * b; if (d >= 1) continue;
      const i = (y - y0) * w + x - x0, g = (1 - d) * (1 - d); Z[i] += g; N[i] += g * (-a * 0.5 - b * 0.8); D[i] += (1 - d) * 0.75;
    }
  }
  q.globalAlpha = al;
  for (let y = 0; y < h; y++) {
    let run = 0, c0 = -1;
    for (let x = 0; x <= w; x++) {
      let c = -1;
      if (x < w && Z[y * w + x] > 0) {
        const i = y * w + x, X = x + x0, Y = y + y0, n = bzNoise(X / 6 + sd * 3, (Y + t * 9) / 4.6, sd), n2 = bzNoise(X / 2.6, (Y + t * 14) / 2.2, sd + 7), th = Math.min(1.3, D[i]), li = N[i] / Z[i];
        if (th * 1.3 + (n - 0.5) * 1.5 + (n2 - 0.5) * 0.5 > 0.34 + cut * 1.5) {
          const v = 2.7 - li * 2 + (0.5 - n) * 3 + (n2 - 0.5) * 0.9 - lit * (0.6 + th);
          c = clamp(Math.round(v), 0, 5) + (lit > 0.25 && th * 0.8 + (n - 0.5) * 1.6 > 0.55 ? 6 : 0);
        }
      }
      if (c !== c0) { if (c0 >= 0) { q.fillStyle = c0 > 5 ? VT[Math.min(5, c0 - 5)] : T[c0]; q.fillRect(x0 + run, y + y0, x - run, 1); } run = x; c0 = c; }
    }
  }
  q.globalAlpha = 1;
}
// a jagged path from a to b
function pgJag(x0, y0, x1, y1, amp, seed) {
  let P = [{ x: x0, y: y0 }, { x: x1, y: y1 }], n = 0;
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = -(y1 - y0) / L, uy = (x1 - x0) / L;
  for (let g = Math.min(amp, L * 0.22); g > 1.2 && P.length < 70; g *= 0.55) {
    const Q = [P[0]];
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], k = 0.35 + 0.3 * hash2(n, 1, seed), j = (hash2(n++, 2, seed) - 0.5) * 2 * g; Q.push({ x: lerp(a.x, b.x, k) + ux * j, y: lerp(a.y, b.y, k) + uy * j }, b); }
    P = Q;
  }
  return P;
}
// a bolt with forks off it
function pgBolt(q, x0, y0, x1, y1, w, seed, amp = 16, forks = 3) {
  const P = pgJag(x0, y0, x1, y1, amp, seed), L = Math.hypot(x1 - x0, y1 - y0);
  for (let i = 0; i < forks; i++) {
    const p = P[Math.floor(P.length * (0.15 + 0.7 * hash2(i, 5, seed)))], a = Math.atan2(y1 - y0, x1 - x0) + (hash2(i, 6, seed) < 0.5 ? -1 : 1) * (0.5 + 0.7 * hash2(i, 7, seed)), l = L * (0.12 + 0.2 * hash2(i, 8, seed)) + 5;
    mfxVBolt(q, pgJag(p.x, p.y, p.x + Math.cos(a) * l, p.y + Math.sin(a) * l, 7, seed + i * 7 + 3), 1, PG_BOLT);
  }
  mfxVBolt(q, P, w, PG_BOLT);
}

// ---------------------------------------------------------------- where he, and the sword in his hands, are at fight time T
function pgAt(a, T) {
  const p = poseAt(actionKeys(a), PG_POSES, 'idle', View.dispTime ? View.dispTime(a, T) : T), G = pgRig(p), S = View.strikeAt(a), k = p.adv || 0, s = View.dirOf(a.actor), x = lerp(a.actor.x, S.x, k), y = lerp(a.actor.y, S.y, k);
  return { p, G, s, x, y, w: P => ({ x: x + s * P.x, y: y + P.y }) };
}
// the path of the edge between T0 and T1 (e.at(T): [inner point, tip]): hot at the edge, ash behind
FX_KINDS.pgTrail = (q, e, u, dt) => {
  // his pose is drawn 30 times a second: between two of those the edge goes round his hands, not straight across
  const T = e.t0 + dt, C = e.C || (e.C = []);
  const add = t => { const p = e.at(t), o = C[C.length - 1]; if (o && Math.hypot(p[1].x - o.p[1].x, p[1].y - o.p[1].y) < 0.6) { o.t1 = t; return; } C.push({ t, t1: t, p }); };
  if (T <= e.T1 + 0.05) { for (let t = e.at1 == null ? e.t0 : e.at1 + 0.01; t < Math.min(T, e.T1); t += 0.01) { add(t); e.at1 = t; } if (T <= e.T1 && T > (e.at1 || 0)) { add(T); e.at1 = T; } }
  const Q = [];          // [inner, tip, age], close together
  for (let i = 1; i < C.length; i++) {
    const A = C[i - 1], Z = C[i], t0 = Math.max(A.t1, Z.t - 0.034); if (T - Z.t > e.tail) continue;
    const d = Math.hypot(Z.p[1].x - A.p[1].x, Z.p[1].y - A.p[1].y); if (d < (e.slow || 1.6)) continue;          // (a slow blade leaves nothing)
    const n = Math.ceil(d / 4), h0 = A.p[2], h1 = Z.p[2];
    let pol = null; if (h0) { const f = (p, h) => [Math.atan2(p[1].y - h.y, p[1].x - h.x), Math.hypot(p[0].x - h.x, p[0].y - h.y), Math.hypot(p[1].x - h.x, p[1].y - h.y)], a = f(A.p, h0), b = f(Z.p, h1); let dn = b[0] - a[0]; dn -= Math.round(dn / TAU) * TAU; pol = k => { const an = a[0] + dn * k, hx = lerp(h0.x, h1.x, k), hy = lerp(h0.y, h1.y, k), q = R => ({ x: hx + Math.cos(an) * R, y: hy + Math.sin(an) * R }); return [q(lerp(a[1], b[1], k)), q(lerp(a[2], b[2], k))]; }; }
    for (let k = i === 1 || !Q.length ? 0 : 1; k <= n; k++) { const g = k / n, P = pol ? pol(g) : [0, 1].map(m => ({ x: lerp(A.p[m].x, Z.p[m].x, g), y: lerp(A.p[m].y, Z.p[m].y, g) })); Q.push([P[0], P[1], (T - lerp(t0, Z.t, g)) / e.tail, k === 0]); }
  }
  if (Q.length < 2) return;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const o of Q) for (const p of [o[0], o[1]]) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const w = Math.ceil(x1) - x0 + 2, h = Math.ceil(y1) - y0 + 2; if (w * h > 160000) return;
  const A = new Float32Array(w * h).fill(-1), B = new Float32Array(w * h);
  for (let i = 1; i < Q.length; i++) {
    const [a0, b0, g0] = Q[i - 1], [a1, b1, g1, cut] = Q[i]; if (cut) continue;
    const n = Math.ceil(Math.hypot(b1.x - b0.x, b1.y - b0.y) / 0.75) || 1;
    for (let j = 0; j < n; j++) {
      const f = j / n, ax = lerp(a0.x, a1.x, f), ay = lerp(a0.y, a1.y, f), bx = lerp(b0.x, b1.x, f), by = lerp(b0.y, b1.y, f), m = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.75) || 1, v = 1 - lerp(g0, g1, f);
      if (v < 0) continue;
      for (let k = 0; k <= m; k++) { const g = k / m, X = Math.round(lerp(ax, bx, g)) - x0, Y = Math.round(lerp(ay, by, g)) - y0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const z = Y * w + X; A[z] = Math.min(1, v); B[z] = g; }
    }
  }
  const H = e.tones || PG_HOT;
  for (let y = 0; y < h; y++) {
    if (e.ground != null && y + y0 > e.ground) break;
    let run = 0, c0 = -1;
    for (let x = 0; x <= w; x++) {
      let c = -1; const z = y * w + x;
      if (x < w && A[z] >= 0) {
        const v = A[z], r = B[z], X = x + x0, Y = y + y0, n = bzNoise(X / 6, Y / 3.2, e.seed), n2 = bzNoise(X / 2, Y / 1.6, e.seed + 3);
        if (r > 1.02 - v * 0.82 + (n - 0.5) * 0.5 && n2 < 0.22 + v * 0.75 + (r > 0.9 ? 0.2 : 0)) c = clamp(Math.round(5.5 - v * 2.1 - Math.max(0, r - 0.72) * 9 * v * v + (n - 0.5) * 1.6), 0, 5);
      }
      if (c !== c0) { if (c0 >= 0) { q.fillStyle = H[c0]; q.fillRect(x0 + run, y + y0, x - run, 1); } run = x; c0 = c; }
    }
  }
};
// where the blade goes through: a tear along its way, white at the heart, its edges ragged and burning down to ash
FX_KINDS.pgTear = (q, e, u) => {
  const go = easeOut(clamp(u / 0.18, 0, 1)), die = clamp((u - 0.2) / 0.8, 0, 1), L = e.len * go, c = Math.cos(e.an), s = Math.sin(e.an), H = e.tones || PG_HOT;
  for (let i = -L; i <= L; i += 0.7) {
    const f = i / e.len, W = e.w * 0.7 * Math.pow(Math.max(0, 1 - f * f), 1.3) * (1 - die * die) * (0.7 + 0.6 * bzNoise(i / 5, 2, e.seed)), bow = e.bow * (1 - f * f);
    for (let j = -W; j <= W; j += 0.7) {
      const d = Math.abs(j) / Math.max(0.5, W), n = bzNoise(i / 4, j / 2.5, e.seed + 2); if (die > 0.25 && n < (die - 0.25) * 1.2) continue;
      q.fillStyle = H[clamp(Math.round(d * 2.6 + die * 3.6 + (n - 0.5) * 1.4), 0, 5)]; q.fillRect(Math.round(e.x + c * i - s * (j - bow)), Math.round(e.y + s * i + c * (j - bow)), 1, 1);
    }
  }
};
// the ground split: a jagged crack running from (x, y) e.len along, with forks, deep and black, fire (or storm) down in it cooling
FX_KINDS.pgCrack = (q, e, u, dt) => {
  const go = easeOut(clamp(dt / 0.14, 0, 1)), die = clamp((u - 0.6) / 0.4, 0, 1), G = e.vio ? PG_VIO : PG_HOT, heat = clamp(1 - (dt - 0.1) / (e.life * 0.6), 0, 1);
  const line = (P, w, sd) => {
    let run = 0, tot = 0; for (let i = 1; i < P.length; i++) tot += Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y);
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], l = Math.hypot(b.x - a.x, b.y - a.y);
      for (let k = 0; k < l; k++) {
        const f = (run + k) / tot; if (f > go) return; const x = Math.round(lerp(a.x, b.x, k / l)), y = Math.round(lerp(a.y, b.y, k / l)), W = w * (1 - f * 0.75) * (1 - die * hash2(x, sd, 3) * 1.6); if (W < 0.4) continue;
        const H = Math.max(1, Math.round(W)); q.fillStyle = '#0a0607'; q.fillRect(x, y - (H >> 1) - 1, 1, H + 2); q.fillStyle = '#8a5a44'; if (hash2(x, 4, sd) < 0.5) q.fillRect(x, y - (H >> 1) - 2, 1, 1);
        const g = heat * (1.15 - f * 0.6) + (hash2(x >> 1, Math.floor(dt * 9), sd) - 0.5) * 0.3; if (g > 0.15) { q.fillStyle = G[clamp(Math.round(4.4 - g * 4), 0, 4)]; q.fillRect(x, y - (H >> 2), 1, Math.max(1, H >> 1)); }
      }
      run += l;
    }
  };
  const P = pgJag(e.x, e.y, e.x + e.dir * e.len, e.y + (e.dy || 0), 9, e.seed); line(P, e.w || 4, e.seed);
  for (let i = 0; i < (e.n || 4); i++) { const p = P[Math.floor(P.length * (0.1 + 0.75 * i / (e.n || 4)))], sd = i % 2 ? 1 : -1, l = e.len * (0.16 + 0.2 * hash2(i, 1, e.seed)); line(pgJag(p.x, p.y, p.x + e.dir * l * (0.5 + 0.5 * hash2(i, 2, e.seed)), p.y + sd * l * 0.42, 5, e.seed + i * 5 + 1), 2.4, e.seed + i); }
};
// lumps of ground thrown up: they tumble, land, bounce once and lie a moment
FX_KINDS.pgRocks = (q, e, u, dt) => {
  const T = ['#b06a44', '#6a3826', '#3a1f18', '#180d0c'];
  for (let i = 0; i < e.n; i++) {
    const z = j => hash2(i, j, e.seed), g = 460, vx = (e.dir ? e.dir * (z(1) < 0.72 ? 1 : -0.5) : i % 2 ? 1 : -1) * e.sp * (0.25 + 0.9 * z(2)), up = e.sp * (1 + 1.1 * z(3)), fy = e.y + (z(4) - 0.4) * 10, t1 = 2 * up / g, v1 = up * 0.28, t2 = 2 * v1 / g, s = dt - t1;
    if (dt > e.life - z(5) * 0.3) continue;
    const x = Math.round(e.x + (s < 0 ? vx * dt : vx * t1 + vx * 0.2 * (1 - Math.exp(-s * 6)))), y = Math.round(s < 0 ? fy - up * dt + g * dt * dt / 2 : s < t2 ? fy - v1 * s + g * s * s / 2 : fy), r = 1 + Math.floor(z(6) * z(6) * (e.r || 3.4));
    for (let j = -r; j <= r; j++) for (let k = -r - 1; k <= r + 1; k++) { if (Math.abs(j) + Math.abs(k) * 0.8 > r + 0.6 + z(7) * 0.5) continue; q.fillStyle = T[j < -r * 0.3 ? (k < 0 ? 0 : 1) : j > r * 0.4 ? 3 : 2]; q.fillRect(x + k, y + j - r, 1, 1); }
  }
};
// the sword, loose in the world: hand end at (x, y), pointing at an (degrees, forward is s)
function pgLoose(q, x, y, an, s, floor, T, chg, fade) {
  const c = Math.cos(an * D2R), n = Math.sin(an * D2R), ex = x + s * c * PG_BLADE, ey = y + n * PG_BLADE, bx = x - s * c * 15, by = y - n * 15, hex = v => '#' + [v & 255, (v >> 8) & 255, (v >> 16) & 255].map(b => b.toString(16).padStart(2, '0')).join(''), I = pgLoose.I || (pgLoose.I = {});
  const X0 = Math.floor(Math.min(ex, bx) - 8), X1 = Math.ceil(Math.max(ex, bx) + 8), Y0 = Math.floor(Math.min(ey, by) - 8), Y1 = Math.min(floor, Math.ceil(Math.max(ey, by) + 8)), at = (X, Y) => { const dx = (X + 0.5 - x) * s, dy = Y + 0.5 - y; return Y > floor ? 0 : pgSwordPx(dx * c + dy * n, (dy * c - dx * n) * (c < 0 ? -1 : 1), 0, chg, T); };
  for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) {
    let v = at(X, Y); if (fade && hash2(X, Y, 3) < fade) continue;
    if (!v) { if (at(X - 1, Y) || at(X + 1, Y) || at(X, Y - 1) || at(X, Y + 1)) { q.fillStyle = '#0c0708'; q.fillRect(X, Y, 1, 1); } continue; }
    q.fillStyle = I[v] || (I[v] = hex(v)); q.fillRect(X, Y, 1, 1);
  }
}
// Grave Marker: the sword thrown from his hands, over and over, into the ground; it stands there shivering until he takes it.
// e: x0 y0 a0 the throw, x1 y1 a1 how it stands, D how long it is in the air
const pgFlight = (e, s) => {          // its middle flies, the rest turns about it
  const M = 30, c = (a, k) => [Math.cos(a * D2R) * k * e.s, Math.sin(a * D2R) * k], [ax, ay] = c(e.a0, M), [bx, by] = c(e.a1, M), an = lerp(e.a0, e.a1, s), [cx, cy] = c(an, M);
  return { x: lerp(e.x0 + ax, e.x1 + bx, s) - cx, y: lerp(e.y0 + ay, e.y1 + by, s) - 4 * 34 * s * (1 - s) - cy, an };
};
FX_KINDS.pgThrown = (q, e, u, dt, t) => {
  if (dt < e.D) { const f = pgFlight(e, dt / e.D); pgLoose(q, f.x, f.y, f.an, e.s, 1e9, t, 0); return; }
  const s = dt - e.D, an = e.a1 + 7 * Math.exp(-s * 5) * Math.sin(s * 46); pgLoose(q, e.x1 - Math.cos(an * D2R) * e.s * 0, e.y1, an, e.s, e.fy, t, 0);
};
// the line its tip has scored along the ground: white where it is, cooling away behind
FX_KINDS.pgScore = (q, e, u, dt) => {
  const T = e.t0 + dt, C = e.C || (e.C = []), st = 0.016;
  for (let i = C.length; e.t0 + i * st <= Math.min(T, e.T1); i++) C.push(e.at(e.t0 + i * st));
  for (let i = 1; i < C.length; i++) {
    const a = C[i - 1], b = C[i], age = (T - e.t0 - i * st) / 0.9, n = Math.ceil(Math.abs(b.x - a.x)) || 1; if (age > 1.2) continue;
    for (let k = 0; k < n; k++) { const x = Math.round(lerp(a.x, b.x, k / n)), y = Math.round(lerp(a.y, b.y, k / n) + (hash2(x, 2, e.seed) - 0.5) * 1.6), h = age + (hash2(x, 1, e.seed) - 0.5) * 0.3; if (h > 1) continue; q.fillStyle = '#140806'; q.fillRect(x, y - 1, 1, 3); q.fillStyle = PG_FIRE[clamp(Math.round(h * 5), 0, 5)]; q.fillRect(x, y, 1, 1); if (h < 0.25) q.fillRect(x, y - 1, 1, 2); }
  }
};
// Ember Grind: the fire that came up off the ground with it: a curling wave of flame that stands a moment and is gone from its foot
FX_KINDS.pgWave = (q, e, u, dt, t) => {
  const S = [], k = clamp(dt / e.life, 0, 1), go = easeOut(clamp(dt / 0.16, 0, 1));
  for (let i = 0; i <= 40; i++) {
    const f = i / 40; if (f > go || f < k * 1.1 - 0.35) continue; const an = lerp(100, -62, f) * D2R, R = e.r * (1 + k * 0.16);
    S.push([e.x + e.dir * Math.cos(an) * R * 0.8, Math.min(e.fy - 2, e.y + Math.sin(an) * R), (2 + 6.5 * Math.sin(Math.PI * Math.min(1, f * 1.15))) * (1 - k * 0.55), 1.25 - k * 0.7]);
  }
  bzBlaze(q, S, { t, seed: e.seed, lick: 12 + 8 * k, wind: -e.dir * 0.25, cut: k * k * 0.75 });
};
// Millwheel: what the sweep throws off its edge at one of them: a torn sheet of hot ash, long along its way, cooling as it goes by
FX_KINDS.pgFling = (q, e, u, dt, t) => {
  const s = dt / e.D, S = [], dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, after = clamp(s - 1, 0, 3);
  for (let i = 0; i < 14; i++) { const z = j => hash2(i, j, e.seed), f = Math.min(s, 1) + after * 0.1 - i * 0.045 * (0.6 + 0.6 * Math.min(1, s)), k = (z(1) - 0.5) * (6 + 12 * Math.max(0, f)); if (f < -0.05) continue; S.push([e.x0 + dx * f - uy * k, e.y0 + dy * f + ux * k + 3 * Math.sin(Math.PI * clamp(f, 0, 1)) - after * 4 * z(2), (7.5 - i * 0.34) * (1 - after * 0.12)]); }
  pgSmoke(q, S, { t: t * 3, seed: e.seed, cut: after * 0.3, T: after > 0.5 ? PG_ASH : e.tones || PG_HOT });
};
// Shake Off: a bank of ash rolling along the ground to one of them, and breaking over them
FX_KINDS.pgBank = (q, e, u, dt, t) => {
  const s = clamp(dt / e.D, 0, 1), f = Math.pow(s, 1.25), S = [], x = lerp(e.x0, e.x1, f), y = lerp(e.y0, e.y1, f), after = clamp((dt - e.D) / (e.life - e.D), 0, 1), n = 9;
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, e.seed), back = i * 7.5 * (0.5 + 0.5 * s), an = dt * 8 + i * 1.3, r = (12 - i * 0.8) * (0.6 + 0.5 * s) * (1 + after * 0.6), X = x - e.dir * back * (1 - after * 0.4) + Math.cos(an) * 2 + e.dir * after * 14 * z(1), up = (5 + 8 * z(2)) * (i < 3 ? 1.35 : 1) * (0.6 + 0.5 * s) + after * (18 + 16 * z(3)) * (i < 5 ? 1 : 0.3);
    S.push([X, y - up + Math.sin(an) * 2, r], [X - e.dir * 3, y - 3, r * 0.7]);
  }
  pgSmoke(q, S, { t, seed: e.seed, cut: after * 0.95, floor: Math.round(y + 3) });
};
// smoke drawn off a point and torn away along dir (his cloud blown off him; his body at the end)
FX_KINDS.pgBlown = (q, e, u, dt, t) => {
  const S = [];
  for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), st = z(5) * 0.3 * (e.spread || 1), a = Math.max(0, u - st) / (1 - st); if (u < st && !e.whole) continue; S.push([e.x + (z(1) - 0.5) * e.w + e.dir * e.far * a * a * (0.5 + 0.7 * z(2)), e.y - z(3) * e.h - 14 * a, (6 + 7 * z(4)) * (1 - a * 0.55)]); }
  pgSmoke(q, S, { t, seed: e.seed, cut: u * 0.85 });
};
// the storm over his head: the cloud gathers, turning, and the light jumps about in it
FX_KINDS.pgStormhead = (q, e, u, dt, t) => {
  const T = e.t0 + dt, grow = easeOut(clamp(dt / e.G, 0, 1)), die = clamp((T - e.T2) / 0.6, 0, 1), S = [], f = Math.floor(t * 14), hot = e.L.some(L => T > L - 0.26 && T < L + 0.04), fl = hot ? 1 : hash2(f >> 1, 3, e.seed) < 0.14 + 0.3 * grow ? 0.75 : 0;
  for (let i = 0; i < 24; i++) { const z = j => hash2(i, j, e.seed), an = i * 2.4 + dt * 0.9, R = Math.sqrt((i + 0.5) / 24) * e.w * lerp(1.7, 1, grow); S.push([e.x + Math.cos(an) * R, e.y + Math.sin(an) * R * 0.24 - 5 * z(3) + (1 - grow) * 40, (8 + 8 * z(4)) * grow * (1 - die * 0.4)]); }
  pgSmoke(q, S, { t, seed: e.seed, cut: die * 0.95, lit: fl });
  if (fl > 0 && grow > 0.5 && die < 0.3) for (let i = 0; i < (hot ? 3 : 1); i++) { const a = e.x + (hash2(f, i, 5) - 0.5) * e.w * 1.7, b = a + (hash2(f, i, 6) - 0.5) * 50; pgBolt(q, a, e.y + (hash2(f, i, 7) - 0.5) * 14, b, e.y + (hash2(f, i, 8) - 0.3) * 18, 1, f + i * 9, 9, 1); }
};
// a bolt out of the cloud into the blade
FX_KINDS.pgDown = (q, e, u, dt) => { const f = Math.floor(dt * 24), P = e.to(); if (u > 0.45 && f % 2) return; pgBolt(q, e.x, e.y, P.x, P.y, u < 0.55 ? 3 : 1, e.seed + f * 3, 15, u < 0.5 ? 4 : 1); };
// and off the blade along the ground to one of them: the front runs ahead of the rest, forking, and climbs up through them
FX_KINDS.pgRun = (q, e, u, dt) => {
  const f = Math.floor(dt * 26), k = clamp(dt / e.D, 0, 1), late = dt - e.D; if (late > 0.14 && f % 2) return;
  const x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k); pgBolt(q, e.x0, e.y0, x, y, late < 0.08 ? 3 : 1, e.seed + (f >> 1) * 5, 11, 4);
  if (late > 0) { pgBolt(q, e.x1, e.y1, e.x1 + (hash2(f, 1, e.seed) - 0.5) * 16, e.y1 - 58, late < 0.1 ? 3 : 1, e.seed + f * 7, 10, 3); for (let i = 0; i < 5; i++) { const an = (i + hash2(i, 2, e.seed)) / 5 * TAU, l = (20 + 16 * hash2(i, 3, e.seed)) * Math.min(1, late / 0.06); pgBolt(q, e.x1, e.y1, e.x1 + Math.cos(an) * l, e.y1 + Math.sin(an) * l * 0.34, 1, e.seed + i * 11 + f, 5, 1); } }
};
// The Long Road: lightning left standing in the ground where he cut. It never holds still; it sinks back as it dies
FX_KINDS.pgStand = (q, e, u, dt) => {
  const f = Math.floor(dt * 17), k = clamp((dt - e.life + 0.5) / 0.5, 0, 1), H = e.h * (1 - k) * (0.8 + 0.3 * hash2(f, 1, e.seed)) * easeOut(clamp(dt / 0.1, 0, 1)); if (k > 0.2 && f % 2) return;
  pgBolt(q, e.x, e.y, e.x + (hash2(f >> 1, 2, e.seed) - 0.5) * 12, e.y - H, dt < 0.2 ? 3 : 2, e.seed + f * 3, 9, 3);
  if (hash2(f, 4, e.seed) < 0.6) { const sd = hash2(f, 5, e.seed) < 0.5 ? -1 : 1; pgBolt(q, e.x, e.y, e.x + sd * (12 + 14 * hash2(f, 6, e.seed)), e.y + (hash2(f, 7, e.seed) - 0.5) * 9, 1, e.seed + f, 5, 1); }
};
// the whole cloud drawn in a spiral down into the blade
FX_KINDS.pgDrink = (q, e, u, dt, t) => {
  const P = e.to(), S = [];
  for (let m = 0; m < 3; m++) for (let i = 0; i < 15; i++) {          // head of each stream at f = 1 (the blade), its tail still coming
    const f = clamp(u * 1.9 - i * 0.062, 0, 1.01); if (f <= 0.02 || f > 1) continue;
    const an = m * TAU / 3 + 1 + f * f * 4.6, R = 66 * Math.pow(1 - f, 0.9);
    S.push([P.x + Math.cos(an) * R, lerp(e.y - 10 + m * 12, P.y, f) + Math.sin(an) * R * 0.42, (9.5 - i * 0.35) * (1 - f * 0.6) * Math.min(1, f * 5)]);
  }
  pgSmoke(q, S, { t, seed: e.seed, T: PG_CLOUD });
};
// his sword left where it stands, after he has gone
FX_KINDS.pgLeft = (q, e, u, dt, t) => pgLoose(q, e.x, e.y, 90, e.s, e.fy, dt < 6 ? t : 0, e.chg, 0);
for (const k of ['pgCrack', 'pgScore', 'pgLeft']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- the cloud round him (behind his body)
ART.pilgrim.drawBack = function (q, v, t) {
  if (v.alpha < 0.05 || !v.p) return;
  const A = v.pgA || 0, n = Math.round(12 + A * 7), full = clamp(A - 2, 0, 1), S = [], f = Math.floor(t * 12), lit = full > 0.6 && hash2(f >> 1, 1, 9) < 0.16 ? 0.8 : 0, cy = v.y + (v.lift || 0) - 52 + v.p.drop, lean = (v.flip ? -1 : 1) * v.p.lean;
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, 71), life = 3.6 + 2 * z(1), ph = ((t + z(2) * life) % life) / life, an = i * 2.4 + t * (0.35 + 0.2 * A / 3), R = (13 + 15 * z(4)) * (0.85 + 0.2 * A) * (0.6 + 0.6 * ph);
    S.push([v.x + lean + Math.cos(an) * R, cy + 26 - ph * (52 + 12 * A) + Math.sin(an) * R * 0.3, (6 + 6 * z(5)) * (0.7 + 0.25 * A) * Math.sin(Math.PI * Math.min(1, ph * 1.15 + 0.05))]);
  }
  if (A > 0.12) pgSmoke(q, S, { t, seed: 5, cut: clamp(0.34 - 0.2 * A, 0, 0.34), lit: lit * 0.55, vt: PG_VTR, T: PG_CLOUD, a: v.alpha });
  // flakes coming down off him
  for (let i = 0; i < 8 + A * 3; i++) { const z = j => hash2(i, j, 73), life = 2 + 2 * z(1), ph = ((t + z(2) * life) % life) / life, x = v.x + (z(3) - 0.5) * 62 + Math.sin(ph * 7 + i) * 5, y = cy - 18 + ph * 66; if (y > v.y + 2) continue; q.globalAlpha = v.alpha; q.fillStyle = PG_ASH[z(4) < 0.4 ? 0 : 1]; q.fillRect(Math.round(x), Math.round(y), z(5) < 0.4 ? 2 : 1, 1); }
  q.globalAlpha = 1;
  if (full > 0.6 && v.p.chg < 0.5 && hash2(f, 2, 9) < 0.4) { const a = hash2(f, 3, 9) * TAU, r = 24 + 14 * hash2(f, 4, 9), x = v.x + lean + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8; pgBolt(q, x, y, x + (hash2(f, 5, 9) - 0.5) * 44, y + (hash2(f, 6, 9) - 0.5) * 30, 1, f, 8, 1); }
};
{          // (the storm in the sword while a move puts it there; his cloud gone into it)
  const s0 = ART.pilgrim.state;
  ART.pilgrim.state = function (v, p, t, a) {
    s0.call(this, v, p, t, a);
    if (!a) return; const b = a.blows;
    if (a.id === 'pgGrave' && b[1]) p.held = t >= a.t0 + PG_THROW && t < b[1].L - 0.38 ? 0 : 1;          // (by the clock: in his hands or out in the world, never both)
    if (a.id === 'pgRoad' && t > a.t0 + 0.6) { v.pgA = Math.min(v.pgA, 3 * clamp(1 - (t - a.t0 - 0.6) / 0.8, 0, 1)); if (t > a.t0 + 1.1) p.chg = 1; }
    if (a.id === 'pgThunder' && b.length && t > b[0].L - 0.24 && t < b[b.length - 1].L + 0.35) { p.chg = 1; v.pgA = Math.min(v.pgA, 3 * clamp((b[b.length - 1].L + 0.3 - t) / 1.2, 0, 1)); }
  };
}

// ---------------------------------------------------------------- the moves
ART.pilgrim.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return;
  const id = a.id, T0 = a.t0, live = i => !(a.done && i >= a.bi), sd = k => Math.floor(T0 * 37 + k * 17) & 127, play = (n, T, o) => Sfx.play(n, T - t, o), vio = av.u.pgRoad || id === 'pgRoad';
  const light = (x, y, r, t0, life, al = 0.4, v = vio) => V.lights.push({ x, y, r, col: v ? [170, 140, 255] : [255, 140, 60], a: al, t0, life }), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; };
  const blast = (x, y, R, t0, o) => Fx.kind('a2Blast', Object.assign({ floor: true, x, y, R, n: 8, t0, life: 0.7, seed: sd(1) % 3 + 1, T: ['#a99c92', '#776b65', '#4a413e', '#2c2625', '#151213'], hot: 0 }, o));
  const thud = (x, y, t0) => { for (const d of [-1, 1]) Fx.dust({ x, y, dir: d, n: 4, t0 }); };
  const hit = (b, up = 18) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const trail = (k, t0, T1, o = {}) => { if (due('tr' + k, t0)) Fx.kind('pgTrail', Object.assign({ at: T => { const P = pgAt(a, T), G = P.G; return [P.w(G.at(o.k0 == null ? 26 : o.k0)), P.w(G.tip), P.w(G.hand)]; }, t0, T1, tail: 0.2, life: T1 - t0 + (o.tail || 0.2), seed: sd(k), tones: vio ? PG_VTR : PG_HOT }, o)); };
  const tear = (c, an, L, o) => Fx.kind('pgTear', Object.assign({ x: c.x, y: c.y, an: dir > 0 ? an * D2R : Math.PI - an * D2R, len: 32, w: 6, bow: 4, t0: L, life: 0.34, seed: sd(L * 10), tones: vio ? PG_VTR : PG_HOT }, o));
  const sparks = (x, y, L, n, sp = 150, dy = -0.5) => Fx.sparks({ x, y, dx: dir, dy, n, speed: sp, t0: L, tones: vio ? ['#ffffff', '#c8b0ff', '#7048c0'] : ['#fff6d8', '#ffb040', '#c84a14'] });
  const B = a.blows, E = B[B.length - 1];
  const back = L => { if (due('bk', L)) { play('pgShoulder', L); const p = pgAt(a, L), x = p.x, y = p.y; Fx.kind('a2Flakes', { x, y: y - 44, w: 24, h: 18, n: 14, fy: y, t0: L, life: 1.2, seed: sd(50) }); shake(L, 0.7); } };
  if (due('off', T0 + 0.02) && id !== 'pgYoke') play('pgLift', T0 + (id === 'pgDrop' ? 0.95 : id === 'pgMill' ? 0.6 : 0.1));

  if (id === 'pgDrop' && B[0]) {
    const L = B[0].L, c = hit(B[0]); trail(0, L - 0.14, L + 0.02, { tail: 0.24, k0: 18 });
    if (due('sw', L - 0.16)) play('pgFall', L - 0.16);
    if (c && live(0) && due('hit', L)) {
      const P = pgAt(a, L), tip = P.w(P.G.tip); play('pgSlam', L); shake(L, 4.2, 0.3); light(c.x, c.fy - 8, 120, L, 0.4, 0.5);
      Fx.kind('pgCrack', { x: tip.x - dir * 34, y: c.fy + 2, dir, len: 104, dy: 5, w: 6, n: 6, t0: L, life: 2.6, seed: sd(2) }); Fx.kind('pgRocks', { x: c.x, y: c.fy + 2, n: 13, sp: 105, dir: 0, t0: L, life: 1.5, seed: sd(3) });
      blast(c.x + dir * 6, c.fy + 2, 40, L, { sq: 0.55, n: 11, life: 0.85 }); tear(c, 72, L, { len: 38, w: 8 }); sparks(tip.x, c.fy - 2, L, 14, 190, -0.9);
    }
    if (B[0].L + 0.8 < t && due('hv', L + 0.8)) play('pgDragOff', L + 0.8);
    back(L + 1.55);
  }
  if (id === 'pgMill') {
    B.forEach((b, i) => {
      const L = b.L, c = hit(b); trail(i, L - (i === 2 ? 0.5 : 0.2), L + 0.18, { tail: 0.26, k0: 22 });
      if (due('sw' + i, L - 0.22)) play('pgSweep', L - 0.2, { i });
      if (c && due('fl' + i, L - 0.07)) { const p = pgAt(a, L - 0.02), g = p.w(p.G.at(60)); if (Math.hypot(g.x - c.x, g.y - c.y) > 34) Fx.kind('pgFling', { x0: g.x, y0: g.y, x1: c.x, y1: c.y, D: 0.07, t0: L - 0.07, life: 0.34, seed: sd(i + 20), tones: vio ? PG_VTR : PG_HOT }); }
      if (c && live(i) && due('h' + i, L)) { play('pgChop', L, { i }); tear(c, i === 1 ? 186 : -6, L, { len: 36, w: 6 }); blast(c.x, c.y, 22, L, dir < 0 === (i !== 1) ? { a0: -215, a1: -140 } : { a0: -40, a1: 35 }); sparks(c.x, c.y, L, 9); shake(L, 1.8 + i * 0.6, 0.15); light(c.x, c.y, 70, L, 0.25, 0.4); }
    });
    if (E) back(E.L + 0.9);
  }
  if (id === 'pgYoke' && B.length) {
    trail(0, B[0].L - 0.26, E.L + 0.3, { tail: 0.3, k0: 30, life: E.L - B[0].L + 0.9 });
    B.forEach((b, i) => {
      const L = b.L, c = hit(b); if (due('sw' + i, L - 0.2)) play('pgSweep', L - 0.18, { i: i + 1, short: true });
      if (c && live(i) && due('h' + i, L)) { play('pgChop', L, { i }); tear(c, 24, L, { len: 26, w: 5 }); blast(c.x, c.y, 17, L, { n: 6 }); sparks(c.x, c.y, L, 7); shake(L, 1.3 + i * 0.5); thud(av.x, av.y, L); }
    });
    if (due('st', E.L + 0.46)) { play('pgStop', E.L + 0.46); const p = pgAt(a, E.L + 0.46); thud(p.x + dir * 12, p.y, E.L + 0.46); thud(p.x - dir * 10, p.y, E.L + 0.46); shake(E.L + 0.46, 1); }
  }
  if (id === 'pgGrave' && B.length) {
    const L = B[0].L, R = T0 + PG_THROW, c = hit(B[0]);
    if (due('sw', R - 0.14)) play('pgHurl', R - 0.12);
    trail(0, R - 0.16, R, { tail: 0.16 });
    if (due('th', R)) {
      const P = pgAt(a, R - 0.021), h = P.w(P.G.hand), S = V.strikeAt(a), g = pgRig(PG_POSES.pgGrip), G1 = B[1] ? B[1].L - 0.38 : L + 1.4;
      a.pgF = { x0: h.x, y0: h.y, a0: -42, x1: S.x + dir * g.hand.x, y1: S.y + g.hand.y, a1: 448, s: dir, D: L - R, fy: Math.round(S.y + 1), t0: R, life: G1 - R, seed: sd(4) };
      Fx.kind('pgThrown', a.pgF); const F = a.pgF;
      Fx.kind('pgTrail', { at: T => { const f = pgFlight(F, clamp((T - R) / F.D, 0, 1)), q = k => ({ x: f.x + dir * Math.cos(f.an * D2R) * k, y: f.y + Math.sin(f.an * D2R) * k }); return [q(34), q(PG_BLADE - 2)]; }, t0: R, T1: L, tail: 0.13, life: L - R + 0.13, seed: sd(5), tones: vio ? PG_VTR : PG_HOT });
    }
    if (a.pgF && due('in', L)) {          // (it goes into the ground whatever they do)
      const F = a.pgF, x = F.x1; play('pgStick', L); shake(L, 2.6, 0.2); light(x, F.fy - 10, 80, L, 0.35, 0.45);
      Fx.kind('pgCrack', { x: x - dir * 26, y: F.fy, dir, len: 58, dy: 2, w: 4, n: 4, t0: L, life: 2.2, seed: sd(6) }); Fx.kind('pgRocks', { x, y: F.fy + 1, n: 9, sp: 80, dir: 0, t0: L, life: 1.3, seed: sd(7) }); blast(x, F.fy + 1, 24, L, { sq: 0.6 });
      if (c && live(0)) { tear(c, 80, L, { len: 24, w: 5 }); sparks(c.x, c.y, L, 8); }
    }
    if (B[1]) {
      const M = B[1].L, d = hit(B[1]);
      if (due('gr', M - 0.4)) play('pgGrab', M - 0.4);
      trail(1, M - 0.13, M + 0.14, { tail: 0.28, k0: 16 });
      if (due('rp', M - 0.1)) { const x = a.pgF ? a.pgF.x1 : av.x + dir * 30, y = a.pgF ? a.pgF.fy : av.y; play('pgRip', M - 0.1); Fx.kind('pgRocks', { x, y, n: 15, sp: 135, dir, t0: M - 0.06, life: 1.5, seed: sd(8), r: 4 }); Fx.kind('pgCrack', { x: x - dir * 8, y, dir, len: 60, dy: -2, w: 7, n: 3, t0: M - 0.08, life: 2, seed: sd(9) }); blast(x + dir * 8, y, 30, M - 0.04, { a0: dir < 0 ? -150 : -100, a1: dir < 0 ? -80 : -30 }); }
      if (d && live(1) && due('h1', M)) { play('pgChop', M, { i: 2 }); tear(d, -66, M, { len: 44, w: 9, bow: 9 }); sparks(d.x, d.y, M, 14, 200, -1.2); shake(M, 3.4, 0.24); light(d.x, d.y, 100, M, 0.35, 0.5); }
      back(M + 0.85);
    }
  }
  if (id === 'pgGrind' && B[0]) {
    const L = B[0].L, c = hit(B[0]), D0 = T0 + 0.47;
    if (due('dn', D0)) { const p = pgAt(a, D0), x = p.w(p.G.tip); play('pgSetTip', D0); thud(x.x, x.y, D0); shake(D0, 1); play('pgGrindS', D0 + 0.02, { dur: L - D0 - 0.1 }); Fx.kind('pgScore', { at: T => { const P = pgAt(a, T); return P.w(P.G.tip); }, t0: D0, T1: L - 0.12, life: L - D0 + 1.4, seed: sd(1) }); }
    for (let i = 0, T = D0 + 0.08; T < L - 0.12; i++, T += 0.045) if (due('s' + i, T)) { const p = pgAt(a, T), x = p.w(p.G.tip), k = (T - D0) / (L - D0); Fx.sparks({ x: x.x, y: x.y - 1, dx: -dir, dy: -0.35 - 0.7 * hash2(i, 1, 3), n: 2 + Math.round(5 * k), speed: 70 + 130 * k, t0: T, tones: ['#fff6d8', '#ffc860', '#f07a20'] }); }
    if (due('hot', L - 0.16)) play('pgWhite', L - 0.16);
    trail(0, L - 0.13, L + 0.14, { tail: 0.2, k0: 40 });
    if (due('wv', L - 0.04)) { const s = V.strikeAt(a); play('pgFlare', L - 0.04); Fx.kind('pgWave', { x: s.x + dir * 34, y: s.y - 30, fy: s.y + 2, r: 46, dir, t0: L - 0.04, life: 0.7, seed: sd(2) }); light(s.x + dir * 46, s.y - 30, 110, L - 0.02, 0.5, 0.3, false); }
    if (c && live(0) && due('h', L)) { play('pgChop', L, { i: 1 }); blast(c.x, c.y, 24, L, { hot: 0.5, a0: -150, a1: -30 }); shake(L, 2.8, 0.2); }
    back(L + 0.75);
  }
  if (id === 'pgShake' && B.length) {
    if (due('pl', T0 + 0.5)) { const p = pgAt(a, T0 + 0.5), x = p.x + dir * 18; play('pgStick', T0 + 0.5, { soft: true }); Fx.kind('pgCrack', { x: x - dir * 10, y: p.y + 1, dir, len: 26, w: 3, n: 3, t0: T0 + 0.5, life: 2, seed: sd(1) }); thud(x, p.y, T0 + 0.5); shake(T0 + 0.5, 1.2); }
    B.forEach((b, i) => {
      const L = b.L, D = 0.44, c = hit(b);
      if (due('rt' + i, L - 0.34)) play('pgRattle', L - 0.34);
      if (c && due('go' + i, L - D)) { play('pgAshGo', L - D, { i }); Fx.kind('pgBank', { x0: av.x + dir * 14, y0: av.y + 2, x1: c.x, y1: c.fy + 3, dir, D, t0: L - D, life: D + 0.6, seed: sd(i + 3) }); for (const s of [-1, 1]) Fx.kind('pgBlown', { x: av.x, y: av.y - 30, w: 18, h: 40, n: 5, dir: s, far: 40, t0: L - D, life: 0.5, seed: sd(i * 2 + s), whole: true }); Fx.kind('a2Flakes', { x: av.x, y: av.y - 40, w: 34, h: 30, n: 12, fy: av.y, t0: L - D, life: 1.2, seed: sd(i + 9) }); }
      if (c && live(i) && due('h' + i, L)) { play('pgAshHit', L); blast(c.x, c.y, 26, L, { n: 10 }); Fx.kind('a2Flakes', { x: c.x, y: c.y - 10, w: 24, h: 22, n: 14, fy: c.fy, t0: L, life: 1.3, seed: sd(i + 12) }); shake(L, 1); }
    });
    if (E) back(E.L + 0.88);
  }
  if (id === 'pgThunder' && B.length) {
    const L = B[0].L, G0 = T0 + 0.35, hx = av.u.x + dir * 4, hy = av.u.y - 146, tip = T => { const P = pgAt(a, T); return P.w(P.G.tip); };
    if (due('cl', G0)) { play('pgGather', G0, { dur: L - G0 }); Fx.kind('pgStormhead', { x: hx, y: hy, w: 52, G: 0.8, T2: E.L + 0.05, L: B.map(b => b.L), t0: G0, life: E.L - G0 + 0.65, seed: sd(1) }); }
    if (due('dn', L - 0.24)) { play('pgStrikeB', L - 0.24); Fx.kind('pgDown', { x: hx + dir * 12, y: hy, to: () => tip(V.F ? V.F.t : t), t0: L - 0.24, life: 0.26, seed: sd(2) }); light(hx, hy + 40, 170, L - 0.24, 0.3, 0.6, true); shake(L - 0.24, 2, 0.14); }
    trail(0, L - 0.14, L + 0.02, { tail: 0.22, k0: 18, tones: PG_VTR });
    if (due('gd', L - 0.01)) { const p = tip(L); play('pgSlam', L); shake(L, 3, 0.24); Fx.kind('pgCrack', { x: p.x - dir * 26, y: av.u.y + 2, dir, len: 70, w: 5, n: 5, vio: true, t0: L - 0.01, life: 2.8, seed: sd(3) }); Fx.kind('pgRocks', { x: p.x, y: av.u.y + 2, n: 9, sp: 90, dir: 0, t0: L, life: 1.4, seed: sd(4) }); blast(p.x, av.u.y + 2, 28, L, { sq: 0.55 }); }
    B.forEach((b, i) => {
      const M = b.L, c = hit(b, 20); if (!c) return;
      const run = i ? 0.13 : 0.04; if (due('r' + i, M - run)) { const p = tip(Math.max(L, M)); Fx.kind('pgRun', { x0: p.x, y0: av.u.y + 1, x1: c.x, y1: c.fy + 1, D: run, t0: M - run, life: 0.37 + run, seed: sd(i + 5) }); if (i) { play('pgCrackle', M - 0.13); Fx.kind('pgDown', { x: hx + dir * 12, y: hy, to: () => pgAt(a, V.F ? V.F.t : t).w(pgAt(a, V.F ? V.F.t : t).G.at(6)), t0: M - 0.2, life: 0.22, seed: sd(i + 8) }); } }
      if (live(i) && due('h' + i, M)) { play('pgZap', M, { i }); blast(c.x, c.y, 22, M, { n: 9 }); Fx.kind('pgCrack', { x: c.x - dir * 14, y: c.fy + 1, dir, len: 34, w: 3, n: 4, vio: true, t0: M, life: 1.4, seed: sd(i + 11) }); Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.6, n: 10, speed: 170, t0: M, tones: ['#ffffff', '#c8b0ff', '#7048c0'] }); light(c.x, c.y, 100, M, 0.3, 0.55, true); shake(M, 2 + i * 0.4, 0.16); }
    });
    if (E) back(E.L + 1.14);
  }
  if (id === 'pgRoad' && B.length) {
    if (due('dr', T0 + 0.6)) { play('pgDrink', T0 + 0.6); const p = () => { const P = pgAt(a, V.F ? V.F.t : t); return P.w(P.G.at(44)); }; Fx.kind('pgDrink', { y: av.u.y - 50, to: p, t0: T0 + 0.6, life: 0.85, seed: sd(1) }); light(av.u.x + dir * 20, av.u.y - 80, 120, T0 + 1.2, 0.5, 0.5, true); }
    if (due('lt', T0 + 1.38)) { play('pgStrikeB', T0 + 1.38, { soft: true }); const P = pgAt(a, T0 + 1.38), p = P.w(P.G.tip); Fx.kind('pgStand', { x: p.x, y: p.y + 20, h: 60, t0: T0 + 1.38, life: 0.35, seed: sd(2) }); shake(T0 + 1.38, 1.4); }
    B.forEach((b, i) => {
      const L = b.L, c = hit(b), up = i === 1; trail(i, L - 0.13, L + 0.16, { tail: 0.3, k0: 14 });
      if (due('sw' + i, L - 0.16)) play('pgFall', L - 0.16, { i });
      if (c && due('g' + i, L)) {          // (the ground takes it, and the lightning stays there, whatever they do)
        const x = c.x + dir * 10; play(up ? 'pgRip' : 'pgSlam', L); shake(L, up ? 3 : 3.6 + i * 0.6, 0.26);
        Fx.kind('pgCrack', { x: x - dir * 36, y: c.fy + 2, dir, len: up ? 60 : 92, w: 5, n: 5, vio: true, t0: L, life: 2.8, seed: sd(i + 3) }); Fx.kind('pgRocks', { x, y: c.fy + 2, n: 11, sp: up ? 130 : 100, dir: up ? dir : 0, t0: L, life: 1.4, seed: sd(i + 6) });
        Fx.kind('pgStand', { x: x + dir * 8, y: c.fy + 2, h: 62 + i * 10, t0: L + 0.02, life: E.L - L + 1.1, seed: sd(i + 9) }); blast(x, c.fy + 2, 32, L, { sq: 0.6, n: 10 }); light(x, c.fy - 26, 120, L, 0.5, 0.55, true);
      }
      if (c && live(i) && due('h' + i, L)) { play('pgZap', L, { i }); tear(c, up ? -58 : 66, L, { len: 42, w: 9, bow: 8 }); sparks(c.x, c.y, L, 14, 200); }
    });
    if (E) back(E.L + 1.7);
  }
};
// his cloud: blown off him by wind, washed out by water, knocked off by a break; charged, it says so
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type !== 'pgAsh') return r;
    const v = this.of(e.unit); if (!v) return r; const t = e.t == null ? this.F.t : e.t, d = -this.dirOf(e.unit);
    if (e.why === 'wind' || e.why === 'break' || e.why === 'water') { Sfx.play('pgAshOff', 0); Fx.kind('pgBlown', { x: v.x, y: v.y - 22, w: 46, h: 58, n: 10 + e.was * 4, dir: d, far: e.why === 'wind' ? 190 : 70, t0: t, life: e.why === 'wind' ? 1.1 : 0.8, seed: 3, whole: true }); v.pgA = e.n; }
    else if (e.charged) { Sfx.play('pgCharge', 0.1); this.lights.push({ x: v.x, y: v.y - 60, r: 110, col: [170, 140, 255], a: 0.4, t0: t + 0.1, life: 0.6 }); }
    return r;
  };
}

// ---------------------------------------------------------------- his entrance and his fall
// He comes on bowed under it, not looking up, as if nobody were there. He stops; the ash he has walked in comes down off
// him; he lifts his head and looks at them, and shrugs the sword up.
ARRIVE.pilgrim = {
  len: 2.5, keys: [[0, 'pgArWalk', 0], [1.5, 'pgArWalk', 0], [1.7, 'pgArStop', 0.2, 'out'], [1.95, 'pgArStop', 0], [2.25, 'pgArLook', 0.3], [2.5, 'idle', 0.25]],
  at(v, s) { return { dx: s < 1.6 ? lerp(LIFE.edge(v, 90), 0, 1 - Math.pow(1 - clamp(s / 1.6, 0, 1), 1.2)) : 0 }; },
  cues: [[0.05, () => Sfx.play('pgHum', 0, { dur: 1.8 })],
    [1.66, (V, v, t) => { Sfx.play('pgStop'); V.shake = { t0: t, amp: 1.2, dir: -1, len: 0.12 }; for (const d of [-1, 1]) Fx.dust({ x: v.u.x + d * 8, y: v.u.y, dir: d, n: 5, t0: t }); Fx.kind('a2Flakes', { x: v.u.x, y: v.u.y - 46, w: 34, h: 26, n: 26, fy: v.u.y, t0: t, life: 1.5, seed: 4 }); Fx.kind('pgBlown', { x: v.u.x, y: v.u.y - 10, w: 40, h: 50, n: 9, dir: -1, far: 46, t0: t, life: 0.9, seed: 6, whole: true }); }],
    [2.28, () => Sfx.play('pgShoulder')]],
};
// It comes off his shoulders one last time. He puts it in the ground, goes down on one knee behind it, looks up the road he
// was on, and bows his head. Then the wind takes him, ash and all. The sword stays where it is.
FALL.pilgrim = {
  len: 2.9, lie: 0.15, keys: [[0, 'pgFlJolt', 0.1, 'out'], [0.22, 'pgFlJolt', 0], [0.62, 'pgFlUp', 0.38], [1.0, 'pgHeaveH', 0.2], [1.22, 'pgFlPlant', 0.22, 'in'], [1.85, 'pgFlHold', 0.5], [2.1, 'pgFlHold', 0], [2.7, 'pgFlBow', 0.55]],
  cues: [[0.05, () => Sfx.play('pgLift')],
    [1.2, (V, v, t) => { const d = V.dirOf(v.u); Sfx.play('pgStick'); V.shake = { t0: t, amp: 2.4, dir: 1, len: 0.2 }; Fx.kind('pgCrack', { x: v.u.x + d * 8, y: v.u.y + 1, dir: d, len: 44, w: 4, n: 4, t0: t, life: 3.4, seed: 8 }); for (const s of [-1, 1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: s, n: 5, t0: t }); }],
    [1.5, () => Sfx.play('pgHum', 0, { dur: 1.6, low: true })],
    [2.62, (V, v, t) => {
      const d = V.dirOf(v.u), G = pgRig(PG_POSES.pgFlBow); Sfx.play('pgAshOff', 0, { long: true });
      Fx.kind('pgBlown', { x: v.u.x, y: v.u.y, w: 30, h: 66, n: 26, dir: -d, far: 210, t0: t, life: 1.9, seed: 5, spread: 1.5 }); Fx.kind('a2Flakes', { x: v.u.x, y: v.u.y - 34, w: 30, h: 40, n: 34, dir: -d * 5, fy: v.u.y + 2, t0: t, life: 2, seed: 9 });
      Fx.kind('pgLeft', { x: v.u.x + d * G.hand.x, y: v.u.y + G.hand.y, s: d, fy: Math.round(v.u.y + 1), chg: v.u.pgRoad ? 1 : 0, t0: t, life: 90 });
    }]],
};

// ---------------------------------------------------------------- sounds: iron on iron plates, ash hissing, a low hum, thunder that sounds wrong
Object.assign(SOUNDS, {
  pgStep(S, t) { S.thump(t, { f0: 88, f1: 38, dur: 0.2, gain: 0.2 }); S.debris(t + 0.02, 4, 0.1, 800, 1900, 0.02); S.ring(t + 0.04, { f: 260, dur: 0.12, gain: 0.014, parts: [1, 2.7] }); },
  pgLift(S, t) { S.scrape(t, { dur: 0.36, f0: 420, f1: 1100, q: 3, gain: 0.1, flutter: 34 }); S.ring(t + 0.12, { f: 180, dur: 0.6, gain: 0.05, parts: [1, 2.4, 3.9] }); },
  pgShoulder(S, t) { S.thump(t, { f0: 130, f1: 52, dur: 0.16, gain: 0.2 }); S.ring(t, { f: 210, dur: 0.5, gain: 0.07, parts: [1, 2.3, 4.1] }); S.debris(t + 0.04, 10, 0.4, 900, 2600, 0.025); },
  pgFall(S, t) { S.swish(t, { dur: 0.3, f0: 130, fp: 900, f1: 260, q: 0.8, gain: 0.24, peak: 0.8 }); },
  pgSweep(S, t, o = {}) { S.swish(t, { dur: o.short ? 0.24 : 0.36, f0: 160, fp: 760 + 130 * (o.i || 0), f1: 240, q: 0.8, gain: 0.2, peak: 0.6 }); S.fire(t, { dur: 0.4, f0: 240, fp: 1100, f1: 300, gain: 0.06, attack: 0.05 }); },
  pgHurl(S, t) { S.swish(t, { dur: 0.22, f0: 200, fp: 1100, f1: 500, q: 0.9, gain: 0.2, peak: 0.6 }); for (let i = 0; i < 3; i++) S.swish(t + 0.16 + i * 0.12, { dur: 0.12, f0: 300, fp: 900 + i * 140, f1: 340, q: 1.2, gain: 0.13, peak: 0.5 }); },
  pgChop(S, t, o = {}) { S.thump(t, { f0: 170 - 14 * (o.i || 0), f1: 50, dur: 0.2, gain: 0.32 + 0.04 * (o.i || 0) }); S.burst(t, { dur: 0.035, f: 1700, q: 1.2, gain: 0.2 }); S.ring(t, { f: 240, dur: 0.4, gain: 0.07, parts: [1, 2.7, 4.3] }); },
  pgSlam(S, t) { S.thump(t, { f0: 130, f1: 28, dur: 0.5, gain: 0.55 }); S.burst(t, { dur: 0.06, f: 900, q: 0.8, gain: 0.28 }); S.ring(t, { f: 150, dur: 1.1, gain: 0.1, parts: [1, 2.1, 3.3] }); S.debris(t + 0.04, 26, 0.6, 500, 2200, 0.07); },
  pgStick(S, t, o = {}) { const g = o.soft ? 0.5 : 1; S.thump(t, { f0: 140, f1: 34, dur: 0.3, gain: 0.45 * g }); S.ring(t, { f: 232, dur: 1.5, gain: 0.15 * g, parts: [1, 1.02, 2.7, 4.4] }); S.debris(t + 0.03, 16, 0.4, 600, 2400, 0.05 * g); },
  pgGrab(S, t) { S.burst(t, { dur: 0.03, f: 1200, q: 2, gain: 0.1 }); S.ring(t, { f: 232, dur: 0.3, gain: 0.05, parts: [1, 2.7] }); },
  pgRip(S, t) { S.debris(t, 34, 0.5, 400, 2000, 0.08); S.scrape(t, { dur: 0.2, f0: 500, f1: 1800, q: 2, gain: 0.14, flutter: 60 }); S.thump(t + 0.06, { f0: 110, f1: 40, dur: 0.36, gain: 0.36 }); S.swish(t + 0.04, { dur: 0.3, f0: 240, fp: 1300, f1: 400, q: 0.8, gain: 0.2, peak: 0.4 }); },
  pgDragOff(S, t) { S.scrape(t, { dur: 0.3, f0: 300, f1: 700, q: 2, gain: 0.09, flutter: 40 }); S.debris(t, 8, 0.3, 700, 1800, 0.03); },
  pgSetTip(S, t) { S.thump(t, { f0: 140, f1: 56, dur: 0.12, gain: 0.2 }); S.ring(t, { f: 300, dur: 0.3, gain: 0.06, parts: [1, 2.6] }); },
  pgGrindS(S, t, o = {}) { const d = o.dur || 1.2; S.scrape(t, { dur: d, f0: 700, f1: 2600, q: 3, gain: 0.13, flutter: 52, peak: 0.9 }); S.fire(t + d * 0.3, { dur: d * 0.8, f0: 300, fp: 2200, f1: 900, gain: 0.08, attack: d * 0.4 }); },
  pgWhite(S, t) { S.tone(t, 0.16, { type: 'sine', f0: 1500, f1: 2700, gain: 0.05, attack: 0.03 }); S.noise(t, 0.16, { filter: 'highpass', f0: 4200, f1: 6400, gain: 0.05, attack: 0.05 }); },
  pgFlare(S, t) { S.fire(t, { dur: 0.95, f0: 360, fp: 3400, f1: 280, gain: 0.3, attack: 0.015, peak: 0.12, lick: 8 }); S.thump(t, { f0: 150, f1: 44, dur: 0.28, gain: 0.28 }); },
  pgRattle(S, t) { for (let i = 0; i < 4; i++) { S.thump(t + i * 0.08, { f0: 190, f1: 110, dur: 0.05, gain: 0.07 }); S.ring(t + i * 0.08, { f: 330 + 20 * (i & 1), dur: 0.1, gain: 0.022, parts: [1, 2.6] }); } S.noise(t, 0.4, { filter: 'bandpass', f0: 1200, f1: 2400, gain: 0.05, attack: 0.05 }); },
  pgAshGo(S, t) { S.noise(t, 0.6, { filter: 'lowpass', f0: 420, f1: 1700, gain: 0.16, attack: 0.16 }); S.noise(t + 0.05, 0.5, { filter: 'highpass', f0: 3000, f1: 4600, gain: 0.03, attack: 0.15 }); },
  pgAshHit(S, t) { S.thump(t, { f0: 120, f1: 60, dur: 0.14, gain: 0.16 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 1800, f1: 600, gain: 0.14, attack: 0.01 }); },
  pgAshOff(S, t, o = {}) { const d = o.long ? 1.9 : 0.9; S.noise(t, d, { filter: 'bandpass', f0: 500, f1: 2200, gain: 0.13, attack: d * 0.3 }); S.noise(t, d, { filter: 'highpass', f0: 3600, f1: 5400, gain: 0.025, attack: d * 0.4 }); },
  pgStop(S, t) { S.thump(t, { f0: 100, f1: 36, dur: 0.26, gain: 0.3 }); S.thump(t + 0.11, { f0: 94, f1: 36, dur: 0.22, gain: 0.22 }); S.debris(t + 0.05, 12, 0.4, 700, 2000, 0.035); },
  pgHum(S, t, o = {}) { const d = o.dur || 1.6, f = o.low ? 49 : 55; S.tone(t, d, { type: 'triangle', f0: f, f1: f * 1.01, gain: 0.12, attack: d * 0.3 }); S.tone(t, d, { type: 'sawtooth', f0: f * 2.01, f1: f * 2, gain: 0.012, attack: d * 0.4 }); },
  pgGather(S, t, o = {}) { const d = o.dur || 1.3; S.tone(t, d, { type: 'sawtooth', f0: 41, f1: 62, gain: 0.05, attack: d * 0.6 }); S.noise(t, d, { filter: 'lowpass', f0: 180, f1: 620, gain: 0.16, attack: d * 0.5 }); S.swell(t + d * 0.45, d * 0.5, { f0: 120, f1: 900, gain: 0.08 }); },
  pgCharge(S, t) { S.tone(t, 0.9, { type: 'sawtooth', f0: 55, f1: 110, gain: 0.05, attack: 0.3 }); for (let i = 0; i < 5; i++) S.burst(t + 0.1 + i * 0.13 + 0.04 * (i & 1), { dur: 0.02, f: 3200 + 400 * i, q: 3, gain: 0.07 }); },
  pgDrink(S, t) { S.noise(t, 0.85, { filter: 'bandpass', f0: 2600, f1: 260, gain: 0.16, attack: 0.5 }); S.tone(t, 0.9, { type: 'sawtooth', f0: 46, f1: 138, gain: 0.05, attack: 0.5 }); },
  // thunder with something wrong in it: it cracks twice, and the low end slides up instead of down
  pgStrikeB(S, t, o = {}) { const g = o.soft ? 0.45 : 1; S.burst(t, { dur: 0.03, f: 3400, q: 0.7, gain: 0.34 * g }); S.burst(t + 0.05, { dur: 0.05, f: 1500, q: 0.7, gain: 0.26 * g }); S.noise(t, 0.6, { filter: 'lowpass', f0: 2400, f1: 160, gain: 0.26 * g, attack: 0.004 }); S.tone(t + 0.03, 0.5, { type: 'sawtooth', f0: 48, f1: 92, gain: 0.07 * g, attack: 0.02 }); },
  pgCrackle(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.032, { dur: 0.016, f: 2600 + 700 * (i & 1), q: 2, gain: 0.12 }); },
  pgZap(S, t, o = {}) { S.burst(t, { dur: 0.03, f: 2800, q: 0.8, gain: 0.26 }); S.thump(t, { f0: 180, f1: 44, dur: 0.24, gain: 0.3 + 0.04 * (o.i || 0) }); S.noise(t, 0.36, { filter: 'bandpass', f0: 3000, f1: 420, gain: 0.16, attack: 0.004 }); },
});
