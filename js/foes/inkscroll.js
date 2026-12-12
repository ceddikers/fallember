'use strict';
// THE INK MASTER's second half (plan 44, step 4): red ink, Second Coat, and the Long Scroll with its herd and its paper
// stage. Their data and the rules: js/foes/inkmaster-moves.js and WET INK in js/engine.js.
//
//   THE PAPER   a scroll kicked open along the floor; from it the whole stage soaks into paper, the field left on it as a
//               thin wash (ikPaperMake). It stays until she falls, and then it is rolled back up.
//   THE HERD    the line she drags the length of the scroll gets up and runs. One horse, drawn from a skeleton of its own
//               (ikHorse): gray and thin at the back, solid black for the ones that go for someone, red for hers.
//   HER RIDE    she comes back in standing on the red one's back; her place is a path (View.posHook), not a pose.

// ---------------------------------------------------------------- what she holds: a pot of red, the scroll off her back
function ikPot(h, R) {
  const o = (x, y) => ikOff(h, x + 2, y - 2);
  prPart(); prPoly([o(-3.5, -3), o(3.5, -3), o(4.5, 0), o(3, 4), o(-3, 4), o(-4.5, 0)], R.jar, 0.8); prPart(); prEll(o(0, -3), 3.6, 1.2, R.jar);
  prPart(); prEll(o(0, -3.1), 2.7, 0.8, R.verm); prDot(o(-1, -3.4), R.verm.h); prLine(o(2, -2), o(2, 1), R.verm.l, true);
}
function ikRolled(h, ang, R) {
  const at = castAt(h, ang); prPart(); prCap(at(-9, 0), at(9, 0), 2.4, 2.4, R.paper); for (const s of [-1, 1]) { prPart(); prCap(at(s * 9.4, 0), at(s * 12, 0), 1.4, 1.2, R.seal); }
  prLine(at(-0.6, -2.4), at(-0.6, 2.4), R.seal.m, true); prLine(at(0.6, -2.4), at(0.6, 2.4), R.seal.d, true);
}
for (const n in IK_POSES) for (const c of ['vm', 'gone', 'pot', 'scr', 'sr2', 'rd', 'wk']) if (IK_POSES[n][c] == null) IK_POSES[n][c] = 0;

