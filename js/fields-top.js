'use strict';
// (2026-12-20, plan 52 step 2) AREA 3'S THREE PLACES, after the user's painting (docs/look/art-round2/area-views/top.png).
// Until now every fight up here stood on the Torn Sky (field 10).
//   FIELDS.laststair  act 1: a landing of the old stair, above a sea of cloud. The flights go on up, broken, to the wound.
//   FIELDS.tornedge   act 2: a hillside the wound has pulled loose. Others hang in the air on chains, water running off them.
//   FIELDS.woundin    act 3: inside the wound: a round stone floor with a ring cut in it, the sky below, embers hanging still.
// The wound: act 1 sees it lying across the sky, as everywhere else. In act 2 they are right under it, looking along it,
// so it stands up the middle of the sky, the way the painting has it. In act 3 they are inside, and there is only its light.

// ---------------------------------------------------------------- what the three share
const tpFbm = (x, y, s) => 0.5 * flbNoise(x, y, s) + 0.27 * flbNoise(x * 2.1 + 5, y * 2.1, s + 1) + 0.15 * flbNoise(x * 4.3, y * 4.3 + 9, s + 2) + 0.08 * flbNoise(x * 8.7, y * 8.7, s + 3);

// A sky with its clouds combed out from the light: each bank has a burning edge toward the light and a dark far side.
// Overhead they lie flat; to both sides they fan in toward the light.
// o: L [x, y] the light; near(x, y) 0 far .. 1 at the light; sky, cloud (tones, dark to bright); y1; th (how much clear sky); fan, len, thick
function tpSky(c, o) {
  const [lx, ly] = o.L, S = o.sky.map(PK), C = o.cloud.map(PK), len = o.len || 120, fan = o.fan || 240, th = o.thick || 30, seed = o.seed || 2301;
  const D = (dx, dy) => { const w = 0.45 + Math.sqrt(dx * dx + 900) / fan, u = dx / len, v = dy / w / th, b = (flbNoise(u * 1.3 + 7, v * 0.5, seed + 9) - 0.5) * 2.2; return tpFbm(u * 1.5 + 40 + b * 0.5, v + 40 + b, seed); };
  for (let y = -c.M; y < o.y1; y++) for (let x = -c.M; x < AW + c.M; x++) {
    const dx = x - lx, dy = y - ly, r = Math.hypot(dx, dy) || 1, p = o.near(x, y), b = bayer(x, y) - 0.5;
    const d0 = D(dx, dy), d = d0 - (o.th ?? 0.5) - clamp((p - 0.62) * 0.55, 0, 0.2);
    if (d < 0) { c.put(x, y, S[clamp(Math.round(p * (S.length - 1) + b * 0.8), 0, S.length - 1)]); continue; }
    const st = Math.min(1, 5 / r), edge = d0 - D(dx - dx * st, dy - dy * st), thin = clamp(1 - d / 0.05, 0, 1);
    const v = p * (C.length - 2.6) + edge * 26 * (0.35 + p) + thin * (0.6 + p * 1.6) - clamp(d * 5, 0, 0.9) + b * 0.75;
    c.put(x, y, C[clamp(Math.round(v), 0, C.length - 1)]);
  }
}

// A sea of cloud seen from above: long heaped banks, one behind the other, small and close together far off. Their tops
// catch the light, their hollows hold the shade. T: tones, bright to dark. lx: where the light stands
function tpSea(c, y0, y1, rows, T, seed, lx) {
  const C = T.map(PK), n = C.length - 1;
  for (let r = 0; r < rows; r++) {
    const k = r / (rows - 1), sz = lerp(0.16, 1.5, Math.pow(k, 1.2)), base = lerp(y0, y1, Math.pow(k, 1.5)), next = r === rows - 1 ? AH + c.M : lerp(y0, y1, Math.pow((r + 1) / (rows - 1), 1.5)) + 34 * sz;
    const puff = (x, y, s) => { const a = flbNoise(x, y, s); return 1 - Math.abs(a * 2 - 1); };          // (billows: round tops, sharp creases)
    const H = (x, y) => { const X = x / sz; return 30 * Math.pow(flbNoise(X / 120, r * 3, seed), 1.4) + 15 * puff(X / 44, y / sz / 40 + r, seed + 1) + 6.5 * puff(X / 19, y / sz / 15 + r, seed + 2) + 1.6 * puff(X / 8, y / sz / 6, seed + 3); };
    for (let x = -c.M; x < AW + c.M; x++) {
      const top = base - (H(x, 0) - 22) * sz;
      for (let y = Math.floor(top); y < next; y++) {
        const j = (y - top) / sz, h = H(x, y - top), up = h - H(x, y - top + 2.5 * sz), side = (H(x + 2 * sz, y - top) - H(x - 2 * sz, y - top)) * Math.sign(lx - x) * Math.min(1, Math.abs(lx - x) / 90), far = Math.abs(x - lx) / 420;
        c.put(x, y, C[clamp(Math.round(j * 0.085 - side * 0.16 - up * 0.2 + 0.5 + k * 1.2 + far * 1.3 - (j < 1.4 ? 0.9 : 0) + (bayer(x, y) - 0.5) * 0.8), 0, n)]);
      }
    }
  }
}

// The wound standing on end, seen from under it: the same tear as everywhere (a pale heart, a ragged crimson rim whose
// licks sweep toward the nearer end), from (x0, y0) to (x1, y1), kinked like a crack
function tpTear(c, x0, y0, x1, y1, Hc, Hr) {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, H = ['#ffffff', '#fffbe8', '#ffeaa4', '#ffc862'].map(PK), R = ['#ff9c38', '#f25a22', '#cc2a1e', '#8a1620'].map(PK), sp = 12;
  const X0 = Math.min(x0, x1) - 70, X1 = Math.max(x0, x1) + 70;
  for (let y = Math.floor(Math.min(y0, y1)); y <= Math.max(y0, y1) + 2; y++) for (let x = Math.floor(X0); x <= X1; x++) {
    const s = (x - x0) * ux + (y - y0) * uy, k = s / L; if (k <= 0 || k >= 1) continue;
    const kink = Math.abs(((s / 46) % 2 + 2) % 2 - 1) * 9 - 4.5 + (flbNoise(s / 13, 3, 2311) - 0.5) * 6, v = -(x - x0) * uy + (y - y0) * ux - kink * Math.sin(Math.PI * k);
    const side = v < 0 ? 0 : 1, av = Math.abs(v), e = Math.pow(Math.sin(Math.PI * Math.pow(k, 0.62)), 0.8);
    const hc = Hc * e * (0.78 + 0.22 * Math.sin(s * 0.11 + 1.3)), i = Math.floor(s / sp + side * 0.5), f = s / sp + side * 0.5 - i, tri = k > 0.36 ? 1 - f : f;
    const ho = hc + Hr * Math.pow(e, 0.8) * (0.42 + 0.2 * flbNoise(s / 5, side, 2317) + (0.2 + hash2(i, side, 2313) * 0.75) * (hash2(i, side, 2315) < 0.2 ? 1.7 : 1) * Math.pow(tri, 2));
    if (av < hc) { const q = av / Math.max(0.4, hc); c.put(x, y, H[q < 0.5 ? 0 : q < 0.72 ? 1 : q < 0.88 ? 2 : 3]); }
    else if (av < ho) { const q = (av - hc) / Math.max(0.5, ho - hc); c.put(x, y, R[q < 0.2 ? 0 : q < 0.5 ? 1 : q < 0.8 ? 2 : 3]); }
  }
}

// the light turned to come from where the wound is, for a thing standing at (x, y)
function tpLit(L, x, y, k, fn, o = {}) { const dx = L[0] - x, dy = y - L[1], l = Math.hypot(dx, dy) || 1; FL.with({ key: { dir: [dx / l, dy / l, o.z ?? 0.3], k }, ...(o.over || {}) }, fn); }

