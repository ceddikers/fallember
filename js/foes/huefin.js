'use strict';
// THE HUEFIN (area 4's rare runaway; docs/plan/103-runaways.md). Its body: poses, paint, how it comes in, how it falls. Names of its own start with hfn.
//
// A cuttlefish no longer than your arm. There hasn't been any sea out here for a long time, so it swims in the air a hand above the sand and doesn't seem to have noticed. Its color's an element, and a new one goes over it from the arms back. Its rules and what it does with its turns: runaways-moves.js. Drawn facing right.
//   h pt      how high the middle of it is, and which way it points (0 level, up is more) · ft how full of water it is (1: as usual) · as ac  its arms: how far apart, and how they bend
//   fa        how big the wave along its fin is · ey its eye open · cm how much of it looks like the sand · bx
const HFN_R = {};
const hfnRamp = e => HFN_R[e] || (HFN_R[e] = (() => { const [a, b, c] = (RW_HUE_COL[e] || RW_HUE_COL.storm).map(hexRGB), m = (p, q, k) => packRGB(...p.map((v, i) => Math.round(v + (q[i] - v) * k))), D = [10, 8, 20]; return [m(D, c, 0.22), m(D, c, 0.6), m(c, b, 0.06), m(c, b, 0.48), m(b, a, 0.02), m(b, a, 0.5), m(a, [255, 255, 255], 0.3)]; })());
const HFN_PALE = rwRamp(['#2c2838', '#6c6478', '#b0a8b4', '#e4dcdc', '#fffaf4']);
// the ground it's on: it goes that color, whatever it is
const HFN_GR = {}, hfnGround = () => { const k = Stage.field || '-'; if (HFN_GR[k]) return HFN_GR[k]; const G = RW_G(), m = (a, b) => { const x = hexRGB(a), y = hexRGB(b); return '#' + x.map((v, i) => Math.round((v + y[i]) / 2).toString(16).padStart(2, '0')).join(''); }; return (HFN_GR[k] = rwRamp([G[0], G[1], m(G[1], G[2]), G[2], m(G[2], G[3]), G[3], G[4]])); };
function hfnRig(p) {
  const O = { x: p.bx, y: -p.h }, at = (x, y) => rwAdd(O, rwT(x, y, -p.pt)), A = [];
  for (let i = 0; i < 6; i++) { const z = i / 5 * 2 - 1, far = i % 2, w = (p.ph || 0) * 1.0 + i * 1.3; A.push({ far, L: rwTail(at(18.4 - 1.4 * z, 2 + z * 3), p.pt - 12 - z * p.as * (far ? 0.8 : 1) + 3 * Math.sin(w), p.ac * (0.8 + 0.3 * z) + 2 * Math.sin(w - 0.8), p.ac * 1.3 * (0.8 + 0.3 * z) + 5 * Math.sin(w - 1.6), 5, 2.5 - 0.3 * z, -1.6 + (p.lz || 0)) }); }
  return { O, at, A };
}
function hfnBody(p, C) {
  const G = hfnRig(p), { O, at, A } = G, f = p.ft, new0 = hfnRamp(C.hue), old = hfnRamp(C.was || C.hue), ph = p.ph || 0, S = (x0, y0, x1, y1, r, s, u0, u1) => { const a = at(x0, y0), b = at(x1, y1); return [a.x, a.y, b.x, b.y, r, s, 0, u0, u1]; };
  // the fin all the way round it: the near side hangs under, the far side shows over its back
  const fin = (s, z, tone, y0, r) => { const m = []; let q = null; for (let i = 0; i <= 15; i++) { const k = i / 15, x = lerp(-19.6, 9, k), e = Math.sin(Math.PI * clamp(k * 0.92 + 0.05, 0, 1)), y = s * y0 * Math.sqrt(e) * f + 0.6 + p.fa * (0.3 + e) * Math.sin(ph * 1.5 - k * 8 + (s < 0 ? 1.3 : 0)), b = at(x, y); if (q) m.push([q.x, q.y, b.x, b.y, r * (0.45 + 0.6 * e), r * (0.45 + 0.6 * e), 0, (i - 1) / 15, k]); q = b; } return { m, z, tone, k: 2 }; };
  const arm = (a, z, tone) => ({ m: a.L.slice(1).map((b, i) => [a.L[i].x, a.L[i].y, b.x, b.y, 2.4 - i * 0.34, 2.1 - i * 0.36, 0, i / 5, (i + 1) / 5]), z, tone, k: 1.8 });
  const far = A.filter(a => a.far), nM = 1 + far.length, g = [
    fin(-1, -5, 0, 8, 1.6), ...far.map(a => arm(a, -4, -0.12)),
    { m: [S(-15, 0.6, -6, 0, 4.4 * f, 8.6 * f, 0, 0.42), S(-6, 0, 6, 0, 8.6 * f, 7.8 * f, 0.42, 1)], z: 0, k: 4 },
    ...A.filter(a => !a.far).map(a => arm(a, 1.6, 0.04)),
    { m: [S(11, 0.6, 14, 1, 7.2, 6.8, 0, 0.6), S(14, 1, 18, 2.6, 6.2, 4.6, 0.6, 1)], z: 3, k: 3 },
    fin(1, 6, 0.1, 6.6, 2),
  ], nF = g.length - 1, nH = nF - 1;
  const sand = p.cm > 0.01 ? hfnGround() : null;
  a6Sculpt(g, new0, (u, v, id, x, y) => {
    const q = rwT(x - O.x, y - O.y, p.pt), at0 = (24 - q.x) / 46 + 0.05 * Math.sin(q.y * 0.6 + q.x * 0.3), d = C.k * 1.16 - at0; if (Math.abs(d) < 0.03 && C.k > 0 && C.k < 1) return HFN_PALE; const T = d > 0 ? new0 : old;
    if (p.cm > 0.01 && hash2(x >> 1, y >> 1, 23) < p.cm * 1.05) return sand;
    // dark, with bright bars going over it from end to end, and the edge of the fin lit up
    if (id === nM) { const b = q.x * 0.2 + 0.12 * Math.sin(q.y * 0.55 + q.x * 0.24) + 0.03 * q.y - ph * 0.12, k = b - Math.floor(b); return v < 0.56 && k < 0.24 ? hfnShift(T, 1, 'b') : hfnShift(T, -2, 'd'); }
    if (id === 0 || id === nF) return v * (id ? 1 : -1) > 0.1 ? hfnShift(T, 2, 'c') : T; if (id === nH) return hfnShift(T, -1, 'e'); return u > 0.62 ? hfnShift(T, 1, 'b') : hfnShift(T, -1, 'e');
  }, { amb: 0.46 });
  // its eye: that W
  const K = { k: PK('#07050e'), w: PK('#ffffff'), y: PK('#ffe9a8'), o: PK('#e8a848'), d: new0[0] }, e = at(13.4, -1.2);
  rwStamp(e, p.ey > 0.5 ? ['..ddddd..', '.dyyyyyd.', 'dywwyyyyd', 'dkywykykd', 'dkkkkkkkd', '.dkkkkkd.', '..ddddd..'] : ['.........', '..ddddd..', '.dyyyyyd.', 'dkkkkkkkd', '.ddddddd.', '.........'], K); return G;
}
const HFN_X = new Map(), hfnShift = (T, k, tag) => { const key = tag + T[3]; let R = HFN_X.get(key); if (!R) { R = T.map((c, i) => T[clamp(i + k, 0, T.length - 1)]); HFN_X.set(key, R); } return R; };
const HFN_B = Object.assign({}, EDG_STAND, { bx: 0, h: 24, pt: 4, ft: 1, as: 11, ac: -11, fa: 1.5, ey: 1, cm: 0, ph: 0, lean: 0, tip: 0, drop: 0 }), HFN_POSES = {};
{
  const W = (n, o, m) => { HFN_POSES[n] = Object.assign({}, HFN_B, m && HFN_POSES[m], o); };
  W('idle', {}); W('home', {}); W('guard', { pt: 12, as: 18, ac: -14, fa: 2.2 });
  W('flare', { pt: 18, as: 44, ac: 9, fa: 2.8, ft: 1.06, h: 27 }); W('gather', { pt: 0, as: 5, ac: -2, fa: 1, h: 23 }); W('drift', { pt: -4, as: 18, ac: -9, fa: 2.2, h: 25 });
  // it fills up, and lets go: backwards, arms trailing, thin as a dart
  W('swell', { ft: 1.17, pt: 8, as: 24, ac: -10, fa: 0.8, h: 23 }); W('swell2', { ft: 1.22, pt: 14, as: 30, ac: -12, h: 21 }, 'swell'); W('jet', { ft: 0.82, pt: -7, as: 3, ac: -0.6, fa: 0.4, h: 28 });
  W('ink', { ft: 0.9, pt: 10, as: 34, ac: 8, fa: 1, h: 25 }); W('flat', { h: 9.6, pt: 0, as: 9, ac: -3, fa: 1.1, ft: 0.9, cm: 1 });
  W('hurt', { pt: 40, as: 42, ac: 18, fa: 3.4, ft: 0.86, ey: 0 }); W('daze', { h: 13, pt: -14, as: 20, ac: -14, fa: 0.7, ey: 0 }); W('lie', { h: 8, pt: -3, as: 16, ac: -5, fa: 0.3, ft: 0.86, ey: 0 });
}
const hfnHue = v => { const u = v && v.u; return { hue: (u && u.rwHue) || 'storm' }; };
function hfnPaint(p, st) { const v = st.a5V, S = v && v.hfnS, C = S ? S.C : { hue: p.hue || 'storm', was: p.was, k: p.ck == null ? 1 : p.ck }, q = S ? Object.assign({}, p, { lz: v.rwZ || 0, ph: S.ph, as: p.as + clamp(S.vx * 0.06, -14, 14), pt: p.pt + clamp(S.vy * 0.05, -12, 12) }) : p; prBegin(p.bx - 58, -70, p.bx + 60, 10); const G = hfnBody(q, C); if (v) v.hfnG = G; }
if (typeof a5Art === 'function') rwArt('huefin', HFN_POSES, hfnPaint, { piv: 24, hitY: 24, hitX: 2, light: { k: 0.35 }, rim: '#e8f4ff', smooth: { hold: {} }, hz: 36,
  live(p, q, k) { p.h += (1.6 * Math.sin(q * 1.5) + 0.5 * Math.sin(q * 3.1)) * k; p.pt += 3 * Math.sin(q * 1.5 + 1.2) * k; p.as += 4 * Math.sin(q * 0.9) * k; p.ft += 0.018 * Math.sin(q * 2.6) * k; const e = ((q % 4.3) + 4.3) % 4.3; if (e > 4.16) p.ey = 0; },
  state(v, p, t, a) {
    // the color it has, the one it had, and how far over it the new one is
    const S = rwLag(v, t, 'hfnS'), h = (v.u && v.u.rwHue) || 'storm'; if (!S.C) S.C = { hue: h, was: h, k: 1, t0: -9 }; if (S.C.hue !== h) S.C = { hue: h, was: S.C.hue, k: 0, t0: t + (a && a.move === MOVES.hfFlush ? 0.2 : a && a.move === MOVES.hfHide ? 1.12 : 0.3) }; if (S.C.k < 1) { S.C.k = clamp((t - S.C.t0) / 0.55, 0, 1); v.st.a5T = -9; }
    S.ph = t * 4 + S.d * 0.06; v.hfnV = true;
  },
  art: { mass: 0.5, tall: 40, wide: 54, front: 18, camTall: 60, floats: true, face: { x: 12, y: -25, size: 24 }, shoulder: () => ({ x: 6, y: -24 }), hurt: (h, p) => ({ pt: p.pt + 34, as: p.as + 26, ac: p.ac + 20, ft: 0.86, ey: 0, cm: 0 }) } });
