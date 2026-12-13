'use strict';
// First looks for the Cairn (docs/plan/46-twelve-common-enemies.md, section 6.1), the last of the twelve. Not loaded by the
// game: tools/stormridge.html. Built on tools/roadboss-kit.js and the shared shapes of tools/emberhills-concept.js.
//  cnA · THE STACK: flat slabs, the way people balance them. cnB · THE OLD MAN: worn boulders that nearly make a person.
//  cnC · THE HANGING STONES: thin slabs and standing shards, held far apart by the static.
// Poses: idle (four stones), seven (seven stones, leaning), scatter (the stones thrown round in a ring).

const CAIRN = { hip: 34, sh: 34, pal: { k: '#08090d' }, ramps: {
  moss: ['#121c12', '#28402a', '#4c7244', '#9cc078'], red: ['#3a0c10', '#86202a', '#cc3c40', '#f49080'], boot: ['#1a0f0a', '#3e2616', '#6e482a', '#a8784a'], gold: ['#5a3408', '#b87a18', '#ffc94a', '#fff6cc'], rope: ['#241a12', '#54402c', '#8c7048', '#c8a878'],
} };
const CN = { // tones from the deepest crack to wet light
  A: ['#07080d', '#10131b', '#1b202b', '#2b3340', '#414c5c', '#667487', '#a3b4c6', '#e2f0fa'].map(PK),
  B: ['#08080c', '#13131a', '#201f29', '#322f3d', '#4b4656', '#716b7c', '#aaa6b6', '#e8e6f2'].map(PK),
  C: ['#06090d', '#0d151b', '#16232b', '#23363f', '#375058', '#5b7a80', '#9cbcbe', '#e0f6f4'].map(PK),
  arc: ['#14386e', '#2e78d8', '#86c8ff', '#f2fbff'].map(PK), rune: ['#1c4c90', '#5aa8f4', '#d8f2ff'].map(PK),
};
// One stone. c: its middle, w and h: half its width and height, a: its turn in degrees, s: its seed. o: T its tones, n how
// square it is (2 an egg, 4 a slab), top how much of its flat top shows (0..1), slant, up and dn the light from the gap over
// and under it (0..1), eyes
function cnStone(c, w, h, a, s, o = {}) {
  const T = o.T || CN.A, C = Math.cos(a * D2R), S = Math.sin(a * D2R), R = Math.hypot(w, h) + 4, n = o.n || 3.2, top = o.top == null ? 0.34 : o.top, [x0, y0, x1, y1] = prBox(c.x - R, c.y - R, c.x + R, c.y + R); prPart();
  const loc = (u, v) => ({ x: c.x + u * w * C - v * h * S, y: c.y + u * w * S + v * h * C });
  const edge = (u, v) => { const th = Math.atan2(v, u), k = (ehNz(Math.cos(th) * 2.4 + 9, Math.sin(th) * 2.4 + 9, s) - 0.5) * 0.26 + (ehNz(Math.cos(th) * 6 + 9, Math.sin(th) * 6 + 9, s + 3) - 0.5) * 0.1; return Math.pow(Math.abs(u) ** n + Math.abs(v) ** n, 1 / n) + k; };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox - c.x, Y = y + 0.5 + PR.oy - c.y, lx = X * C + Y * S, ly = Y * C - X * S, u = lx / w, v = ly / h, r = edge(u, v + (o.slant || 0) * u); if (r > 1) continue;
    const lip = -1 + top * 2 * Math.sqrt(Math.max(0, 1 - u * u * 0.86)) * (0.72 + 0.5 * (ehNz(lx / 9 + 40, 1, s + 5))) + 0.02, wb = (ehNz(lx / 8, ly / 5, s + 8) - 0.5) * 5, f = ehCell(lx * 0.62 + 200 + wb, ly * 1.35 + 200 + wb, o.cell || 15, s), g = ehNz(lx / 15, (ly + wb * 0.4) / 1.7, s + 1), m = ehNz(lx / 2.6, ly / 1.4, s + 2), ck = ehNz(lx / 9 + 7, ly / 7, s + 6) > 0.56;
    let b;
    if (v < lip) { b = 4.5 + (g - 0.5) * 1.6 + (m > 0.68 ? 0.8 : 0) - (u > 0 ? u * 1.4 : 0); if (v > lip - 2 / h) b = m > 0.3 ? 6.3 : 5; if (r > 0.94) b -= 0.6; }          // the flat top, wet, its front edge shining
    else { b = 3.2 - (v - lip) * 1.2 - u * 0.95 + (f.id - 0.5) * 2.6 + (g - 0.5) * 1.7; if (f.e < 1 && ck) b -= 1.7; else if (f.e < 2 && ck && m > 0.4) b += 0.9; if (m > 0.84) b += 0.8; if (v - lip < 2.2 / h) b -= 0.4; if (r > 0.93 && u < 0) b += 0.9; }
    if (o.eyes) for (const e of o.eyes) { const ex = lx - e[0], ey = ly - e[1] - ex * (e[4] || 0), q = Math.hypot(ex / e[2], ey / e[3]) + (ehNz(lx / 2.2 + 50, ly / 2.2, s + 4) - 0.5) * 0.5; if (q < 1) b = 0; else if (q < 1.35) b = ey > 0 ? b + 1.1 : Math.min(b, 1); if (ey < -e[3] * 0.7 && ey > -e[3] * 0.7 - 2.4 && Math.abs(ex) < e[2] * 1.2) b = 3.9; }
    let col = T[clamp(Math.round(b), 0, 7)];
    const lit = (o.dn || 0) * clamp((v - 0.5) / 0.45, 0, 1) * clamp(1.15 - u * u * 1.9, 0, 1) * (0.5 + m * 0.75); if (lit > 0.74) col = CN.arc[2]; else if (lit > 0.5) col = CN.arc[1]; else if (lit > 0.22) col = CN.arc[0];
    const i = y * PR.SW + x; PR.col[i] = col; PR.id[i] = PR.cur;
  }
  if (o.eyes) for (const e of o.eyes) { const q = loc((e[0] + 0.5) / w, (e[1] + 0.6) / h); prDot(q, CN.arc[3]); prDot(rbOff(q, 1, 0), CN.arc[2]); prDot(rbOff(q, -1, 0), CN.arc[1]); prDot(rbOff(q, 0, 1), CN.arc[1]); }          // far back in each hollow, a spark
  return loc;
}
// one thread of static from p to q: jagged, with a pale heart, a blue edge, and short branches
function cnArc(p, q, s, o = {}) {
  const L = Math.hypot(q.x - p.x, q.y - p.y), N = Math.max(3, Math.round(L / (o.seg || 4))), P = [], nx = -(q.y - p.y) / L, ny = (q.x - p.x) / L, amp = o.amp || 3; for (let i = 0; i <= N; i++) { const k = i / N, j = (hash2(i, s, 7) - 0.5) * 2 * amp * Math.sin(Math.PI * Math.min(1, k * 1.2 + 0.06)) + (o.bow || 0) * 4 * k * (1 - k); P.push({ x: lerp(p.x, q.x, k) + nx * j, y: lerp(p.y, q.y, k) + ny * j }); }
  const dot = (a, b, w, c) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 1.5) + 1; for (let i = 0; i <= n; i++) rbSpeck(rbMix(a, b, i / n), c, w, true); };
  if (o.w !== 0) for (let i = 0; i < N; i++) dot(P[i], P[i + 1], 1, CN.arc[1]);
  for (let i = 1; i < N; i++) if (hash2(i, s, 11) > (o.few || 0.6)) { const d = (hash2(i, s, 12) > 0.5 ? 1 : -1), e = { x: P[i].x + nx * d * (3 + 4 * hash2(i, s, 13)) + 2, y: P[i].y + ny * d * (3 + 4 * hash2(i, s, 13)) + 2 }; dot(P[i], e, 0, CN.arc[2]); }
  for (let i = 0; i < N; i++) dot(P[i], P[i + 1], 0, CN.arc[3]);
}
// the light standing in the gap between two stones: a ragged blue sheet with threads through it
function cnGap(a, b, w, s, n = 3) {
  const y0 = Math.min(a.y, b.y) - 3, y1 = Math.max(a.y, b.y) + 3, my = (y0 + y1) / 2, hh = (y1 - y0) / 2;
  for (let x = -w * 1.15; x <= w * 1.15; x++) for (let y = y0; y <= y1; y++) { const k = x / w / 1.15, d = 1 - k * k - Math.abs(y - my) / hh * 0.35 + (ehNz(x / 5 + 30, y / 3, s) - 0.5) * 0.7, A = d > 0.8 ? 150 : d > 0.5 ? 100 : d > 0.25 ? 52 : 0; if (A) rbSpeck({ x: lerp(a.x, b.x, (y1 - y) / (y1 - y0)) + x, y }, packRGB(46, 120, 216, A), 0); }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1 + (hash2(i, s, 3) - 0.5) * 0.5, v = u * 0.8 + (hash2(i, s, 4) - 0.5) * 0.7; cnArc({ x: a.x + u * w * 0.9, y: a.y }, { x: b.x + v * w * 0.9, y: b.y }, s * 9 + i, { amp: 3.2, w: i % 2 ? 0 : 1, few: 0.72 }); }
}
// moss hanging off a stone's front edge like hair: L strands, [u, length]
function cnMoss(loc, v, L, R, sw = 0, s = 1) {
  for (const [u, l, k] of L) { const p = loc(u, v), P = []; for (let i = 0; i <= 5; i++) { const t = i / 5; P.push({ x: p.x + sw * t * t * l * 0.5 + Math.sin(t * 5 + u * 9 + s) * 1.1, y: p.y + t * l }); } prPart(); const z = Math.round(u * 40) + 60, pc = i => [R.moss.d, R.moss.m, R.moss.m, R.moss.l, R.moss.h][i]; for (let j = 0; j < 7; j++) { const jx = (j - 3) * (k || 2.6) * 0.42, n = l * (0.45 + 0.6 * hash2(j, z, 2)) * (1 - Math.abs(j - 3) * 0.1); for (let y = 0; y < n; y++) { const t = y / l, q = P[Math.min(4, Math.floor(t * 5))], e = P[Math.min(5, Math.floor(t * 5) + 1)], f = Math.min(1, t * 5 % 1); prDot({ x: lerp(q.x, e.x, f) + jx * (1 - t * 0.55), y: p.y + y }, pc(clamp(Math.floor(hash2(j, z, 5) * 3.2 + 1.5 - t * 1.6 - (j > 4 ? 0.8 : 0) + (hash2(j, Math.floor(y / 3), z) - 0.5) * 1.4), 0, 4))); } } }
}
const cnTuft = (loc, u, v, w, R, s) => { prPart(); const P = []; for (let i = 0; i <= 8; i++) P.push(rbOff(loc(u + (i / 8 - 0.5) * w, v), 0, (hash2(i, s, 2) - 0.5) * 2)); prChain(P, P.map((_, i) => 1.4 + 1.5 * hash2(i, s, 5)), R.moss); prStrokes(R.moss, Math.PI / 2, { len: 4, wid: 1, seed: s, clump: 0.3 }); };
// the things travellers left: a ribbon tied round, a coin, a child's boot
const cnStrip = (P, W) => { const a = [], b = []; P.forEach((p, i) => { const q = P[Math.min(i + 1, P.length - 1)], o = P[Math.max(0, i - 1)], l = Math.hypot(q.x - o.x, q.y - o.y) || 1, nx = -(q.y - o.y) / l, ny = (q.x - o.x) / l; a.push({ x: p.x + nx * W[i], y: p.y + ny * W[i] }); b.unshift({ x: p.x - nx * W[i], y: p.y - ny * W[i] }); }); return [a, b]; };
function cnTail(k, dir, l, R, ph, w) {          // one loose end of cloth: flat, folding over itself, cut to a notch
  const P = rbCurve(k, dir, 9, l / 8, 0.28, 0.62, ph), [a, b] = cnStrip(P, P.map((_, i) => w * (i ? 0.75 + 0.35 * Math.abs(Math.cos(ph + i * 0.8)) : 0.5))), e = P[7]; prPart(); prPoly([...a, e, ...b], R.red, 0); ehLine(a, R.red.l, true); ehLine(b, R.red.d, true);
  for (const i of [2, 5]) { prLine(a[i], rbMix(a[i + 1], b[8 - i - 1], 0.8), R.red.d, true); prLine(rbOff(a[i], 1, 0), rbOff(rbMix(a[i + 1], b[8 - i - 1], 0.6), 1, 0), R.red.h, true); }
}
function cnRibbon(loc, u, R, sw = 1, l = 24) {
  const k = loc(u + 0.07, 0.12), d = sw > 0 ? 1 : -1; cnTail(k, d > 0 ? 24 : 156, l, R, 1.2, 2.5); cnTail(k, d > 0 ? 62 : 118, l * 0.72, R, 3.4, 2.3);
  const B = [loc(u, -0.94), loc(u + 0.05, -0.4), loc(u + 0.07, 0.1), loc(u + 0.05, 0.6), loc(u + 0.02, 0.96)], [a, b] = cnStrip(B, [2.6, 2.9, 2.2, 2.7, 2.4]); prPart(); prPoly([...a, ...b], R.red, 0); ehLine(a, R.red.l, true); ehLine(b, R.red.d, true); prLine(rbOff(B[0], 0, 1), rbOff(B[1], 0, 0), R.red.h, true); prLine(rbOff(B[3], -1, 0), B[4], R.red.d, true);
  prPart(); prEll(k, 3, 2.7, R.red); prDot(rbOff(k, -1, -2), R.red.h); prDot(rbOff(k, 0, -2), R.red.h); prDot(rbOff(k, 1, 1), R.red.d); prDot(k, R.red.d);
}
function cnCoin(p, R) {          // a thin old coin with a square hole, jammed in on its edge
  prPart(); const g = R.gold; ['.lhhl.', 'lhllmd', 'hlddlm', 'hlddmm', 'llllmd', 'dmmmmd', '.dddd.'].forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') prDot({ x: p.x - 3 + x, y: p.y - 3 + y }, g[c]); }));
}
function cnBoot(p, R, f = 1) { prPart(); prPoly(ehP([[-3, -9], [3, -9], [3, -3], [8, -1], [9, 3], [-3.5, 3]].map(([x, y]) => [p.x + x * f, p.y + y])), R.boot, 0.8); prLine(rbOff(p, -3, 2), rbOff(p, 8 * f, 2), R.boot.d, true); prLine(rbOff(p, -2, -8), rbOff(p, 2, -8), R.boot.h, true); prDot(rbOff(p, 2 * f, -5), R.gold.l); }
const cnHang = (a, l, R, sw = 0) => { const b = rbOff(a, sw * l * 0.3, l); prPart(); prChain([a, b], [0.7, 0.7], R.rope); return b; };