// A piece of hillside hanging in the air: grass on top, below it rock broken into hanging points, each made of upright
// slabs. Returns top(x), so ruins can stand on it. o: R (rock), G (grass), depth, seed, spikes, slope
function tpIsle(cx, top, w, h, o) {
  const s = o.seed, n = o.spikes || Math.max(3, Math.round(w / 13)), P = [], cw = clamp(w / 9, 3, 8), ch = cw * 2.1;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1 + (hash2(i, s, 2321) - 0.5) * 0.5 / n; P.push([cx + u * w * 0.86, h * (0.35 + 0.65 * Math.pow(1 - u * u, 0.8) * (0.55 + 0.45 * hash2(i, s, 2323))), w / n * (1.25 + 0.5 * hash2(i, s, 2325))]); }
  const lip = x => top + (x - cx) * (o.slope || 0) + (flbNoise(x / 9, s, 2327) - 0.5) * w * 0.07, bot = x => { const u = (x - cx) / w; let b = Math.max(0, 1 - u * u) * h * 0.26; for (const [px, pl, pw] of P) b = Math.max(b, pl * Math.pow(Math.max(0, 1 - Math.abs(x - px) / pw), 0.72)); return b * Math.min(1, (1 - Math.abs(u)) * 7) + 2; };
  for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
    const u = (x - cx) / w, y0 = Math.round(lip(x)), b = bot(x) + (hash2(x >> 1, s, 2329) - 0.5) * 2, up = Math.round(w * 0.085 * Math.sqrt(1 - u * u)), hang = 1 + Math.round((hash2(x, s, 2331) * 0.6 + hash2(x >> 2, s, 2333)) * Math.min(5, w * 0.07));
    for (let y = y0; y < y0 + b; y++) {
      const X = (x + (flbNoise(x / 7, y / 11, s + 2335) - 0.5) * cw * 1.3 + (y - y0) * u * 0.16) / cw, col = Math.floor(X), fx = X - col, Y = (y - y0) / ch + hash2(col, 1, s) * 2, row = Math.floor(Y), fy = Y - row;
      const a = hash2(col, row, s + 5), q = hash2(col, row, s + 6), ledge = fy < 0.16; let m = ledge ? [0, 1, 0.4] : [(a - 0.5) * 1.5 + (fx < 0.25 ? -0.6 : fx > 0.75 ? 0.6 : 0), (q - 0.5) * 0.6 - 0.1, 0.65]; const l = Math.hypot(...m);
      FL.px(x, y, o.R, m.map(z => z / l), { depth: o.depth, ao: (fx < 0.12 || fy > 0.92 ? 0.75 : 0) + (y - y0 < hang + 3 ? 0.45 : 0), bias: (a - 0.5) * 1.1 - clamp((y - y0) / h, 0, 1) * 0.8 });
    }
    for (let y = y0 - up; y < y0 + hang; y++) { const tuft = hash2(x, y, 2337); FL.px(x, y, o.G, y < y0 ? [(tuft - 0.5) * 0.5, 0.9, 0.3] : [u * 0.4, 0.1, 0.9], { depth: o.depth, bias: (tuft - 0.5) * 1.2 + (y >= y0 ? -0.8 : 0) + (y === y0 - up ? 0.9 : 0) }); }
    if (hash2(x, s, 2339) < 0.4) FL.px(x, y0 - up - 1, o.G, [0, 0.7, 0.7], { depth: o.depth, bias: 0.8 });
  }
  return x => Math.round(lip(x) - w * 0.04);
}

