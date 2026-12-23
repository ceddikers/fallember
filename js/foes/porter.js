'use strict';
// THE STAFF OF THE HARBOUR TOWN, drawn (area 4 act 2, plan 75): what all of act 2's staff share. Deep blue cloth, brass buttons, cream shirts, warm light from
// low down. Their colours, how a laid-out move (js/foes/porter-moves.js, a.tw) carries the body about, a door that stands anywhere, a room key, and the
// small sounds they have in common. Every name starts with twn. Below it: THE PORTER's body (ptr).

const TWN_R = {
  blue: ['#0a1026', '#1a2c58', '#30509a', '#6c94dc'], blueF: ['#070b1a', '#121e3c', '#203666', '#44639c'], cream: ['#8c7050', '#ccb088', '#f2e2bc', '#fffbea'], creamF: ['#5c4a3a', '#8e7858', '#b8a07c', '#dcc8a0'],
  brass: ['#4e3008', '#a86c18', '#e8ac38', '#fff2b0'], red: ['#3c0a14', '#8c1c2c', '#d03c40', '#ff9484'], redF: ['#24060e', '#58121e', '#8c2830', '#c46058'], black: ['#08080f', '#191b29', '#2e3246', '#5c6482'], blackF: ['#05050a', '#10111b', '#1e212f', '#3c4259'],
  glove: ['#7c86a8', '#bcc6de', '#eaeefa', '#ffffff'], gloveF: ['#525a78', '#8490ac', '#b0bad0', '#d4dcec'], wood: ['#1c0e08', '#4a2614', '#7c4424', '#bc7c48'], woodF: ['#120906', '#301a0e', '#54301a', '#865834'], iron: ['#0b0c12', '#282b38', '#505668', '#b0b8cc'], paper: ['#7c6440', '#c4ac7c', '#f2e4c0', '#fffcec'],
  shoe: ['#060608', '#14121a', '#2a2632', '#6c6880'], leather: ['#1c0c06', '#54280f', '#8c4c20', '#c88a4c'], white: ['#8c94ac', '#c4cadc', '#eef0f8', '#ffffff'], whiteF: ['#626a84', '#949cb4', '#c0c6d8', '#dce0ec'] };
const TWN_SHAPES = [];          // (what a hit leaves: js/foeboost.js loads after these files, so js/foes/town-hooks.js runs them)
const TWNK = {}; for (const k in TWN_R) TWNK[k] = clbRamp(TWN_R[k]);
const TWN_PAL = { b: '#a86c18', B: '#e8ac38', Y: '#fff2b0', W: '#f2e2bc', w: '#ccb088', V: '#fffbea', v: '#8c7050', k: '#0c0b12', K: '#24222e', L: '#3e3c4c', g: '#dfe8ff', G: '#ffffff', x: '#5c6482' };
const TWN_WARM = ['#fffbe8', '#ffe6a0', '#ffb848', '#e07c28', '#7c3414'], TWN_COOL = ['#ffffff', '#dfe8ff', '#94b4ec', '#4c70b8', '#1a2c58'], TWN_BRASS = ['#fffbe0', '#fff2b0', '#e8ac38', '#a86c18', '#4e3008'], TWN_CREAM = ['#ffffff', '#fffbea', '#f2e2bc', '#ccb088', '#8c7050'];
// (as an enemy's own tones for the shapes of js/foeboost.js: dark to light)
const TWN_EN = { brass: ['#3c2408', '#84500c', '#bc842c', '#e0b45c', '#f8e4a8'], blue: ['#0a1026', '#1a2c58', '#30509a', '#6c94dc', '#dfe8ff'], cream: ['#5c4830', '#94785c', '#c8ac80', '#e8d4ac', '#fff4d8'], steam: ['#5c7c98', '#94b4cc', '#c8dcec', '#ecf6ff', '#ffffff'], red: ['#2c0810', '#701820', '#b03434', '#dc7868', '#f8d0c0'], wood: ['#1c0e08', '#4a2614', '#7c4424', '#bc7c48', '#ffd8a0'], linen: ['#4c5878', '#8490b0', '#b4bcd4', '#d8dcec', '#fbfcff'], soup: ['#4c1808', '#90340c', '#c8601c', '#e8a048', '#fce0a0'] };

// ---------------------------------------------------------------- where a laid-out move puts the body
const twnPt = (P, s) => {
  let i = P.findIndex(q => s < q[0]); if (i === 0) return { x: P[0][1], g: P[0][2], z: P[0][4] || 0 }; if (i < 0) { const e = P[P.length - 1]; return { x: e[1], g: e[2], z: e[4] || 0 }; }
  const A = P[i - 1], B = P[i], k = clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1), e = B[3], m = e === 'in' ? Math.pow(k, 1.9) : e === 'out' ? 1 - Math.pow(1 - k, 2.4) : e === 'lin' ? k : e === 'walk' ? lerp(k, smooth(k), 0.4) : smooth(k);
  return { x: lerp(A[1], B[1], m), g: lerp(A[2], B[2], m), z: lerp(A[4] || 0, B[4] || 0, m) + (B[5] || 0) * 4 * k * (1 - k), walk: e === 'walk', k };
};
// one of them went down partway, so what's left is for somebody else: how far off the plan the body has to be to reach them
function twnShift(a, s) {
  const L = a.blows.filter(b => b.twFor && !b.def.far); if (!L.some(b => b.tgt && b.tgt !== b.twFor)) return { x: 0, y: 0 }; let was = { x: 0, y: 0 }, t0 = L[0].L - a.t0 - 0.7;
  for (const b of L) { const T = b.L - a.t0, n = b.tgt && b.tgt !== b.twFor ? { x: b.tgt.x - b.twFor.x, y: b.tgt.y - b.twFor.y } : { x: 0, y: 0 }; if (s < T - 0.1) { const k = smooth(clamp((s - t0) / Math.max(0.05, T - 0.1 - t0), 0, 1)); return { x: lerp(was.x, n.x, k), y: lerp(was.y, n.y, k) }; } was = n; t0 = T + 0.1; } return was;
}
// the same for a thing that comes for somebody (a door, a tap): where they are who it's for now, and it slides over if that changes
function twnFollow(b, h, d = 0.3) { let g = h, t0 = -9, from = h; return t => { const n = (b && b.tgt) || h; if (n !== g) { const k = smooth(clamp((t - t0) / d, 0, 1)); from = { x: lerp(from.x, g.x, k), y: lerp(from.y, g.y, k) }; g = n; t0 = t; } const k = smooth(clamp((t - t0) / d, 0, 1)); return { x: lerp(from.x, g.x, k), y: lerp(from.y, g.y, k) }; }; }
function twnWhere(v, a, s, w) { const U = v.u, z = w >= 0 ? a.lastL - a.t0 + (a.tw.after ? w : 0) : s, E = twnPt(a.tw.P, z), M = twnShift(a, z), H = a.tw.home || { at: 0.4, dur: 0.6 }; E.x += M.x; E.g += M.y; if (w < 0) return E; const k = clamp((w - H.at) / H.dur, 0, 1), m = smooth(k); return { x: lerp(E.x, U.x, m), g: E.g * (1 - m), z: E.z * (1 - m) + (H.hop || 0) * 4 * k * (1 - k), walk: k > 0 && k < 1 && !H.hop, home: k > 0, k }; }
function twnLift(p, v, t, a) {
  if (!a || a.actor !== v.u || !a.tw) return null; const C = jgClock(v, a, t), W = twnWhere(v, a, C.s, C.w); p.dz = (p.dz || 0) - W.g; const z = C.w >= 0 ? a.lastL - a.t0 + C.w : C.s; let f = 1; for (const q of a.tw.fl) if (z >= q[0]) f = q[1]; if ((a.tw.hid || []).some(q => z >= q[0] && z < q[1])) p.hid = 1; if (W.home) f = a.tw.home && a.tw.home.face != null && W.k < 1 ? a.tw.home.face : 1; p.fl = f; p.go = W.walk ? 1 : 0; v.twS = C.s; v.twW = C.w; return { x: W.x - v.u.x, y: -W.z };
}
// stepping along: how far it has come, in strides of n pixels (for legs that follow the ground, whichever way it's going)
function twnSteps(v, n, snd) { const D = v.twD || (v.twD = { x: v.x, y: v.y, d: 0, k: 0 }), m = Math.hypot(v.x - D.x, (v.y - D.y) * 0.6); D.x = v.x; D.y = v.y; if (m < 60) D.d += m; const k = Math.floor(D.d / n); if (k !== D.k) { D.k = k; if (snd && m > 0.4 && v.alpha > 0.5) Sfx.play(snd, 0, { i: k % 2 }); } return D.d / n; }
// a body made for the town: edgArt with the light from the floor, and its place from a.tw
// The town's lights are bright enough to wash a face out. While one of them is making a move the harbour behind goes down a little, and comes back up after
function twnDim(V) {
  const F = V.F; if (!F || !V.props || F.twnDim) return; if (!F.def || F.def.field !== 'harbourtown') { F.twnDim = 1; return; } F.twnDim = 1; let k = 0, last = null;
  V.props.unshift({ F, t0: -1, t1: 1e9, y: () => -1e6, draw(q, t) { const on = F.act && F.act.actor.side === 'enemy', dt = last == null ? 0 : clamp(t - last, 0, 0.1); last = t; k = clamp(k + (on ? dt * 3 : -dt * 1.6), 0, 1); const a = 0.12 + 0.4 * easeInOut(k), g = q.createLinearGradient(0, 60, 0, 212); g.addColorStop(0, 'rgba(12,16,52,0)'); g.addColorStop(0.45, `rgba(12,16,52,${a * 0.8})`); g.addColorStop(1, `rgba(12,16,52,${a})`); q.fillStyle = g; q.fillRect(-400, 60, 1500, 152); } });
}
function twnArt(kind, POSES, draw, o = {}) {
  const A = edgArt(kind, POSES, (p, st, d) => { if (p.hid) { prBegin(-3, -3, 3, 3); return; } draw(p, st, d); a4Lit('town', o.lit ?? 0.85); }, Object.assign({ rim: '#ffe8b8' }, o, { art: Object.assign({ stepSfx: 'twnStep' }, o.art) })), s0 = A.state;
  A.liftOf = o.lift || twnLift; A.state = function (v, p, t, a) { s0.call(this, v, p, t, a); twnDim(View); if (p.hid) { v.alpha = Math.min(v.alpha, 0.001); v.shK = 0; v.twHid = true; } else if (v.twHid) { v.shK = null; v.twHid = false; } }; return A;
}