// A pose as stones: [dx, gap under it, half width, half height, turn, seed, extras], bottom first. Gives each stone's middle
function cnPile(L, lean) { let y = 0; return L.map(([dx, gap, w, h, a, s, o = {}], i) => { y -= gap + h; const c = { x: dx + lean(-y), y }; y -= h; return Object.assign({ c, w, h, a, s }, o); }); }
function cnLook(k, name, T, sets, dress, o = {}) {
  rbLook(k, name, CAIRN, { idle: {}, act: { seven: 1 }, seven: { seven: 1 }, scatter: { scat: 1 } }, Object.assign({ tall: 112, hitY: 46, face: { x: 8, y: -70 }, rim: '#9fc4ea' }, o), (p, R) => {
    const st = p.seven > 0.5 ? 'seven' : p.scat > 0.5 ? 'scat' : 'idle';
    if (st === 'scat') {          // flung round: the far half first, then the light in the middle, then the near half
      const B = cnPile(sets.idle, sets.lean), n = B.length, m = { x: 4, y: -52 }, A = B.map((q, i) => { const g = (i / n * 360 + 205) * D2R; return Object.assign({}, q, { c: { x: m.x + Math.cos(g) * 92, y: m.y + 4 + Math.sin(g) * 34 }, a: q.a + i * 47 - 30, up: 0.5, dn: 0.8, far: Math.sin(g) < 0, g }); });
      const draw = far => A.filter(q => q.far === far).forEach(q => { for (let j = 0; j < 2; j++) cnArc(rbOff(m, (j - 0.5) * 8, (j - 0.5) * 18), q.c, Math.round(q.s * 5 + j), { amp: 6, bow: j ? -10 : 12, few: 0.55 }); const loc = cnStone(q.c, q.w * 0.92, q.h * 0.92, q.a, q.s, Object.assign({}, q, { T })); if (q.dress !== undefined) dress(q.dress, loc, R, { st, q }); });
      draw(true); cnArc({ x: m.x, y: -1 }, { x: m.x + 3, y: -116 }, 41, { amp: 9, seg: 9, few: 0.4 }); cnArc({ x: m.x - 9, y: -3 }, { x: m.x - 4, y: -88 }, 47, { amp: 9, seg: 8, w: 0, few: 0.6 }); cnArc({ x: m.x + 8, y: -2 }, { x: m.x + 7, y: -72 }, 52, { amp: 8, seg: 8, w: 0, few: 0.6 }); draw(false); return;
    }
    const B = cnPile(sets[st], st === 'seven' ? sets.lean7 : sets.lean);
    B.forEach((q, i) => { const n = B[i + 1]; if (n) { const a = { x: q.c.x + (n.c.x - q.c.x) * 0.3, y: q.c.y - q.h * 0.62 }, b = { x: n.c.x, y: n.c.y + n.h * 0.86 }; cnGap(a, b, Math.min(q.w, n.w) * 0.8, q.s + i, o.threads || 3); } });
    B.forEach((q, i) => { const loc = cnStone(q.c, q.w, q.h, q.a, q.s, Object.assign({ dn: i ? (st === 'seven' ? 0.9 : 0.66) : 0, up: i < B.length - 1 ? 0.5 : 0 }, q, { T })); if (q.dress !== undefined) dress(q.dress, loc, R, { st, q }); });
    if (o.after) o.after(B, R, st);
  });
}