// A chain from one point to another with some slack: oval links, one face on, the next edge on. s: half a link's length
function tpChain(x0, y0, x1, y1, slack, s, o = {}) {
  const at = t => [lerp(x0, x1, t), lerp(y0, y1, t) + Math.sin(Math.PI * t) * slack], R = o.R || MAT.iron; let L = 0, p = at(0); for (let i = 1; i <= 60; i++) { const q = at(i / 60); L += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; }
  const n = Math.max(1, Math.round(L / (s * 1.5)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, [cx, cy] = at(t), [ax, ay] = at(Math.min(1, t + 0.02)), [bx, by] = at(Math.max(0, t - 0.02)), an = Math.atan2(ay - by, ax - bx), ca = Math.cos(an), sa = Math.sin(an), wide = i % 2 ? s * 0.2 : s * 0.62, th = Math.max(0.8, s * 0.3);
    for (let y = -s - 1; y <= s + 1; y += 0.5) for (let x = -s - 1; x <= s + 1; x += 0.5) {
      const e = Math.hypot(x / s, y / Math.max(0.5, wide)), hole = wide > th ? Math.hypot(x / (s - th), y / Math.max(0.1, wide - th * 0.8)) : 9; if (e > 1 || (i % 2 === 0 && s > 1.6 && hole < 1)) continue;
      const N = [(x * ca - y * sa) / s, -(x * sa + y * ca) / s + 0.3, 0.6], l = Math.hypot(...N); FL.px(cx + x * ca - y * sa, cy + x * sa + y * ca, R, N.map(q => q / l), { depth: o.depth, bias: (o.bias || 0) + (i % 2 ? -0.4 : 0.3) });
    }
  }
}

// One flight of stair seen from the side, on its own broken wall. From (x0, y0) going dir (1 right, -1 left), n steps
// of w by h. o: R, R2 (treads), base(x) the wall's foot, hole(x, y), gone(i) steps fallen out, rail, depth, course
function tpFlight(x0, y0, dir, n, w, h, o) {
  const st = x => Math.floor((x - x0) * dir / w), topY = x => y0 - (st(x) + 1) * h, xa = dir > 0 ? x0 : x0 - n * w, xb = dir > 0 ? x0 + n * w : x0, gone = i => o.gone && o.gone(i), dep = o.depth || 0;
  const yb = Math.max(...Array.from({ length: n * w }, (_, i) => o.base(xa + i)));
  flMasonry(xa, y0 - n * h, xb - xa, Math.ceil(yb - y0 + n * h), o.R, { course: o.course || 7, len: o.len || 13, seed: o.seed || 1, depth: dep, skip: (x, y) => { const i = st(x); return i < 0 || i >= n || gone(i) || y < topY(x) || y > o.base(x) || (o.hole && o.hole(x, y)); }, aoAt: (x, y) => clamp(1 - (y - topY(x)) / 7, 0, 0.4) });
  const tr = Math.max(2, Math.round(h * 0.4));
  for (let x = xa; x < xb; x++) { const i = st(x); if (i < 0 || i >= n || gone(i)) continue; const y = topY(x), e = ((x - x0) * dir % w + w) % w; for (let j = 0; j < tr; j++) FL.px(x, y - tr + 1 + j, o.R2, [0, 1, 0.3], { depth: dep, bias: 1.9 - j * 0.5 + (hash2(x >> 2, i, 2341) - 0.5) * 0.6 }); for (let j = 1; j < h - 1; j++) if (e < 2) FL.px(x, y + j, o.R2, [-dir * 0.7, 0.1, 0.5], { depth: dep, bias: -1.4 }); }
  if (o.rail) {
    const posts = []; for (let i = 0; i < n; i += o.rail) if (!gone(i)) posts.push([x0 + dir * (i + 0.5) * w, y0 - (i + 1) * h, i]);
    const ph = o.postH || 15, pw = o.postW || 2;
    for (let k = 1; k < posts.length; k++) { const a = posts[k - 1], b = posts[k]; let ok = true; for (let i = a[2]; i <= b[2]; i++) if (gone(i)) ok = false; if (ok) tpChain(a[0], a[1] - ph + 2, b[0], b[1] - ph + 2, o.rail * 1.1, pw > 2 ? 2.2 : 1.3, { depth: dep }); }
    for (const [x, y] of posts) flBox(Math.round(x - pw), y - ph, pw * 2 + 1, ph, o.R, { topR: o.R2, topH: 2, depth: dep });
  }
}

// A lantern on a stone post: an iron cage, a little roof and a ring on top, the glass lit from inside
function tpLantern(x, base, h, R, R2) {
  flBox(x - 8, base - 5, 17, 5, R, { topR: R2, topH: 2 }); flBox(x - 6, base - h, 13, h - 5, R, { topR: R2, topH: 2 }); flBox(x - 8, base - h - 2, 17, 4, R2, { topR: R2, topH: 2 });
  const y = base - h - 4;
  for (let j = 0; j < 14; j++) for (let i = -5; i <= 5; i++) { const bar = Math.abs(i) === 5 || j === 0 || j === 13 || i === 0 && j < 4, d = Math.hypot(i / 4, (j - 7) / 6); if (bar) FL.px(x + i, y - j, MAT.iron, [i / 6, 0.3, 0.7], { bias: -0.4 }); else FL.put(x + i, y - j, PK(d < 0.45 ? '#fff6d0' : d < 0.8 ? '#ffd880' : d < 1.1 ? '#f4a644' : '#b86424')); }
  for (let j = 0; j < 5; j++) for (let i = -7 + j * 1.5; i <= 7 - j * 1.5; i++) FL.px(x + i, y - 14 - j, MAT.iron, [i / 8, 0.7, 0.5], {});
  for (const [i, j] of [[0, 19], [-1, 20], [1, 20], [-1, 21], [1, 21], [0, 22]]) FL.px(x + i, y - j, MAT.iron, [0, 0.6, 0.6], {});
  return [x, y - 7];
}

// ================================================================ act 1: The Last Stair
// Light: the wound, high over the cloud, reddens the stair's edges; the cloud below sends pale violet light back up;
// the two lanterns are the only warm things within reach.
const TP_WOUND1 = [306, 50];
FIELDS.laststair = {
  name: 'The Last Stair', sun: { x: TP_WOUND1[0], y: TP_WOUND1[1] }, sunCol: [255, 176, 150], amb: [0.58, 0.53, 0.68],
  lit: {
    key: { dir: [0, 0.6, 0.2], col: [255, 178, 160], k: 0.55 }, sky: [116, 110, 176], ground: [142, 108, 158], amb: 0.95, tint: 0.5,
    haze: [150, 116, 168], shadowCol: [30, 20, 58], shadowA: 0.5, shadowFrom: TP_WOUND1,
    points: [
      { x: TP_WOUND1[0], y: TP_WOUND1[1], fy: 190, r: 330, col: [255, 140, 120], k: 0.6, z: -20, pool: false, stage: false },
      { x: 100, y: 146, r: 130, col: [255, 184, 96], k: 1.0, z: 12, flame: true, poolDy: 62 },
      { x: 466, y: 146, r: 120, col: [255, 184, 96], k: 0.95, z: 12, flame: true, poolDy: 62 },
    ],
  },
  paint(S) {
    const c = fieldCanvas(), F = FIELDS.laststair; flMats(); FL.begin(c, F.lit);
    const ST = matGet('lsStone', '#605e80', { light: '#ffe6d2', shadow: '#221a40' }), ST2 = matGet('lsStone2', '#6e6c8c', { light: '#fff0de', shadow: '#2a2148' }), ST3 = matGet('lsStone3', '#545276', { light: '#ffdcc8', shadow: '#1e173a' });
    tpSky(c, { L: TP_WOUND1, y1: 216, seed: 2361, th: 0.52, len: 110, thick: 26, fan: 250,
      near: (x, y) => clamp(1 - Math.hypot((x - TP_WOUND1[0]) / 1.5, (y - TP_WOUND1[1]) * 1.1) / 215, 0, 1) * 0.72 + clamp((y - 100) / 110, 0, 1) * 0.3,
      sky: ['#100f2c', '#181640', '#241e54', '#352a68', '#4e387a', '#714a86', '#9a5f88', '#c4788a'], cloud: ['#1a1740', '#282052', '#3a2c68', '#543c7e', '#785090', '#a66a96', '#d88c94', '#ffb898', '#ffdcb4'] });
    for (let i = 0; i < 90; i++) { const x = hash2(i, 1, 2363) * AW, y = hash2(i, 2, 2363) * 70, p = FL.get(x, y); if (p && p[0] + p[1] < 70) c.put(x, y, PK(hash2(i, 3, 2363) < 0.25 ? '#f4f0ff' : '#8c86c4')); }
    fieldWound(c, TP_WOUND1[0], TP_WOUND1[1], 1.55, '#c85a64');
    tpSea(c, 154, 350, 8, ['#f0b8ac', '#d094a2', '#aa769a', '#865e90', '#684c84', '#4e3c74', '#3a3064', '#2a2452'], 2365, TP_WOUND1[0]);
    // ---- the stair going on, flight over flight, smaller each time, up toward the wound
    const far = { R: ST3, R2: ST2 };
    tpLit(TP_WOUND1, 480, 60, 1.1, () => {
      tpFlight(548, 47, -1, 17, 8, 2, { ...far, depth: 0.62, seed: 5, course: 4, len: 8, rail: 4, postH: 7, postW: 1, gone: i => i === 9 || i === 10 || i === 14, base: x => 54 - (548 - x) * 0.2 + flbNoise(x / 6, 1, 2367) * 12 });
      tpFlight(660, 101, -1, 14, 10, 4, { ...far, depth: 0.34, seed: 6, course: 5, len: 10, rail: 4, postH: 10, postW: 1, gone: i => i === 10, base: x => 112 - (660 - x) * 0.34 + flbNoise(x / 7, 2, 2367) * 18 });
    });
    tpLit(TP_WOUND1, 590, 120, 0.8, () => {
      const hole = flArchHole(610, 168, 21, 230), arch = (x, y) => hole(x, y);
      tpFlight(494, 199, 1, 19, 9, 6, { R: ST, R2: ST2, seed: 7, course: 8, len: 15, rail: 5, postH: 19, postW: 3, base: () => 201, hole: arch });
      flArchRing(610, 168, 21, ST2, { thick: 6, n: 9 });
    });
    // ---- the way they came in: an old gate, its far side fallen
    tpLit(TP_WOUND1, 40, 120, 0.9, () => {
      const hole = flArchHole(22, 92, 34, 240);
      flMasonry(-16, 36, 86, 164, ST, { course: 9, len: 16, seed: 9, skip: (x, y) => hole(x, y) || y < 44 + Math.pow(Math.max(0, x - 20) / 50, 2) * 20 + (hash2(x >> 3, 1, 2371) - 0.5) * 9 });
      flArchRing(22, 92, 34, ST2, { thick: 7, n: 11 }); flBox(54, 88, 20, 5, ST2, { topR: ST2, topH: 2 }); flBox(52, 192, 24, 8, ST2, { topR: ST2, topH: 2 });
      flIvy(-10, 46, 70, 44, MAT.mapleD, 11);
    });
    // ---- the landing: worn slabs, a step lower at its back edge
    flFloor(flFlags({ w: 38, h: 15, R: [ST, ST2, ST3], joint: matGet('lsJoint', '#2e2650'), moss: 0.4, worn: 0.2, seed: 14 }), { far: 0.6, near: 1.6, wet: 0.2 });
    flbFloorUnmark();
    for (let x = -c.M; x < AW + c.M; x++) for (let j = 0; j < 3; j++) FL.px(x, FLOOR_TOP + j, ST2, j ? [0, 0.1, 1] : [0, 1, 0.3], { bias: j ? -1.2 : 0.9, ao: j ? 0.4 : 0 });
    // the rail along the drop, and the two lanterns that still burn
    const posts = [140, 190, 240, 290, 340, 390, 430];
    for (let i = 1; i < posts.length; i++) if (i !== 4) tpChain(posts[i - 1], 182, posts[i], 182, 9, 2.4);
    tpChain(106, 172, 140, 182, 7, 2.4); tpChain(430, 182, 460, 172, 7, 2.4); tpChain(290, 182, 297, 199, 0, 2.4);          // (one length of it has snapped and hangs off its post)
    posts.forEach((x, i) => { flShadow(x - 3, x + 4, 201, 22, 0.6); flBox(x - 4, 177 + (i === 4 ? 9 : 0), 9, i === 4 ? 15 : 24, ST, { topR: ST2, topH: 2 }); if (i !== 4) flBox(x - 5, 175, 11, 3, ST2, { topR: ST2, topH: 2 }); });
    flShadow(92, 108, 206, 46, 0.7); flShadow(458, 474, 206, 46, 0.7); flShadow(500, 640, 202, 20, 0.5); flShadow(50, 76, 202, 60, 0.6);
    flShadowsApply(); flPools();
    tpLantern(100, 207, 48, ST, ST2); tpLantern(466, 207, 48, ST, ST2);
    // pieces of the flight above, where they landed
    for (const [x, y, w, h, s] of [[34, 252, 30, 9, 1], [70, 262, 15, 6, 2], [590, 246, 34, 10, 3], [566, 258, 14, 5, 4], [610, 318, 26, 9, 5], [18, 330, 24, 8, 6]]) { fieldPool(c, x + w / 2 + 2, y + h, w * 0.75, 4, [24, 16, 50], 0.6); flBox(x, y, w, h, s % 2 ? ST : ST3, { topR: ST2, topH: 4 }); }
    flRim(TP_WOUND1, [255, 170, 150], 0.5, { y0: -c.M, y1: FLOOR_TOP, w: 1 });
    flToStage(F); F.lights.push({ x: TP_WOUND1[0], y: TP_WOUND1[1], r: 240, col: [255, 150, 130], a: 0.16 }); F.feet = [[100, 207, 12, 3], [466, 207, 12, 3]];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'laststair');
    S.bg = c.done(); S.front = fieldFront(c, 'road');
  },
};