// ---------------------------------------------------------------- things
// a room key: c the ring end, ang the way its bit points, s size; tag: 0 none, 1 a red leather tag with its number
function twnKey(c, ang, s, R = TWNK.brass, tag = 0) {
  const u = castAt(c, ang); prPart(); const N = Math.max(8, Math.round(10 * s)); for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, r = 2.6 * s; prCap(u(r + Math.cos(a) * r, Math.sin(a) * r), u(r + Math.cos(b) * r, Math.sin(b) * r), 0.75 * s, 0.75 * s, R); }
  prPart(); prCap(u(5 * s), u(14 * s), 0.9 * s, 0.9 * s, R); prPart(); prPoly([u(10.4 * s, 0), u(10.4 * s, 4 * s), u(12 * s, 4 * s), u(12 * s, 2.4 * s), u(12.8 * s, 2.4 * s), u(12.8 * s, 4.4 * s), u(14.4 * s, 4.4 * s), u(14.4 * s, 0)], R, 0.7); prLine(u(5.4 * s, -0.6 * s), u(13.6 * s, -0.6 * s), R.h, true);
  if (tag) { const q = castAt(u(1), 90); prPart(); prPoly([q(1, -2.2 * s), q(7 * s, -2.6 * s), q(8.4 * s, 0), q(7 * s, 2.6 * s), q(1, 2.2 * s)], TWNK.red, 0.8); prDot(q(4.4 * s, 0), TWNK.cream.h); prDot(q(5.4 * s, 0), TWNK.cream.h); } return u;
}
// a panelled hotel door as a picture, W by H, its bottom at 0, its left edge at 0. n: the number on it (0: none)
const TWN_DOORS = new Map(), TWN_NUM = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'] };
function twnDoorPic(W, H, n = 0, col = 'wood') {
  const k = [W, H, n, col].join(); let st = TWN_DOORS.get(k); if (st) return st; st = {}; TWN_DOORS.set(k, st); const R = TWNK[col], B = TWNK.brass, big = Math.max(1, Math.round(W / 34)); prBegin(-2, -H - 2, W + 2, 2);
  const box = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) prDot({ x, y }, f(x, y)); };
  prPart(); box(0, -H, W - 1, -1, (x, y) => { const g = hash2(x, Math.floor(y / 9), 3), e = x < big || y < -H + big ? R.h : x >= W - big || y >= -big ? R.d : null; return e || (g < 0.16 ? R.d : g > 0.9 ? R.l : x % 7 === 3 && g < 0.5 ? R.d : R.m); });
  // two sunk panels over a long one: a dark line up and left, a lit one low and right (the light's from the floor)
  const pad = Math.round(W * 0.14), mid = Math.round(-H * 0.4), P = [[pad, -H + pad, W - 1 - pad, mid - Math.round(pad * 0.5)], [pad, mid + Math.round(pad * 0.5), W - 1 - pad, -pad - 1]];
  for (const [x0, y0, x1, y1] of P) { box(x0, y0, x1, y1, (x, y) => (x < x0 + big || y < y0 + big ? R.d : x > x1 - big || y > y1 - big ? R.h : x < x0 + big * 3 || y < y0 + big * 3 || x > x1 - big * 3 || y > y1 - big * 3 ? R.l : hash2(x, Math.floor(y / 7), 5) < 0.2 ? R.d : R.m)); }
  // a brass handle, a kick plate, the number
  const hx = Math.round(W * 0.87), hy = Math.round(-H * 0.45); prPart(); prEll({ x: hx, y: hy }, 1.9 * big, 1.9 * big, B); prDot({ x: hx - 1, y: hy - 1 }, B.h); prPart(); prCap({ x: hx, y: hy + 3 * big }, { x: hx, y: hy + 6 * big }, 0.9 * big, 0.7 * big, B);
  box(Math.round(W * 0.12), -Math.round(H * 0.07) - big, W - 1 - Math.round(W * 0.12), -big * 2, (x, y) => (y === -Math.round(H * 0.07) - big ? B.h : (x + y) % 9 === 0 ? B.h : B.l));
  if (n) { const S = String(n), s = Math.max(1, Math.round(W / 26)), w = S.length * 4 * s - s, x0 = Math.round(W / 2 - w / 2), y0 = Math.round(-H * 0.7); prPart(); box(x0 - 2 * s, y0 - 2 * s, x0 + w + 2 * s - 1, y0 + 7 * s - 1, (x, y) => (y === y0 - 2 * s ? B.h : y === y0 + 7 * s - 1 ? B.d : B.l)); [...S].forEach((c, i) => TWN_NUM[c].forEach((r, j) => [...r].forEach((d, q) => { if (d === '1') for (let a = 0; a < s; a++) for (let b = 0; b < s; b++) prDot({ x: x0 + i * 4 * s + q * s + a, y: y0 + j * s + b }, TWNK.black.d); }))); }
  sprKeep(st, false, null, '#ffffff'); st.W = W; st.H = H; return st;
}
const twnPic = (q, st, x, y) => { q.imageSmoothingEnabled = false; q.drawImage(st.c, 0, 0, st.w, st.h, Math.round(x) + st.ox, Math.round(y) + st.oy, st.w, st.h); };
const twnBox = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
// the leaf of a door swung open by o (0 shut .. 1 flat out toward us), hinged at x (h 1: opens to the right of the hinge, -1 the left)
function twnLeaf(q, pic, x, y, o, h = 1) {
  const W = pic.W, H = pic.H, a = o * 1.62, w = Math.max(2, Math.abs(Math.cos(a)) * W), side = Math.cos(a) < 0 ? -h : h, near = Math.sin(a) * 0.16; q.imageSmoothingEnabled = false; const s0 = q.globalAlpha;
  for (let i = 0; i < w; i++) { const u = (i + 0.5) / w, sx = clamp(Math.floor((h > 0 ? u : 1 - u) * W), 0, W - 1), g = 1 + near * u, X = Math.round(x + side * i - (side < 0 ? 1 : 0)); q.drawImage(pic.c, sx - pic.ox - 0, -H - pic.oy, 1, H, X, Math.round(y - H - (g - 1) * H * 0.62), 1, Math.round(H * g)); if (o > 0.05) { q.globalAlpha = s0 * 0.42 * Math.min(1, o * 1.4) * (side === h ? 1 : 0.5); q.fillStyle = '#0a0a1c'; q.fillRect(X, Math.round(y - H - (g - 1) * H * 0.62), 1, Math.round(H * g)); q.globalAlpha = s0; } }
  // its edge, thick and lit
  const ex = Math.round(x + side * w), gh = Math.round(H * (1 + near)); if (o > 0.1) { twnBox(q, ex - (side < 0 ? 1 : 0), y - H - near * H * 0.62, 2, gh, TWN_R.wood[3]); twnBox(q, ex - (side < 0 ? 1 : 0), y - H - near * H * 0.62, 1, gh, TWN_WARM[2]); }
}
// the frame it hangs in, what is on the other side (warm light, brightest low down), and the light it lets out over the floor
function twnFrame(q, x, y, W, H, o, lit, t, k = 1) {
  const S = Math.max(2, Math.round(W / 11)), F = TWN_R.woodF; twnBox(q, x - W / 2 - S, y - H - S, W + S * 2, H + S, F[1]); twnBox(q, x - W / 2 - S, y - H - S, 1, H + S, F[3]); twnBox(q, x - W / 2 - S, y - H - S, W + S * 2, 1, F[3]); twnBox(q, x + W / 2 + S - 1, y - H - S + 1, 1, H + S - 1, F[0]); twnBox(q, x - W / 2 - S - 2, y - H - S - 2, W + S * 2 + 4, 2, F[2]); twnBox(q, x - W / 2 - S - 2, y - H - S - 2, W + S * 2 + 4, 1, TWN_R.brass[2]);
  if (o > 0.01) { const x0 = Math.round(x - W / 2), n = Math.round(H); for (let j = 0; j < n; j++) { const u = j / n; q.fillStyle = TWN_WARM[u < 0.1 ? 4 : u < 0.36 ? 3 : u < 0.7 ? 2 : 1]; q.fillRect(x0, Math.round(y - H + j), W, 1); if (u > 0.05 && u < 0.95) { q.fillStyle = TWN_WARM[u < 0.22 ? 4 : u < 0.52 ? 3 : u < 0.84 ? 2 : 1]; for (let i = (j % 2); i < W; i += 2) if (bayer(x0 + i, j) < ((u * 6) % 1) * 0.8) q.fillRect(x0 + i, Math.round(y - H + j), 1, 1); } } const s = Math.round(4 * (1 - o)); if (s > 0) { q.fillStyle = TWN_WARM[4]; q.fillRect(x0, Math.round(y - H), s, n); } }
  const L = Math.max(o, lit * 0.55); if (L > 0.02) { const s0 = q.globalAlpha, n = Math.round((o > 0.01 ? 26 : 10) * k); for (let j = 0; j < n; j++) { const u = j / n, w = W * (o > 0.01 ? 1 + u * 1.1 : 0.9 + u * 0.6), c = u < 0.25 ? 1 : u < 0.6 ? 2 : 3; q.globalAlpha = s0 * L * (1 - u) * 0.75; q.fillStyle = TWN_WARM[c]; for (let i = -Math.round(w / 2); i < w / 2; i++) if (bayer(Math.round(x + i), Math.round(y + j)) > u * 0.95) q.fillRect(Math.round(x + i), Math.round(y + j), 1, 1); } q.globalAlpha = s0; }
}
// a door that comes up out of the floor, opens, shuts and goes down again. D: { x, y, W, H, n, col, h, t0, t1, open: [[t, 0..1]...], lit: [[t, 0..1]...] }
const twnKeyed = (L, t) => { if (!L || !L.length) return 0; if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const A = L[i - 1], B = L[i], k = (t - A[0]) / Math.max(1e-6, B[0] - A[0]); return lerp(A[1], B[1], B[2] === 'in' ? k * k : B[2] === 'out' ? 1 - (1 - k) * (1 - k) : smooth(k)); } return L[L.length - 1][1]; };
function twnDoor(D) {
  const V = View, F = V.F; if (!V.props) V.props = []; const W = D.W || 34, H = D.H || 86, pic = twnDoorPic(W, H, D.n || 0, D.col || 'wood'), h = D.h || 1, up = t => Math.min(easeOut(clamp((t - D.t0) / 0.2, 0, 1)) + 0.05 * Math.sin(clamp((t - D.t0 - 0.12) / 0.16, 0, 1) * Math.PI), 1 - easeIn(clamp((t - D.t1 + 0.22) / 0.22, 0, 1))), at = t => (typeof D.y === 'function' ? D.y(t) : D.y), X = t => (typeof D.x === 'function' ? D.x(t) : D.x);
  const clip = (q, t, fn) => { const k = up(t); if (k <= 0) return; const y = at(t); q.save(); q.beginPath(); q.rect(X(t) - W * 2.4, y - H * 1.4, W * 4.8, H * 1.4 + (k > 0.98 ? 40 : 0)); q.clip(); fn(y + (1 - k) * (H + 8)); q.restore(); };
  V.props.push({ F, t0: D.t0, t1: D.t1, y: t => at(t) - 1, draw(q, t) { const o = twnKeyed(D.open, t), l = twnKeyed(D.lit, t); clip(q, t, y => { twnFrame(q, X(t), y, W, H, o, l, t); if (D.mid) D.mid(q, t, X(t), y); if (o > 0.62 && !(D.over && o > 0.9)) twnLeaf(q, pic, X(t) - h * W / 2, y, o, h); }); } }); if (D.over) V.props.push({ F, t0: D.t0, t1: D.t1, y: () => D.over, draw(q, t) { const o = twnKeyed(D.open, t); if (o > 0.9) twnLeaf(q, pic, X(t) - h * W / 2, at(t), o, h); } });          // (over: past flat out it comes round in front of whoever stands there)
  V.props.push({ F, t0: D.t0, t1: D.t1, y: t => at(t) + 1.5, draw(q, t) { const o = twnKeyed(D.open, t), l = twnKeyed(D.lit, t); if (o <= 0.62) clip(q, t, y => { twnLeaf(q, pic, X(t) - h * W / 2, y, o, h); if (o < 0.05 && l > 0) { twnBox(q, X(t) - W / 2 + 1, y - 1, W - 2, 1, TWN_WARM[1]); twnBox(q, X(t) - W / 2 + 2, y - 2, W - 4, 1, TWN_WARM[2]); } }); } });
  Fx.dust({ x: X(D.t0) - W / 2, y: at(D.t0), dir: -1, n: 5, t0: D.t0 }); Fx.dust({ x: X(D.t0) + W / 2, y: at(D.t0), dir: 1, n: 5, t0: D.t0 }); if (!D.hush) Sfx.play('twnDoorUp', Math.max(0, D.t0 - F.t), { k: 34 / W }); return D;
}
// a square of light with a way through it, flat in the floor or up over the stage. r 0..1 how far open
function twnHatch(q, x, y, W, o, up) {
  if (o <= 0) return; const n = Math.round(W * 0.34), S = 2; for (let j = -S; j <= n + S; j++) { const u = clamp(j / n, 0, 1), w = W * lerp(0.82, 1, up ? 1 - u : u) + (S * 2); q.fillStyle = TWN_R.woodF[j < 0 || j > n ? 3 : 1]; q.fillRect(Math.round(x - w / 2), Math.round(y - n / 2 + j), Math.round(w), 1); }
  for (let j = 0; j <= n; j++) { const u = j / n, w = W * lerp(0.82, 1, up ? 1 - u : u) * o; q.fillStyle = up ? TWN_WARM[u > 0.6 ? 0 : u > 0.3 ? 1 : 2] : TWN_WARM[u < 0.24 ? 4 : u < 0.5 ? 3 : u < 0.8 ? 2 : 1]; q.fillRect(Math.round(x - w / 2), Math.round(y - n / 2 + j), Math.round(w), 1); }
}
Object.assign(SOUNDS, {
  twnStep(S, t, o = {}) { const k = o.i ? 0.9 : 1.05; S.burst(t, { dur: 0.018, f: 1500 * k, q: 2.2, gain: 0.07 }); S.thump(t, { f0: 210 * k, f1: 96, dur: 0.05, gain: 0.1 }); },
  twnDoorUp(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.2, { filter: 'bandpass', f0: 240 * k, f1: 620 * k, q: 1, gain: 0.2, attack: 0.02 }); S.thump(t + 0.17, { f0: 130 * k, f1: 48, dur: 0.16, gain: 0.34 }); S.burst(t + 0.18, { dur: 0.03, f: 900 * k, q: 3, gain: 0.14 }); },
  twnOpen(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.02, f: 1900 * k, q: 4, gain: 0.16 }); S.swish(t + 0.02, { dur: 0.2, f0: 240 * k, fp: 760 * k, f1: 300, q: 0.9, gain: 0.16, peak: 0.6 }); },
  twnSlam(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 150 * k, f1: 44, dur: 0.22, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 620 * k, q: 1.8, gain: 0.3 }); S.burst(t + 0.05, { dur: 0.02, f: 2300, q: 5, gain: 0.08 }); },
  twnKeys(S, t, o = {}) { const n = o.n || 6, k = o.k || 1, g = o.g || 1; for (let i = 0; i < n; i++) S.ring(t + i * 0.026 + 0.01 * Math.random(), { f: (2100 + 1700 * Math.random()) * k, dur: 0.12, gain: 0.022 * g, parts: [1, 2.7] }); },
  twnDing(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.ring(t, { f: 1318 * k, dur: 1.5, gain: 0.12 * g, parts: [1, 2.02, 3.01, 4.8] }); S.burst(t, { dur: 0.008, f: 4200, q: 1.4, gain: 0.14 * g }); },
  twnCloth(S, t, o = {}) { const k = o.k || 1; S.noise(t, 0.16, { filter: 'bandpass', f0: 1200 * k, f1: 2300 * k, q: 0.7, gain: 0.09, attack: 0.02 }); },
  twnCrack(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.012, f: 3800 * k, q: 0.8, gain: 0.42 * g }); S.noise(t, 0.09, { filter: 'highpass', f0: 2400 * k, f1: 900, q: 0.7, gain: 0.26 * g, attack: 0.001 }); S.thump(t, { f0: 260 * k, f1: 80, dur: 0.08, gain: 0.26 * g }); },
});