// ================================================================ A. THE STACK
const CN_EYES = [[7, 2, 5, 2.4, 0.22], [23, 2.6, 3.6, 2.1, -0.28]];
cnLook('cnA', 'The Stack', CN.A, {
  idle: [[0, 0, 41, 13, 0, 3, { dress: 'base' }], [5, 5, 33, 11, -3, 12, { dress: 'rib' }], [-3, 5, 35, 12.5, 4, 25, { eyes: CN_EYES, dress: 'face', top: 0.26 }], [5, 5, 25, 10, -6, 31, { dress: 'top' }]],
  seven: [[0, 0, 41, 13, 0, 3, { dress: 'base' }], [2, 4, 33, 11, 3, 12, { dress: 'rib' }], [-5, 4, 31, 9, -5, 44], [4, 5, 26, 10, 5, 52], [-4, 5, 35, 12.5, -2, 25, { eyes: CN_EYES, dress: 'face', top: 0.26 }], [4, 4, 22, 7.5, 7, 61], [0, 5, 25, 10, 12, 31, { dress: 'top' }]],
  lean: y => Math.sin(y / 60) * 5, lean7: y => Math.sin(y / 36) * 6 + (y / 100) ** 2 * 14,
}, (d, loc, R, { st }) => {
  const sw = st === 'scat' ? -0.8 : st === 'seven' ? -0.5 : -0.12;
  if (d === 'top') { cnTuft(loc, -0.1, -0.62, 1.5, R, 4); cnMoss(loc, -0.1, [[-0.86, 15], [-0.62, 21, 3], [-0.36, 13], [-0.1, 17, 3], [0.2, 9], [0.48, 12], [0.76, 7]], R, sw); cnTuft(loc, -0.15, -0.24, 1.5, R, 9); }
  if (d === 'rib') { cnRibbon(loc, -0.48, R, -1, 25); }
  if (d === 'face') { cnCoin(loc(-0.62, 0.15), R); cnMoss(loc, 0.85, [[-0.8, 6, 1.6], [-0.3, 5, 1.6]], R, sw); }
  if (d === 'base') { cnBoot(loc(0.62, -0.86), R); cnTuft(loc, -0.62, 0.7, 0.5, R, 14); cnTuft(loc, 0.5, 0.84, 0.6, R, 17); }
});