// ---------------------------------------------------------------- THE HORSE
// Facing +x, its feet on y 0. p pelvis, c chest, nk the neck's way up from the shoulders, hd the head's way, jw the mouth; nf ff nh
// fh: near/far fore and hind hooves; up: off the floor; wv: where the hair is in its wave (0..1); st: how hard it streams back
const HS = o => Object.assign({ px: -14, py: -36, cx: 13, cy: -36, nk: -50, hd: 34, jw: 0, nfx: 15, nfy: 0, ffx: 20, ffy: 0, nhx: -15, nhy: 0, fhx: -9, fhy: 0, up: 0, wv: 0, st: 1 }, o);
const HS_STRIDE = 118, HS_V = 330;          // (pixels to a stride, pixels a second)
const IKH = { pal: {}, ramps: {
  black: ['#07080f', '#151a2c', '#2e3850', '#8494bc'], far: ['#10131f', '#1d2336', '#36405a', '#7484a8'],
  red: ['#4e0a08', '#8e1a10', '#b82e1c', '#e8785a'], redF: ['#3a0605', '#6a120c', '#902216', '#b84a34'],
  wash: ['#48474a', '#5b5956', '#6f6b63', '#888274'], washF: ['#57554f', '#68655d', '#7a756a', '#8d8677'],
} };
// a stride, c 0..1: the hind hooves strike one after the other and push, the body stretches over them, the fore pair takes it, and
// it gathers up with all four off the floor
function ikStride(c) {
  c = ((c % 1) + 1) % 1; const A = 15, n = 0.22;
  const foot = (ph, x0, lift, fwd) => {
    const q = ((c - ph) % 1 + 1) % 1; if (q < n) return [x0 + A - q / n * 2 * A, 0];
    const u = (q - n) / (1 - n); return [x0 - A + 2 * A * smooth(u) + fwd * Math.sin(Math.PI * u) * (u > 0.5 ? 1 : -0.4), -lift * Math.sin(Math.PI * Math.pow(u, 0.85))];
  };
  const w = x => Math.cos((c - x) * TAU), o = HS({ py: -35.5 + 2.2 * w(0.1), cy: -36.5 + 2.8 * w(0.5), px: -13 - 2.5 * w(0.3) + 1.5 * w(0.82), cx: 13 + 2 * w(0.3), nk: -44 + 10 * w(0.52), hd: 30 + 9 * w(0.6), jw: 0.25, wv: c, up: c > 0.68 ? 7 * Math.sin((c - 0.68) / 0.32 * Math.PI) : 0 });
  [[o.fhx, o.fhy], [o.nhx, o.nhy], [o.ffx, o.ffy], [o.nfx, o.nfy]] = [foot(0, -10, 13, 5), foot(0.1, -15, 13, 5), foot(0.36, 20, 16, 12), foot(0.48, 17, 16, 12)];
  return o;
}
const HSP = {
  gather: HS({ px: -9, py: -31, cx: 13, cy: -40, nk: -62, hd: 20, jw: 0.5, nfx: 15, nfy: -20, ffx: 21, ffy: -16, nhx: -3, fhx: 3, wv: 0.2 }),
  strike: HS({ px: -13, py: -32, cx: 10, cy: -42, nk: -60, hd: 2, jw: 1, nfx: 39, nfy: -20, ffx: 38, ffy: -28, nhx: -23, nhy: 0, fhx: -18, fhy: 0, up: 1, wv: 0.5 }),
  over: HS({ px: -15, py: -40, cx: 12, cy: -40, nk: -42, hd: 22, jw: 0.6, nfx: 20, nfy: -21, ffx: 27, ffy: -24, nhx: -29, nhy: -18, fhx: -25, fhy: -23, up: 32, wv: 0.8, st: 1.2 }),
  down: HS({ px: -15, py: -43, cx: 12, cy: -33, nk: -32, hd: 34, jw: 0.4, nfx: 32, nfy: -3, ffx: 25, ffy: -5, nhx: -20, nhy: -24, fhx: -14, fhy: -26, up: 12, wv: 1.1 }),
  landing: HS({ px: -14, py: -42, cx: 12, cy: -31, nk: -30, hd: 46, jw: 0.3, nfx: 16, ffx: 23, nhx: -8, nhy: -15, fhx: -2, fhy: -17, wv: 1.3 }),
  // hers, pulled up: sat back on its hocks, forefeet braced; then up on its hind legs
  brake: HS({ px: -11, py: -27, cx: 12, cy: -38, nk: -70, hd: 46, jw: 0.8, nfx: 31, ffx: 26, nhx: 2, fhx: 7, wv: 0.3, st: 0.5 }),
  rear: HS({ px: -6, py: -30, cx: 7, cy: -53, nk: -82, hd: 8, jw: 1, nfx: 24, nfy: -48, ffx: 25, ffy: -38, nhx: -11, fhx: -3, wv: 0.7, st: 0.5 }),
};
// the top of its back, where she stands
const ikBack = p => ({ x: (p.px + p.cx) / 2, y: (p.py + p.cy) / 2 - 10 - (p.up || 0) });
function ikHorse(st, p, o = {}) {
  castRamps(IKH); const R = IKH.R, W = o.red ? R.red : o.wash ? R.wash : R.black, V = o.red ? R.redF : o.wash ? R.washF : R.far, ink = o.wash ? R.wash : o.red ? R.redF : R.black; ikB();
  prBegin(-84, -112, 74, 8);
  const U = p.up || 0, P = ikP(p.px, p.py - U), C = ikP(p.cx, p.cy - U), tilt = Math.atan2(C.y - P.y, C.x - P.x), M = ikP((P.x + C.x) / 2, (P.y + C.y) / 2 + 0.6), t = p.wv * TAU;
  const hoof = (F, k) => { const d = Math.atan2(F.y - k.y, F.x - k.x), x = Math.cos(d), y = Math.sin(d); prPart(); prPoly([ikP(F.x - x * 2.6 - y * 1.6, F.y - y * 2.6 + x * 1.6), ikP(F.x - x * 2.6 + y * 1.6, F.y - y * 2.6 - x * 1.6), ikP(F.x + y * 2.6, F.y - x * 2.6), ikP(F.x - y * 2.2, F.y + x * 2.2)], ink, 0.3); };
  const fore = (x, y, far) => {
    const r = far ? V : W, S = ikP(C.x + (far ? 3 : 0), C.y + 5), F = ikP(x, y - U), l = clamp(-y / 14, 0, 1), an = Math.atan2(F.y - S.y, F.x - S.x), reach = clamp((Math.hypot(F.x - S.x, F.y - S.y) - 20) / 9, 0, 1);
    const k = ikP(F.x + lerp(-1.2, lerp(3, -Math.cos(an) * 4.5, reach), l), F.y - lerp(5, lerp(4, Math.sin(an) * 4.5, reach), l)), J = ikJoint(S, k, 13.5, 13, -1);
    prPart(); if (!far) prNoRim(); prChain([S, J, k, F], [far ? 4 : 5, 2.7, 1.6, 1.6], r); hoof(F, k);
  };
  const hind = (x, y, far) => {
    const r = far ? V : W, S = ikP(P.x + (far ? 2 : -0.5), P.y + 2), F = ikP(x, y - U), l = clamp(-y / 15, 0, 1), back = clamp((S.x - F.x) / 16, 0, 1), h = ikP(F.x - 4 + l * lerp(9, 11, back), F.y - lerp(13, lerp(8, 3, back), l)), J = ikJoint(S, h, 12.5, 12.5, -1);
    const k = ikP(lerp(h.x, F.x, 0.74), lerp(h.y, F.y, 0.74)); prPart(); if (!far) prNoRim(); prChain([S, J, h, k, F], [far ? 7 : 8.2, 4.4, 2.5, 1.7, 1.6], r); hoof(F, k);
  };
  // the tail: hairs of their own, streaming
  const D = ikP(P.x - 8 * Math.cos(tilt) + 3 * Math.sin(tilt), P.y - 8 * Math.sin(tilt) - 4);
  for (let i = 0; i < 8; i++) {
    const thin = i > 2, L = thin ? 27 + 13 * hash2(i, 3, 601) : 25, pts = [D]; let a = 190 + (thin ? (i - 5) * 2 : i - 1);
    for (let j = 1; j <= 6; j++) { const k = j / 6; a += (thin ? (5 - i) * 0.9 : 0) + 8 * Math.sin(t - k * 4 + i * 0.1) - 20 * (1 - p.st) * (j > 1 ? 1 : 0) - (j < 3 ? 5 : 0); pts.push(ikAng(pts[j - 1], a, L / 6)); }
    prPart(); prNoRim(); prChain(pts, thin ? [1.6, 1.8, 1.6, 1.2, 0.8, 0.5, 0.2] : [2.4, 3.1, 3.2, 2.7, 1.9, 1.1, 0.4], thin && i % 2 ? W : ink);
  }
  hind(p.fhx, p.fhy, true); fore(p.ffx, p.ffy, true); hind(p.nhx, p.nhy, false);
  prPart(); prChain([ikP(P.x - 0.5, P.y), M, C], [9.4, 8.6, 9.8], W); if (!o.wash) prStrokes(W, tilt + Math.PI, { len: 18, wid: 1, seed: 7, clump: 0.12 });
  // a lit sweep along the back and the quarter: the dry side of the brush
  for (let i = 0; i < 22; i++) { const k = i / 21, x = lerp(P.x - 5, C.x + 3, k), y = lerp(P.y, C.y, k) - 6.6 + 1.2 * Math.sin(k * Math.PI); if (hash2(i >> 1, 5, 602) < 0.6) prDot(ikP(x, y), W.h); if (hash2(i >> 2, 6, 602) < 0.5) prDot(ikP(x, y + 2), W.l); }
  fore(p.nfx, p.nfy, false);
  // neck and head
  const N0 = ikP(C.x + 3, C.y - 4), N1 = ikAng(N0, p.nk, 12), N2 = ikAng(N1, p.nk + 10, 10), h = castAt(N2, p.hd), jw = p.jw || 0;
  prPart(); prNoRim(); prChain([ikP(C.x + 2, C.y + 1), N0, N1, N2], [8.6, 7.6, 5, 3.8], W); if (!o.wash) prStrokes(W, p.nk * D2R, { len: 14, wid: 1, seed: 9, clump: 0.12 });
  prPart(); prPoly([h(-3, -4), h(-1, -8.5), h(1.4, -3.2)], V, 0.5);
  if (jw > 0.1) { prPart(); prCap(h(4, 3), h(12 - jw, 3 + 2.6 * jw), 2.2, 1.2, W); prPart(); prNoRim(); prCap(h(8, 1.8), h(11.4, 1.6 + 1.1 * jw), 0.8, 0.5, R.red); }
  prPart(); prCap(h(0, 0.4), h(12.4, 0.2), 4, 2.3, W); prPart(); prEll(h(2.6, 1.6), 3.5, 3.3, W); prPart(); prEll(h(12.8, 0.4), 2.2, 2, W); prDot(h(13.8, -0.4), W.d); prDot(h(13.4, 0.4), W.d);
  prLine(h(2, -3.4), h(11, -1.6), W.h, true); prPart(); prPoly([h(-2, -3.4), h(0.6, -8.6), h(2.2, -3)], W, 0.5);
  if (!o.wash) { prPart(); prNoRim(); prEll(h(4.4, -1), 1.3, 1, o.red ? R.black : R.red); if (!o.red) prDot(h(4.6, -1.4), R.red.h); }
  // the mane
  const crest = k => { const b = k < 0.5 ? ikMix(N2, N1, k * 2) : ikMix(N1, N0, k * 2 - 1); return ikAng(b, p.nk - 90, 3.4 + 2.2 * k); }, hair = [], A0 = 186 - (1 - p.st) * 40;
  for (let i = 0; i <= 12; i++) { const k = i / 12, n = crest(k), L = (i % 2 ? 9 : 14 + 5 * hash2(i, 4, 603)) * (0.8 + 0.3 * k), a = A0 + 8 * k + 9 * Math.sin(t - 1.6 + i * 0.35); hair.push(ikAng(ikAng(n, a, L * 0.55), a + 8 * Math.sin(t - 2.8 + i * 0.35) - 4, L * 0.45)); }
  prPart(); prNoRim(); prPoly([crest(0), crest(0.25), crest(0.5), crest(0.75), crest(1)].concat(hair.slice().reverse()), ink, 0); if (!o.wash) prStrokes(ink, (A0 + 180) * D2R, { len: 12, wid: 1, seed: 11, clump: 0.14 });
  for (const i of [1, 4, 7, 10]) { const n = hair[i], a = A0 + 10 * Math.sin(t - 3 + i * 0.35); prPart(); prNoRim(); prChain([crest(i / 12), n, ikAng(n, a, 5), ikAng(n, a + 8 * Math.sin(t - 4), 10)], [1.2, 1.1, 0.8, 0.2], i % 3 === 1 ? W : ink); }
  { const f = h(0, -4); prPart(); prNoRim(); prChain([f, ikAng(f, p.hd + 30 + 10 * Math.sin(t), 4), ikAng(f, p.hd + 40 + 16 * Math.sin(t - 1), 7)], [1.4, 1, 0.3], ink); }
  if (o.wash && !(o.soak > 0.3)) ikThin(o);
  ikFinish(st, Object.assign({ plain: !!o.wash, edge: o.wash ? R.wash : o.red ? R.redF : null }, o));
}
// Ink gone thin: no body to it any more, only where the brush went. Dark along the back and the mane, paler down the legs, and
// whole hairs' lines of bare paper showing through
function ikThin() {
  const { w, h, SW, col } = PR, C = ['#45444a', '#545355', '#66635f', '#79746a'].map(PK);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * SW + x; if (!col[i]) continue; const X = x + PR.ox, Y = y + PR.oy, lit = (col[i] & 255) / 255, up = clamp((-Y - 8) / 50, 0, 1), dry = hash2(Y + Math.round(X * 0.12), X >> 4, 641);
    if (dry < 0.1 + 0.2 * (1 - up) + (X < -24 ? 0.16 : 0)) { if (hash2(X >> 2, Y, 642) < 0.8) { col[i] = 0; PR.id[i] = 0; continue; } }
    col[i] = C[clamp(Math.round(2.6 - 2 * up + (lit - 0.35) * 3 + (hash2(X >> 3, Y, 643) - 0.5) * 1.2), 0, 3)];
  }
}
// a stride in 16 drawings, kept: the herd is many of these
const ikHsF = {}, ikHsKey = o => (o.red ? 'r' : o.wash ? 'w' : 'b');
function ikHorseAt(c, o) {
  const i = ((Math.floor(c * 16) % 16) + 16) % 16, L = ikHsF[ikHsKey(o)] = ikHsF[ikHsKey(o)] || [];
  if (!L[i]) { L[i] = {}; ikHorse(L[i], ikStride(i / 16), o); } return L[i];
}
// (one drawn ahead every frame while she is still busy with her pot, so the herd doesn't cost it all at once)
function ikHorseWarm(n) { for (const o of [{ wash: 1 }, {}, { red: 1 }]) for (let i = 0; i < 16 && n > 0; i++) if (!(ikHsF[ikHsKey(o)] || [])[i]) { ikHorseAt(i / 16, o); n--; } }
// the dry streaks a horse leaves behind its hooves and its mane: gone in a moment
function ikRush(q, x, y, t, seed, C, a = 1, hi = 0) {
  for (let i = 0; i < 7; i++) {
    const f = Math.floor(t * 15), r = hash2(i, f, seed), L = 14 + 34 * r, x0 = x - 12 - 26 * hash2(i, f, seed + 1), yy = i < 5 ? y - 1 - 5 * hash2(i, seed, 604) - (i > 2 ? 4 : 0) : y - 34 - 16 * hash2(i, seed, 605) - hi;
    for (let j = 0; j < L; j += 2) if (hash2(j, i, f + seed) > 0.15 + 0.75 * j / L) ikPx(q, x0 - j, yy + Math.round(Math.sin(j * 0.08 + i) * 1.2), j < L * 0.35 ? C.m : C.l, a * (1 - 0.6 * j / L), 2);
  }
}
const IK_FAINT = { d: '#4a4844', m: '#5c5953', l: '#76715f', h: '#8f8974', s: '#968f7c' };          // (ink gone thin on paper)