// ================================================================ act 2: The Torn Edge
// Light: the wound stands up the sky behind them, so everything is dark against gold, edged in it, and the grass in the
// middle has a path of light down it. The open air below is violet.
const TP_TEAR = [276, -20, 392, 186], TP_L2 = [334, 70];
const TP_FALLS = [[150, 86, 178, 8, 0], [46, 121, 196, 5, 0], [246, 148, 190, 2, 0.4], [566, 88, 190, 8, 0], [470, 146, 188, 2, 0.35]];          // water: x, where it goes over, where it is all spray, how wide, how far off
FIELDS.tornedge = {
  name: 'The Torn Edge', sun: { x: TP_L2[0], y: TP_L2[1] }, sunCol: [255, 206, 140], amb: [0.64, 0.55, 0.66], lanterns: [],
  lit: {
    key: { dir: [0, 0.6, 0.3], col: [255, 190, 120], k: 0.8 }, sky: [126, 88, 152], ground: [104, 66, 146], amb: 0.9, tint: 0.5,
    haze: [236, 138, 112], shadowCol: [34, 16, 58], shadowA: 0.55, shadowFrom: [350, 120],
    points: [{ x: 350, y: 120, fy: 196, r: 330, col: [255, 196, 120], k: 0.75, z: -10, pool: false, stage: false }],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.tornedge, T = TP_TEAR; flMats(); FL.begin(c, F.lit);
    const ROCK = matGet('teRock', '#5e466e', { light: '#ffc890', shadow: '#1c0f36' }), GR = matGet('teGrass', '#5a7a58', { light: '#ffe890', shadow: '#1e1640', sat: 0.7 }), GR2 = matGet('teGrass2', '#46645e', { light: '#f4dc90', shadow: '#1a1642', sat: 0.7 }), DIRT = matGet('teDirt', '#46404a', { light: '#e8c8a0', shadow: '#24143a' });
    const ST = matGet('teStone', '#64627a', { light: '#f0e0b8', shadow: '#1e1840' }), ST2 = matGet('teStone2', '#706e82', { light: '#f6ecc8', shadow: '#241e46' });
    const seg = (x, y) => { const dx = T[2] - T[0], dy = T[3] - T[1], k = clamp(((x - T[0]) * dx + (y - T[1]) * dy) / (dx * dx + dy * dy), 0.1, 0.8); return Math.hypot((x - T[0] - dx * k) / 1.35, y - T[1] - dy * k); };
    tpSky(c, { L: TP_L2, y1: 220, seed: 2381, th: 0.5, len: 110, thick: 24, fan: 210,
      near: (x, y) => Math.pow(clamp(1 - seg(x, y) / 250, 0, 1), 1.25) * 0.95 + clamp((y - 90) / 120, 0, 1) * 0.2,
      sky: ['#170d34', '#24124a', '#3a1a5e', '#5c286e', '#8a3c74', '#ac4c64', '#d06a52', '#e88a4c', '#f4a858'], cloud: ['#21133f', '#341d56', '#4c2a6c', '#6e3a7c', '#9c4e7c', '#c06068', '#e07e54', '#f0a054', '#ffc470', '#ffe0a0'] });
    // long shafts of light out of it
    for (let y = -c.M; y < 200; y++) for (let x = -c.M; x < AW + c.M; x++) { const a = Math.atan2(y - TP_L2[1], x - TP_L2[0]), r = Math.hypot(x - TP_L2[0], y - TP_L2[1]), v = Math.pow(Math.max(0, Math.sin(a * 11 + 1) * Math.sin(a * 5 + 0.4)), 2) * clamp(1 - r / 330, 0, 1); if (v > 0.02) fieldShade(c, x, y, v * 0.4, [255, 190, 110]); }
    tpTear(c, ...T, 14, 11);
    tpSea(c, 176, 350, 8, ['#ffc080', '#e8926a', '#c06a6c', '#984e74', '#86467e', '#5e3474', '#422662', '#2c1a4c'], 2383, 370);

    // ---- the hillsides, the far ones first
    const col = (x, t, h, r, d, s, b = 0) => flColumn(x, t - h, t + 1, r, ST, { depth: d, seed: s, broken: b, cap: !b, course: 9 });
    const isle = (x, y, w, h, o, more) => tpLit(TP_L2, x, y, 1.15, () => { const top = tpIsle(x, y, w, h, { R: ROCK, G: GR, ...o }); if (more) more(top, o.depth); }, { z: 0.12 });
    isle(246, 146, 22, 26, { seed: 3, depth: 0.62 }, (t, d) => { col(238, t(238), 12, 1, d, 1); col(246, t(246), 9, 1, d, 2, 3); });
    isle(470, 144, 25, 28, { seed: 4, depth: 0.58 }, (t, d) => { for (let i = 0; i < 4; i++) flPine(456 + i * 8, t(456 + i * 8), 8 + i % 2 * 4, GR2, { depth: d }); });
    isle(424, 104, 9, 12, { seed: 5, depth: 0.55 }); isle(214, 72, 11, 15, { seed: 6, depth: 0.5 }); isle(506, 58, 14, 18, { seed: 7, depth: 0.5 }, (t, d) => col(508, t(508), 10, 1, d, 5, 3));
    tpChain(214, 84, 238, 140, 5, 1.5, { depth: 0.5 }); tpChain(506, 72, 478, 140, 6, 1.5, { depth: 0.5 });
    // the left one: a whole slope, with a wood on it and what is left of a hall
    isle(112, 82, 66, 74, { seed: 8, depth: 0.16, slope: 0.07 }, (t, d) => {
      for (let i = 0; i < 9; i++) { const x = 52 + i * 6 + hash2(i, 1, 2385) * 4; flPine(x, t(x) + 1, 15 + hash2(i, 2, 2385) * 13, GR2, { depth: d }); }
      col(120, t(120), 30, 3, d, 11); col(138, t(138), 30, 3, d, 12); col(158, t(158), 17, 3, d, 13, 5); flBox(114, t(128) - 35, 31, 5, ST, { topR: ST2, topH: 2, depth: d });
    });
    isle(22, 118, 44, 56, { seed: 9, depth: 0.06, slope: -0.04 }, (t, d) => { flMasonry(-16, t(0) - 34, 40, 36, ST, { course: 6, len: 11, seed: 3, depth: d, skip: (x, y) => y < t(0) - 34 + Math.max(0, x) * 1.1 + hash2(x >> 2, 1, 2387) * 6 || flArchHole(-2, t(0) - 14, 8, 300)(x, y) }); });
    // the right one: higher, with an arch on it
    isle(578, 86, 70, 80, { seed: 10, depth: 0.1, slope: -0.05 }, (t, d) => {
      const y = t(600), hole = flArchHole(602, y - 20, 13, 300); flMasonry(582, y - 44, 42, 45, ST, { course: 6, len: 11, seed: 4, depth: d, skip: (x, q) => hole(x, q) || q < y - 44 + Math.max(0, x - 606) * 1.5 + hash2(x >> 2, 2, 2387) * 4 }); flArchRing(602, y - 20, 13, ST2, { thick: 4, n: 9, depth: d });
      col(556, t(556), 25, 3, d, 14); col(540, t(540), 14, 3, d, 15, 5); col(632, t(632), 26, 3, d, 16);
    });
    // ---- the chains that hold them: run down to iron rings along our own edge, and drawn tight
    const HOLD = [[96, 128, 130, 197, 4], [60, 160, 74, 197, 3], [556, 140, 516, 197, 4], [610, 130, 592, 197, 4]];
    tpChain(176, 92, 232, 148, 9, 2, { depth: 0.3 }); tpChain(512, 88, 490, 146, 8, 2, { depth: 0.3 });
    for (const [x0, y0, x1, y1, s] of HOLD) tpChain(x0, y0, x1, y1, 3, s, { bias: -0.2 });

    // ---- our own ground: turf, worn to earth in the middle, with an old road's last stones sunk in it; torn off all round
    const edge = x => { let e = 345 + Math.sin(x * 0.045) * 4 + (flbNoise(x / 9, 1, 2389) - 0.5) * 12; if (x < 96) e = Math.min(e, 236 + (x + 16) / 112 * 106 + (flbNoise(x / 7, 2, 2389) - 0.5) * 16); if (x > 548) e = Math.min(e, 232 + (AW + 16 - x) / 108 * 108 + (flbNoise(x / 7, 3, 2389) - 0.5) * 16); return Math.round(e); };
    const flag = flFlags({ w: 30, h: 13, R: [ST, ST2], joint: DIRT, seed: 24 });
    flFloor((u, v, x, y, sc) => {
      if (y >= edge(x)) return null;
      const mid = 1 - clamp(Math.hypot((x - 325) / 270, (y - 282) / 66), 0, 1), n = tpFbm(u / 26, v / 9, 2391), worn = mid * 0.55 + n * 0.8, path = Math.exp(-Math.pow((x - 372 + (y - 198) * 0.3) / (26 + (y - 198) * 0.5), 2)) * 0.9;
      if (worn > 0.72 && hash2(Math.floor(v / 13), Math.floor(u / 34), 2393) < 0.55) { const s = flag(u, v, x, y, sc); if (s.R !== DIRT) return { ...s, bias: (s.bias || 0) * 0.6 - 1.3 + path }; }
      const tuft = flbNoise(x / 2.2, y / 2.6, 2395), slope = tpFbm((u + 1.5) / 26, v / 9, 2391) - n, N = [-slope * 7, 1, 0.3], l = Math.hypot(...N), bare = worn + (bayer(x, y) - 0.5) * 0.12 > 0.66;
      return { R: bare ? DIRT : flbNoise(u / 40 + 9, v / 12, 2392) > 0.5 ? GR : GR2, n: N.map(q => q / l), bias: (bare ? -1.1 : -1.5) + (n - 0.5) * 2 + (tuft - 0.5) * 0.9 + path * 1.5 };
    }, { far: 0.6, near: 1.6 });
    flbFloorUnmark();
    // the grass itself, in clumps, from the back to the front: thick at the sides, thin where it is trodden; small pale flowers
    for (let i = 0; i < 1500; i++) {
      const v = i / 1500, y = Math.round(FLOOR_TOP + 4 + Math.pow(v, 0.85) * 146), x = Math.round(hash2(i, 1, 2411) * (AW + 32)) - 16, sc = 0.7 + v * 0.9, mid = 1 - clamp(Math.hypot((x - 325) / 270, (y - 282) / 66), 0, 1);
      if (y > edge(x) - 2 || hash2(i, 2, 2411) < mid * 2.1 || flbNoise(x / 30, y / 11, 2413) < 0.36) continue;
      const path = Math.exp(-Math.pow((x - 372 + (y - 198) * 0.3) / (26 + (y - 198) * 0.5), 2)), n = 3 + Math.floor(hash2(i, 3, 2411) * 4), R = hash2(i, 4, 2411) < 0.5 ? GR : GR2;
      for (let b = 0; b < n; b++) { const h = (2.5 + hash2(i, b, 2415) * 4.5) * sc, le = (hash2(b, i, 2415) - 0.5) * 2.4 * sc, x1 = x + (b - n / 2) * 1.2 * sc; for (let j = 0; j < h; j++) FL.px(x1 + le * (j / h) * (j / h), y - j, R, [le * 0.2, 0.6, 0.6], { noMark: true, bias: -1.7 + 2.6 * j / h + path * 0.9 }); }
      if (hash2(i, 5, 2411) < 0.07) { const h = Math.round(6 * sc); put(x, y - h, PK('#fff0d0')); put(x + 1, y - h, PK('#f4c8c0')); put(x, y - h - 1, PK('#ffffff')); put(x - 1, y - h, PK('#e8b0b8')); }
    }
    // where it tore: earth, then rock, roots hanging out of it
    for (let x = -c.M; x < AW + c.M; x++) {
      const e = edge(x), th = 15 + flbNoise(x / 8, 4, 2397) * 16 + flbNoise(x / 3, 5, 2397) * 5;
      for (let j = 0; j < th; j++) { const v = j / th, col2 = Math.floor((x + flbNoise(x / 6, j / 7, 2399) * 6) / 7), a = hash2(col2, Math.floor(j / 8 + hash2(col2, 1, 2399)), 2401); if (j < 3 + hash2(x, 1, 2403) * 4) FL.px(x, e + j, GR2, [0, 0.2, 0.9], { bias: -0.3 - j * 0.25 }); else FL.px(x, e + j, v < 0.42 ? DIRT : ROCK, [(a - 0.5) * 1.3, -0.2 - v * 0.3, 0.7], { ao: 0.3 + v * 0.3, bias: (a - 0.5) - 0.5 }); }
      if (hash2(x, 2, 2403) < 0.09) for (let j = 0, q = x; j < 10 + hash2(x, 3, 2403) * 18; j++) { q += (hash2(x, j, 2405) - 0.5) * 0.9; FL.px(q, e + 8 + j, MAT.bark, [0.4, 0, 0.8], { bias: 0.3 }); }
      if (hash2(x, 4, 2403) < 0.6) { const h = 1 + hash2(x, 5, 2403) * 5; for (let j = 0; j < h; j++) FL.px(x + (j > 2 ? 1 : 0), e - j, GR, [0, 0.6, 0.7], { bias: j > h - 2 ? 1 : -0.3 }); }
      // grass standing along the far edge, against the light
      const h2 = 1 + hash2(x, 6, 2403) * 4 + flbNoise(x / 11, 6, 2403) * 4; for (let j = 0; j < h2; j++) FL.px(x + (j > 3 ? (hash2(x, 7, 2403) < 0.5 ? 1 : -1) : 0), FLOOR_TOP + 1 - j, GR2, [0, 0.7, 0.5], { bias: j > h2 - 2 ? 1.2 : -0.6 });
    }
    // the rings the chains are made fast to: iron, on stone blocks let into the ground
    for (const [, , x, , s] of HOLD) { flShadow(x - 9, x + 9, 207, 20, 0.6); }
    flShadow(20, 44, 232, 50, 0.6); flShadowsApply();
    for (const [, , x, , s] of HOLD) { flBox(x - 8, 199, 17, 9, ST, { topR: ST2, topH: 3 }); for (let a = 0; a < 40; a++) { const q = a / 40 * Math.PI * 2; for (const r of [4, 5]) FL.px(x + Math.cos(q) * r, 194 + Math.sin(q) * r * 0.9, MAT.iron, [Math.cos(q) * 0.6, 0.5, 0.6], {}); } }
    // a standing stretch of the old wall at the left, red creeper on it; a fallen column at the right
    tpLit(TP_L2, 30, 200, 0.9, () => { flMasonry(-16, 178, 58, 56, ST, { course: 8, len: 14, seed: 6, moss: 0.1, skip: (x, y) => y < 180 + Math.max(0, x - 4) * 0.9 + hash2(x >> 3, 3, 2407) * 8 }); flIvy(-14, 184, 40, 34, MAT.maple, 13); });
    fieldPool(c, 590, 256, 34, 5, [34, 16, 58], 0.6); for (let i = 0; i < 46; i++) for (let j = -7; j <= 7; j++) { if (i % 17 === 0 && j < 6) { FL.px(566 + i, 247 + j, ST, [0, 0, 1], { bias: -2 }); continue; } const u = j / 7.5; FL.px(566 + i + (i > 42 ? 0 : 0), 247 + j + Math.round(i * 0.06), ST, [0.1 + Math.sin(u * 12) * 0.2, -u, Math.sqrt(1 - u * u)], { bias: (hash2(i >> 3, j >> 1, 2409) - 0.5) * 0.6 }); }
    flRim([346, 80], [255, 214, 140], 0.62, { y0: -c.M, y1: FLOOR_TOP + 4, w: 1 }); flRim([346, 80], [255, 200, 140], 0.3, { y0: FLOOR_TOP + 4, y1: AH + c.M, w: 1 });
    for (let y = 150; y < 206; y++) for (let x = -c.M; x < AW + c.M; x++) fieldShade(c, x, y, Math.sin(Math.PI * (y - 150) / 56) * 0.2 * Math.exp(-Math.pow((x - 370) / 200, 2)), [255, 170, 100]);
    flToStage(F); F.lanterns = []; F.lights.push({ x: 350, y: 110, r: 300, col: [255, 196, 120], a: 0.12 }, { x: 350, y: 250, r: 190, ry: 0.5, col: [255, 190, 120], a: 0.06 }); F.feet = [];
    if (typeof fieldFinish === 'function') fieldFinish(c, 'tornedge');
    S.bg = c.done(); S.front = fieldFront(c, 'void');
  },
};