// ================================================================ B. THE OLD MAN
const CB_EYES = [[2, -1, 4.2, 2.4, 0.24], [13.5, -1, 3, 2, -0.3]];
cnLook('cnB', 'The Old Man', CN.B, {
  idle: [[0, 0, 27, 15, 0, 7, { n: 2.6, cell: 18, top: 0.22, dress: 'base' }], [-4, 4, 33, 17, 5, 18, { n: 2.5, cell: 19, top: 0.2, dress: 'belly' }], [0, 4, 43, 15, -4, 27, { n: 2.6, cell: 19, top: 0.28, dress: 'sh' }], [15, 2, 20, 16, 6, 35, { n: 2.4, cell: 16, top: 0.22, eyes: CB_EYES, dress: 'head' }]],
  seven: [[0, 0, 27, 13, 0, 7, { n: 2.6, cell: 18, top: 0.22, dress: 'base' }], [-2, 4, 33, 14, -4, 18, { n: 2.5, cell: 19, top: 0.2, dress: 'belly' }], [3, 3, 25, 9, 6, 71, { n: 2.5 }], [-3, 3, 29, 8, -6, 82, { n: 2.5 }], [2, 3, 43, 13, 5, 27, { n: 2.6, cell: 19, top: 0.28, dress: 'sh' }], [10, 3, 17, 6.5, -5, 93, { n: 2.5 }], [14, 2, 20, 15, 12, 35, { n: 2.4, cell: 16, top: 0.22, eyes: CB_EYES, dress: 'head' }]],
  lean: y => (y / 100) ** 2 * 6, lean7: y => Math.sin(y / 40) * 5 + (y / 100) ** 2 * 12,
}, (d, loc, R, { st }) => {
  const sw = st === 'scat' ? -0.7 : st === 'seven' ? -0.4 : -0.1;
  if (d === 'head') { cnMoss(loc, 0.42, [[-0.15, 17, 2.6], [0.12, 25, 3.2], [0.4, 28, 3.4], [0.68, 20, 3], [0.9, 11, 2.2]], R, sw); cnTuft(loc, 0.4, 0.42, 1, R, 5); cnTuft(loc, -0.35, -0.68, 1.1, R, 8); cnMoss(loc, -0.55, [[-0.95, 15, 2.2], [-0.75, 19, 2.6]], R, sw); }
  if (d === 'sh') { cnTuft(loc, -0.5, -0.62, 0.8, R, 21); cnMoss(loc, -0.2, [[-0.9, 22, 2.6], [-0.72, 13, 2.2]], R, sw); cnCoin(loc(-0.28, 0.2), R); }
  if (d === 'belly') { cnRibbon(loc, 0.46, R, -1, 22); }
  if (d === 'base') { if (st !== 'scat') cnBoot(rbOff(loc(1.15, 1), 2, -3), R); cnTuft(loc, -0.4, 0.8, 0.8, R, 24); }
}, { tall: 122, hitY: 50, face: { x: 24, y: -106 } });

