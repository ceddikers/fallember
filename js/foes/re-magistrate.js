'use strict';
// AREAS 1 TO 3, AGAIN: the Magistrate (docs/plan/90-areas-1-to-3-again.md, docs/plan/90-notes/secret-bosses.md). Loaded last.
//
// THE COURT IS A PAN ON FOUR CHAINS. Every blow makes one side of it heavier: the floor goes down a few pixels on that side and swings, the
// loose stones roll over to it, grit falls off the chains and the brass laid in the floor lights up from where he struck. Two materials, and
// nothing else: the floor he hangs on, and thick stone letters broken out of a tablet. His last look before a blow (MJ_TELL) and every rhythm
// are as they were.
//   Order        a square hole the size of the maul's face, and the flagstone behind it standing on end
//   Cross        flags tipped up one after another along the way of the drag / the air under the falling head / three chips out of his back
//   Charges      the tablet goes by behind them, its shadow first, and leaves a line of its letters in the air
//   The Dock     the chain is one straight line when it bites
//   Sentence     the law itself comes up out of the floor behind them, taller than they are
//   Ruling       the floor is levered up on both sides of the great maul. With the last blow one of the four chains gives way, and the court hangs crooked till the end
const REMJ = {
  st: ['#17131f', '#2c2737', '#4b4456', '#746a7c', '#a89a9c'], ab: ['#120f1a', '#221d2e', '#373046', '#544a62', '#857886'], br: ['#3a2410', '#76521e', '#b08434', '#dcb45c'], iron: ['#12131a', '#2e323c', '#59606e', '#98a0ae'],
  fl: ['#1b1226', '#3d2d47', '#5d4861', '#86697a', '#c0a09a'],          // (the floor's own stone, stood up in the light)
  // the letters of the law: strokes on a grid 4 wide and 6 high
  let: [[[0, 0, 0, 6], [0, 0, 4, 0], [4, 0, 4, 3], [0, 3, 4, 3]], [[0, 0, 4, 0], [2, 0, 2, 6], [0, 6, 4, 6]], [[0, 0, 0, 6], [0, 6, 4, 6], [4, 6, 4, 0]], [[0, 0, 4, 0], [0, 0, 0, 6], [0, 3, 3, 3], [0, 6, 4, 6]], [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], [[0, 0, 4, 0], [4, 0, 4, 6], [1, 6, 4, 6], [1, 3, 1, 6]], [[2, 0, 2, 6], [0, 2, 4, 2]], [[0, 0, 0, 4], [0, 4, 4, 4], [4, 0, 4, 6]]],
};
const reMjStill = () => typeof Settings !== 'undefined' && Settings.motion === 'reduced';
// one thick letter: a bitmap, 1 where the stone is      (gw, gh: how big its grid is drawn, th: how thick a stroke)
const reMjBits = (n, gw, gh, th) => { const C = reMjBits.c || (reMjBits.c = {}), k = [n % 8, gw, gh, th].join(); if (C[k]) return C[k]; const w = gw + th, h = gh + th, B = new Uint8Array(w * h); for (const [x0, y0, x1, y1] of REMJ.let[n % 8]) { const X0 = Math.round(x0 / 4 * gw), Y0 = Math.round(y0 / 6 * gh), X1 = Math.round(x1 / 4 * gw) + th, Y1 = Math.round(y1 / 6 * gh) + th; for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) B[y * w + x] = 1; } return (C[k] = { w, h, B }); };
// the same, put down as a block with a front, a lit edge and a dark side: turned by a (radians), T: dark side, front, front lit, edge
function reMjLetter(q, n, X, Y, a, T, o = {}) {
  const L = reMjBits(n, o.gw || 7, o.gh || 10, o.th || 3), { w, h, B } = L, c = Math.cos(a), s = Math.sin(a), R = Math.ceil(Math.hypot(w, h) / 2) + 1, on = (x, y) => { const u = Math.floor(x * c + y * s + w / 2), v = Math.floor(-x * s + y * c + h / 2); return u >= 0 && v >= 0 && u < w && v < h && B[v * w + u]; }, dp = o.dp == null ? 2 : o.dp, gone = o.gone || 0;
  for (let y = -R; y <= R + dp; y++) for (let x = -R; x <= R + dp; x++) {
    if (gone > 0 && hash2(x + 50, y + 50, n + 3) < gone) continue; let t = -1; if (on(x, y)) t = !on(x - 1, y) || !on(x, y - 1) ? 3 : !on(x + 1, y) || !on(x, y + 1) ? 1 : 2; else for (let d = 1; d <= dp; d++) if (on(x - d, y - d)) { t = 0; break; }
    if (t >= 0) fxPx(q, Math.round(X + x), Math.round(Y + y), T[t]);
  }
}