// ================================================================ act 3: Inside the Wound
// One idea: nothing moves. Pale folds of light hang all round like cloth, the evening sky they climbed through is under
// their feet, and everyone's embers hang where they were caught.
const TP_L3 = [320, 108], TP_DISC = [320, 286, 342, 90];
const tpDiscIn = (x, y) => Math.hypot((x - TP_DISC[0]) / TP_DISC[2], (y - TP_DISC[1]) / TP_DISC[3]);
FIELDS.woundin = {
  name: 'Inside the Wound', sun: { x: TP_L3[0], y: TP_L3[1] }, sunCol: [255, 238, 226], amb: [0.64, 0.61, 0.70], lanterns: [],
  lit: {
    key: { dir: [0, 0.7, 0.3], col: [255, 240, 226], k: 0.6 }, sky: [160, 150, 184], ground: [110, 112, 176], amb: 0.95, tint: 0.4,
    haze: [222, 208, 218], shadowCol: [70, 58, 104], shadowA: 0.34, shadowFrom: TP_L3,
    points: [{ x: 320, y: 120, fy: 190, r: 340, col: [255, 236, 220], k: 0.25, z: 10, pool: false, stage: false }],
  },
  paint(S) {
    const c = fieldCanvas(), { put } = c, F = FIELDS.woundin, [CX, CY, RX, RY] = TP_DISC; flMats(); FL.begin(c, F.lit);
    const ST = matGet('wiStone', '#6f6888', { light: '#f4ece8', shadow: '#2e284e' }), ST2 = matGet('wiStone2', '#7a7292', { light: '#f8f0ec', shadow: '#342e56' }), ST3 = matGet('wiStone3', '#645d7e', { light: '#ece2e2', shadow: '#282246' });
    // ---- the folds of light, hanging; the deep of it, brightest straight ahead
    const P = ['#f4e4dc', '#dcc8cc', '#c2aebe', '#a898b0', '#9084a2', '#7a7094', '#665e84', '#524c74', '#403c62', '#302c50'].map(PK);
    const fold = (x, y) => { const d = (x - TP_L3[0]) / (1 + Math.max(0, y) * 0.0016), q = d / 30 + Math.sin(y * 0.012 + d * 0.013) * 0.9; return 0.65 * flbNoise(q + 50, y / 300, 2421) + 0.35 * flbNoise(q * 2.3 + 90, y / 160, 2423); };
    for (let y = -c.M; y < 240; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const r = Math.hypot((x - TP_L3[0]) / 1.5, (y - TP_L3[1]) * 1.15) / 205, k = clamp(r * 1.25 - 0.15, 0, 1) * clamp((196 - y) / 60, 0, 1), g = fold(x + 2, y) - fold(x - 2, y), v = 3 + r * 4.4 + (-g * 17 * Math.sign(x - TP_L3[0] || 1) + (0.5 - fold(x, y)) * 4) * k + (bayer(x, y) - 0.5) * 0.8;
      put(x, y, P[clamp(Math.round(v), 0, P.length - 1)]);
    }
    // ---- below: the sky, evening blue going down to night, cloud lying in it far under them
    const B = ['#a496b4', '#9288b0', '#7c7cac', '#6470a4', '#4e6098', '#3c5088', '#2e4074', '#223260', '#18244c'].map(PK);
    for (let y = 172; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const t = (y - 172) / 170, z = 1 / (0.12 + t), n = tpFbm((x - 320) * z / 70, z * 5, 2425), e = n - tpFbm((x - 320) * z / 70, z * 5 + 0.18, 2425), top = clamp((y - 172) / 30, 0, 1);
      let v = t * 9.5 - 0.3; if (n > 0.5) v -= clamp((n - 0.5) * 14, 0, 2.6) + e * 9; const q = B[clamp(Math.round(v + (bayer(x, y) - 0.5) * 0.8), 0, B.length - 1)], w = FL.get(x, y); put(x, y, top < 1 && w ? packRGB(...[0, 8, 16].map((b, i) => Math.round(lerp(w[i], q >> b & 255, top)))) : q);
    }
    // ---- the way in: a slit standing far off on the left, its burning edge seen from behind, and the dusk outside
    for (let y = 44; y < 166; y++) {
      const k = (y - 44) / 122, w = Math.pow(Math.sin(Math.PI * k), 0.75) * 9, cx = 150 + (flbNoise(k * 7, 1, 2427) - 0.5) * 7 * Math.sin(Math.PI * k), D = ['#1c1c52', '#2a2766', '#443a7c', '#6a4a86', '#9a5c8a', '#d07e80', '#f0a878'];
      for (let x = -20; x <= 20; x++) { const sd = x < 0 ? 0 : 1, z = y / 8 + sd * 0.5, s = Math.floor(z), f = z - s, ho = w + Math.min(1, w / 4) * (2 + hash2(s, sd, 2427) * 4 * Math.pow(k < 0.5 ? f : 1 - f, 2)), a = Math.abs(x); if (a < w) put(cx + x, y, PK(D[clamp(Math.round(k * 6.4 - 0.4 + (bayer(Math.round(cx + x), y) - 0.5) * 0.9), 0, 6)])); else if (a < ho) { const q = (a - w) / (ho - w); put(cx + x, y, PK(q < 0.3 ? '#ffe0a0' : q < 0.6 ? '#ff9a50' : '#e0584a')); } else if (a < ho + 9) fieldShade(c, Math.round(cx + x), y, Math.pow(1 - (a - ho) / 9, 2) * 0.35 * Math.min(1, w / 4), [255, 170, 120]); }
    }
    // ---- the embers, hanging: a great many, most far off and small, thick to both sides, thin in front of the light
    const emb = (x, y, b, s) => { const H = s > 1 ? ['#fffae0', '#ffc860', '#f0803a'] : ['#ffd890', '#f09048', '#d06a48']; put(x, y, PK(H[b < 0.4 ? 0 : 1])); if (s > 0) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + i, y + j, PK(H[s > 1 ? 1 : 2])); } const R = s > 1 ? 7 : s ? 4 : 2; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i, j) / R; if (d < 1 && (i || j)) fieldShade(c, Math.round(x) + i, Math.round(y) + j, Math.pow(1 - d, 2) * 0.4, [255, 176, 96]); } };
    for (let i = 0; i < 11000; i++) { const x = -c.M + hash2(i, 1, 2431) * (AW + 32), y = -c.M + hash2(i, 2, 2431) * (AH + 32), r = Math.hypot((x - 320) / 1.5, (y - 108) * 1.1) / 190, cl = flbNoise(x / 34, y / 24, 2433); if (hash2(i, 3, 2431) > clamp(r * 1.1 - 0.12, 0.03, 1) * (cl > 0.55 ? 1 : 0.3)) continue; const b = hash2(i, 4, 2431); emb(x, y, b, b < 0.008 ? 2 : b < 0.06 ? 1 : 0); }
    FL.om.fill(0);

    // ---- the stones standing round the far half of the floor, plain and very old
    const stones = []; for (let i = 0; i < 11; i++) { const a = Math.PI * (1.03 + 0.94 * i / 10), y = CY + RY * 0.955 * Math.sin(a), x = CX + RX * 0.955 * Math.cos(a); stones.push([x, y, lerp(0.55, 1, (y - 200) / 80), i]); }
    const stone = ([x, y, sc, i], under) => {
      const h = (64 + hash2(i, 1, 2441) * 34) * sc * (i === 3 || i === 8 ? 0.45 : 1), w = (9 + hash2(i, 2, 2441) * 3) * sc, lean = (hash2(i, 3, 2441) - 0.5) * 0.07;
      tpLit(TP_L3, x, y - h / 2, 1, () => { for (let j = 0; j < h; j++) { const k = j / h, hw = w * (1 - k * 0.22) * (k > 0.93 ? 1 - (k - 0.93) * 4 : 1), cut = (i === 3 || i === 8) ? hash2(i, 9, 2441) * 4 : 0; for (let q = -hw; q <= hw; q++) { if (h - j < cut + (flbNoise(q / 3 + 20, i, 2443) - 0.3) * 7) continue; const u = q / hw, face = u < (x < 320 ? 0.35 : -0.35), N = face ? [-0.35, 0.05, 0.9] : [0.75, 0, 0.6], pit = flbNoise(q / 2.5 + i * 9, j / 5, 2445); FL.px(x + q + lean * j, y - j, i % 2 ? ST : ST3, N, { bias: (pit - 0.5) * 1.1 - 0.4, depth: lerp(0.5, 0.15, (sc - 0.55) / 0.45), ao: clamp(1 - j / 9, 0, 0.5) + (pit < 0.2 ? 0.3 : 0) }); } } }, { z: 0.3 });
    };
    for (const s of stones) flShadow(s[0] - 8 * s[2], s[0] + 8 * s[2], s[1], 38 * s[2], 0.7);

    // ---- the floor: rings of pale slabs round a round stone, the one deep ring cut in it, its edge square to the sky
    const RING = [0.655, 0.715], rows = [0, 0.13, 0.3, 0.47, 0.64, 0.73, 0.87, 1.0];
    for (let y = FLOOR_TOP - 4; y < AH + c.M; y++) for (let x = -c.M; x < AW + c.M; x++) {
      const fx = (x - CX) / RX, fy = (y - CY) / RY, r = Math.hypot(fx, fy);
      if (r > 1) { const dy = y - CY; if (dy < 0) continue; const top = CY + RY * Math.sqrt(Math.max(0, 1 - fx * fx)); if (Math.abs(fx) < 1 && y < top + 15) { const j = y - top, a = Math.asin(fx) * 13, f = a - Math.floor(a); FL.px(x, y, ST3, [fx * 0.8, j < 2 ? 0.7 : -0.15, 0.7], { ao: 0.2 + j / 24 + (f < 0.06 || Math.abs(j - 8) < 0.6 ? 0.7 : 0), bias: -0.7 }); } continue; }
      const a = Math.atan2(fy, fx), i = rows.findIndex(q => r < q) - 1, n = Math.max(1, Math.round(rows[i + 1] * 22)), A = (a / Math.PI + 1) / 2 * n + hash2(i, 1, 2451), k = Math.floor(A) % n, f = A - Math.floor(A), da = Math.min(f, 1 - f) / n * Math.PI * 2 * r * 190, dr = Math.min(r - rows[i], rows[i + 1] - r) * (60 + 130 * Math.abs(fx / Math.max(r, 0.01)));
      const id = hash2(i, k, 2453), R = [ST, ST2, ST3][Math.floor(id * 3)], pit = flbNoise(x / 3, y / 2, 2455), vein = flbNoise(x / 21 + i, y / 8, 2457);
      let bias = (hash2(k, i, 2459) - 0.5) * 0.7 + (pit - 0.5) * 0.45 - 1.5, ao = 0, N = [(id - 0.5) * 0.3, 1, 0.3];
      if (r > RING[0] && r < RING[1]) { const q = (r - RING[0]) / (RING[1] - RING[0]), up = -fy / r; bias = (up > 0 ? 1 - q : q) > 0.5 ? -2.2 : -2.2 - 0.9 * Math.abs(up); ao = 0.6; if (q > 0.86 - 0.1 * Math.max(0, -up) && up < 0.2 || q < 0.16 && up > 0.2) { bias = -0.4 + 1.6 * Math.abs(up); ao = 0; } }
      else if ((i > 0 && da < 0.9) || (dr < 0.8 && i > 0)) { bias = -2; ao = 0.4; }
      else if (dr < 2.2 && fy > 0 === r - rows[i] < 0.03) bias += 0.6; else if (Math.abs(vein - 0.5) < 0.012) bias -= 0.8;
      FL.px(x, y, R, N, { flat: true, noMark: true, bias, ao });
    }
    for (const s of stones) { const [x, y, sc] = s; fieldPool(c, x, y, 13 * sc, 3 * sc, [70, 58, 104], 0.5); }
    flShadowsApply(); for (const s of stones) stone(s);
    flRim(TP_L3, [255, 246, 236], 0.5, { y0: -c.M, y1: 290, w: 1 });
    flToStage(F); F.lanterns = []; F.lights.push({ x: TP_L3[0], y: TP_L3[1], r: 300, col: [255, 238, 224], a: 0.04 }); F.feet = [];
    // (no fieldFinish: its shade along the back edge is for a floor that meets a wall; this one ends in the sky)
    S.bg = c.done(); S.front = fieldCanvas().done();
  },
};
if (typeof FIELD_DETAIL !== 'undefined') { FIELD_DETAIL.laststair = null; FIELD_DETAIL.tornedge = null; FIELD_DETAIL.woundin = null; }