// ================================================================================================================================
// THE PORTER's body (moves: porter-moves.js; effects: porter-fx.js). A small round man in a coat that stopped fitting years ago, and on his back a pile of
// other people's luggage twice as tall as he is: a trunk, a suitcase, a carpet bag with somebody's stuffed fish through it, a smaller case, a birdcage. The
// pile has a mind of its own: it's a spring, and it's always a beat behind him.
//
// Pose channels over cast.js's (x+ toward the party):
//   pk pc   which way the pile leans at the bottom (0 straight up, 90 flat out over them), and how much more each bag leans than the one under it
//   py      the pile up off his back (thrown up, or set down)      pn  how many bags are on it      nt  the trunk's out from under it
//   hx? no: ho  a hatbox in his near hand (1 plain, 2 the one that rattles)      ch  the charm is on top      cp  his cap lifted off (px)      hp  sitting in a heap of it, how many have landed

const PTRK = clbPerson({ cloth: TWN_R.blue, clothF: TWN_R.blueF, red: ['#4c0c18', '#a42434', '#e4504c', '#ffa490'], skin: ['#7a3c30', '#cc8064', '#f0b48c', '#ffe0bc'], dims: { hip: 13, sh: 14, thigh: 6.2, shin: 7, headUp: 32.5, arm: 10.4, step: 9, lift: 5, bob: 2.4 }, pal: Object.assign({ h: '#5c3418', H: '#a86430', J: '#d89850', n: '#e08070', N: '#ff9c84' }, TWN_PAL), ramps: Object.assign({ skinF: ['#4c2620', '#90563f', '#b88262', '#d8ac88'], rope: ['#3c2410', '#7c5828', '#b8904c', '#f0d08c'], coat: ['#14224a', '#28468c', '#4470c4', '#88b0ec'], teal: ['#06201e', '#14544c', '#2c9080', '#84dcc4'], plum: ['#240a22', '#5c205c', '#9c4494', '#e498d4'], tan: ['#3c2008', '#8c5420', '#cc8c40', '#f8d48c'], fish: ['#0c2430', '#2c6474', '#64a8a8', '#c8f0d8'] }, TWN_R) });
PTRK.head = clbHead([
  '......rRRRRRRRRr........',
  '.....rRQQQRRRRRRr.......',
  '.....rRQRRRRBYYBRr......',
  '.....rRRRRRRBYYBRr......',
  '.....qrrrrrrrBBrrq......',
  '.....kKKKKKKKKKKKKkkk...',
  '....hHhaSSSSSSSSSs......',
  '...hHJHsSHHHSSSHHHs.....',
  '...hHHasSSSSSSSSSSs.....',
  '...asassSSkkSSSkkSNNn...',
  '...aTsaSSSkkSSSkkNNNNn..',
  '...assanNnSSSSSSSNNNnn..',
  '....hHaNNNSSSSSSSsnnn...',
  '....hHHsnSSSSSSSNNs.....',
  '.....hHHsSSSSSSSSss.....',
  '.....ahhasSSSSSSss......',
  '......aassSSSSSs........',
  '......VWaaaaaaWV........',
  '.......wVVVVVVw.........']);