// ---------------------------------------------------------------- the pan
const reMjHere = F => !!(F && F.mjLaws && typeof Stage !== 'undefined' && Stage.field === 'hangcourt');
// how it hangs at t: k -1..1 (which side is down: right is +), d how far the whole of it has dropped, in pixels
function reMjPan(F, t) {
  const P = F && F.mjPan; if (!P) return null; let i = P.L.length - 1; while (i > 0 && P.L[i].t > t) i--; const e = P.L[i]; if (e.t > t) return null; const s = t - e.t, B = P.snap != null && P.snap <= t && e.t >= P.snap - 1e-6 ? { k: -0.78, d: 4 } : { k: 0, d: 0 };
  const rest = B.k + e.to * (0.35 + 0.65 * Math.exp(-Math.max(0, s - 1.1) * 1.4)); if (reMjStill()) return { k: B.k, d: B.d };
  return { k: rest + (e.from - rest) * Math.exp(-s * 3.1) * Math.cos(s * 8.2), d: B.d + (e.fd - B.d) * Math.exp(-s * 4) + e.dip * Math.exp(-s * 5) * Math.sin(Math.min(Math.PI * 2.5, s * 11)), s, e };
}
const REMJ_AMP = 7;          // (pixels, at the edge of the picture)
const reMjY = (F, t, x) => { const o = reMjPan(F, t); return o ? Math.round(o.k * (x - 320) / 320 * REMJ_AMP + o.d) : 0; };
// a blow at t: which side goes down and how much, how far the whole of it dips, where the brass lights up from
function reMjTip(F, t, to, dip = 0, x = null, y = 290, o = {}) {
  if (!reMjHere(F)) return; const P = F.mjPan || (F.mjPan = { L: [{ t: -99, to: 0, from: 0, dip: 0, fd: 0 }], W: [], S: null }), was = reMjPan(F, t) || { k: 0, d: 0 };
  if (P.L[P.L.length - 1].t >= t) return; if (o.snap) P.snap = t; P.L.push({ t, to, from: was.k, dip, fd: was.d }); if (P.L.length > 12) P.L.splice(1, 1);
  if (x != null) { P.W.push({ t, x, y, k: o.lit == null ? 1 : o.lit }); P.W = P.W.filter(w => t - w.t < 2.5); }
  // the loose stones: over to the low side, each when it gets going
  const S = reMjStones(P); S.forEach((z, i) => { const at = reMjStoneAt(z, t), d = to * (18 + 46 * hash2(i, P.L.length, 5)) * (Math.abs(to) > 0.3 ? 1 : 0.3); z.from = at; z.to = clamp(at + d, 34, 606); z.t0 = t + 0.05 + 0.18 * hash2(i, 9, 5); z.T = 0.7 + 0.7 * hash2(i, 8, 5); });
}
const reMjStones = P => P.S || (P.S = Array.from({ length: 15 }, (_, i) => { const x = 60 + 520 * ((i * 0.618 + 0.13) % 1), y = [226, 243, 262, 305, 318][i % 5] + 6 * hash2(i, 1, 5); return { x, from: x, to: x, t0: -9, T: 1, y, r: 1.5 + 1.9 * hash2(i, 2, 5) }; }));
const reMjStoneAt = (z, t) => { const k = clamp((t - z.t0) / z.T, 0, 1); return z.from + (z.to - z.from) * (1 - Math.pow(1 - k, 2.2)); };
// the brass in the floor: the scales in the middle and the thin ring round them, where it is still there
function reMjBrass() {
  const C = reMjBrass.c; if (C && C.bg === Stage.bg) return C.L; const L = [], [CX, CY, RX, RY] = CT_DISC, M = Stage.M; let D = null; try { D = Stage.bg.getContext('2d').getImageData(0, 0, Stage.bg.width, Stage.bg.height); } catch (e) { return L; }
  const sc = (u, v) => { const a = Math.abs(u); if ((a < 1.3 && v > -22 && v < 24) || (Math.abs(v + 17) < 1.8 && a < 33) || (v > 22 && v < 25 && a < 13)) return true; for (const s of [-1, 1]) { const p = u - s * 31, t = (v + 16) / 18; if ((t > 0 && t < 1 && Math.abs(Math.abs(p) - t * 12) < 1.2) || (v > 2 && v < 7 && Math.abs(p) < 14 - (v - 2) * 1.8)) return true; } return false; };
  for (let y = 205; y < 350; y++) for (let x = -M; x < AW + M; x++) { const r = Math.hypot((x - CX) / RX, (y - CY) / RY); if (!(r < 0.7 && r > 0.685) && !(r < 0.17 && sc(x - CX, (y - CY) * 2.1))) continue; const i = ((y + M) * D.width + x + M) * 4; if (D.data[i] - D.data[i + 2] > 18) L.push([x, y, hash2(x, y, 3)]); }
  reMjBrass.c = { bg: Stage.bg, L }; return L;
}
// the wall behind the chain that breaks, without the chain in it: what's beside it, put over it
function reMjPatch() {
  const C = reMjPatch.c; if (C && C.bg === Stage.bg) return C; const [x, y, s, dx] = CT_RINGS[0], M = Stage.M, w = 74, h = y - s * 2 + M | 0, X0 = Math.round(x + dx) - 20, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), W = Math.ceil(s * 1.5) + 3;
  for (let j = 0; j < h; j++) { const yy = j - M, k = (yy + 24) / (y - s * 2.4 + 24), cx = Math.round(x + dx - dx * k) - X0, a = cx - W; g.drawImage(Stage.bg, X0 + M + a - W * 2, j, W * 2, 1, a, j, W * 2, 1); }
  return (reMjPatch.c = { bg: Stage.bg, c, X0, w, h });
}
// thick links, lit on top, through a line of points
function reMjLinks(q, P, s, sway = 0) {
  const I = REMJ.iron; let d = 0, n = 0; for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], L = Math.hypot(B.x - A.x, B.y - A.y) || 0.01, ux = (B.x - A.x) / L, uy = (B.y - A.y) / L; for (; d < L; d += s * 1.5, n++) { const x = A.x + ux * d, y = A.y + uy * d, r = n % 2 ? s * 0.42 : s * 0.85, m = s * 1.05; for (let a = -Math.ceil(m); a <= m; a++) for (let b = -Math.ceil(r); b <= r; b++) { const k = Math.hypot(a / m, b / r); if (k > 1 || (!(n % 2) && k < 0.42)) continue; const px = x + ux * a - uy * b, py = y + uy * a + ux * b; fxPx(q, Math.round(px), Math.round(py), I[b < -r * 0.3 ? 3 : k > 0.8 ? 0 : b > r * 0.4 ? 1 : 2]); } } d -= L; }
}
// what is under everybody: the floor where it hangs now, its brass, the loose stones, the chains
function reMjUnder(q, t) {
  const F = typeof App !== 'undefined' && App.F || View.F; if (!reMjHere(F) || !F.mjPan || (App.screen && App.screen !== 'fight')) return; const P = F.mjPan, o = reMjPan(F, F.t), [CX, CY, RX, RY] = CT_DISC, M = Stage.M, now = F.t; if (!o) return;
  // one of the four is gone: the wall where it hung
  if (P.snap != null && now >= P.snap) { const B = reMjPatch(); q.drawImage(B.c, B.X0, -M); }
  if (Math.abs(o.k) * REMJ_AMP > 0.45 || Math.abs(o.d) > 0.45) for (let x = -M; x < AW + M;) {
    const dy = Math.round(o.k * (x - 320) / 320 * REMJ_AMP + o.d), top = X => Math.round(CY - RY * Math.sqrt(Math.max(0, 1 - ((X - CX) / RX) ** 2))); let e = x + 1; const y0 = top(x); while (e < AW + M && Math.round(o.k * (e - 320) / 320 * REMJ_AMP + o.d) === dy && top(e) === y0) e++;
    if (dy) { q.drawImage(Stage.bg, x + M, y0 + M, e - x, AH + M - y0, x, y0 + dy, e - x, AH + M - y0); if (dy > 0) { q.fillStyle = '#0d0814'; q.fillRect(x, y0, e - x, dy); q.fillStyle = REMJ.st[3]; q.fillRect(x, y0 + dy, e - x, 1); } } x = e;
  }
  const at = X => Math.round(o.k * (X - 320) / 320 * REMJ_AMP + o.d);
  // the brass, lit from where he struck and going out again
  const W = P.W.filter(w => now >= w.t && now - w.t < 2); if (W.length) for (const [x, y, h] of reMjBrass()) { let k = 0; for (const w of W) { const s = now - w.t - Math.hypot(x - w.x, (y - w.y) * 2) / 700; if (s > 0) k = Math.max(k, w.k * Math.exp(-s * 2.6)); } k -= 0.12 * h; if (k < 0.16) continue; q.fillStyle = REMJ.br[k > 0.72 ? 3 : k > 0.36 ? 2 : 1]; q.fillRect(x, y + at(x), 1, 1); }
  for (const [i, z] of reMjStones(P).entries()) { const x = reMjStoneAt(z, now); q.fillStyle = '#140f1c'; q.fillRect(Math.round(x - z.r), Math.round(z.y + at(x)) + 1, Math.round(z.r * 2 + 1), 1); enRock(q, x, z.y + at(x) - z.r + 0.5, z.r, (x - z.x) / z.r * 0.8 + i, REMJ.st.slice(1), 0, i + 3); }
  // the chains: a link of light runs down each, and what was lying on them comes off
  const e = o.e, s = o.s; if (e && s < 1.3 && (Math.abs(e.to) > 0.2 || e.dip > 1)) CT_RINGS.forEach(([x, y, w, dx], i) => {
    if (i === 0 && P.snap != null && now >= P.snap) return; const low = (x - 320) * e.to > 0 || e.dip > 2, y1 = y - w * 2.4 + at(x), pt = k => [x + dx * (1 - k), -24 + (y1 + 24) * k];
    if (low && s < 0.34) for (let j = 0; j < 7; j++) { const k = 1.1 - s / 0.3 - j * 0.022; if (k < 0 || k > 1) continue; const [a, b] = pt(k); q.fillStyle = REMJ.iron[j < 3 ? 3 : 2]; q.fillRect(Math.round(a - w * 0.5), Math.round(b), Math.max(2, Math.round(w * 0.7)), 2); }
    for (let j = 0; j < 9; j++) { const h = n => hash2(j, n, i + 20), k = h(1), z = s - 0.04 - 0.12 * h(2); if (z < 0) continue; const [a, b] = pt(k), Y = b + 210 * z * z; if (Y > y + at(x)) continue; q.fillStyle = REMJ.ab[h(3) > 0.5 ? 3 : 2]; q.fillRect(Math.round(a + (h(4) - 0.5) * 9), Math.round(Y), h(5) > 0.6 ? 2 : 1, h(5) > 0.6 ? 2 : 1); }
  });
  if (P.snap != null && now >= P.snap) reMjBroken(q, now - P.snap, at(CT_RINGS[0][0]));
}
// the chain that broke: the upper end whips up and swings out of sight, the lower one comes down in a heap over its ring and stays there
function reMjBroken(q, s, dy) {
  const [x, y, w, dx] = CT_RINGS[0], top = { x: x + dx, y: -24 }, bk = 118;
  if (s < 1.6) { const L = 142 - 190 * Math.max(0, s - 0.5) * Math.max(0, s - 0.5), n = 9, P = []; let px = top.x, py = top.y; if (L > 6) { for (let i = 0; i <= n; i++) { P.push({ x: px, y: py }); const k = i / n, a = 0.2 * Math.exp(-s * 1.2) * Math.cos(s * 4.6) + k * k * 2.5 * Math.exp(-s * 2.4) * Math.sin(s * 11 - k * 2.6 + 0.4); px += Math.sin(a) * L / n; py += Math.cos(a) * L / n; } reMjLinks(q, P, w); } }
  // (each link of the lower half falls straight down onto the ones before it)
  const n = 17; for (let i = 0; i < n; i++) { const y0 = y - 12 - i * 6.2, hgt = 2.2 + 1.5 * (i % 5), land = Math.sqrt(2 * Math.max(1, y - hgt - y0) / 900), k = clamp((s - 0.02) / land, 0, 1), side = ((i * 7) % 11 - 5) * 2.3, X = lerp(x + dx * 0.05, x + side, k * k), Y = lerp(y0, y - hgt, k * k) + dy * k, r = i % 2 ? w * 0.5 : w * 0.9, m = i % 2 ? w * 1.1 : w * 0.8; for (let a = -Math.ceil(m); a <= m; a++) for (let b = -Math.ceil(r); b <= r; b++) { const d = Math.hypot(a / m, b / r); if (d > 1 || (!(i % 2) && d < 0.4)) continue; fxPx(q, Math.round(X + a), Math.round(Y + b * 0.8), REMJ.iron[b < -r * 0.3 ? 3 : d > 0.8 ? 0 : b > r * 0.4 ? 1 : 2]); } }
}
if (typeof FIELD_ANIM !== 'undefined' && FIELD_ANIM.hangcourt) { const b0 = FIELD_ANIM.hangcourt.back; FIELD_ANIM.hangcourt.back = function (q, t) { reMjUnder(q, t); return b0.apply(this, arguments); }; }
// and everybody stands on it
{ const t0 = View.tagOf; View.tagOf = function (v, t) { const F = this.F; if (F && F.mjPan && reMjHere(F)) v.y += reMjY(F, t, v.x); return t0.apply(this, arguments); }; }