// ================================================================ C. THE HANGING STONES
const CC_EYES = [[0, -6, 3.2, 3.2, 0.3], [10.5, -6, 2.6, 2.8, -0.34]];
cnLook('cnC', 'The Hanging Stones', CN.C, {
  idle: [[0, 2, 38, 8, 0, 9, { n: 3.4, cell: 13, top: 0.42, dress: 'base' }], [-4, 10, 12, 19, 5, 19, { n: 3, cell: 14, top: 0.14 }], [2, 9, 34, 7.5, -5, 28, { n: 3.4, cell: 13, top: 0.42, dress: 'bar' }], [5, 9, 18, 24, 3, 37, { n: 2.7, cell: 16, top: 0.12, eyes: CC_EYES, dress: 'head' }]],
  seven: [[0, 2, 38, 8, 0, 9, { n: 3.4, cell: 13, top: 0.42, dress: 'base' }], [-3, 7, 12, 16, -6, 19, { n: 3, cell: 14, top: 0.14 }], [2, 7, 34, 7.5, 5, 28, { n: 3.4, cell: 13, top: 0.42, dress: 'bar' }], [-5, 6, 10, 11, -8, 63, { n: 3, top: 0.16 }], [3, 6, 28, 6.5, -6, 74, { n: 3.4, cell: 13, top: 0.42 }], [4, 7, 18, 22, 6, 37, { n: 2.7, cell: 16, top: 0.12, eyes: CC_EYES, dress: 'head' }], [4, 7, 20, 5.5, 12, 85, { n: 3.4, cell: 8, top: 0.42 }]],
  lean: y => Math.sin(y / 50) * 4, lean7: y => Math.sin(y / 36) * 6 + (y / 100) ** 2 * 11,
}, (d, loc, R, { st }) => {
  const sw = st === 'idle' ? -0.1 : -0.6;
  if (d === 'head') { cnTuft(loc, 0, -0.86, 1, R, 4); cnMoss(loc, -0.7, [[-0.85, 24, 2.4], [-0.6, 15, 2.2], [0.8, 18, 2.2]], R, sw); }
  if (d === 'bar') { const a = cnHang(loc(-0.82, 0.7), 15, R, sw); cnCoin(a, R); const b = cnHang(loc(0.82, 0.7), 17, R, sw); cnBoot(rbOff(b, 0, 7), R); cnRibbon(loc, 0.42, R, -1, 20); cnMoss(loc, 0.6, [[-0.5, 8, 1.8], [-0.36, 12, 2]], R, sw); }
  if (d === 'base') { cnTuft(loc, -0.5, 0.2, 0.6, R, 34); cnTuft(loc, 0.6, 0.6, 0.5, R, 37); }
}, { tall: 130, hitY: 56, face: { x: 12, y: -96 }, threads: 4 });
