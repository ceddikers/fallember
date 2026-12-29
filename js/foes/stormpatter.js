'use strict';
// THE STORMPATTER (area 5's rare runaway; docs/plan/103-runaways.md). Its body: poses, paint, how it comes in, how it falls. Names of its own start with ptl.
//
// A storm petrel: a bird the size of a sparrow that lives out on the open sea, and walks on it. Black, white over its tail, with yellow between its toes. Its rules and what it does with its turns: runaways-moves.js. Drawn facing right.
//   h pt     how high the middle of it is, and its breast up · nk hd  its head: up from its body, and its beak down
//   wv wb    its wings: 1 all the way up, 0 straight at you, -1 all the way down; and swept back · fz how hard they're beating · tf its tail fanned out
//   n. f.    its feet, x and y from under its body · pa: they're pattering · ey
const PTL_SK = rwRamp(['#04050a', '#0a0d17', '#141a29', '#212a3e', '#34415b', '#546684', '#8aa2c0']), PTL_WH = rwRamp(['#4c5870', '#94a4bc', '#d8e4f2', '#ffffff']), PTL_R = {};
function ptlRamps() { if (PTL_R.pri) return PTL_R; return Object.assign(PTL_R, { pri: a5R(['#05060c', '#10141f', '#222a3a', '#44526a']), sec: a5R(['#080a12', '#171c2a', '#2c3548', '#56657e']), cov: a5R(['#101624', '#2a3448', '#4c5c76', '#8ea2bc']), arm: a5R(['#080a12', '#1a2030', '#364056', '#6c7c96']), tail: a5R(['#05060c', '#10141f', '#262e40', '#4a586e']), white: a5R(['#5c6880', '#a8b8cc', '#e4eef8', '#ffffff']), leg: a5R(['#06060a', '#14141c', '#2c2c38', '#4c4c5c']), web: a5R(['#6c4408', '#d89c18', '#ffd850', '#fff4b8']), bill: a5R(['#030306', '#0c0c14', '#2a2e3c', '#7c889c']) }); }
const ptlTri = (w, a, b, c) => (w > 0 ? lerp(b, a, w) : lerp(b, c, -w));
function ptlWing(S, w, back, far) {
  const R = ptlRamps(), sw = back, q = (a, b) => lerp(a, b, sw), o = far ? 10 : 0, k = 1 - 0.32 * (1 - Math.abs(w)) * (1 - sw);
  return sfkWing(S, { a1: q(ptlTri(w, 246, 205, 128) + o, 168), a2: q(ptlTri(w, 292, 196, 62) + o, 176), a3: q(ptlTri(w, 262, 188, 104) + o, 184), pri: q(ptlTri(w, 246, 186, 122) + o, 186), sec: q(ptlTri(w, 186, 182, 168) + o * 0.5, 188), l1: 5.4 * k, l2: 8.4 * k, l3: 5.4 * k, fp: 17, fs: 9.5, wp: 2.1, n1: 5, n2: 5, ra: 1.9, curl: 0 }, far ? { pri: R.pri, sec: R.pri, cov: R.sec, arm: R.pri } : R);
}
function ptlBody(p) {
  const R = ptlRamps(), O = { x: p.bx, y: -p.h }, at = (x, y) => rwAdd(O, rwT(x, y, -p.pt)), ph = p.ph || 0, beat = p.fz * Math.sin(ph), wv = clamp(p.wv + beat, -1, 1), N = at(5.6, -1.6), B = rwGo(N, p.pt * 0.5 + p.nk, 4.2), hq = (x, y) => rwAdd(B, rwT(x, y, p.hd)), S = at(3.4, -3.6), SF = at(5.2, -4.4);
  ptlWing(SF, clamp(wv * 0.96 + 0.04, -1, 1), p.wb, true);
  // its legs: longer than you'd think, and only good for this
  const leg = (n, far) => { const pat = p.pa * Math.sin(ph * 0.5 + (far ? Math.PI : 0)), hip = at(far ? -0.6 : -2, 4), f = { x: O.x + p[n + 'x'] + 2.4 * p.pa * Math.cos(ph * 0.5 + (far ? Math.PI : 0)), y: Math.min(O.y + p[n + 'y'] - 3.4 * Math.max(0, pat), -0.8 + (p.lz || 0)) }, K = rwBend(hip, f, 5.4, 8.6, 1), a = f.y > -2 + (p.lz || 0) ? 4 : 40 + p[n + 'y'] * 0; prPart(); if (far) prNoRim(); prChain([hip, K.J, K.B], [1.3, 0.8, 0.7], R.leg); prPart(); prNoRim(); const u = castAt(K.B, a); prPoly([u(-0.6, 0), u(4.2, -2), u(4.8, 0.2), u(3.6, 1.8)], R.web, 0.3); prLine(u(0), u(4.6, -1.8), R.leg.m, false); prLine(u(0), u(4.6, 0.6), R.leg.m, false); };
  leg('f', true);
  // its tail: square, a bit of a fork in it
  { const T = at(-8.6, 0.4); for (const [a, l] of [[-1, 9], [0.7, 8.4], [-0.45, 8.2], [0.25, 7.6], [0, 7.6]]) sfkFeather(T, 180 - p.pt + a * 13 * p.tf, l, 1.7, R.tail, 0, 0.95); }
  const m = L => L.map(([a, b, c, d, r, s, z, u0, u1]) => { const A = at(a, b), D = at(c, d); return [A.x, A.y, D.x, D.y, r, s, z || 0, u0, u1]; });
  a6Sculpt([
    { m: [...m([[-9.6, 0.4, -3, 0.6, 2.6, 5.6, 0, 0, 0.42], [-3, 0.6, 3, 0.4, 5.8, 6.4, 0, 0.42, 0.9]]), [at(3.4, 0).x, at(3.4, 0).y, N.x, N.y, 6.2, 5.2, 0, 0.9, 1.1], [N.x, N.y, B.x, B.y, 5, 4.8, 0, 1.1, 1.4]], z: 0, k: 4, hair: 30, len: 3, fur: -1, tuft: 1 },
    { m: [[B.x, B.y, hq(1, 0.3).x, hq(1, 0.3).y, 5.3, 4.7]], z: 1.5, k: 3, hair: 8, len: 2, tuft: 1 },
  ], PTL_SK, (u, v, id) => (id === 0 && u > 0.1 && u < 0.36 && v < 0.75 ? PTL_WH : null), { amb: 0.44 });
  // its beak, with the tube on top of it that salt runs out of; and its eye
  { prPart(); prNoRim(); prPoly([hq(4.8, -0.6), hq(7, -0.4), hq(9.2, 0.6), hq(9.4, 2), hq(7.4, 1.3), hq(4.8, 1.7)], R.bill, 0.6); prDot({ x: Math.round(hq(6.4, -0.8).x), y: Math.round(hq(6.4, -0.8).y) }, R.bill.h); }
  rwStamp(hq(1.9, -0.8), p.ey > 0.5 ? ['.ggg.', 'gwwkg', 'gwkkg', 'gkkog', '.ggg.'] : ['.....', '.....', 'ggggg', 'gkkkg', '.....'], { g: PK('#7288a8'), k: PK('#020204'), w: PK('#ffffff'), o: PK('#5a6c94') });
  leg('n', false); ptlWing(S, wv, p.wb, false); return { O, at, B, S, wv };
}
const PTL_B = Object.assign({}, EDG_STAND, { bx: 0, h: 54, pt: 14, nk: 26, hd: 2, wv: 0.1, wb: 0, fz: 0.75, tf: 1, nx: -5, ny: 10, fx: -2, fy: 9, pa: 0, ph: 0, ey: 1, lean: 0, tip: 0, drop: 0 }), PTL_POSES = {};
{
  const W = (n, o, m) => { PTL_POSES[n] = Object.assign({}, PTL_B, m && PTL_POSES[m], o); };
  W('idle', {}); W('home', {}); W('guard', { pt: 26, tf: 1.6, wv: 0.3 });
  // wings shut, straight down; and out again just before it hits anything
  W('fold', { h: 57, pt: -10, wv: 0.4, wb: 0.9, fz: 0, tf: 0.4, hd: 16, nx: -9, ny: 4, fx: -8, fy: 4 }); W('drop', { h: 34, pt: -38, wb: 1, fz: 0, tf: 0.3, hd: 18, nx: -10, ny: 2, fx: -9, fy: 2 });
  // it walks, wings straight up, and the ground's the sea to it
  W('patA', { h: 14.5, pt: 24, nk: 20, hd: 14, wv: 0.86, wb: 0, fz: 0.16, tf: 1.5, nx: -1, ny: 13.6, fx: 2, fy: 13.6, pa: 1 }); W('patB', { h: 16.5, pt: 30, hd: 20, wv: 0.74 }, 'patA'); W('patC', { h: 12.4, pt: 8, wv: 1, fz: 0, pa: 0.2 }, 'patA');
  W('lowHome', { h: 14, pt: 20, nk: 30, hd: 6, wv: 0.8, fz: 0.14, tf: 1.2, nx: -1, ny: 13.2, fx: 3, fy: 13.2, pa: 0.35 });
  W('beatU', { h: 26, pt: 42, wv: 1, fz: 0, tf: 1.6, nx: -4, ny: 12, fx: -1, fy: 12 }); W('beatD', { h: 36, pt: 36, wv: -0.95, fz: 0, tf: 1 }, 'beatU'); W('glide', { h: 57, pt: 6, wv: 0.42, fz: 0.05, tf: 0.8, nx: -9, ny: 5, fx: -8, fy: 5 });
  W('look', { pt: 30, nk: 50, hd: -14, fz: 0.8, wv: 0.1 }); W('bank', { h: 56, pt: 10, wv: 0.7, wb: 0.34, fz: 0.2, tf: 0.5, nx: -10, ny: 3, fx: -9, fy: 3 });
  W('hurt', { h: 50, pt: 62, nk: -20, hd: -30, wv: 0.5, fz: 0, tf: 2, nx: 3, ny: 12, fx: 7, fy: 10, ey: 0 }); W('daze', { h: 7.4, pt: 2, nk: -4, hd: 24, wv: -0.24, wb: 0.42, fz: 0, tf: 1.2, nx: -6, ny: 6, fx: -3, fy: 6, ey: 0 });
  W('lie', { h: 5.8, pt: -4, nk: -14, hd: 14, wv: -0.12, wb: 0.66, fz: 0, tf: 1.4, nx: -11, ny: 4.6, fx: -9, fy: 4.6, ey: 0 });
}
function ptlPaint(p, st) { const v = st.a5V, S = v && v.ptlS, q = S ? Object.assign({}, p, { ph: S.ph, lz: v.rwZ || 0, pt: p.pt + clamp(S.vy * 0.05, -10, 16) }) : p; prBegin(p.bx - 60, -104, p.bx + 50, 10); const G = ptlBody(q); if (v) v.ptlG = G; }
if (typeof a5Art === 'function') rwArt('stormpatter', PTL_POSES, ptlPaint, { piv: 54, hitY: 48, hitX: 2, light: { k: 0.5 }, rim: '#b8d4f4', hz: 40, smooth: { hold: {} },
  live(p, q, k, v) {
    // down on the ground it stays down there, on its toes, till its next turn
    const low = v && v.u && v.u.rwUp === false ? 1 : 0; if (low) for (const n in PTL_POSES.lowHome) if (typeof p[n] === 'number' && n !== 'fl') p[n] = PTL_POSES.lowHome[n];
    p.h += (low ? 0.7 * Math.sin(q * 3.3) : 3 * Math.sin(q * 1.4) + 1.2 * Math.sin(q * 3.7)) * k; p.pt += (low ? 2 : 4) * Math.sin(q * 1.4 + 1) * k; const c = ((q % 4.7) + 4.7) % 4.7, a = smooth(clamp(Math.min(c - 2.4, 3.5 - c) / 0.12, 0, 1)); p.nk += 18 * a * k; p.hd -= 10 * a * k; const e = ((q % 3.1) + 3.1) % 3.1; if (e > 3.02) p.ey = 0;
  },
  state(v, p, t) { const S = rwLag(v, t, 'ptlS'), dt = clamp(t - (S.pt0 == null ? t : S.pt0), 0, 0.06); S.pt0 = t; S.ph = (S.ph || 0) + dt * (p.pa > 0.6 ? 34 : 25); },
  art: { mass: 0.4, tall: 62, wide: 50, front: 12, camTall: 84, floats: true, face: { x: 12, y: -58, size: 22 }, shoulder: () => ({ x: 4, y: -48 }), hurt: (h, p) => ({ pt: p.pt + 44, nk: p.nk - 30, hd: p.hd - 30, fz: 0, wv: 0.5, wb: 0, tf: 2, ey: 0 }) } });