// ---------------------------------------------------------------- what breaks
// a square hole knocked down into the floor: the cut of the slab along its far side, dark under it      { x, y, w: half as wide, h: how deep into the picture, floor: true }
FX_KINDS.reMjPit = (q, e, u, dt) => {
  const T = REMJ.st, w = e.w, h = e.h || 13, sd = e.seed || 1, open = clamp(dt / 0.05, 0, 1), gone = bxFade(u, 0.8), cut = Math.round((e.cut || 5) * open);
  for (let j = 0; j < h; j++) { const k = j / (h - 1), W = w * (0.86 + 0.14 * k), a = Math.round(-W - 1.5 * hash2(j >> 1, 1, sd)), b = Math.round(W + 1.5 * hash2(j >> 1, 2, sd)); for (let i = a; i <= b; i++) { if (gone > 0 && hash2(i + 60, j, sd) < gone) continue; const X = Math.round(e.x + i), Y = Math.round(e.y - h / 2 + j), edge = i === a || i === b || j === h - 1; if (j === h - 1 && hash2(i >> 1, 3, sd) < 0.25) continue; fxPx(q, X, Y, edge ? T[j === h - 1 ? 4 : 1] : j < cut ? (j === 0 ? T[3] : (i + 90) % 17 === 0 ? T[0] : T[2]) : T[0]); } }
  // four corners where it tore
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { let X = e.x + sx * w, Y = e.y + sy * h / 2; const n = Math.round((9 + 9 * hash2(sx + 2, sy + 2, sd)) * open); for (let i = 0; i < n; i++) { X += sx * (0.7 + 0.6 * hash2(i, sx + 2, sd)); if (hash2(i, sy + 4, sd) < 0.4) Y += sy; if (hash2(i, 7, sd) < gone) continue; fxPx(q, Math.round(X), Math.round(Y), T[0]); fxPx(q, Math.round(X), Math.round(Y) + 1, T[3]); } }
};
// a flagstone standing on end: its worn top toward us, its edge lit, its thickness down one side      { x, y: where its foot is, w, h, lean: how far its top is along, up: how long it stands, sd }
FX_KINDS.reMjFlag = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || REMJ.fl, up = e.up || 0.42, rise = dt / 0.07, k0 = rise < 1 ? Math.sin(rise * Math.PI / 2) * 1.08 : 1 + 0.08 * Math.exp(-(dt - 0.07) * 9) * Math.cos((dt - 0.07) * 26), f = clamp((dt - up) / 0.24, 0, 1), k = k0 * (1 - f * f), H = Math.round(e.h * k), w = e.w, th = 6, sd = e.seed || 3, D = Math.sign(e.lean || 1), rows = Math.max(2, Math.round(e.h / 15)), rh = e.h / rows; if (H < 2) return;
  // a piece of the floor as it's laid: courses of flags with dark joints, each its own shade, chipped at the corners; broken off along the top in steps
  const topAt = i => { const c = Math.floor((i + 90) / 9); return e.h - Math.round(1 + 11 * Math.pow(hash2(c, 5, sd), 2) + (Math.abs(i) > w * 0.36 ? 4 : 0) + 1.6 * hash2((i + 80) >> 1, 6, sd)); };
  for (let j = 0; j <= H; j++) { const V = j / Math.max(1, H) * e.h, r = Math.floor(V / rh), ox = (e.lean || 0) * V / e.h * (0.4 + 0.6 * k), W = w * (0.92 + 0.08 * V / e.h) / 2, a = Math.round(ox - W + 2 * hash2(Math.floor(V / 3), 1, sd)), b = Math.round(ox + W - 2.4 * hash2(Math.floor(V / 3), 4, sd));
    for (let i = a - (D > 0 ? 0 : th); i <= b + (D > 0 ? th : 0); i++) {
      const side = D > 0 ? i > b : i < a, c0 = Math.round(i - ox), top = topAt(side ? Math.round((D > 0 ? b : a) - ox) : c0), X = Math.round(e.x + i), Y = Math.round(e.y - j); if (V > top) continue; if (side) { fxPx(q, X, Y, V > top - 2 ? T[2] : V % rh < 1.2 ? T[0] : T[1]); continue; }
      const cw = 19 + 7 * hash2(r, 2, sd), c1 = c0 + 60 + (r % 2) * cw * 0.5 + 6 * hash2(r, 3, sd), col = Math.floor(c1 / cw), fx = c1 - col * cw, fy = V - r * rh, id = hash2(col, r, sd + 9), n = hash2(X, Y, sd); if (fx < 1.3 || fy < 1.3 || (fx < 3 && fy < 3 && id > 0.5)) { fxPx(q, X, Y, T[0]); continue; }
      const br = e.brass && r === rows - 1 && fy > rh * 0.3 && fy < rh * 0.3 + 2.4 && hash2(c0 >> 2, 8, sd) > 0.18; if (br) { fxPx(q, X, Y, REMJ.br[fy > rh * 0.3 + 1.2 ? 2 : 1]); continue; }
      const l = V > top - 1.6 ? 4 : fy > rh - 1.4 || (D > 0 ? fx > cw - 1.4 : fx < 2.4) ? 3 : 1.45 + id * 1.1 + 0.55 * V / e.h + (n - 0.5) * 0.9 + (((X + Y) & 1) - 0.5) * 0.3; fxPx(q, X, Y, T[clamp(Math.round(l), 1, 4)]);
    } }
});
// flags tipped up one after another, each leaning over the next, the way the head was dragged      { x, y, dir, n, h: of the last one, step, gap }
FX_KINDS.reMjRow = EnPaint.wrap((q, e, u, dt) => {
  const T = REMJ.fl, n = e.n || 5, D = e.dir, sd = e.seed || 5, st = e.step || 13; for (let i = n - 1; i >= 0; i--) {
    const s = dt - i * (e.gap || 0.022); if (s <= 0) continue; const f = clamp((s - 0.36 - i * 0.03) / 0.2, 0, 1), k = Math.min(1, s / 0.05) * (1 + 0.12 * Math.exp(-s * 12) * Math.sin(s * 40)) * (1 - f * f), H = Math.round((e.h * (0.42 + 0.58 * i / (n - 1))) * k), W = st * 0.5 + 5; if (H < 2) continue; const X0 = e.x + D * i * st;
    for (let j = 0; j <= H; j++) { const v = j / H, ox = D * v * 9 * k, a = Math.round(-W + 1.6 * hash2(j >> 1, i, sd)), b = Math.round(W - 1.6 * hash2(j >> 1, i + 9, sd)); for (let c = a; c <= b; c++) { if (j > H - 2.4 * hash2((c + 40) >> 1, i, sd + 2)) continue; const back = D > 0 ? c < a + 3 : c > b - 3, front = D > 0 ? c > b - 1 : c < a + 1; fxPx(q, Math.round(X0 + ox + c), Math.round(e.y - j), T[j > H - 3 ? 4 : back ? 0 : front ? 3 : clamp(Math.round(1.7 + 0.7 * hash2(i, 3, sd) + (hash2(c + i * 40, j, sd) - 0.5) * 0.9 - (j < 4 ? 0.8 : 0)), 1, 3)]); } } }
});
// the air under a falling block of stone: square, dull, dark, its lower rim lit, and pressed flat when it's there      { x, y: the floor, w: half as wide, h }
FX_KINDS.reMjWeight = EnPaint.wrap((q, e, u, dt) => {
  const T = REMJ.ab, s = dt - (e.lead || 0.05), sd = e.seed || 7, fall = clamp(dt / (e.lead || 0.05), 0, 1), h = e.h, y1 = s < 0 ? -h * 0.72 * (1 - fall * fall) : 0, sq = clamp(s / 0.1, 0, 1), gone = clamp((s - 0.06) / 0.24, 0, 1), W = e.w * (1 + 0.55 * easeOut(sq)), H = h * (1 - 0.62 * smooth(clamp(s / 0.2, 0, 1))); if (gone >= 1) return;
  for (let j = 0; j < H; j++) { const v = j / H, w = W * (1 - 0.2 * v) * (0.94 + 0.1 * hash2(j >> 1, 1, sd)); for (let i = -Math.round(w); i <= w; i++) { const Y = e.y + y1 - j, n = A2FX.vn(i * 0.42 + 30, j * 0.05, sd), n2 = A2FX.vn(i * 0.5, j * 0.4 + dt * 6, sd + 2); if (v > 0.55 && n * 0.7 + n2 * 0.5 < (v - 0.55) * 2.1) continue; if (n2 * 0.75 + n * 0.35 < gone * 1.2 || Y > e.y + 1) continue; fxPx(q, Math.round(e.x + i), Math.round(Y), T[j < 2 ? 4 : j < 5 ? 3 : i < -w + 2 ? 3 : i > w - 3 ? 0 : n > 0.62 ? 2 : 1]); } }
});
// chunks of stone out of somebody's back, each with the dust it drags      { x, y, dir, n, v }
FX_KINDS.reMjChunks = EnPaint.wrap((q, e, u, dt) => {
  const T = REMJ.st, D = e.dir, gone = bxFade(u, 0.7); for (let i = 0; i < (e.n || 3); i++) { const h = j => hash2(i, j, e.seed || 9), an = (i - ((e.n || 3) - 1) / 2) * 0.34 - 0.12, v = (e.v || 300) * (0.75 + 0.35 * h(1)), d = v * (1 - Math.exp(-dt * 6)) / 6, x = e.x + D * Math.cos(an) * d, y0 = e.y + Math.sin(an) * d, y = Math.min(e.fy, y0 + 210 * dt * dt), r = 4.6 - i * 0.8, m = Math.min(d, 26 * Math.exp(-dt * 5) + 3);
    for (let k = 0; k < m; k++) { const R = Math.round(r * 0.8 * (1 - k / m)); for (let b = -R; b <= R; b++) if (hash2(k, b + 9, i) > k / m * 0.7 + gone) fxPx(q, Math.round(x - D * Math.cos(an) * k), Math.round(y - Math.sin(an) * k + b), REMJ.ab[b < 0 ? 3 : 1]); }
    if (hash2(i, 5, 2) >= gone) enRock(q, x, y, r, dt * 13 * D + i, T.slice(1), 0, i + 2); }
});
// the letters of a law, broken out of their tablet: a line of thick stone, still in its row for a moment, then each drops where it is and lies there      { x, y, fy, dir, n, an: how the row is turned, hang, T: tones }
FX_KINDS.reMjWord = EnPaint.wrap((q, e, u, dt) => {
  const n = e.n || 5, D = e.dir, gone = bxFade(u, 0.75), hang = e.hang == null ? 0.2 : e.hang, sd = e.seed || 2, st = e.st || 13; for (let i = 0; i < n; i++) {
    const h = j => hash2(i, j, sd), c = i - (n - 1) / 2, out = 1 - Math.exp(-dt * 16), x0 = e.x + D * 12 * out + c * st * (0.55 + 0.45 * out) * Math.cos(e.an || 0), y0 = e.y + c * st * Math.sin(e.an || 0) * D - 5 * out, s = dt - hang - 0.05 * ((i * 3) % n), fl = e.fy - 4 + ((i * 5) % 3) * 3; let x = x0 + D * 10 * dt, y = y0, a = (h(1) - 0.5) * 0.5 * out + (e.an || 0) * 0.4;
    if (s > 0) { const T0 = Math.sqrt(2 * Math.max(1, fl - y0) / 780); if (s < T0) y = y0 + 390 * s * s; else { const z = s - T0, B = 0.16; y = fl - (z < B ? 22 * z / B * (1 - z / B) * 1.6 : 0); } a += (h(2) - 0.5) * 7 * Math.min(s, T0 + 0.1); }
    reMjLetter(q, Math.floor(h(3) * 8), x, y, a, e.T || [REMJ.st[0], REMJ.st[2], REMJ.st[3], REMJ.st[4]], { gone, gw: e.gw, gh: e.gh, th: e.th });
  }
});
// the law comes up out of the floor behind whoever broke it: a tablet taller than they are, its letters lit. Then it breaks across, and its top half slides off      { x, y, w, h, dir, hold }
FX_KINDS.reMjLawUp = EnPaint.wrap((q, e, u, dt) => {
  const S = REMJ.st, G = REMJ.br, w = e.w, h = e.h, sd = e.seed || 4, hold = e.hold || 0.46, k = dt < 0.06 ? Math.pow(dt / 0.06, 0.7) * 1.06 : 1 + 0.06 * Math.exp(-(dt - 0.06) * 10) * Math.cos((dt - 0.06) * 30), s = dt - hold, D = e.dir, sink = s > 0.18 ? (s - 0.18) * (s - 0.18) * 420 : 0, up = h * k - sink, R = w / 2, lit = clamp(1.15 - dt * 1.1, 0, 1); if (up < 2) return;
  const cut = i => h * 0.5 + i * 0.32 * D + 3 * (A2FX.vn(i * 0.22 + 30, 1, sd) - 0.5) * 2, fx = s > 0 ? D * (26 * s + 90 * s * s) : 0, fy = s > 0 ? 330 * s * s : 0;
  const cell = (i, V) => { const v = h - V, d = v < 9 ? R - 9 + 9 * Math.sqrt(1 - Math.pow(1 - v / 9, 2)) : R; if (Math.abs(i) > d) return -1; const e1 = d - Math.abs(i), rim = v < 2 || e1 < 1.5; if (rim) return i < d - 3 ? 4 : 1; if (e1 < 4.5 || v < 4.5) return i < 0 ? 3 : 1; if (e1 < 5.6) return 0;
    const r = Math.floor((v - 9) / 17), y = (v - 9) - r * 17; if (v >= 9 && r < 4 && v < h - 6) { const cw = 14, c = Math.floor((i + R - 7) / cw), x = Math.floor((i + R - 7) - c * cw), L = reMjBits(Math.floor(hash2(r, c, sd) * 8), 7, 9, 3); if (x >= 0 && c >= 0 && x < L.w && y >= 0 && y < L.h && (c + 1) * cw <= w - 12) { if (L.B[Math.floor(y) * L.w + x]) return 10 + (y < 1 || !L.B[(Math.floor(y) - 1) * L.w + x] ? 0 : 1); if (y >= 1 && x >= 1 && L.B[(Math.floor(y) - 1) * L.w + x - 1]) return 0; } }
    const n = 0.55 * A2FX.vn(i * 0.05 + 50, V * 0.42, sd) + 0.45 * hash2(i + 70, V, sd + 2); return n > 0.64 ? 3 : n < 0.3 ? 1 : 2; };
  for (let V = 0; V < h; V++) for (let i = -Math.ceil(R); i <= R + 5; i++) {
    let c = cell(i, V), side = false; if (c < 0) { for (let d = 1; d <= 5; d++) if (cell(i - d, V) >= 0) { side = true; break; } if (!side) continue; } const top = V > cut(i), cr = Math.abs(V - cut(i)); if (dt > 0.1 && cr < 0.9 + 1.4 * clamp((dt - 0.1) * 4, 0, 1)) { if (s < 0) { c = 0; side = false; } else continue; }
    const X = Math.round(e.x + i + (top ? fx : 0)), Y = e.y - (V + up - h) + (top ? fy : 0); if (Y > e.y + 1 && !top) continue; if (top && s > 0 && (Y > e.y + 4 || hash2(i + 70, V, sd) < bxFade(u, 0.7))) continue;
    fxPx(q, X, Math.round(Y), side ? S[(V >> 2) % 5 === 0 ? 0 : 1] : c >= 10 ? (c === 10 ? S[0] : G[lit > 0.66 ? 3 : lit > 0.33 ? 2 : 1]) : S[c]);
  }
});
// letters coming up out of the brass in the floor, one by one, and up into the tablet      { x, y: where the tablet is, X0, Y0: the scales, n, up: how long it takes }
FX_KINDS.reMjRise = (q, e, u, dt) => {
  const G = REMJ.br; for (let i = 0; i < e.n; i++) { const h = j => hash2(i, j, e.seed || 1), s = dt - i * 0.05, k = s / 0.46; if (k < 0 || k > 1) continue; const z = k * k * (3 - 2 * k), sx = e.X0 + (i - (e.n - 1) / 2) * 7.4, x = lerp(sx, e.x + ((i % 5) - 2) * 5, z) + 5 * Math.sin(k * 5 + i) * (1 - k), y = lerp(e.Y0 + 6 * Math.sin(i * 2), e.y + 8 + 3 * (i % 4), z), g = Math.round(6 - 3 * k);
    reMjLetter(q, Math.floor(h(3) * 8), x, y, (1 - k) * (h(1) - 0.5) * 1.4, [G[0], G[k < 0.2 ? 1 : 2], G[2], G[3]], { gw: Math.max(3, g - 1), gh: Math.max(4, g + 1), th: 2, dp: 1, gone: k > 0.86 ? (k - 0.86) / 0.14 : 0 }); }
};
// crumbs off the whole length of the chain when it bites      { A, B }
FX_KINDS.reMjJerk = (q, e, u, dt) => { const I = REMJ.iron; if (dt < 0.1) { const L = Math.hypot(e.B.x - e.A.x, e.B.y - e.A.y); for (let i = 0; i <= L; i++) { const k = i / L, x = Math.round(lerp(e.A.x, e.B.x, k)), y = Math.round(lerp(e.A.y, e.B.y, k)); fxPx(q, x, y - 1, I[3]); if (i % 5 < 3) fxPx(q, x, y - 2, dt < 0.05 ? '#c8ccd2' : I[3]); } } for (let i = 0; i < 26; i++) { const h = j => hash2(i, j, 6), k = (i + 0.5) / 26, x = lerp(e.A.x, e.B.x, k) + (h(1) - 0.5) * 6, y = lerp(e.A.y, e.B.y, k) + 1 - 34 * h(2) * dt + 230 * dt * dt; if (y > e.fy) continue; const w = h(3) > 0.6 ? 2 : 1; q.fillStyle = REMJ.ab[h(4) > 0.5 ? 4 : 2]; q.fillRect(Math.round(x), Math.round(y), w, w); } };
FX_KINDS.reMjShadow = (q, e, u, dt) => { const s = clamp(dt / e.life, 0, 1), k = Math.sin(Math.PI * s), x = lerp(e.x0, e.x1, s), w = Math.round(6 + 9 * k); q.fillStyle = 'rgba(8,5,12,' + (0.3 + 0.35 * k).toFixed(2) + ')'; q.fillRect(Math.round(x - w), Math.round(e.y - 1), w * 2, 3); q.fillRect(Math.round(x - w + 2), Math.round(e.y - 2), w * 2 - 4, 5); };
FX_FLOOR.add('reMjShadow');