// ---------------------------------------------------------------- the herd at the back
// The line she drew gets up: at each of five places along it a horse rises out of the ink, black, and thins to gray as it runs. More
// keep coming from the left, until she has been
const HS_FROM = [400, 306, 212, 118, 24], HS_UP = 0.46;
const ikHerdT = a => a.t0 + a.move.runAt[1] + 0.28, ikRiderT = a => { const b = a.blows.find(q => q.def.rider); return b ? b.L : a.t0 + 99; };
function ikHerdList(a) {
  if (a._herd) return a._herd; const t0 = ikHerdT(a), R = ikRiderT(a), L = [];
  HS_FROM.forEach((x, i) => L.push({ x, y: ikLineY(a, x), at: t0 + 0.1 * (4 - i), seed: i }));
  for (let i = 0; ; i++) { const at = t0 + 0.42 + i * 0.27; if (at > R + 0.1) break; L.push({ x: -70, y: 226 + 5.5 * ((i * 2) % 4) + (i % 3), at, seed: 10 + i, run: true }); }
  return (a._herd = L.sort((p, q) => p.y - q.y));
}
FX_KINDS.ikHerd = function (q, e, u, dt, t) {
  for (const h of ikHerdList(e.a)) {
    const s = t - h.at; if (s < 0) continue;
    const V = HS_V * 0.94, k = h.run ? 1 : clamp(s / HS_UP, 0, 1), d = h.run ? V * s : s < HS_UP ? V * HS_UP * Math.pow(k, 2.4) / 2.4 : V * (s - HS_UP + HS_UP / 2.4), x = h.x + d; if (x > 760) continue;
    const c = d / HS_STRIDE + (h.run ? hash2(h.seed, 1, 606) : 0.2), Y = h.y;
    if (k < 1) {          // (still part of the line: what is below it isn't there yet)
      const st = e.st = e.st || {}, p = ikStride(c), dy = 84 * (1 - easeOut(clamp(k / 0.8, 0, 1)));          // (coming up out of the line, its back and its mane first) 
      ikHorse(st, p, { soak: 1 - k, wash: k > 0.65, keep: dy > 0.5 ? (X, Z) => (3 + 2 * hash2(X >> 1, 5, 607) - dy - Z) / 2 : null }); ikPut(q, st, x, Y + dy, 1);
    } else { ikRush(q, x, Y, t + h.seed * 0.03, h.seed, IK_FAINT, 0.8); ikPut(q, ikHorseAt(c, { wash: 1 }), x, Y, 1); }
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- the line itself
// Her way along the scroll: off to the left at a run, up behind the party, and out of the picture
function ikRunAt(a, t) {
  const m = a.move, k = clamp((t - a.t0 - m.runAt[0]) / (m.runAt[1] - m.runAt[0]), 0, 1), u = a.actor;
  return { x: lerp(u.x, -96, 0.42 * k * k + 0.58 * k), y: Math.round(lerp(u.y, 236, smooth(clamp(k / 0.3, 0, 1)))), k };
}
function ikLineY(a, x) { for (const p of a._line || []) if (Math.abs(p.x - x) < 8) return p.y; return 237; }
FX_KINDS.ikLongLine = function (q, e, u, dt, t) {
  const a = e.a, L = a._line; if (!L || L.length < 2) return;
  const H0 = ikHerdT(a), sh = smooth(clamp((t - H0 + 0.3) / 0.3, 0, 1)); let i = 0;
  for (let x = Math.floor(L[0].x); x > L[L.length - 1].x; x--) {
    while (i < L.length - 2 && L[i + 1].x > x) i++;
    const A = L[i], B = L[i + 1], k = clamp((A.x - x) / Math.max(1, A.x - B.x), 0, 1); let y = lerp(A.y, B.y, k), near = 99, born = 9;
    HS_FROM.forEach((hx, j) => { const n = Math.abs(hx - x); if (n < near) { near = n; born = t - (H0 + 0.1 * (4 - j)); } });
    const gone = clamp((born - 0.04 - near * 0.003) / 0.16, 0, 1); if (gone >= 1) continue;          // (taken up into the horse)
    const lift = sh * (2.2 * Math.sin(x * 0.2 - t * 30) + 11 * Math.max(0, 1 - near / 42) * clamp((born + 0.22) / 0.26, 0, 1)), w = (2.6 + 1.1 * Math.sin(x * 0.05) + (hash2(x >> 1, 3, 608) < 0.3 ? 1 : 0)) * (1 - gone); y -= lift;
    for (let b = -Math.round(w); b <= Math.round(w); b++) { if (hash2(b, x >> 4, 609) < 0.14) continue; ikPx(q, x, y + b, b === -Math.round(w) ? IK_WET.h : hash2(b, x >> 3, 610) < 0.2 ? IK_WET.l : IK_WET.d); }
    if (hash2(x, 7, 611) < 0.03) ikPx(q, x, y + w + 3, IK_WET.m, 1, 2);
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- the one that goes for someone
// Solid black, red-eyed, down the fighter's own lane: it gathers, springs, both forehooves strike at them, and it goes on over their
// head and away. Blocked clean, it breaks on the block instead
const HS_HIT = 42;
function ikSteedNow(e, t) {
  const s = t - e.L, x = e.tx - HS_HIT + HS_V * s, c = (x - e.tx) / HS_STRIDE + 0.3, run = ikStride(c), K = [[-0.2, 'gather'], [-0.15, 'gather'], [0, 'strike', 'in'], [0.05, 'strike'], [0.2, 'over'], [0.36, 'down'], [0.45, 'landing', 'in']];
  const live = s > -0.32 && s < 0.6; let p = run;
  if (live) { const w = smooth(clamp((s + 0.32) / 0.12, 0, 1)) * (1 - smooth(clamp((s - 0.46) / 0.14, 0, 1))); p = poseMix(run, ikPoseAt(K, HSP, s), w); p.wv = run.wv; }
  return { x, p, s, c, live };
}
const ikShade = (q, x, y, w0, a) => { for (let d = -2; d <= 2; d++) { const w = Math.round(w0 * Math.sqrt(1 - d * d / 6.5)); ikPx(q, x - w, y + d, '#3a3628', a, w * 2, 1); } };
FX_KINDS.ikSteed = function (q, e, u, dt, t) {
  if (e.broke && t >= e.broke) return; const N = ikSteedNow(e, t), y = e.ty + 2, up = N.p.up || 0; if (N.x < -90 || N.x > 760) return;
  ikShade(q, N.x, y, 27 - up * 0.4, 0.36); ikRush(q, N.x, y, t, e.seed, IK_WET, 0.9, up);
  if (N.live) { ikHorse(e.st = e.st || {}, N.p, {}); ikPut(q, e.st, N.x, y, 1); } else ikPut(q, ikHorseAt(N.c, {}), N.x, y, 1);
  q.globalAlpha = 1;
};
// its hooves landing: two black crescents punched on the air, and the ink thrown forward off them
FX_KINDS.ikHoofs = function (q, e, u, dt) {
  const r = 11 * easeOut(clamp(dt / 0.07, 0, 1)), g = clamp((dt - 0.09) / 0.2, 0, 1);
  for (const [ox, oy] of [[0, -5], [4, 6]]) for (let a = -125; a <= 125; a += 3) {
    const w = 3.4 * Math.cos(a * D2R * 0.72) * (1 - g);
    for (let j = 0; j < w; j += 0.7) { if (hash2(a, Math.floor(j), e.seed) < g * 0.8) continue; ikPx(q, e.x + ox + Math.cos(a * D2R) * (r - j) + 10 * g, e.y + oy + Math.sin(a * D2R) * (r - j) * 0.9, j < 0.8 ? IK_WET.h : IK_WET.d); }
  }
  for (let i = 0; i < 18; i++) {
    const an = (hash2(i, e.seed, 612) - 0.5) * 2.1, v = 120 + 190 * hash2(i, e.seed, 613), s = dt - 0.01, x = e.x + 8 + Math.cos(an) * v * s, y = e.y + Math.sin(an) * v * s - 20 * s + 240 * s * s;
    if (s > 0 && s < 0.5 && y < e.fy) ikBlob(q, x, y, i % 5 ? (i % 2 ? 1 : 0) : 2, Math.cos(an) * v, Math.sin(an) * v + 480 * s);
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- hers, the red one
// Where she is on it, s seconds from the moment her brush goes through them: flat out to the hit, then pulled up at her own place
function ikRideAt(a, t) {
  const R = a.blows.find(b => b.def.rider); if (!R) return null;
  const s = t - R.L, T = R.tgt, u = a.actor, x1 = T.x - 24, S0 = 0.18, S1 = 1.02, f = { s };
  if (s < S0) { f.x = x1 + HS_V * s; f.y = T.y - 7; }
  else { const k = clamp((s - S0) / (S1 - S0), 0, 1), k2 = k * k, k3 = k2 * k; f.x = (2 * k3 - 3 * k2 + 1) * (x1 + HS_V * S0) + (k3 - 2 * k2 + k) * HS_V * (S1 - S0) * 0.9 + (3 * k2 - 2 * k3) * u.x; f.y = Math.round(lerp(T.y - 7, u.y, smooth(k))); }
  const c = (f.x - x1) / HS_STRIDE + 0.1, run = ikStride(c), K = [[0.7, 'brake'], [0.9, 'brake'], [1.08, 'rear', 'out'], [9, 'rear']], w = smooth(clamp((s - 0.56) / 0.2, 0, 1));
  f.p = w > 0 ? poseMix(run, ikPoseAt(K, HSP, s), w) : run; if (w > 0) f.p.wv = run.wv + Math.max(0, s - 0.7) * 1.2; f.c = c; f.live = w > 0; f.on = s < 1.12;
  const b = ikBack(f.p), off = clamp((s - 1.08) / 0.26, 0, 1), riding = s < 1.08; f.up = riding ? -b.y : lerp(56, 0, off * off) + 9 * Math.sin(Math.PI * off); f.dx = riding ? b.x : 0;
  return f;
}
const ikScrollAct = V => { const F = V.F, a = F && (F.act || F.lastAct); return a && a.id === 'ikScroll' ? a : null; };
{
  const dBack = ART.inkmaster.drawBack;
  ART.inkmaster.drawBack = function (q, v, t) {
    dBack(q, v, t); const a = ikScrollAct(View); if (!a || t < a.t0 + a.move.runAt[1]) return;
    const f = ikRideAt(a, t); if (!f || !f.on || f.x < -90) return;
    ikShade(q, f.x, f.y, 27, 0.36); if (f.s < 0.7) ikRush(q, f.x, f.y, t, 77, IK_RED, 0.9);
    if (f.live) { ikHorse(v.ikHs = v.ikHs || {}, f.p, { red: true }); ikPut(q, v.ikHs, f.x, f.y, 1); } else ikPut(q, ikHorseAt(f.c, { red: 1 }), f.x, f.y, 1);
    q.globalAlpha = 1;
  };
}
// A wide brush's mark in red: not one shape but every hair's own line, side by side, each starting and running dry where it likes.
// P(k): { x, y, w } along it; show and gone as ikLine
function ikHairs(q, P, n, show, gone, seed) {
  for (let j = 0; j < n; j++) {
    const k = j / n; if (k > show) break; const p = P(k), f = P(Math.min(1, k + 0.02)), b0 = P(Math.max(0, k - 0.02)), dx = f.x - b0.x, dy = f.y - b0.y, L = Math.hypot(dx, dy) || 1, N = Math.ceil(p.w * 2);
    for (let i = 0; i <= N; i++) {
      const u = i / Math.max(1, N), h = Math.round((u - 0.5) * 20), r = hash2(h, seed, 651), s0 = 0.07 * hash2(h, seed, 652), e = 1 - 0.42 * r * r - 0.12 * Math.abs(u - 0.5); if (k < s0 + gone * 1.15 * (0.7 + 0.5 * r) || k > e || (k > 0.35 && hash2(h, Math.floor(k * 16), seed) < (k - 0.3) * 0.6)) continue;
      const b = (u - 0.5) * 2 * p.w, t = hash2(h, seed, 653); ikPx(q, p.x - dy / L * b, p.y + dx / L * b, show < 1 && k > show - 0.08 ? IK_RED.s : u < 0.1 || (t > 0.86 && k < 0.7) ? IK_RED.h : t < 0.22 ? IK_RED.d : t < 0.5 ? IK_RED.m : IK_RED.l);
    }
  }
  q.globalAlpha = 1;
}
// her brush through them from up there: one long red cut, down and back, as wide as they are
FX_KINDS.ikRedCut = function (q, e, u, dt) {
  const show = easeOut(clamp(dt / 0.09, 0, 1)), gone = smooth(clamp((dt - 0.16) / 0.3, 0, 1)), A = ikQuad([e.x - 6, e.y - 42], [e.x + 40, e.y - 4], [e.x - 26 - 40 * dt, e.y + 26], 6.5);
  ikHairs(q, k => { const p = A(k); p.w = 2 + 6.5 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + 0.75 * k)), 0.8); return p; }, 190, show, gone, e.seed);
  for (let i = 0; i < 20; i++) {
    const k = hash2(i, e.seed, 614), p = A(k), an = -0.4 + 1.5 * k + (hash2(i, e.seed, 615) - 0.5), v = 70 + 120 * hash2(i, e.seed, 616), s = dt - 0.07 * k; if (s < 0 || s > 0.6) continue;
    const x = p.x + Math.cos(an) * v * s, y = p.y + Math.sin(an) * v * s - 40 * s + 250 * s * s; if (y < e.fy) ikBlob(q, x, y, i % 4 ? 1 : 2, Math.cos(an) * v, Math.sin(an) * v + 400 * s, IK_RED);
  }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- places on the stage (View.posHook)
// her run, her ride; and while the herd comes from behind them, the party has turned to face it
function ikHookOn() {
  if (View.posHook && View.posHook.ik) return; const ph0 = View.posHook;
  const h = function (v, t) {
    const a = ikScrollAct(View);
    if (a) {
      const m = a.move, t1 = a.t0 + m.runAt[1];
      if (v.u === a.actor) {
        if (t >= a.t0 + m.runAt[0] && t < t1) { const r = ikRunAt(a, t); return { x: Math.round(r.x), y: r.y, up: 0 }; }
        if (t >= t1) { const f = ikRideAt(a, t); if (f && f.s < 1.36) return { x: Math.round(f.x + f.dx), y: f.y, up: Math.round(f.up) }; }
      } else if (v.u.side === 'hero' && !v.run && !v.u.down) { const d = 0.05 * (v.u.id % 3); if (t > t1 - 0.1 + d && t < ikRiderT(a) + 0.5 + d) return { x: 2 * v.u.x - v.x, y: v.y, up: 0, flip: true }; }
    }
    return ph0 ? ph0.call(this, v, t) : null;
  };
  h.ik = true; View.posHook = h;
}

// ---------------------------------------------------------------- THE PAPER
const IK_PAPER_W = AW + LPAD / APX * 2, IK_PAPER_H = AH + LPAD / APX * 2, IK_SEAL_AT = { x: 538, y: 308 };          // (the painter's seal goes low down, by the edge)
let ikPaperC = null;          // { key, c: the finished sheet, seal: it has been stamped }
const ikPaperOf = V => { const u = V.F && V.F.units.find(q => q.kind === 'inkmaster'); return u && u.mem && u.mem.paperAt != null ? { u, at: u.mem.paperAt } : null; };
// made once, from what was on the stage a moment before: the field in four thin washes over old paper
function ikPaperMake(src, key) {
  const W = IK_PAPER_W, H = IK_PAPER_H, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, c = cv(W, H), s = cv(W, H), g = c.getContext('2d'), sg = s.getContext('2d', { willReadFrequently: true });
  let wash = null;
  try {          // (blurred by way of a smaller copy, so the wash pools instead of showing every leaf)
    const m = cv(W >> 1, H >> 1), mg = m.getContext('2d'); mg.imageSmoothingQuality = 'high'; mg.drawImage(src, 0, 0, m.width, m.height); sg.drawImage(m, 0, 0, W, H);
    const d = sg.getImageData(0, 0, W, H).data, L = new Float32Array(W * H), hist = new Array(256).fill(0); let n = 0;
    for (let i = 0; i < W * H; i++) { L[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15; if (i < W * 226) { hist[L[i] | 0]++; n++; } }
    const at = f => { let k = 0, i = 0; while (i < 255 && (k += hist[i]) < n * f) i++; return i; }, lo = at(0.06), hi = Math.max(lo + 8, at(0.93)); wash = (x, y) => 1 - clamp((L[y * W + x] - lo) / (hi - lo), 0, 1);
  } catch (e) { wash = null; }
  const im = g.createImageData(W, H), D = im.data, sm = (x, y, z, k) => { const X = Math.floor(x / z), Y = Math.floor(y / z), u = smooth(x / z - X), w = smooth(y / z - Y); return lerp(lerp(hash2(X, Y, k), hash2(X + 1, Y, k), u), lerp(hash2(X, Y + 1, k), hash2(X + 1, Y + 1, k), u), w); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, e = Math.min(x, W - x, y * 1.3, (H - y) * 1.3), age = 0.5 * sm(x, y, 46, 621) + 0.5 * sm(x, y, 17, 622), fib = hash2(x >> 3, y, 623) < 0.05 ? -7 : hash2(x, y, 624) < 0.08 ? -5 : 0;
    const v = (age - 0.5) * 15 + fib - 12 * Math.pow(clamp(1 - e / 70, 0, 1), 2); let r = 166 + v, gg = 157 + v * 1.05, b = 136 + v * 1.1;          // (kept down: the lens lights up anything brighter, js/lens.js)
    if (wash) {          // (fading out to bare paper up the sky and toward our feet, its edge moving about)
      const f = smooth(clamp((y - 26) / 70, 0, 1)) * (1 - smooth(clamp((y - 206 - 10 * sm(x, 3, 30, 625)) / 34, 0, 1))), w = wash(x, y) * (0.82 + 0.36 * sm(x, y, 9, 626)) * f, k = w > 0.86 ? 0.46 : w > 0.64 ? 0.31 : w > 0.42 ? 0.18 : w > 0.22 ? 0.08 : 0, a = k + ([0.86, 0.64, 0.42, 0.22].some(q => w < q && w > q - 0.035) ? 0.05 : 0);
      r = lerp(r, 30, a); gg = lerp(gg, 34, a); b = lerp(b, 48, a);
    }
    D[i] = r; D[i + 1] = gg; D[i + 2] = b; D[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // the ground: a few long dry strokes, and that is all the floor there is
  g.fillStyle = '#4a4e5e'; g.globalAlpha = 0.16;
  for (let j = 0; j < 13; j++) { const y = 232 + j * 10 + 5 * hash2(j, 1, 627), x0 = W * hash2(j, 2, 627) * 0.8, n = 90 + 210 * hash2(j, 3, 627); for (let i = 0; i < n; i++) for (let b = 0; b < 3; b++) if (hash2(i >> 2, b, 628 + j) > 0.35 + 0.6 * Math.abs(i / n - 0.4)) g.fillRect(Math.round(x0 + i), Math.round(y + b + 2 * Math.sin(i * 0.02 + j)), 1, 1); }
  g.globalAlpha = 1; return { key, c, seal: false };
}
// where the sheet has got to: the strip runs out along the floor from her foot, off both sides, and the paper soaks up and down from it
const IK_STRIP = { y: 290, h: 25 };
const ikRollL = s => lerp(428, -60, 1 - Math.pow(1 - clamp(s / 0.75, 0, 1), 1.6)), ikRollR = s => lerp(436, 700, smooth(clamp((s - 0.1) / 0.55, 0, 1)));
const ikStripH = x => IK_STRIP.h * (0.45 + 0.55 * clamp(Math.abs(x - 432) / 90, 0, 1));
function ikPaperEdge(s, x) {          // [top, bottom] at stage x, s seconds after the kick; null: not there yet
  if (x < ikRollL(s) || x > ikRollR(s)) return null;
  let lo = 0, hi = 0.75; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (x < 432 ? ikRollL(m) < x : ikRollR(m) > x) hi = m; else lo = m; }
  const h = ikStripH(x), k = clamp((s - hi - 0.3) / 0.85, 0, 1), g = k * k * 330, n = X => { const i = Math.floor(X); return lerp(hash2(i, 5, 631), hash2(i + 1, 5, 631), smooth(X - i)); }, r = Math.min(1, g / 26);
  return [IK_STRIP.y - h - g - r * (34 * n(x / 34) + 15 * n(x / 9 + 50) + 5 * hash2(x, 2, 632)), IK_STRIP.y + h + g * 0.5 + r * (16 * n(x / 30 + 90) + 8 * n(x / 8 + 20))];
}
// how much of the screen is paper, 0..1 (the lamp's glow, the lens's dark corners)
function ikPaperK() {
  const V = View, S = App.screen === 'fight' && V.F ? ikPaperOf(V) : null; if (!S) return 0;
  const up = ikPaperUp(V, S.u, V.F.t); return smooth(clamp((V.F.t - S.at - 0.6) / 0.5, 0, 1)) * (up == null ? 1 : 1 - clamp(up / AW, 0, 1));
}
// as she falls it is rolled up again, left to right: where the roll has got to (stage x), or null
function ikPaperUp(V, u, t) {
  const v = V.of(u); if (!v || v.fallT == null) return null;
  const f0 = v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT) : t, s = t - f0 - 3.1; return s < 0 ? null : lerp(-30, AW + 40, smooth(clamp(s / 1.25, 0, 1)));
}
{
  const sb0 = View.drawSlowBack;
  View.drawSlowBack = function (g, t) {
    const S = ikPaperOf(this); if (!S || t < S.at) return sb0.call(this, g, t);
    const c = g.canvas, key = this.F.seed + ':' + S.at, s = t - S.at, up = ikPaperUp(this, S.u, t), X = x => LPAD + APX * x; if (up != null && up >= AW + 40) return sb0.call(this, g, t);
    if (!ikPaperC || ikPaperC.key !== key) ikPaperC = ikPaperMake(c, key);
    const a = ikScrollAct(this); if (a && a.stampT && t >= a.stampT && a.bi >= a.blows.findIndex(b => b.def.rider) && !ikPaperC.seal) { ikPaperC.seal = true; ikSquare(ikPaperC.c.getContext('2d'), IK_SEAL_AT.x + LPAD / APX, IK_SEAL_AT.y + LPAD / APX, 2.4, 0.9, 0); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    const part = s <= 2.1 || up != null, E = [];
    if (part) {
      g.save(); g.beginPath();
      if (up != null) g.rect(X(up), 0, c.width, c.height);
      else {
        for (let x = -LPAD / APX; x <= AW + LPAD / APX; x += 2) { const e = ikPaperEdge(s, x); if (e) E.push([x, Math.max(-9, Math.round(e[0])), Math.min(AH + 9, Math.round(e[1]))]); }
        for (const [x, y0, y1] of E) g.rect(X(x), X(y0), 2 * APX, APX * (y1 - y0));
      }
      g.clip();
    }
    g.drawImage(ikPaperC.c, 0, 0, c.width, c.height);
    if (part) g.restore();
    for (const [x, y0, y1] of E) {          // (its wet edge)
      g.fillStyle = '#5e553f'; g.globalAlpha = 0.9; g.fillRect(X(x), X(y0), 2 * APX, APX); g.globalAlpha = 0.45; g.fillRect(X(x), X(y0 + 1), 2 * APX, APX * (1 + Math.round(hash2(x, 3, 633) * 3)));
      g.globalAlpha = 0.8; g.fillStyle = '#5c5440'; g.fillRect(X(x), X(y1 - 1), 2 * APX, APX);
    }
    if (up != null) {          // the roll itself, floor to sky
      const w = 15; g.globalAlpha = 0.35; g.fillStyle = '#05060c'; g.fillRect(X(up - w - 5), 0, APX * 5, c.height); g.globalAlpha = 1;
      for (let i = -w; i <= w; i++) { const k = i / w, z = 0.5 + 0.5 * Math.sqrt(1 - k * k) - 0.22 * k; g.fillStyle = `rgb(${Math.round(172 * z)},${Math.round(162 * z)},${Math.round(140 * z)})`; g.fillRect(X(up + i), 0, APX, c.height); }
    }
    g.restore(); sb0.call(this, g, t);
  };
  // the road's lamp and its low sun are behind the sheet: their glow goes as the paper comes over them, and is back when it is rolled up
  const gl0 = Light.glow;          // (ikPaperK)
  Light.glow = function (g, extra) {
    const k = ikPaperK();
    if (!(k > 0)) return gl0.call(this, g, extra);
    const L = Stage.lanterns, N = Stage.sun; Stage.lanterns = []; Stage.sun = { x: -900, y: -900 }; try { gl0.call(this, g, extra); } finally { Stage.lanterns = L; Stage.sun = N; }
    if (k < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const b = (x, y, r, col, a) => { g.globalAlpha = a * (1 - k); g.drawImage(this.grad(col), x - r, y - r, r * 2, r * 2); }; for (const l of L) { b(l.x, l.y + 4, 24, [255, 170, 80], 0.32); b(l.x, l.y + 4, 8, [255, 210, 140], 0.3); } b(N.x, N.y, 60, this.sunCol || [255, 180, 120], 0.16); g.restore(); }
  };
  const df0 = Stage.drawFront;          // (the near trees aren't on the paper)
  Stage.drawFront = function (g) { const V = View, S = App.screen === 'fight' && V.F ? ikPaperOf(V) : null; if (S && V.F.t > S.at + 0.9 && !(ikPaperUp(V, S.u, V.F.t) > AW * 0.7)) return; return df0.call(this, g); };
}
// the two ends of the scroll while it runs out: a fat roll turning over the floor, thinner as it goes
FX_KINDS.ikRollOut = function (q, e, u, dt) {
  for (const [x, w0, dir] of [[ikRollL(dt), 9, -1], [ikRollR(dt), 5, 1]]) {
    if (x < -40 || x > AW + 40 || (dir > 0 && dt < 0.1)) continue; const gone = Math.abs(x - 432), h = ikStripH(x), w = Math.max(3, w0 - gone / 110), turn = gone / w;
    for (let y = -h - 3; y <= h + 3; y++) for (let i = -w; i <= w; i++) {
      const k = i / w, cap = Math.abs(y) > h, l = Math.sqrt(Math.max(0, 1 - k * k)); if (cap && Math.abs(k) > 0.5) continue; const line = !cap && Math.abs(Math.sin((Math.asin(clamp(k, -1, 1)) + turn * dir) * 1.5)) < 0.12;
      ikPx(q, x + i, IK_STRIP.y + y - w * 0.7, cap ? (i < 0 ? '#e0482c' : '#8a160c') : line ? '#75694f' : l > 0.8 && k < 0.1 ? '#b8ad92' : k > 0.5 ? '#7c7157' : '#a0957a');
    }
  }
  q.globalAlpha = 1;
};
// off her hand to the floor
FX_KINDS.ikRollDrop = function (q, e, u, dt) {
  const k = clamp(dt / 0.14, 0, 1), y = lerp(e.y0, e.y1, k * k), b = dt > 0.14 ? 3 * Math.abs(Math.sin((dt - 0.14) * 22)) * Math.exp(-(dt - 0.14) * 14) : 0;
  for (let j = -11; j <= 11; j++) for (let i = -8; i <= 8; i++) { const r = i / 8, cap = Math.abs(j) > 9; if (cap && Math.abs(r) > 0.5) continue; ikPx(q, e.x + i, y - 6 + j * lerp(0.3, 1, k) - b, cap ? '#c8341c' : r < -0.3 ? '#7c7157' : r < 0.4 ? '#b8ad92' : '#958a6f'); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- her poses
{
  const P = { ff: 8, fb: -7, drop: 1, lean: 1, tip: 2, gf: 18, rEx: -5, rEy: -22, rHx: -2, rHy: -27, wa: -66, lEx: 8, lEy: -20, lHx: 12, lHy: -20, lf: 1 };
  // the pot off the back of her belt, the brush turned over into it, and up in front of her face, red
  ikPoseAdd('slHip', Object.assign({}, P, { lEx: 2, lEy: -17, lHx: -5, lHy: -15, lf: 0, tip: 10, wa: -84, rHx: -8, rEx: -8, face: 4 }));
  ikPoseAdd('slPot', Object.assign({}, P, { lHx: 14, lHy: -17, pot: 1, tip: 8, rHx: 0, rHy: -33, rEx: -5, rEy: -29, wa: -20, gf: 8, face: 4 }));
  ikPoseAdd('slDip', Object.assign({}, P, { lHx: 15, lHy: -16, pot: 1, tip: 12, lean: 2, rHx: 3, rHy: -38, rEx: -3, rEy: -33, wa: 56, gf: 3, face: 4 }));
  ikPoseAdd('slDip2', Object.assign({}, P, { lHx: 15, lHy: -17, pot: 1, tip: 14, lean: 2, rHx: 4, rHy: -35, rEx: -3, rEy: -31, wa: 58, gf: 3, face: 4 }));
  ikPoseAdd('slRed', Object.assign({}, P, { ff: 6, fb: -7, drop: 0, lean: -2, tip: -12, lHx: 7, lHy: -14, pot: 1, rHx: 3, rHy: -31, rEx: -4, rEy: -27, wa: -58, gf: 16, vm: 1 }));
  // the brush into the crook of her arm; over her shoulder for the scroll; down with it; and her heel
  const V = { vm: 1, gone: 1, crk: 1, lf: 0 };
  ikPoseAdd('slBack', Object.assign({}, P, { vm: 1, crk: 1, lf: 0, lean: -3, tip: -8, rEx: -11, rEy: -31, rHx: -10, rHy: -37, wa: -92, lEx: 8, lEy: -19, lHx: 11, lHy: -14 }));
  ikPoseAdd('slDrop', Object.assign({}, P, V, { scr: 1, sr2: 8, ff: 9, fb: -8, drop: 4, lean: 5, tip: 14, rEx: 5, rEy: -22, rHx: 15, rHy: -18, wa: -92, lEx: 5, lEy: -19, lHx: 5, lHy: -13, face: 4 }));
  ikPoseAdd('slKickB', Object.assign({}, P, V, { ff: 3, fb: -15, fby: 9, drop: 1, lean: 3, tip: 8, rEx: 0, rEy: -22, rHx: 7, rHy: -20, wa: -92, lEx: 6, lEy: -21, lHx: 11, lHy: -17, face: 4 }));
  ikPoseAdd('slKick', Object.assign({}, P, V, { ff: -1, fb: 17, fby: 5, drop: 2, lean: -5, tip: -2, rEx: -9, rEy: -22, rHx: -13, rHy: -16, wa: -94, lEx: 8, lEy: -24, lHx: 14, lHy: -25 }));
  ikPoseAdd('slKickF', Object.assign({}, P, V, { ff: -1, fb: 18, fby: 12, drop: 1, lean: -6, tip: -6, rEx: -9, rEy: -23, rHx: -14, rHy: -19, wa: -95, lEx: 8, lEy: -25, lHx: 13, lHy: -29 }));
  ikPoseAdd('slSee', Object.assign({}, P, { vm: 1, gone: 1, ff: 7, fb: -6, drop: 0, lean: 0, tip: -10, rEx: -8, rEy: -21, rHx: -9, rHy: -25, wa: -90, lEx: 9, lEy: -21, lHx: 5, lHy: -16, lf: 0 }));
  // the brush laid down behind her, and away with it
  const B = { vm: 1, gone: 1, gf: 27, face: 0 };
  ikPoseAdd('slSet', Object.assign({}, P, B, { ff: 9, fb: -9, drop: 3, lean: 3, tip: 2, rEx: -9, rEy: -20, rHx: -10, rHy: -18, wa: 150, lEx: 7, lEy: -20, lHx: 11, lHy: -23 }));
  ikPoseAdd('slSet2', Object.assign({}, P, B, { ff: 11, fb: -12, drop: 8, lean: 7, tip: -2, rEx: -9, rEy: -18, rHx: -11, rHy: -14, wa: 159, lEx: 7, lEy: -18, lHx: 12, lHy: -17, face: 2 }));
  const R = Object.assign({}, P, B, { drop: 3, lean: 8, tip: 2, rn: 1, rEx: -9, rEy: -20, rHx: -12, rHy: -16, wa: 161, lEx: 7, lEy: -19, lHx: 12, lHy: -22 });
  ikPoseAdd('slRun', R); ikPoseAdd('slRun2', Object.assign({}, R, { lean: 9 }));
  // standing on its back (fl 0: the way it runs), knees loose, the brush out behind her; down through them; and up again
  const D = { vm: 1, gone: 1, fl: 0, rd: 1, ff: 9, fb: -8, drop: 5, lean: 4, tip: 0, gf: 22, lf: 1, lEx: 8, lEy: -21, lHx: 14, lHy: -24, face: 0 };
  ikPoseAdd('rdRide', Object.assign({}, D, { rEx: -9, rEy: -20, rHx: -13, rHy: -18, wa: 168 }));
  ikPoseAdd('rdBack', Object.assign({}, D, { ff: 11, fb: -9, drop: 7, lean: -2, tip: 6, rEx: -8, rEy: -26, rHx: -8, rHy: -33, wa: 218, two: 1, tk: -9, face: 2 }));
  ikPoseAdd('rdBack2', Object.assign({}, D, { ff: 11, fb: -9, drop: 8, lean: -3, tip: 8, rEx: -8, rEy: -26, rHx: -9, rHy: -33, wa: 212, two: 1, tk: -9, face: 2 }));
  ikPoseAdd('rdHit', Object.assign({}, D, { ff: 12, fb: -9, drop: 10, lean: 9, tip: 14, gf: 24, rEx: 7, rEy: -14, rHx: 13, rHy: -8, wa: 416, two: 1, tk: -9 }));
  ikPoseAdd('rdHitF', Object.assign({}, D, { ff: 12, fb: -9, drop: 9, lean: 7, tip: 12, gf: 24, rEx: 1, rEy: -14, rHx: 2, rHy: -7, wa: 486, two: 1, tk: -9 }));
  ikPoseAdd('rdUp', Object.assign({}, D, { ff: 10, fb: -8, drop: 4, lean: -2, tip: -6, rEx: -8, rEy: -24, rHx: -7, rHy: -31, wa: 592 }));
  ikPoseAdd('rdRear', Object.assign({}, D, { ff: 9, fb: -8, drop: 7, lean: 8, tip: -6, rEx: -8, rEy: -22, rHx: -10, rHy: -27, wa: 584, lHx: 13, lHy: -29 }));
  ikPoseAdd('rdOff', Object.assign({}, D, { rd: 0.6, ff: 5, fb: -3, ffy: 5, fby: 8, drop: -1, lean: 2, tip: 4, rEx: -8, rEy: -25, rHx: -9, rHy: -31, wa: 600, lEx: 8, lEy: -25, lHx: 13, lHy: -30 }));
  ikPoseAdd('rdLand', Object.assign({}, D, { rd: 0, ff: 10, fb: -9, drop: 8, lean: 5, tip: 10, rEx: -8, rEy: -19, rHx: -9, rHy: -21, wa: 616, gf: 18, lEx: 8, lEy: -18, lHx: 12, lHy: -14 }));
  // (once round with the brush: everything after it in this move counts from there)
  IK_POSES.rdRide2 = Object.assign({}, IK_POSES.rdRide, { wa: 590, rHx: -8, rHy: -29, rEx: -8, rEy: -23 });
  for (const [n, o] of [['bsTurn0', { fl: 0 }], ['bsTurn1', { fl: 1, lHx: 5, lHy: -14 }], ['sgWind', {}], ['sgStamp', {}], ['sgStampF', {}], ['sgPull', {}], ['sgHang', {}], ['sgHang2', {}]]) IK_POSES[n + 'R'] = Object.assign({}, IK_POSES[n], { adv: 0, vm: 1, gone: 1, wa: IK_POSES[n].wa + 720 }, o);
  IK_POSES.homeR = Object.assign({}, IK_POSES.home, { vm: 1, gone: 1, wa: IK_POSES.home.wa + 720 });
  // ---- Second Coat: she sees what she's after, strolls over with the brush on her shoulder, and takes her time
  const W = { vm: 1, ff: 6, fb: -5, drop: 0, lean: 1, tip: 0, gf: 15, rEx: -7, rEy: -21, rHx: -2, rHy: -26, wa: -140, lEx: 8, lEy: -20, lHx: 9, lHy: -15 };
  ikPoseAdd('ctLook', Object.assign({}, W, { lean: 3, tip: 6, lEx: 8, lEy: -27, lHx: 5, lHy: -33, lf: 1, face: 2 }));
  ikPoseAdd('ctWalk0', Object.assign({}, W, { wk: 1, adv: 0.04 })); ikPoseAdd('ctWalk1', Object.assign({}, W, { wk: 1, adv: 0.96 }));
  ikPoseAdd('ctStand', Object.assign({}, W, { adv: 1, wa: -100, rHy: -28 }));
  ikPoseAdd('ctNear', Object.assign({}, W, { adv: 1, ff: 9, fb: -7, drop: 2, lean: 4, tip: 6, gf: 26, rEx: -2, rEy: -22, rHx: 6, rHy: -24, wa: -14, lEx: -3, lEy: -19, lHx: -8, lHy: -16, face: 2 }));
  ikPoseAdd('ctBack', Object.assign({}, W, { adv: 1, ff: 7, fb: -10, drop: 3, lean: -5, tip: -8, gf: 20, rEx: -8, rEy: -27, rHx: -8, rHy: -35, wa: -118, two: 1, tk: -9, lf: 1 }));
  ikPoseAdd('ctSlap', Object.assign({}, W, { adv: 1, ff: 14, fb: -10, drop: 5, lean: 8, tip: 4, gf: 30, rEx: 6, rEy: -23, rHx: 14, rHy: -23, wa: 2, two: 1, tk: -9, lf: 1 }));
  ikPoseAdd('ctSlapF', Object.assign({}, W, { adv: 1, ff: 14, fb: -10, drop: 6, lean: 7, tip: 8, gf: 24, rEx: 3, rEy: -18, rHx: 10, rHy: -14, wa: 34, two: 1, tk: -9, lf: 1 }));
  ikPoseAdd('ctSee', Object.assign({}, W, { adv: 1, ff: 4, fb: -8, lean: -4, tip: -12, rEx: -8, rEy: -21, rHx: -9, rHy: -25, wa: -92, gf: 18, lEx: 8, lEy: -20, lHx: 6, lHy: -29, lf: 1, face: 2 }));
  ikPoseAdd('ctHome0', Object.assign({}, W, { fl: 0, wk: 1, adv: 0.97 })); ikPoseAdd('ctHome1', Object.assign({}, W, { fl: 0, wk: 1, adv: 0.02 }));
}

// ---------------------------------------------------------------- what her body shows, frame by frame
const IK_PASS = [2.3, 2.86], IK_SLAP = [-0.1, 0.05];          // (Second Coat: the brush tried along the stroke, from the move's start; and laid on it, from the hit)
const ikCoatLine = (slot, k) => { const [A, B, C] = IK_MARKS[slot].P; return { x: (1 - k) * (1 - k) * A[0] + 2 * k * (1 - k) * B[0] + k * k * C[0], y: (1 - k) * (1 - k) * A[1] + 2 * k * (1 - k) * B[1] + k * k * C[1] }; };
function ikAimTip(p, T, w) {          // her brush's tip to T (her own art), by her wrist and how far the shaft is out
  const H = castRig(IK, p).hand, d = Math.hypot(T.x - H.x, T.y - H.y), an = Math.atan2(T.y - H.y, T.x - H.x) / D2R;
  p.wa += (((an - p.wa + 900) % 360) - 180) * w; p.gf += (clamp(d - IK_HAIR + 2, 4, IK_SHAFT) - p.gf) * w;
}
{
  const st0 = ART.inkmaster.state, act0 = ART.inkmaster.actFx;
  ART.inkmaster.state = function (v, p, t, a) {
    ikHookOn(); const M = v.u.mem || {}, mine = a && a.actor === v.u ? a : null, sc = ikScrollAct(View);
    if (M.paperAt != null && t >= M.paperAt - 0.44) p.gone = 1;
    if (M.red && !(mine && mine.id === 'ikScroll' && t < mine.t0 + 0.92)) p.vm = 1;
    if (p.wk > 0.02 && mine) {
      const d = Math.abs(v.x - v.u.x), along = p.fl > 0.5 ? d : 400 - d, n = Math.floor(along / 21 + 0.5); ikWalk(p, along, 21, clamp(p.wk, 0, 1));
      if (v.ikWalkN != null && n !== v.ikWalkN) Sfx.play('ikStep'); v.ikWalkN = n;
    } else v.ikWalkN = null;
    st0(v, p, t, a);
    if (mine && mine.id === 'ikCoat' && mine.coat) {
      const c = inkAt(View, mine.target, mine.coat); if (c) mine._c = c;
      const s = t - mine.t0, b = t - mine.blows[0].L, dir = View.dirOf(v.u), C = mine._c, w1 = smooth(clamp((s - IK_PASS[0] + 0.18) / 0.2, 0, 1)) * (1 - smooth(clamp((s - IK_PASS[1]) / 0.12, 0, 1))), w2 = smooth(clamp((b - IK_SLAP[0] + 0.05) / 0.05, 0, 1)) * (1 - smooth(clamp((b - 0.06) / 0.08, 0, 1))), w = Math.max(w1, w2);
      if (C && w > 0) { const hit = w2 > w1, k = hit ? clamp((b - IK_SLAP[0]) / (IK_SLAP[1] - IK_SLAP[0]), 0, 1) : smooth(clamp((s - IK_PASS[0]) / (IK_PASS[1] - IK_PASS[0]), 0, 1)), q = ikCoatLine(mine.coat.slot, k); ikAimTip(p, ikP((C.x + q.x - v.x) * dir, C.y + q.y - v.y - (hit ? 0 : 5)), w); }
    }
    if (sc && sc.actor === v.u) {
      const s = t - sc.t0, m = sc.move;
      // the line off the brush's tip, wherever she has been
      if (mine && s >= m.runAt[0] - 0.12 && s <= m.runAt[1] + 0.05) { const q = ikAt(v, ikTip(p)), L = sc._line = sc._line || []; if (!L.length || q.x < L[L.length - 1].x - 1) L.push({ x: q.x, y: v.y + 1 }); }
      // her knees take the horse's back
      if (p.rd > 0.5) { const f = ikRideAt(sc, t); if (f && f.s < 0.6) { const b = Math.sin((f.c - 0.2) * TAU); p.drop += 1.6 * b; p.lean += 1.2 * b; } }
    }
  };
  const when = (at, t) => Math.max(0, at - t);
  ART.inkmaster.actFx = function (V, a, t, due, dir) {
    ikHookOn(); const A = a.actor, t0 = a.t0, m = a.move, b0 = a.blows[0], kind = Fx.kind, own = a.id === 'ikScroll' || a.id === 'ikCoat';
    // (a move painted in red: every mark it leaves is red)
    if (!own && b0 && b0.def.red) { Fx.kind = function (n, o) { if (/^ik/.test(n) && o.red == null) o.red = true; return kind.call(this, n, o); }; try { act0.call(this, V, a, t, due, dir); } finally { Fx.kind = kind; } }
    else act0.call(this, V, a, t, due, dir);
    if (a.id === 'ikCoat') {
      const L = b0.L, T = a.target; if (due('cpass', t0 + IK_PASS[0])) Sfx.play('ikTry', when(t0 + IK_PASS[0], t));
      if (due('cslap', L - 0.1)) { const c = a._c || { x: T.x + 20, y: T.y - 26 }; Fx.kind('ikDaub', { x: c.x, y: c.y, tx: T.x, dir, fy: T.y + 1, t0: L - 0.08, life: 0.6 }); V.shake = { t0: L, amp: 3.2, dir, len: 0.2 }; Sfx.play('ikSwish', when(L - 0.12, t)); }
    }
    if (a.id !== 'ikScroll') return;
    ikHorseWarm(1);
    const K = t0 + m.kickAt, R0 = t0 + m.runAt[0];
    if (due('pot', t0 + 0.4)) Sfx.play('ikTap', when(t0 + 0.4, t));
    if (due('dip', t0 + 0.94)) { Fx.kind('ikDip', { x: A.x + dir * 17, y: A.y - 22, red: true, t0: t0 + 0.94, life: 0.5 }); Sfx.play('ikPlop', when(t0 + 0.94, t)); }
    if (due('drips', t0 + 1.3)) for (const s of [0, 0.16, 0.34]) { Fx.kind('ikDrop', { x: A.x + dir * (20 - s * 8), y: A.y - 52, fy: A.y + 1, red: true, t0: t0 + 1.3 + s, life: 0.9 }); Sfx.play('ikDrip', when(t0 + 1.7 + s, t)); }
    if (due('take', t0 + 1.66)) Sfx.play('ikCloth', when(t0 + 1.66, t));
    if (due('drop', t0 + 1.82)) { Fx.kind('ikRollDrop', { x: A.x + dir * 20, y0: A.y - 14, y1: IK_STRIP.y, t0: t0 + 1.82, life: m.kickAt - 1.82, floor: true }); Sfx.play('ikHoofS', when(t0 + 1.95, t)); }
    if (due('kick', K)) { Fx.kind('ikRollOut', { t0: K, life: 0.8, floor: true }); Fx.dust({ x: A.x + dir * 20, y: A.y, dir, n: 8, t0: K }); V.shake = { t0: K, amp: 3, dir, len: 0.2 }; Sfx.play('ikKick', when(K, t)); Sfx.play('ikUnroll', when(K + 0.04, t)); Sfx.play('ikSoak', when(K + 0.5, t)); }
    const H0 = ikHerdT(a), R = a.blows.find(b => b.def.rider), Rt = ikRiderT(a);
    if (due('line', R0 - 0.1)) { Fx.kind('ikLongLine', { a, t0: R0, life: H0 - R0 + 1.2, floor: true }); Fx.kind('ikBlot', { x: A.x - dir * 34, y: A.y + 1, r: 7, t0: R0 - 0.1, life: 5, floor: true }); Sfx.play('ikSplat', when(R0 - 0.1, t)); Sfx.play('ikDrag', when(R0 + 0.1, t)); }
    if (due('herd', H0 - 0.3)) { Fx.kind('ikHerd', { a, t0: H0, life: Rt - H0 + 2.6, floor: true }); Sfx.play('ikHerdUp', when(H0 - 0.3, t)); }
    for (let i = 0; H0 + 0.5 + i * 0.36 < Rt + 0.5; i++) if (due('thud' + i, H0 + 0.5 + i * 0.36)) Sfx.play('ikHooves', when(H0 + 0.5 + i * 0.36, t));
    a.blows.forEach((b, i) => {
      if (b.def.rider || b.stroke) return;
      if (due('steed' + i, b.L - 1.3)) { b._hs = Fx.kind('ikSteed', { tx: b.tgt.x, ty: b.tgt.y, L: b.L, t0: b.L - 1.3, life: 3 }); if (!i) Sfx.play('ikNeigh', when(b.L - 0.5, t)); }
      if (due('hoofs' + i, b.L)) { const T = b.tgt; Fx.kind('ikHoofs', { x: T.x - 4, y: T.y - 24, fy: T.y + 1, t0: b.L - 0.01, life: 0.5 }); V.shake = { t0: b.L, amp: 4.4, dir: -dir, len: 0.24 }; }
      const E = b._hs; if (!E || E.broke) return;
      if (b.at != null && b.grade === 'clean' && b.key === 'act') {          // (it broke on their block)
        const N = ikSteedNow(E, t); E.broke = t; ikHorse({}, N.p, {}); Fx.kind('ikBreak', { bits: ikBits(320, 1), x: N.x, y: E.ty + 2, fy: E.ty + 3, cx: 10, cy: -38, vx: -20, vy: -50, t0: t, life: 2.2 }); Sfx.play('ikBoom');
      } else if (due('land' + i, b.L + 0.45)) { const x = E.tx - HS_HIT + HS_V * 0.45 + 18; Fx.dust({ x, y: E.ty + 2, dir: -dir, n: 6, t0: b.L + 0.45 }); Fx.kind('ikBlot', { x, y: E.ty + 2, r: 6, t0: b.L + 0.45, life: 3, floor: true }); Sfx.play('ikHoofS', when(b.L + 0.45, t)); }
    });
    if (!R) return;
    if (due('neigh', Rt - 0.85)) Sfx.play('ikNeigh', when(Rt - 0.85, t));
    if (due('cut', Rt - 0.05)) { const T = R.tgt; Fx.kind('ikRedCut', { x: T.x, y: T.y - 22, fy: T.y + 1, t0: Rt - 0.05, life: 0.6 }); V.shake = { t0: Rt, amp: 6, dir: -dir, len: 0.3 }; V.lights.push({ x: T.x, y: T.y - 22, r: 60, col: [255, 80, 50], a: 0.35, t0: Rt, life: 0.25 }); }
    if (due('stop', Rt + 0.74)) { Sfx.play('ikSkid', when(Rt + 0.74, t)); const f = ikRideAt(a, Rt + 0.8); for (const d of [0, 0.1, 0.2]) Fx.dust({ x: f.x + 26, y: f.y, dir: -dir, n: 6, t0: Rt + 0.76 + d }); }
    if (due('off', Rt + 1.12)) { const f = ikRideAt(a, Rt + 1.1); ikHorse({}, f.p, { red: true }); Fx.kind('ikBreak', { bits: ikBits(340, 1), x: f.x, y: f.y, fy: f.y + 2, cx: 2, cy: -40, vx: 24, vy: -46, red: true, t0: Rt + 1.12, life: 2.2 }); Sfx.play('ikBoom', when(Rt + 1.12, t)); }
    if (due('feet', Rt + 1.34)) { Fx.dust({ x: A.x, y: A.y, dir, n: 5, t0: Rt + 1.34 }); Sfx.play('ikStep', when(Rt + 1.34, t)); }
    if (a.bi > a.blows.indexOf(R)) ikStampFx(V, a, t, due, dir, Rt + m.stampAfter);
  };
  // the camera: on her hands and the pot; out with the scroll as it runs; wide for the herd; after her as she rides home, and back for the Seal
  const cc0 = ART.inkmaster.cineCam;
  ART.inkmaster.cineCam = function (V, a, t, c) {
    if (a.id !== 'ikScroll' || Settings.motion === 'reduced') return cc0 ? cc0.call(this, V, a, t, c) : null;
    const A = a.actor, s = t - a.t0, R = ikRiderT(a) - a.t0, hands = { x: A.x - 6, y: A.y - 34, z: 2.3 }, wide = { x: 296, y: 228, z: 1.1 }, home = { x: 400, y: 236, z: 1.42 };
    const K = [[0, c], [0.5, hands], [1.45, hands], [2.1, { x: A.x - 22, y: A.y - 24, z: 1.9 }], [2.95, wide], [R + 0.2, wide], [R + 1.5, home], [R + 2.2, home], [R + 2.6, c]];
    if (s < 0 || s >= K[K.length - 1][0]) return null; let i = 0; while (s >= K[i + 1][0]) i++; const [a0, p] = K[i], [a1, q] = K[i + 1], k = smooth((s - a0) / (a1 - a0));
    return { x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), z: lerp(p.z, q.z, k) };
  };
}
// the red laid on over the black: one broad slab of it, dragged right through them, dry at its far end
FX_KINDS.ikDaub = function (q, e, u, dt) {
  const show = easeOut(clamp(dt / 0.11, 0, 1)), gone = smooth(clamp((dt - 0.18) / 0.36, 0, 1)), d = e.dir, x0 = (d < 0 ? Math.max(e.x, e.tx) : Math.min(e.x, e.tx)) - d * 16, x1 = e.tx + d * 34, y = e.y;
  ikHairs(q, k => ({ x: lerp(x0, x1, k), y: y - 4 + 7 * Math.sin(k * 2.8) + k * 5, w: 8 * Math.min(1, 0.7 + k) - 1.5 * k }), 170, show, gone, e.seed);
  for (let i = 0; i < 14; i++) { const v = 60 + 130 * hash2(i, e.seed, 641), an = (hash2(i, e.seed, 642) - 0.5) * 1.4, s = dt - 0.08, x = e.tx + d * 8 + d * Math.cos(an) * v * s, Y = y + Math.sin(an) * v * s - 26 * s + 250 * s * s; if (s > 0 && s < 0.5 && Y < e.fy) ikBlob(q, x, Y, i % 4 ? 0 : 1, d * v, 480 * s, IK_RED); }
  q.globalAlpha = 1;
};

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  ikTry(S, t) { S.scrape(t, { dur: 0.5, f0: 900, f1: 1500, q: 0.8, gain: 0.066, flutter: 6, peak: 0.5 }); },
  ikSlap(S, t) { S.burst(t, { dur: 0.06, f: 1700, f1: 400, type: 'lowpass', gain: 0.3 }); S.thump(t, { f0: 170, f1: 60, dur: 0.16, gain: 0.34 }); for (let i = 0; i < 4; i++) S.drop(t + 0.06 + i * 0.05, 420 + i * 100, 0.03); },
  ikKick(S, t) { S.thump(t, { f0: 180, f1: 50, dur: 0.18, gain: 0.42 }); S.burst(t, { dur: 0.05, f: 1800, f1: 600, type: 'lowpass', gain: 0.2 }); },
  ikUnroll(S, t) { S.scrape(t, { dur: 0.85, f0: 700, f1: 2600, q: 0.6, gain: 0.13, flutter: 26, peak: 0.4 }); S.burst(t, { dur: 0.8, f: 900, f1: 3000, type: 'bandpass', q: 0.6, gain: 0.08 }); },
  ikSoak(S, t) { S.burst(t, { dur: 1.3, f: 300, f1: 1400, type: 'lowpass', gain: 0.16 }); S.ring(t + 0.1, { f: 294, dur: 2.2, gain: 0.06, parts: [1, 1.5, 2] }); },
  ikHerdUp(S, t) { S.thump(t, { f0: 44, f1: 80, dur: 0.9, gain: 0.34 }); S.scrape(t, { dur: 0.9, f0: 180, f1: 900, q: 0.7, gain: 0.12, flutter: 20, peak: 0.85 }); },
  ikHooves(S, t) { for (const [d, g] of [[0, 0.2], [0.07, 0.14], [0.16, 0.22], [0.22, 0.15]]) { S.thump(t + d, { f0: 100, f1: 46, dur: 0.09, gain: g }); S.burst(t + d, { dur: 0.02, f: 900, f1: 400, type: 'lowpass', gain: g * 0.4 }); } },
  ikHoofS(S, t) { S.thump(t, { f0: 130, f1: 48, dur: 0.16, gain: 0.34 }); S.burst(t, { dur: 0.05, f: 800, f1: 260, type: 'lowpass', gain: 0.16 }); },
  ikHoof(S, t) { for (const d of [0, 0.035]) { S.thump(t + d, { f0: 210, f1: 55, dur: 0.16, gain: 0.34 }); S.burst(t + d, { dur: 0.04, f: 1500, f1: 500, type: 'lowpass', gain: 0.22 }); } },
  ikNeigh(S, t) { for (let i = 0; i < 7; i++) S.tone(t + i * 0.075, 0.09, { type: 'sawtooth', f0: 1020 - i * 70, f1: 900 - i * 72, gain: 0.091 * (1 - i * 0.08), attack: 0.01 }); S.scrape(t, { dur: 0.55, f0: 1400, f1: 700, q: 2, gain: 0.13, flutter: 24, peak: 0.25 }); },
  ikSkid(S, t) { S.scrape(t, { dur: 0.4, f0: 900, f1: 300, q: 0.8, gain: 0.15, flutter: 30, peak: 0.2 }); },
});