// ---------------------------------------------------------------- the moving parts
// water going over an edge into nothing: strands falling at their own speeds, spreading, and coming apart into spray
function tpFall(q, t, [x, y0, y1, w, far]) {
  const H = y1 - y0, C = far ? ['#ffe8c8', '#e8a898', '#b87898'] : ['#fff6e4', '#e6c8d8', '#a888c0'];
  for (let i = 0; i < w * 8; i++) {
    const lane = hash2(i, x, 2471), P = 0.9 + hash2(i, 1, 2471) * 0.5, z = t / P + hash2(i, 2, 2471), ph = z - Math.floor(z), k = ph * ph * 0.75 + ph * 0.25, y = y0 + k * H, L = (4 + 13 * ph) * (far ? 0.6 : 1), X = x + (lane - 0.5) * w * (1 + k * 1.3) + Math.sin(t * 0.8 + k * 3) * k * 2;
    q.globalAlpha = (1 - Math.pow(k, 2.2)) * (far ? 0.6 : 0.95); q.fillStyle = C[lane < 0.35 ? 0 : lane < 0.7 ? 1 : 2]; q.fillRect(Math.round(X), Math.round(Math.max(y0, y - L)), 1, Math.round(Math.min(L, y - y0) + 1));
  }
  for (let i = 0; i < (far ? 5 : 16); i++) { const P = 2 + hash2(i, 4, 2471), z = t / P + hash2(i, 5, 2471), ph = z - Math.floor(z); q.globalAlpha = Math.sin(Math.PI * ph) * 0.5; q.fillStyle = C[i % 2]; q.fillRect(Math.round(x + (hash2(i, Math.floor(z), 2473) - 0.5) * w * (3 + ph * 6)), Math.round(y1 - H * 0.35 + ph * H * 0.45), 1, 1); }
  q.globalAlpha = 1;
}
if (typeof FIELD_ANIM !== 'undefined') {
  FIELD_ANIM.laststair = {
    back(q, t) {
      faSlide(q, faBand('lsMist1', 900, 20, '#d8a0b0', 0.42, 3), 156, 4, t, 0.8); faSlide(q, faBand('lsMist2', 760, 22, '#8a6aa4', 0.45, 5), 176, -7, t, 0.75);
      for (const [x, y] of [[100, 152], [466, 152]]) faFlame(q, x, y, t, x);
      for (let i = 0; i < 4; i++) { const p = ((t * 0.016 + i * 0.29) % 1.3) - 0.15; faBird(q, p * 700 - 20, 118 + i * 7 + Math.sin(t * 0.5 + i) * 4, t, i * 2.3, '#2a1e4a'); }
    },
    front(q, t) { faSlide(q, faBand('lsMist3', 1100, 30, '#b894b8', 0.22, 4), 322, 16, t, 0.6); faAsh(q, t, { seed: 2481, n: 10, near: 0.3, wind: 16, fall: 5, y0: 60, y1: AH, embers: 5, rise: -4, life: 5 }); },
    glow(g, t) { for (const x of [100, 466]) { const f = faFlick(t, x); faBlob(g, x, 148, 34, [255, 184, 96], 0.4 * f); faBlob(g, x, 148, 90, [255, 160, 80], 0.12 * f); } faBlob(g, ...TP_WOUND1, 150, [255, 130, 110], 0.1 + 0.03 * Math.sin(t * 0.8)); },
  };
  FIELD_ANIM.tornedge = {
    back(q, t) {
      for (const f of TP_FALLS) tpFall(q, t, f);
      faSlide(q, faBand('teMist1', 900, 18, '#f0a07c', 0.4, 4), 176, 5, t, 0.7); faSlide(q, faBand('teMist2', 820, 16, '#8a4c80', 0.4, 6), 186, -6, t, 0.7);
      // the pull: crumbs of earth and blades of grass come loose along the torn edges and go up, slowly, toward the wound
      for (let i = 0; i < 44; i++) {
        const P = 7 + hash2(i, 1, 2491) * 6, z = t / P + hash2(i, 2, 2491), cyc = Math.floor(z), ph = z - cyc, sd = hash2(i, cyc, 2493), x0 = sd < 0.4 ? sd * 240 : sd > 0.6 ? 545 + (sd - 0.6) * 240 : 100 + (sd - 0.4) * 2200, y0 = sd < 0.4 || sd > 0.6 ? 250 + hash2(i, cyc, 2495) * 70 : 200, k = ph * ph;
        const x = lerp(x0, 340, k * 0.55) + Math.sin(t * 0.9 + i) * 4, y = lerp(y0, 40, k), a = Math.min(1, ph * 6) * (1 - Math.pow(ph, 5)), big = hash2(i, 3, 2491) < 0.3 && ph < 0.6;
        if (y < 214 && y0 > 214 && x > 110 && x < 530) continue; q.globalAlpha = a; faPx(q, x, y, i % 3 ? '#3a2140' : '#7c9a58'); if (big) { faPx(q, x + 1, y, '#5a3a50'); faPx(q, x, y + 1, '#2a1634'); } faPx(q, x, y - 1, '#ffcc88');
      }
      q.globalAlpha = 1;
    },
    front(q, t) { faAsh(q, t, { seed: 2497, n: 8, near: 0.3, wind: 5, fall: -9, y0: 60, y1: AH, embers: 8, rise: -14, life: 5 }); },
    glow(g, t) {
      const b = WoundLive.breath(t, 2), [x0, y0, x1, y1] = TP_TEAR;
      for (let i = 0; i < 7; i++) { const k = 0.1 + i * 0.12, f = 0.8 + 0.2 * Math.sin(t * 6.1 + i * 2) * Math.sin(t * 3.7 + i); faBlob(g, lerp(x0, x1, k), lerp(y0, y1, k), (46 - Math.abs(i - 2) * 6), [255, 170, 80], (0.1 + 0.1 * b) * f); }
      faBlob(g, ...TP_L2, 190, [255, 170, 90], 0.05 + 0.05 * b);
    },
  };
  FIELD_ANIM.woundin = {
    // nothing drifts. A few embers near them stir, as if somebody had walked past, and come to rest again
    back(q, t) {
      for (let i = 0; i < 70; i++) {
        const x0 = hash2(i, 1, 2501) * AW, y0 = 20 + hash2(i, 2, 2501) * 320; if (x0 > 110 && x0 < 530 && y0 > 120) continue;
        const z = t / 9 + hash2(i, 3, 2501), ph = z - Math.floor(z), st = ph < 0.3 ? Math.sin(ph / 0.3 * Math.PI) : 0, x = x0 + Math.sin(t * 1.1 + i) * 3 * st, y = y0 - 5 * st, big = i % 4 === 0;
        faPx(q, x, y, '#fff2c8'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) faPx(q, x + a, y + b, st > 0.3 || big ? '#ffb454' : '#e88844'); if (big) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) faPx(q, x + a, y + b, '#e8844a');
      }
    },
    front() {},
    glow(g, t) {
      for (let i = 0; i < 70; i += 2) { const x = hash2(i, 1, 2501) * AW, y = 20 + hash2(i, 2, 2501) * 320; if (x > 110 && x < 530 && y > 120) continue; faBlob(g, x, y, i % 4 ? 8 : 14, [255, 160, 80], 0.22 + 0.06 * Math.sin(t * 0.8 + i)); }
      faBlob(g, ...TP_L3, 150, [255, 226, 206], 0.05 + 0.015 * Math.sin(t * 0.5));
    },
  };
}