// ---------------------------------------------------------------- what was drawn before: no stars of flakes, no sparks in a ring, no forked cracks, no crescents
FX_KINDS.mjKnock = FX_KINDS.mjBite = FX_KINDS.mjArc = () => {};
FX_KINDS.mjCrack = (q, e, u, dt, t) => { if (!e.R) { e.R = e.r * 1.25; e.ry = 0.34; } FX_KINDS.reBreak(q, e, u, dt, t); };
FX_KINDS.mjDust = (q, e, u, dt, t) => { if (!e.R) { e.R = 10 + e.r * 2.2; e.dir = e.d; e.T = RE_G(); } FX_KINDS.gaSkirt(q, e, u, dt, t); };
for (const id of ['mjLaw', 'mjOrder', 'mjCross', 'mjCharges', 'mjDock', 'mjRecess', 'mjObject', 'mjSentence', 'mjRuling']) FOE_SHAPES[id] = () => {};
reQuietSnd('mjOrder', 'mjCross', 'mjCharges', 'mjDock', 'mjSentence', 'mjRuling');
// the air the maul's head has just been through: dull and dark, with one lit edge
mjTrailDraw = function (q, v, t) { const R = v.mjTr || [], T = REMJ.ab; for (let i = 1; i < R.length; i++) { const o = R[i], l = R[i - 1]; if (!(o.sp > 420) || o.sp > 4000 || o.t - l.t > 0.06) continue; const age = (t - o.t) / 0.09, n = Math.ceil(Math.hypot(o.a.x - l.a.x, o.a.y - l.a.y)) + 1; if (age >= 1) continue; for (let j = 0; j < n; j++) { const k = j / n, A = mjMix(l.a, o.a, k), B = mjMix(l.b, o.b, k), m = Math.ceil(Math.hypot(B.x - A.x, B.y - A.y)); for (let c = 0; c <= m; c++) { const z = c / m; if (hash2(c, (i * 7 + j) >> 2, 3) < age * 1.1 + Math.abs(z - 0.5) * 0.5) continue; const p = mjMix(A, B, z); fxPx(q, Math.round(p.x), Math.round(p.y), T[z < 0.12 ? 4 : z < 0.5 ? 3 : 2]); } } } };
// the chain: no cage of links round them. Two turns of it, close to the body, lit on top
mjLoop = function (q, v, t, near, al = 1) { if (!near) return; for (const [y, r] of [[-22, 6], [-17, 7]]) for (let i = -r; i <= r; i++) { const yy = Math.round(v.y + (v.lift || 0) + y + 1.6 * Math.sqrt(Math.max(0, 1 - (i / r) ** 2))), X = Math.round(v.x + i), c = REMJ.iron; q.globalAlpha = al; fxPx(q, X, yy, c[(i + 40) % 3 === 0 ? 1 : 3]); fxPx(q, X, yy + 1, c[(i + 40) % 3 === 0 ? 0 : 2]); fxPx(q, X, yy + 2, c[0]); } q.globalAlpha = 1; };
// (at the jerk it's one straight line, and it hums before it hangs again)
{ const c0 = mjChainNow; mjChainNow = function (V, v, t) { const C = c0(V, v, t), F = V.F, a = F.act || F.lastAct; if (C && C.loop && a && a.actor === v.u && (a.id === 'mjDock' || a.id === 'mjSentence')) { const at = a.id === 'mjDock' ? a.blows[0].L : mjS(a) + MJ_SENT.catch, s = t - at; if (s >= 0 && s < 0.5) C.sag = s < 0.14 ? 0 : 2.4 * Math.exp(-(s - 0.14) * 7) * Math.sin((s - 0.14) * 60) + 3 * smooth(clamp((s - 0.2) / 0.3, 0, 1)); } return C; }; }