const PTR_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 6, fb: -5, lean: 5, tip: 0, drop: 1, rHx: 10, rHy: -23, lHx: 15, lHy: -46, pk: 0, pc: 0, py: 0, pn: 5, nt: 0, ho: 0, ch: 0, cp: 0, hp: 0, op: 0, go: 0, gait: 0, sw: 0, ffy: 0, fby: 0, jy: 0, roll: 0, piv: 20, tm: 0, lf: 0, hid: 0, ey: 0 });
const PTR_POSES = (function () {
  const b = (o, from = PTR_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle; P.homeW = b({ go: 1, lean: 8, pk: 3, drop: 2 });
  // ---- I'll Take That: walks up, bows (it nearly goes over his head), and has it off you
  P.tkGo = b({ go: 1, lean: 9, pk: 6, drop: 1, rHx: 9, rHy: -23, lHx: 15, lHy: -46 }); P.tkBow = b({ ff: 8, fb: -6, drop: 4, lean: 15, tip: 26, pk: 22, pc: 3, rHx: 17, rHy: -18, lHx: 14, lHy: -36, op: 1, cp: 0 }); P.tkBack = b({ ff: 6, fb: -9, drop: 3, lean: -7, tip: -8, pk: -13, pc: -2, rHx: -11, rHy: -27, lHx: 11, lHy: -40, op: 1 });
  P.tkPluck = b({ ff: 14, fb: -10, drop: 5, lean: 17, tip: 10, pk: 17, pc: 3, rHx: 31, rHy: -28, lHx: 13, lHy: -36, op: 1, lf: 1 }); P.tkPluckF = b({ ff: 11, lean: 5, tip: -4, pk: 4, rHx: 13, rHy: -41, op: 0 }, P.tkPluck); P.tkToss = b({ ff: 8, fb: -8, drop: -2, lean: -2, tip: -22, pk: -4, rHx: 6, rHy: -46, op: 1, lHx: 13, lHy: -36 }); P.tkLook = b({ drop: 1, tip: -26, lean: 0, rHx: 13, rHy: -26 }, P.tkToss); P.tkGot = b({ drop: 6, lean: 8, tip: 6, pk: 5, py: 1, rHx: 12, rHy: -24, ff: 8, fb: -8 });
  // ---- Mind Your Backs: belly first
  P.rnSet = b({ drop: 6, lean: -4, tip: 4, ff: 9, fb: -10, pk: -8, pc: -1, rHx: -6, rHy: -20, lHx: 15, lHy: -45 }); P.rnSetB = b({ go: 1, lean: -9, tip: -4, pk: -15, pc: -2, drop: 3 }); P.rnLag = b({ go: 1, drop: 3, lean: 19, tip: -4, pk: -26, pc: -3.6, rHx: -9, rHy: -22, lHx: 18, lHy: -45 }); P.rnBump = b({ drop: 5, lean: 13, tip: -14, ff: 13, fb: -13, pk: -8, pc: -1, rHx: -13, rHy: -26, lHx: 13, lHy: -45 }); P.rnBumpF = b({ drop: 1, lean: -3, tip: 12, pk: 27, pc: 4.4, ff: 9, fb: -11, py: 2, rHx: -2, rHy: -18 }, P.rnBump); P.rnSkid = b({ go: 1, drop: 7, lean: -10, tip: 6, pk: 24, pc: 4, rHx: -10, rHy: -30 }); P.rnPant = b({ drop: 6, lean: 8, tip: 20, pk: 2, pc: 0.5, ff: 8, fb: -8 });
  // ---- Hatboxes: a hop, and one comes off the top
  P.htDip = b({ drop: 7, lean: 6, tip: 6, pk: 4, py: 0, ff: 9, fb: -8, rHx: 12, rHy: -24 }); P.htHop = b({ drop: -3, lean: -1, tip: -20, pk: -5, py: 5, ff: 6, fb: -5, ffy: 2, fby: 2, rHx: 9, rHy: -46, op: 1 }); P.htBack = b({ drop: 4, lean: -9, tip: -4, pk: -11, pc: -1.6, ff: 9, fb: -12, rHx: -15, rHy: -32, ho: 1, lHx: 15, lHy: -37 }); P.htBackJ = b({ ho: 2 }, P.htBack); P.htFling = b({ drop: 5, lean: 15, tip: 2, pk: 13, pc: 2.4, ff: 14, fb: -12, rHx: 26, rHy: -36, ho: 0, op: 1 }); P.htFlingF = b({ drop: 3, lean: 11, pk: 18, pc: 3, rHx: 19, rHy: -18 }, P.htFling);
  // ---- This One's Heavy: out from the bottom of the pile, and a kick like a mule's
  P.trSquat = b({ drop: 9, lean: 8, tip: 12, pk: 5, ff: 10, fb: -9, rHx: 13, rHy: -24, lHx: 17, lHy: -24, lf: 1 }); P.trLift = b({ drop: -1, lean: -6, tip: -12, py: 15, ff: 9, fb: -8, rHx: 15, rHy: -43, lHx: 18, lHy: -42, lf: 1 }); P.trDown = b({ nt: 1, drop: 9, lean: 13, tip: 18, pk: 9, pc: 1.4, ff: 9, fb: -10, rHx: 21, rHy: -15, lHx: 24, lHy: -16, lf: 1 });
  P.trTurn = b({ nt: 1, drop: 1, lean: 4, tip: 0, pk: 3, rHx: 11, rHy: -23, lHx: 14, lHy: -44 }); P.trSpit = b({ nt: 1, drop: 3, lean: 6, tip: 14, rHx: 14, rHy: -31, lHx: 15, lHy: -30, lf: 1 }); P.trCoil = b({ nt: 1, drop: 7, lean: 11, tip: 8, pk: 8, ff: 7, fb: 3, fby: 7, rHx: 12, rHy: -28, lHx: 15, lHy: -30, piv: 14 }); P.trCoilB = b({ drop: 8, lean: 14, fb: 6, fby: 10, pk: 12, pc: 1 }, P.trCoil);
  P.trKick = b({ nt: 1, drop: 1, lean: 19, tip: 14, pk: 25, pc: 4, ff: 5, fb: -27, fby: 11, rHx: 17, rHy: -24, lHx: 20, lHy: -26, lf: 1 }); P.trKickF = b({ fb: -21, fby: 6, pk: 30, pc: 5, lean: 16 }, P.trKick); P.trStag = b({ nt: 1, go: 1, drop: 4, lean: -4, tip: -10, pk: -15, pc: -2, rHx: -11, rHy: -30, lHx: 13, lHy: -45 }); P.trPull = b({ nt: 1, drop: 4, lean: 6, tip: 4, pk: 4, rHx: 20, rHy: -23, lHx: 22, lHy: -26, lf: 1, op: 1 }); P.trPullB = b({ nt: 1, drop: 8, lean: -9, tip: -8, pk: -8, ff: 11, fb: -7, rHx: 6, rHy: -23, lHx: 9, lHy: -25, lf: 1 }); P.trCatch = b({ nt: 1, drop: 7, lean: 10, tip: 12, pk: 6, py: 14, rHx: 16, rHy: -17, lHx: 19, lHy: -18, lf: 1 });
  // ---- Top Heavy: his arms up under it, and his feet do what they can
  P.tpGo = b({ go: 1, lean: 8, pk: 9, pc: 1, drop: 2 }); const TP = { rHx: 7, rHy: -47, lHx: 15, lHy: -46, lf: 0 }; P.tpOverA = b({ ...TP, go: 0, drop: 4, lean: 12, tip: -14, pk: 24, pc: 5, ff: 11, fb: -8 }); P.tpBackA = b({ ...TP, drop: 3, lean: -8, tip: 10, pk: -19, pc: -4.4, ff: 8, fb: -13 }); P.tpOverB = b({ ...TP, drop: 5, lean: 15, tip: -18, pk: 33, pc: 7.5, ff: 14, fb: -7, fby: 3 }); P.tpBackB = b({ ...TP, drop: 5, lean: -13, tip: 14, pk: -27, pc: -5.6, ff: 5, fb: -16, ffy: 5 });
  P.tpFall = b({ drop: -7, lean: 20, tip: 6, pk: 74, pc: 6.5, ff: 1, fb: -7, ffy: 7, fby: 10, rHx: 19, rHy: -34, lHx: 21, lHy: -38, lf: 1 }); P.tpFallF = b({ pk: 79, pc: 7.5, drop: -5, ff: 3, fb: -10, ffy: 5, fby: 9 }, P.tpFall); P.tpHaul = b({ drop: 9, lean: -12, tip: -6, pk: 48, pc: 1, ff: 13, fb: -11, rHx: 9, rHy: -34, lHx: 11, lHy: -38 }); P.tpUp = b({ drop: 5, lean: -3, tip: 6, pk: -7, pc: -1, ff: 9, fb: -9, rHx: 11, rHy: -24 });
  P.guard = b({ drop: 5, lean: -4, tip: 8, pk: -5, ff: 9, fb: -9, rHx: 15, rHy: -31, lHx: 17, lHy: -34, lf: 1 }); P.daze = b({ pn: 0, drop: 11, lean: -3, tip: 10, ff: 17, fb: 12, rHx: -12, rHy: -9, lHx: 13, lHy: -10 });
  P.arOff = b({ hid: 1 }); P.arL = b({ go: 1, lean: 14, tip: -10, pk: 30, pc: 6 }); P.arR = b({ go: 1, lean: -9, tip: 8, pk: -24, pc: -5 }); P.arS = b({ drop: 7, lean: 2, pk: 8, pc: 1, ff: 11, fb: -10 }); P.arCap = b({ cp: 7, rHx: 25, rHy: -36, tip: 20, lean: 11, pk: 6, drop: 3 });
  P.flUnder = b({ ff: 9, fb: -9, drop: 3, lean: 1, tip: -30, pn: 0, rHx: 15, rHy: -46, lHx: -10, lHy: -47, op: 1 }); P.flRunA = b({ go: 1, lean: 9 }, P.flUnder); P.flRunB = b({ go: 1, lean: -8 }, P.flUnder); P.flSit = b({ lean: -2, tip: 8, hp: 0 }, P.daze); return P;
})();

// ---------------------------------------------------------------- the bags. Each stands on c, its up turned by an (0 upright, + over toward the party). i: 0 the trunk .. 4 the birdcage
const PTR_S = 1.2, PTR_H = [16, 12, 12, 10, 19].map(n => n * 1.2);
function ptrBag(i, c, an, R, o = {}) {
  const u0 = castAt(c, an), u = (x, y) => u0(x * PTR_S, y * PTR_S), L = (a, b, e, l) => prLine(u(...a), u(...b), e, l !== false);
  if (i === 0) {
    prPart(); prPoly([u(-17, -0.4), u(-17, -15), u(-14, -16.4), u(14, -16.4), u(17, -15), u(17, -0.4)], R.leather, 0.92); for (const y of [-14, -11]) L([-15.6, y], [15.6, y], R.leather.l); L([-17, -10], [17, -10], R.leather.d); L([-16, -9], [16, -9], R.leather.h);
    for (const x of [-9, 7]) { prPart(); prPoly([u(x, -16.6), u(x + 3, -16.6), u(x + 3, -0.4), u(x, -0.4)], R.wood, 0.9); L([x + 0.6, -16], [x + 0.6, -1], R.wood.h); } for (const [x, y, s] of [[-17, -16.4, 1], [17, -16.4, -1], [-17, -0.4, 1], [17, -0.4, -1]]) { const d = y < -9 ? 1 : -1; prPart(); prPoly([u(x, y), u(x + s * 5, y), u(x, y + d * 5)], R.brass, 0.9); prDot(u(x + s * 1.2, y + d * 1.4), R.brass.h); }
    prPart(); prPoly([u(-2.4, -12), u(2.4, -12), u(2.4, -6.6), u(-2.4, -6.6)], R.brass, 0.95); prDot(u(0, -9), R.brass.d); prDot(u(0, -8), R.brass.d); prPart(); prPoly([u(10.6, -7.4), u(15.4, -8), u(15.8, -3.4), u(11, -2.8)], R.paper, 0.7); L([11.6, -5.6], [14.8, -6], R.red.m); L([11.8, -4.2], [14.6, -4.6], R.red.m);
  } else if (i === 1) {
    prPart(); prPoly([u(-14, -1), u(-13, 0), u(13, 0), u(14, -1), u(14, -11), u(13, -12), u(-13, -12), u(-14, -11)], R.teal, 0.92); L([-13, -11], [12, -11], R.teal.h); L([-14, -6.4], [14, -6.4], R.teal.d); for (const x of [-9.4, 6.4]) { prPart(); prPoly([u(x, -12.2), u(x + 3, -12.2), u(x + 3, 0), u(x, 0)], R.tan, 0.85); prDot(u(x + 1.4, -6.4), R.brass.h); prDot(u(x + 1.4, -5.4), R.brass.l); }
    prPart(); prEll(u(-2, -8), 3, 2.6, R.cream); prDot(u(-2.6, -8.4), R.red.l); prDot(u(-1.4, -7.4), R.red.l); prPart(); prPoly([u(0.8, -5), u(5, -5.6), u(5.4, -2), u(1, -1.6)], R.paper, 0.7); L([1.6, -3.4], [4.6, -3.8], R.blue.l);
  } else if (i === 2) {
    // a carpet bag, and somebody's stuffed fish through its handles
    prPart(); prPoly([u(-12, -0.4), u(-12.6, -5), u(-10, -10), u(10, -10), u(12.6, -5), u(12, -0.4)], R.plum, 1); for (let k = -10; k <= 9; k += 5) { L([k, -8.4], [k + 2.4, -5], R.plum.h); L([k + 2.4, -5], [k, -1.6], R.plum.h); prDot(u(k + 5 - 0.2, -5), R.brass.l); } L([-10, -10], [10, -10], R.brass.l); L([-10, -9], [10, -9], R.plum.d);
    if (o.fish !== 0) { const f0 = castAt(u(3, -8.6), an - 10 + (o.flop || 0)), f = (x, y) => f0(x * 1.25, y * 1.15); prPart(); prPoly([f(-15, 0), f(-22, -5), f(-20, 0), f(-22, 5)], R.fish, 0.85); prPart(); prPoly([f(-16, 0), f(-8, -4), f(4, -5), f(13, -2.6), f(16, 0.4), f(12, 3.2), f(3, 4.2), f(-8, 3)], R.fish, 0.95); prPart(); prPoly([f(-3, -4.6), f(3, -8), f(6, -4.4)], R.fish, 0.8); for (const k of [-8, -4, 0, 4]) { prDot(f(k, -1), R.fish.h); prDot(f(k + 2, 1.4), R.fish.d); } prPart(); prEll(f(11, -0.8), 1.7, 1.7, R.cream); prDot(f(11.4, -0.8), R.black.d); prLine(f(8, -3.4), f(7.6, 3), R.fish.d); }
    prPart(); prChain([u(-5, -9.4), u(-4, -13), u(4, -13), u(5, -9.4)], [1, 1, 1, 1], R.tan);
  } else if (i === 3) {
    prPart(); prPoly([u(-10.6, 0), u(10.6, 0), u(10.6, -10), u(-10.6, -10)], R.tan, 0.9); L([-10, -9.2], [10, -9.2], R.tan.h); L([-10.6, -5], [10.6, -5], R.tan.d); for (const x of [-10.6, 10.6]) for (const y of [0, -10]) { prPart(); prEll(u(x * 0.93, y ? -9 : -1), 1.7, 1.7, R.brass); } prPart(); prPoly([u(-6, -8), u(-1.4, -8.4), u(-1.2, -4), u(-5.8, -3.6)], R.red, 0.7); prDot(u(-3.6, -6), R.cream.h); prPart(); prPoly([u(2, -7), u(6.4, -6.6), u(6, -2), u(1.8, -2.4)], R.blue, 0.7); L([2.6, -4.6], [5.6, -4.2], R.cream.h); prPart(); prCap(u(-3, -10.6), u(3, -10.6), 0.9, 0.9, R.leather);
  } else {
    // a birdcage. There's a small yellow bird in it who has seen all this before
    const S = R.brass; prPart(); prPoly([u(-7.4, 0), u(7.4, 0), u(7, -2.4), u(-7, -2.4)], S, 0.95); if (o.bird !== 0) { const h = o.hop || 0; prPart(); prEll(u(-0.6, -6 - h), 2.7, 2.4, R.canary); prPart(); prEll(u(1.6, -8.4 - h), 1.8, 1.7, R.canary); prDot(u(2.2, -8.8 - h), R.black.d); prDot(u(3.8, -8.2 - h), R.brass.m); L([-3, -5.6 - h], [-5, -4.4 - h], R.canary.d); }
    for (const k of [-1, -0.5, 0, 0.5, 1]) { const P = [u(k * 7, -2), u(k * 7, -11), u(k * 5.6, -14.6), u(k * 2, -17)]; for (let j = 1; j < 4; j++) prLine(P[j - 1], P[j], k === -1 ? S.d : k < 0.4 ? S.l : S.h); } L([-7, -10], [7, -10], S.m); prPart(); prEll(u(0, -17), 2.2, 1.2, S); prPart(); for (let a = 0; a < 6; a++) { const A = a / 6 * TAU, B = (a + 1) / 6 * TAU; prLine(u(Math.cos(A) * 1.9, -19.6 + Math.sin(A) * 1.9), u(Math.cos(B) * 1.9, -19.6 + Math.sin(B) * 1.9), S.h); }
  }
}
PTRK.R = null;
// the hatbox: round, seen a little from above. col 0 cream and red, 1 blue and cream, 2 the one with something in it (red and black)
function ptrHatbox(c, an, R, col = 0, sh = 0) {
  const u = castAt(clbOff(c, sh, 0), an), A = [R.red, R.blue, R.plum][col], B = R.cream; prPart(); prPoly([u(-8, -7), u(8, -7), u(7.6, 5), u(4, 7), u(-4, 7), u(-7.6, 5)], B, 1); for (const x of [-6, -2, 2, 6]) prLine(u(x, -5), u(x * 0.94, 6 - Math.abs(x) * 0.18), A.m, true); for (const x of [-5.2, -1.2, 2.8, 6.8]) prLine(u(x, -5), u(x * 0.94, 6 - Math.abs(x) * 0.18), A.l, true);
  prPart(); prPoly([u(-9, -8), u(-6, -10.4), u(6, -10.4), u(9, -8), u(9, -5), u(-9, -5)], A, 0.95); prLine(u(-8, -5.6), u(8, -5.6), A.d, true); prLine(u(-7, -9), u(6, -9.6), A.h, true); prPart(); prPoly([u(0, -10), u(-5, -14), u(-5.6, -10.6)], B, 0.9); prPart(); prPoly([u(0, -10), u(5, -14), u(5.6, -10.6)], B, 0.9); prPart(); prEll(u(0, -10.4), 1.4, 1.3, A);
}
// where each bag of the pile stands, from the bottom: [centre of its foot, its turn]; the last entry is the top of it all
function ptrPile(p, G) { const n = Math.round(p.pn), out = []; let c = { x: G.lean * 0.86 - 7, y: G.hipY - 14 + 2.5 - (G.air || 0) - p.py }, a = p.pk, k0 = 0; for (let i = 0; i < 5; i++) { if (i >= n) break; if (i === 0 && p.nt > 0.5) { continue; } out.push([i, c, a]); const u = castAt(c, a); c = u(p.pc * 0.12, -PTR_H[i] - p.py * 0.16); a += p.pc + (p.pw || 0) * (1 + i * 0.5); } out.top = [c, a]; return out; }
const ptrRig = p => { const G = clbRig(PTRK, p); G.pile = ptrPile(p, G); G.top = G.pile.top[0]; G.end = G.top; const L = G.pile[G.pile.length - 1]; G.far = G.pile.length > 1 ? G.pile[G.pile.length - 2][1] : G.hand; return G; };
// where the bags lie when it has all come down: [x, y, turn, in front of him]
const PTR_HEAP = [[-23, 1, -7, 0], [22, 3, 9, 1], [-13, -14, 14, 0], [-30, 4, -80, 1], [3, -44, -9, 1]];
const ptrPaint = p => {
  if (!PTRK.R || !PTRK.R.canary) castRamps(PTRK); const ch = castRamps(PTRK), R = PTRK.R; if (!R.canary) R.canary = clbRamp(['#7c4c08', '#d89c18', '#ffdc48', '#fffcc0']);
  const G = ptrRig(p), H = G.hand, HL = G.handL, lx = G.lean, hy = G.hipY, X = (k, x) => x + lx * k; prBegin(-112, -152, 128, 40);
  const arm = (s, e, h, A, B, r) => { prPart(); prCap(s, e, 3.7 * r, 3.3 * r, A); prPart(); prCap(e, clbMix(e, h, 0.8), 3.2 * r, 2.7 * r, A); prPart(); prCap(clbMix(e, h, 0.76), clbMix(e, h, 0.9), 2.5 * r, 2.5 * r, B); prDot(clbOff(clbMix(e, h, 0.66), 0, -1), R.brass.h); };
  const hand = (h, e, M, r) => wndHand(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R, M, 0.92 * r, p.op > 0.5 ? [[-34, 5], [-10, 6], [14, 5.6], [64, 4]] : WND_GRIP);
  // the pile first: it's on his back
  const hop = Math.max(0, Math.sin(p.tm * 0.7)) * (Math.floor(p.tm / 26) % 3 === 0 ? 1.6 : 0); for (const [i, c, a] of G.pile) ptrBag(i, c, a, R, { hop, flop: clamp((p.pw || 0) * 5, -26, 26) }); if (p.ch > 0.5 && G.pile.length) { const c = G.top, u = castAt(c, G.pile.top[1]); prPart(); prPoly([u(0, -13), u(4.6, -7.4), u(0, -1), u(-4.6, -7.4)], R.charm || (R.charm = clbRamp(['#5c1050', '#e03c94', '#ff9cd0', '#ffffff'])), 0.9); prNoRim(); prLine(u(-2.4, -8), u(0, -11.4), R.charm.h, true); }
  if (p.hp > 0.5) for (const [i, c, a, f] of PTR_HEAP.map((q, i) => [i, { x: q[0], y: q[1] }, q[2], q[3]])) if (!f && i < p.hp) ptrBag(i, c, a, R, { fish: 1 });
  if (!(p.lf > 0.5)) { arm(clbOff(G.sL, 2, 2), G.elL, HL, R.blueF, R.creamF, 0.94); hand(HL, G.elL, R.gloveF, 0.94); }
  for (const [L, S, B] of [[G.back, R.blackF, 0.94], [G.front, R.black, 1]]) { prPart(); prCap(L.H, L.K, 4.5 * B, 3.7 * B, S); prPart(); prCap(L.K, clbMix(L.K, L.F, 0.72), 3.6 * B, 3.1 * B, S); prPart(); prCap(clbMix(L.K, L.F, 0.6), clbMix(L.K, L.F, 0.9), 1.8, 1.7, R.cream); const F = clbOff(L.F, 0, -1.2); prPart(); prCap(clbOff(F, -1.6, 0.2), clbOff(F, 5.4, 0.8), 2.7, 2.3, R.shoe); prDot(clbOff(F, 5, -0.8), R.shoe.h); prDot(clbOff(F, 4, -1.2), R.shoe.h); }
  // the coat's tails, then all of him: a big round belly the coat doesn't meet over
  { const s = -p.sw * 0.8, w = { x: X(0.15, -8), y: hy - 5 }; wndAt(w); wndCloth([[w.x - 2, w.y - 2], [w.x + 6, w.y], [w.x + 4 + s, w.y + 11], [w.x - 6 + s * 1.4, w.y + 12]], R.blueF, 1.7, 5, { len: 8 }); }
  prPart(); prEll({ x: X(0.85, -0.4), y: hy - 14.4 }, 9.6, 7.4, R.blue); prPart(); prEll({ x: X(0.55, 2.6), y: hy - 7.8 }, 14.2, 11.8, R.coat); wndStrokes(R.coat, 1.2, { len: 8, wid: 1.1, seed: 4 });
  { const B = (a, k = 1) => ({ x: X(0.55 + 0.3 * (1 - a) , 2.6 + 12.6 * k * Math.cos((a - 0.46) * 2.1) - 2.6), y: hy - 18.4 + 19.6 * a }); prPart(); prPoly([B(0.0, 0.62), B(0.0, 1.02), B(0.35, 1.18), B(0.7, 1.16), B(0.98, 0.95), B(0.72, 0.9), B(0.36, 0.86)], R.cream, 0.95); for (const a of [0.16, 0.4, 0.62, 0.84]) { const q = B(a, 0.82); prPart(); prEll(q, 1.5, 1.5, R.brass); prDot(clbOff(q, -0.5, -0.6), R.brass.h); prLine(clbOff(q, 1, 0.4), clbOff(q, 4, -0.2), R.blue.d, true); } }
  prPart(); prPoly([{ x: X(0.2, -10.6), y: hy - 1.8 }, { x: X(0.2, 15), y: hy - 1 }, { x: X(0.2, 13.6), y: hy + 1.8 }, { x: X(0.2, -9.6), y: hy + 1.4 }], R.leather, 0.8); prPart(); prEll({ x: X(0.2, 12), y: hy + 0.3 }, 1.9, 1.7, R.brass);
  // a strap over each shoulder, tight
  if (G.pile.length) { const c = G.pile[0][1], t = castAt(c, G.pile[0][2]); for (const [z, y] of [[13, 7], [9, 4]]) { prPart(); prChain([t(z - 6, -3), { x: X(0.9, 4.6 + z * 0.1), y: hy - 20 }, { x: X(0.7, 7), y: hy - 13 }, { x: X(0.5, -3), y: hy - y }], [1.2, 1.3, 1.2, 1], z > 10 ? R.leather : R.wood); } }
  const nk = { x: G.headX + 8, y: G.headY + 16 }, T = castAt(nk, Math.round(p.tip / 8) * 8);
  if (p.cp > 0.5) { const hd = PTR_BALD || (PTR_BALD = PTRK.head.map((r, i) => (i < 6 ? ['........................', '........................', '........aaaaaaa.........', '......asSSTTTSSa........', '.....hasSTTTTTSSs.......', '....hHasSSTTTSSSSs......'][i] : r))); prPart(); prArtRot(hd, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, nk.x, nk.y); prPart(); prArtRot(PTR_CAP || (PTR_CAP = PTRK.head.map((r, i) => (i < 6 ? r : '.'.repeat(24)))), ch, H.x - 11, H.y - 6, Math.round(p.tip / 8) * 8 + 8, H.x, H.y); }
  else { prPart(); prArtRot(PTRK.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, nk.x, nk.y); }
  { const s = p.sw * 0.6; prPart(); prPoly([T(-6, -2.6), T(6.6, -2.4), T(7.4, 0.6), T(1.6, 3), T(-5.6, 1.4)], R.red, 0.95); prPart(); prPoly([T(4, 1), T(9.4 - s, 3.4), T(8 - s, 6.4), T(3, 3.4)], R.red, 0.9); prLine(T(-4, -1), T(5, -0.6), R.red.h, true); }
  if (p.lf > 0.5) { arm(clbOff(G.sL, 2, 2), G.elL, HL, R.blue, R.cream, 0.96); hand(HL, G.elL, R.glove, 0.96); }
  if (p.ho > 0.5) ptrHatbox(clbOff(H, 1, -5), p.lean * 1.4, R, p.ho > 1.5 ? 2 : Math.floor(p.ho * 10) % 2, p.ho > 1.5 ? (p.tm % 2 ? 1.2 : -1.2) : 0);
  arm(clbOff(G.sR, -2, 2), G.elR, H, R.blue, R.cream, 1); hand(H, G.elR, R.glove, 1);
  if (p.hp > 0.5) for (const [i, c, a, f] of PTR_HEAP.map((q, i) => [i, { x: q[0], y: q[1] }, q[2], q[3]])) if (f && i < p.hp) { if (i === 4) { const u = T(1, -4); ptrBag(4, { x: u.x, y: u.y }, p.tip * 0.6 - 6, R, { bird: 1, hop }); } else ptrBag(i, c, a, R); }
};
let PTR_BALD = null, PTR_CAP = null;
twnArt('porter', PTR_POSES, ptrPaint, {
  hitY: 24, art: { tall: 62, wide: 44, stride: 17, hitY: 24, hitX: 4, front: 16, mass: 1.1, camTall: 104, face: { x: 6, y: -40, size: 40 }, shoulder: () => ({ x: 0, y: -28 }), hurt: (h, p) => ({ lean: p.lean - 6, tip: p.tip - 14, drop: p.drop + 3, pk: p.pk - 11 }) },
  // It leans; he goes after it, three quick steps; it's all right. Then it leans the other way. Now and then he looks up at it, as a man looks at the weather
  live(p, q, still) {
    const T = q % 7.4, a = Math.sin(q * 1.05), g = castBump(T, 3.2, 4.8, 0.35, 0.4) * still; p.pk += 6.5 * a; p.pc += 1.7 * Math.sin(q * 1.05 - 0.7); p.lean += 1.6 * Math.sin(q * 1.05 - 0.3); p.drop += 0.8 + 0.8 * Math.sin(q * 2.1); p.rHy += 0.8 * a; p.ff += 1.6 * a; p.fb += 1.4 * a;
    if (g > 0) { p.pk += (T < 4 ? 13 : -4) * g; p.pc += 3 * g; p.tip -= 22 * g; p.lean += 6 * g; const s = Math.sin(T * 15) * g; p.ffy += Math.max(0, s) * 4; p.fby += Math.max(0, -s) * 4; p.ff += 4 * g; p.rHy -= 5 * g; p.lHy -= 5 * g; }
  },
  state(v, p, t, a, w) {
    const u = v.u; if (v.ptrF !== View.F) { v.ptrF = View.F; v.ptrN = u.ptrBags == null ? 5 : u.ptrBags; v.ptrW = 0; v.ptrV = 0; v.ptrT = t; v.ptrVx = 0; v.ptrX = v.x; v.ptrCrT = v.ptrStT = null; }
    // the pile's own weight: a spring that's a beat behind whatever he does
    const dt = clamp(t - v.ptrT, 0, 0.05); if (dt > 0) { const vx = clamp((v.x - v.ptrX) / dt, -460, 460) * View.dirOf(u) * -1, ac = clamp((vx - v.ptrVx) * 0.05, -26, 26) * (1); v.ptrVx = vx; v.ptrV += (-v.ptrW * 62 - v.ptrV * 5.2) * dt + ac * 1.5; v.ptrW = clamp(v.ptrW + v.ptrV * dt, -9, 9); v.ptrT = t; v.ptrX = v.x; } if (t < v.ptrT) v.ptrT = t; p.pw = v.ptrW; p.pk += v.ptrW * 1.6;
    let n = v.ptrN; if (v.ptrStT != null && t >= v.ptrStT) n = Math.min(n, Math.floor((t - v.ptrStT) / 0.13) + 0); p.pn = Math.min(p.pn >= 4.5 ? 5 : p.pn < 0.5 && !(v.ptrStT != null && t < v.ptrStT + 1) ? 0 : 5, Math.max(0, n)); if (v.dazeT != null && t >= v.dazeT || v.ptrCrT != null) p.pn = 0;
    if (v.ptrCrT != null && t > v.ptrCrT) { p.hp = [0.42, 0.52, 0.64, 0.78, 1.05].filter(d => t > v.ptrCrT + d).length; if (u.down && v.fallT == null) p.hp = 0; } p.ch = v.ptrCh && p.pn > 0 ? 1 : 0;
    const go = twnSteps(v, 15, a || v.ptrRun ? 'ptrStep' : null); if (p.go > 0.5) p.gait = go; const G = ptrRig(p); v.ptrTop = w(G.top); v.ptrHand = w(G.hand); v.ptrBase = w({ x: G.lean * 0.86 - 7, y: G.hipY - 12 }); v.ptrP = p; v.ptrG = G.pile.map(([i, c, an]) => [i, w(c), an]);
    if (a && !p.hid && (a.id === 'ptrTop' || a.id === 'ptrBacks')) clbTrail(v, t, w(G.top), w(G.far)); else if (v.clbTr) v.clbTr.length = 0;
  },
});
NUM_STYLE.porter = { slant: -4, line: '#1c0c06', drop: '#54280f', fill: ['#fff6d8', '#ffdc90', '#e8a848', '#a8641c', '#54280f'] };