// ---------------------------------------------------------------- his tablets on their chains go by BEHIND whoever they're for
const reMjTab = (tilt, lit) => mjSpr('reTab' + Math.round(tilt / 3) * 3 + (lit ? 'L' : ''), R => { const a = Math.round(tilt / 3) * 3, at = castAt({ x: 0, y: 0 }, a + 90); prPart(); prPoly([at(-16, 12), at(-14, 13.5), at(17, 13.5), at(17, 10)], R.stoneF, 0.2); mjTabletAt({ x: 0, y: 0 }, 21, 34, a, R, lit, 11); });
{
  let hide = false; const p0 = mjSlabPlace, o0 = ART.magistrate.drawOver; mjSlabPlace = function (b, me, t) { return hide ? null : p0(b, me, t); };
  ART.magistrate.drawOver = function () { hide = true; try { return o0.apply(this, arguments); } finally { hide = false; } };
}
function reMjSwing(q, b, me, t) {
  const S = mjSlabPlace(b, me, t); if (!S) return; const r = Math.atan2(S.P.y - S.y, S.P.x - S.x), P = []; for (let i = 0; i <= 1; i++) P.push({ x: lerp(S.x + Math.cos(r) * 16, S.P.x, i), y: lerp(S.y + Math.sin(r) * 16, S.P.y - 40, i) }); reMjLinks(q, P, 2.2);
  if (S.W.s > -0.22 && S.W.s < 0.14) for (let i = 3; i >= 1; i--) { const Z = mjSlabPlace(b, me, t - i * 0.02); if (Z) sprDraw(q, reMjTab(Z.tilt, false), Z.x, Z.y, { alpha: 0.34 - i * 0.08 }); }
  sprDraw(q, reMjTab(S.tilt, S.W.s > -0.9 && S.W.s < 0), S.x, S.y);
}
// the court's great maul: behind them all the way down to the floor. Blocked, it's stopped a hand's breadth over their head
{
  mjGavelDraw = () => {};
  var reMjGavel = function (q, b, t, prev) {
    const g = b.tgt, s = t - b.L, held = b.grade && b.key === 'act' && (b.grade === 'clean' || b.grade === 'good'), top = g.y - 132, from = Math.max(-1.0, prev == null ? -1 : prev - b.L + 0.12), D = MJ_RUL.drop, dy = reMjY(View.F, t, g.x), fl = g.y - 5 + dy, stop = g.y - 47; if (s < from || s > 1.05) return; let y, x = g.x;
    if (s < -D) { const k = clamp((s - from) / Math.min(0.42, -D - from), 0, 1); y = lerp(-50, top, 1 - (1 - k) * (1 - k)); x += Math.sin(s * 5) * 2 * (1 - clamp((s + 0.6) / 0.3, 0, 1)); }
    else if (s < 0) { const k = (s + D) / D; y = lerp(top, stop, k * k); }          // (over their head when the blow counts)
    else if (held) y = s < 0.4 ? stop - 20 * Math.sin(Math.PI * Math.min(1, s / 0.4)) : lerp(stop, -60, Math.pow((s - 0.4) / 0.64, 1.7));
    else y = s < 0.045 ? lerp(stop, fl, s / 0.045) : s < 0.42 ? fl + (s < 0.12 ? 2 : 0) : lerp(fl, -60, Math.pow((s - 0.42) / 0.62, 1.7));
    const X = Math.round(x - MJ_VW / 2), Y = Math.round(y - MJ_VH); if (Y > -10) for (const c of [17, MJ_VW - 17]) reMjLinks(q, [{ x: X + c, y: Y + 1 }, { x: X + c, y: -14 }], 2.2);
    if (s > -0.2 && s < 0.03) for (let i = 3; i > 0; i--) { q.globalAlpha = 0.13 * (4 - i); q.drawImage(mjGavel(), X, Y - i * 15); } q.globalAlpha = 1; q.drawImage(mjGavel(), X, Y);
  };
}

// ---------------------------------------------------------------- what goes with each move
{
  const fx0 = ART.magistrate.actFx;
  ART.magistrate.actFx = function (V, a, t, due, dir) {
    fx0.apply(this, arguments); const v = V.of(a.actor); if (!v || !/^mj/.test(a.id)) return; const K = reDo(V, a, t, due, dir), F = V.F, u = a.actor, T0 = a.t0, id = a.id, side = x => (x < 320 ? -1 : 1), live = b => !(a.done && b.i >= a.bi), once = K.once, fx = (k, T, g, o) => Fx.kind(k, Object.assign({ x: Math.round(g.x), y: Math.round(g.y), dir, t0: T, life: 0.6, seed: 3 + Math.round(T * 7) % 40 }, o));
    if (id === 'mjLaw') {
      const L = T0 + (a.mjAt || 0); if (a.mjAt == null || !a.move.lead.some(k => k[1] === 'lDown')) return;
      once('tp', L, () => reMjTip(F, L, 0.3, 4, u.x + dir * 15, u.y)); once('ri', L + 0.02, () => (a.mjAdd || []).forEach((n, i) => fx('reMjRise', L + 0.06 + i * 0.14, u, { x: mjSlotX((a.mjKeep || []).length + i, (a.mjKeep || []).length + a.mjAdd.length), y: MJ_LAWY - 12, X0: 320, Y0: 291, n: 9, life: 0.95, seed: 3 + i * 5 }))); return;
    }
    if (id === 'mjRecess') { once('ev', T0 + 1.3, () => reMjTip(F, T0 + 1.3, 0, 2.5, u.x, u.y, { lit: 0.6 })); return; }
    if (id === 'mjObject') { once('ob', T0 + 0.02, () => { reMjTip(F, T0 + 0.02, 0.8, 1.5, u.x, u.y); K.dust('ob2', T0 + 0.02, u.x + 6, u.y, 46, { dir: 1 }); fx('reMjRow', T0 + 0.04, u, { x: Math.round(u.x - dir * 14), dir: -dir, n: 4, h: 15, step: 11, life: 0.8, hitBehind: u }); }); return; }
    if (id === 'mjRuling') {
      const S = T0 + a.mjS; MJ_RUL.hits.forEach((h, i) => once('fl' + i, S + h, () => { reMjTip(F, S + h, [0.5, -0.5, 0.8][i], 3 + i, u.x + dir * 15, u.y); fx('reMjPit', S + h, u, { x: Math.round(u.x + dir * 22), y: u.y + 3, w: 12 + 2 * i, h: 11, floor: true, life: 3.4 }); }));
      const n = a.blows.length; a.blows.forEach((b, i) => {
        if (!live(b) && t < b.L) return; const g = b.tgt, end = i === n - 1, prev = i ? a.blows[i - 1] : null, near = prev && prev.tgt === g ? prev.L : null, lead = Math.min(1, prev ? b.L - prev.L - 0.12 : 1);
        once('gv' + i, b.L - lead, () => (V.props = V.props || []).push({ F, t0: b.L - lead, t1: b.L + 1.06, y: () => g.y - 0.6, draw: (q, tt) => reMjGavel(q, b, tt, near) }));
        if (!live(b)) return; const held = b.grade && b.key === 'act' && (b.grade === 'clean' || b.grade === 'good');
        once('hw' + i, b.L + 0.045, T => { reMjTip(F, b.L + 0.045, end ? -0.7 : [-1, 0.9, -1][i % 3] * (held ? 0.5 : 1), end ? 9 : 4, g.x, g.y, { snap: end });
          if (held) { K.dust('hd' + i, T, g.x, g.y, 34); return; } const w = end ? 34 : 28, h = end ? 44 : 32; fx('reMjPit', T, g, { y: g.y - 2, w: 28, h: 15, floor: true, life: 5, cut: 7 });
          for (const d of [-1, 1]) fx('reMjFlag', T, g, { x: Math.round(g.x + d * 33), y: g.y - 1, w, h, lean: d * (end ? 17 : 12), up: end ? 0.62 : 0.4, life: end ? 1 : 0.75, seed: 5 + i * 2 + d, hitBehind: g, brass: d < 0 }); K.dust('ha' + i, T, g.x, g.y, end ? 84 : 62); });
        if (end) once('sn', b.L + 0.05, () => { Sfx.play('mjSnap', 0); V.shake = { t0: b.L + 0.045, amp: 8, dir, len: 0.5, down: true }; K.dust('sn2', b.L + 0.36, CT_RINGS[0][0], CT_RINGS[0][1] + 2, 40); });
      }); return;
    }
    if (id === 'mjSentence') { const T = mjS(a) + MJ_SENT.catch; once('jk', T, () => { const g = a.target, tv = V.of(g); if (tv && v.p) fx('reMjJerk', T, g, { A: mjHandAt(v), B: mjWaist(tv), fy: g.y, life: 0.5 }); reMjTip(F, T, 0.35, 1, g.x, g.y, { lit: 0.7 }); }); }
    a.blows.forEach((b, i) => {
      const k = b.def.mj, g = b.tgt || a.target, tv = V.of(g), s = side(g.x), L = b.L; if (!tv) return;
      if (k === 'slab') { once('pr' + i, L - 1.3, () => { (V.props = V.props || []).push({ F, t0: L - 1.3, t1: L + 0.96, y: () => g.y - 0.7, draw: (q, tt) => reMjSwing(q, b, u, tt) }); const sd = u.x > g.x ? 1 : -1; fx('reMjShadow', L - 0.44, g, { x0: g.x + sd * 150, x1: g.x - sd * 104, y: g.y + 1, life: 0.76 }); }); }
      if (!live(b)) return; const X = id === 'mjSentence' ? u.x + dir * 36 : g.x, P = { x: X, y: g.y };
      if (k === 'low') { once('dr', L - 0.16, () => K.furrow('lf', L - 0.16, reTrack(L - 0.16, L + 0.03, g.x - dir * 44, g.x + dir * 6, g.y + 3, 5))); once('lo', L, () => { fx('reMjRow', L, P, { x: Math.round(X - dir * 18), y: g.y - 1, n: 5, h: 27, step: 13, life: 0.85, hitBehind: g }); K.dust('ld', L, X + dir * 10, g.y, 44, { dir: 1 }); reMjTip(F, L, s * 0.45, 1, X, g.y); }); }
      if (k === 'high') { once('hi', L - 0.05, () => fx('reMjWeight', L - 0.05, P, { w: 21, h: 74, lead: 0.05, life: 0.42, hitBehind: g })); once('hh', L, () => { K.dust('hd', L + 0.02, X, g.y, 52, { hitBehind: g }); fx('reMjPit', L + 0.02, P, { y: g.y + 1, w: 17, h: 11, floor: true, life: 4 }); reMjTip(F, L, s * 0.75, 3, X, g.y); }); }
      if (k === 'butt') once('bu', L, () => { fx('reMjChunks', L, P, { y: g.y - 25, fy: g.y, n: 3, v: 330, life: 0.7, hitBehind: g }); K.dust('bd', L + 0.03, X, g.y, 24, { dir: 1, hitBehind: g }); reMjTip(F, L, s * 0.4, 0.6, X, g.y, { lit: 0.6 }); });
      if (k === 'slab') once('sl' + i, L, () => { fx('reMjWord', L, P, { x: Math.round(X + dir * 14), y: g.y - 27, fy: g.y + 2, n: 5, an: -0.2, st: 14, gw: 8, gh: 11, th: 3, life: 1.5, hitBehind: g, seed: 5 + i * 3 }); K.dust('sd' + i, L + 0.02, X, g.y, 32, { dir: 1, hitBehind: g }); reMjTip(F, L, s * 0.4, 0.8, X, g.y, { lit: 0.7 }); });
      if (k === 'dock') once('dk', L, () => { if (v.p) fx('reMjJerk', L, P, { A: mjHandAt(v), B: mjWaist(tv), fy: g.y, life: 0.5 }); reMjTip(F, L, s * 0.55, 0, g.x + (u.x > g.x ? 1 : -1) * MJ_DOCK_DX, g.y, { lit: 1.1 }); });
      // the marks of their heels, only if the chain does pull them forward
      if (k === 'dock' && b.grade && F.mjDock === g && g.mjX0 != null) once('dg', L, () => { const x0 = g.mjX0, x1 = x0 + (u.x > x0 ? 1 : -1) * MJ_DOCK_DX, q = t + 0.06; K.furrow('dfa', q, reTrack(q, q + 0.4, x0 - 3, x1 - 3, g.y, 2)); K.furrow('dfb', q, reTrack(q, q + 0.4, x0 + 4, x1 + 4, g.y + 3, 2)); K.dust('dd', q + 0.28, x1, g.y, 28, { dir: -1 }); });
      if (k === 'order') once('or', L, () => { fx('reMjPit', L, P, { x: Math.round(X + dir * 2), y: g.y + 2, w: 20, h: 14, floor: true, life: 6, cut: 6 }); fx('reMjFlag', L, P, { x: Math.round(X + dir * 7), y: g.y - 5, w: 58, h: 46, lean: dir * 13, up: 0.46, life: 0.85, hitBehind: g, brass: true }); K.dust('od', L + 0.04, X, g.y, 58, { hitBehind: g }); K.dust('oe', L + 0.66, X + dir * 16, g.y - 4, 44, { dir: 1, hitBehind: g }); reMjTip(F, L, s, 4, X, g.y); });
      if (k === 'sentence') once('se', L, () => { const held = b.grade && b.key === 'act' && b.grade === 'clean'; fx('reMjPit', L, P, { y: g.y + 1, w: 34, h: 16, floor: true, life: 6, cut: 6 }); fx('reMjLawUp', L, P, { x: Math.round(X + dir * 6), y: g.y - 4, w: 66, h: 84, hold: held ? 0.16 : 0.5, life: held ? 0.8 : 1.15, hitBehind: g }); K.dust('sa', L + 0.03, X, g.y, 74, { hitBehind: g }); K.dust('sb', L + (held ? 0.5 : 0.86), X + dir * 20, g.y, 56, { dir: 1, hitBehind: g }); reMjTip(F, L, 1, 6, X, g.y, { lit: 1.2 }); });
    });
  };
  // the court goes dark for the Sentence, all but the strip they're on
  ART.magistrate.cineDark = function (V, a, t) { if (a.id !== 'mjSentence' || reMjStill()) return 0; const b = a.blows[0], T = mjS(a); return 0.5 * smooth(clamp((t - T - 1.1) / 0.6, 0, 1)) * (1 - smooth(clamp((t - b.L - 0.4) / 0.6, 0, 1))); };
}
SOUNDS.mjSnap = function (S, t) { S.burst(t, { dur: 0.05, f: 2400, q: 1.6, gain: 0.4 }); S.thump(t, { f0: 150, f1: 34, dur: 0.5, gain: 0.5 }); S.tone(t, 0.5, { type: 'triangle', f0: 720, f1: 410, gain: 0.09, attack: 0.001 }); for (let i = 0; i < 14; i++) S.tone(t + 0.12 + i * 0.05, 0.07, { type: 'triangle', f0: 1500 + 320 * (i * 5 % 4), f1: 1200, gain: 0.03, attack: 0.001 }); S.burst(t + 0.3, { dur: 0.5, f: 210, f1: 80, type: 'lowpass', gain: 0.3 }); };
// ---------------------------------------------------------------- he comes in, he's hit, he falls: the court feels all of it
if (typeof ARRIVE !== 'undefined' && ARRIVE.magistrate) { ARRIVE.magistrate.cues.push([MJ_BOOM, (V, v, t) => reMjTip(V.F, t, 0.8, 5, v.u.x - 30, v.u.y)]); MJ_UP.forEach((m, i) => ARRIVE.magistrate.cues.push([m, (V, v, t) => reMjTip(V.F, t, 0.2 + 0.1 * i, 1)])); }
if (typeof FALL !== 'undefined' && FALL.magistrate) { FALL.magistrate.cues.push([0.02, (V, v, t) => reMjTip(V.F, t, 0.6, 2, v.u.x, v.u.y)]); MJ_DOWN.forEach((m, i) => FALL.magistrate.cues.push([m, (V, v, t) => reMjTip(V.F, t, [0.5, 0.35, 0.2][i], 1.6, v.u.x, v.u.y, { lit: 0.6 })])); FALL.magistrate.cues.push([5.48, (V, v, t) => reMjTip(V.F, t, 0, 0.6, v.u.x, v.u.y, { lit: 0.5 })]); }
// ---------------------------------------------------------------- his colors: he was dark on a dark floor. The cloth and the stone a step lighter, the letters dark in pale tablets, the gloves so his hands are seen on the handle
Object.assign(MJ.pal, { C: '#2a2234', d: '#483a4a', D: '#6c5868', E: '#8c7682', I: '#666c7c', L: '#b4bcc8', g: '#86621f' });
Object.assign(MJ.ramps, { robe: ['#120e18', '#2e2436', '#524254', '#86707e'], robeF: ['#0a0810', '#1b1726', '#30293f', '#4a425a'], stone: ['#33302e', '#615b54', '#978e83', '#cbc1b1'], stoneF: ['#262423', '#46413c', '#6c665e', '#968d81'], glove: ['#24170e', '#543820', '#87603c', '#b88d5e'], iron: ['#13151c', '#363b47', '#666d7d', '#b0b8c6'] });
delete MJ.ch; delete MJ.R; for (const k in MJ_SPR) delete MJ_SPR[k];
// struck hard, he goes back a step, the tablets swing, and he catches himself on the handle of the maul
if (typeof mjPoseAdd === 'function') {
  mjPoseAdd('reThrown', Object.assign({}, MJ_POSES.hurt, { lean: -9, tip: -24, drop: 3, ff: 13, fb: -13, face: 1 }));
  mjPoseAdd('reCaught', Object.assign({}, MJ_POSES.hurt, { lean: 8, tip: 16, drop: 6, ff: 14, fb: -12, two: 1, face: 3 }));
  reHurt('magistrate', MJ_POSES, 'reThrown', 'reCaught', ['lean', 'tip', 'drop', 'ff', 'fb', 'two'], { hold: 0.16, out: 0.3, when: v => !v.p || !(v.p.sit > 0.3) });
  const s0 = ART.magistrate.state; ART.magistrate.state = function (v, p, t, a) { const h = v.reHit; if (h && h !== v.reMjFelt && View.F) { v.reMjFelt = h; if (h.k > 0.8 && !a) reMjTip(View.F, h.t + 0.04, 0.35 * h.k, 1, v.x, v.u.y, { lit: 0.5 }); } return s0.apply(this, arguments); };
}
