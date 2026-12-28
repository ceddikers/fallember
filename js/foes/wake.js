'use strict';
// THE WAKE (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with wke.
// The approved drawing is tools/area6looks/wake.js; this is that one with its numbers turned into pose numbers. wkeFront is her from in front, for SHUT.
// Her hands are in her pockets and her eyes are shut, in everything she does. She never looks round.
const WKE = {
  ct: a5R(['#040c14', '#0c1e2a', '#183642', '#2c545c', '#54848a', '#a0c8c0']), ctF: a5R(['#030810', '#08161e', '#10262e', '#1c3c44', '#305a60']), in: a5R(['#1c0c0c', '#54241c', '#a04c2c', '#e08c4c', '#ffd49c']), wh: a5R(['#5c6c80', '#a0b0b8', '#dce4e0', '#ffffff', '#ffffff']), skin: a5R(['#180c10', '#3c201c', '#6c4030', '#a06c4c', '#dca878']), hair: a5R(['#5c6878', '#98a4b0', '#d4dce0', '#ffffff', '#ffffff']),
  bt: a5R(['#04060c', '#0c1018', '#1c222c', '#343e48', '#60707a']), gd: a5R(['#4c2c10', '#a06c24', '#e8b050', '#ffe8a4', '#ffffff']), face: a5Pal({ a: '#28140f', s: '#4c2c20', S: '#7c4c34', T: '#c08458', b: '#c8d0d8', k: '#0c0808', i: '#ffe4a0', w: '#ffffff', q: '#6c3c2c' }),
};
const WKE_RIG = { sw: 9, sy: -10.5, ua: 18, fa: 15, th: 25.4, ca: 25, hw: 2.6, nk: -15, hd: -9 };
// cw: how far the coat's blown back (1 as on her card). wd: the scarf, straight out behind her (1) or hanging (0). sw: how far behind her they've been left just now. ht: a clock for them
const WKE_B = { fl: 1, lean: 0, drop: 0, jy: 0, go: 0, gait: 0, sw: 0, hx: 0, hy: -52, cx: 0.6, cy: -77.4, cl: 1, ff: 7, ffu: 0, fb: -6, fbu: 0, tip: 5, er: -1, el: -1, cw: 0.16, wd: 0.34, ht: 0, shk: 0 }, WKE_POSES = { idle: Object.assign({}, WKE_B) };
{
  const W = (n, o, b) => (WKE_POSES[n] = Object.assign({}, b ? WKE_POSES[b] : WKE_B, o));
  W('guard', { cx: -0.6, cl: -1, tip: 10, cw: 0.24, wd: 0.42 }); W('hurt', { hx: -4, hy: -49, cx: -9, cy: -73, cl: -13, tip: 20, ff: 10, fb: -14, cw: 0.05, wd: 0.7 }); W('daze', { hx: -7, hy: -29, cx: 1, cy: -51, cl: 26, tip: 34, ff: 17, fb: -27, cw: 0.5, wd: 0.1 });
  // walking (her feet are put down by state, below), and stopped
  W('w', { hx: 0, hy: -47, cx: 2.4, cy: -72, cl: 5, tip: 3, ff: 19, fb: -20, cw: 1, wd: 1 }); W('st', { hx: 0, hy: -52, cx: 0, cy: -77.6, cl: 0, tip: 9, ff: 4, fb: -5, cw: 0.3, wd: 0.5 });
  // going down into it, one step at a time
  W('d1', { hy: -48, cx: 2, cy: -73, cl: 6, tip: 12, ff: 16, fb: -12, cw: 0.5, wd: 0.6 }); W('d2', { hy: -48, cx: 2, cy: -73, cl: 6, tip: 14, ff: -10, fb: 14, cw: 0.5, wd: 0.6 });
  for (const n in WKE_POSES) { const p = WKE_POSES[n]; for (const c of ['wk', 'wg', 'hid', 'roll']) if (p[c] == null) p[c] = 0; if (p.piv == null) p.piv = 46; }
}
const wkeMix = (A, B, k) => A.map((a, i) => { const p = a5P(a), q = a5P(B[i]), x = lerp(p.x, q.x, k), y = lerp(p.y, q.y, k); return [x, y, p.c || q.c ? 1 : 0]; });          // (k: 0 the first, 1 the second)
// the scarf: seven lengths of it, each one following the one before
function wkeScarf(p, C, H) {
  const T = p.ht || 0, w = clamp(p.wd, 0, 1.15), P = [C(-3, -12), H(-14, 5)]; let x = P[1].x, y = P[1].y; for (let i = 0; i < 7; i++) { const u = (i + 1) / 7, a = lerp(78 - 26 * u, 4 + 20 * u, clamp(w, 0, 1)) + (9 + 19 * u) * Math.sin(T * (2.2 + 3.4 * w) - i * 0.95) * (0.35 + 0.65 * w) - clamp(p.sw, -14, 14) * 1.4 * u; x -= Math.cos(a * D2R) * 12.6; y += Math.sin(a * D2R) * 12.6; P.push({ x, y: Math.min(-3, y) }); } return P;
}
function wkeCloth(L, W, am, R) {
  const S = a5Sp(L, 7, true), m = S.length - 1, at = k => { const f = k * (W.length - 1), i = Math.min(W.length - 2, Math.floor(f)); return lerp(W[i], W[i + 1], f - i); }, nn = S.map((q, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(m, i + 1)], D = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: -(b.y - a.y) / D, y: (b.x - a.x) / D }; }), E = v => S.map((q, i) => ({ x: q.x + nn[i].x * v * at(i / m), y: q.y + nn[i].y * v * at(i / m) })), e = S[m], a = Math.atan2(e.y - S[m - 3].y, e.x - S[m - 3].x), w = at(1), end = [[7, 0.9], [2, 0.5], [11, 0.2], [3, -0.2], [8, -0.6], [1, -0.9]].map(([u, v]) => [e.x + Math.cos(a) * u - Math.sin(a) * v * w, e.y + Math.sin(a) * u + Math.cos(a) * v * w, 1]);
  a5Mass([['p', E(1).concat(end, E(-1).reverse()), 4, 0.8]], R, { dir: a, len: 12, wid: 1.4, grain: 0.3, soft: 0, amb: am, folds: [{ p: E(0.35), w: 2.6, d: 0.32 }, { p: E(-0.5), w: 2, d: 0.26 }] });
}
function wkePaint(p) {
  prBegin(-122, -120, 46, 8); const q = Object.assign({ rx: p.hx + 6, ry: p.hy + 4, lx: p.hx + 13, ly: p.hy + 3 }, p), G = a5eRig(q, WKE_RIG), R = WKE, { C, h, hd } = G, H = (x, y) => ({ x: hd.x + x, y: hd.y + y }), k = clamp(p.cw, 0, 1.1), z = -clamp(p.sw, -14, 14), fl = 1.6 * Math.sin((p.ht || 0) * 3.1) * (0.3 + k), hm = (x, y, u = 1, c = 0) => { const o = h(x + (z * 0.7 + fl) * u, y); return [o.x, Math.min(-1, o.y), c]; };
  wkeCloth(wkeScarf(p, C, H), [3.6, 5, 6.6, 6.4, 5.4, 6, 7, 6.6, 5], 0.02, R.wh);
  a5eSleeve(G.sL, G.eL, G.hL, 5, R.ctF, { k: 1 });
  const toe = (f, up) => clamp(-(f - 4) * 0.5, -14, 0) + (up > 0.5 ? 14 + up * 3 : f < -12 ? 26 : 0);
  for (const [s, kn, a, far, t] of [[2.6, G.kF, G.aF, 1, toe(p.ff, p.ffu)], [-2.6, G.kB, G.aB, 0, toe(p.fb, p.fbu)]]) { a5eTrouser(h(s, 0), kn, a, far ? 5.4 : 6, far ? R.ctF : R.bt, { k: 0.9, r2: 0.6 }); a5eBoot(a, R.bt, { s: 0.98, h: 18, t, m: { amb: far ? 0.06 : 0.14 } }); }
  // the coat: heavy, to her ankles, open, moving a beat behind her
  a5Mass([['p', a5Sp(wkeMix([h(-4, -6), h(-9, 6), hm(-12, 22, 0.4), hm(-15, 41, 1, 1), hm(-8, 44, 1, 1), hm(-4, 34, 0.7), h(0, 20), h(4, 4)], [h(-4, -6), h(-13, 4), hm(-24, 22, 0.5), hm(-42, 40, 1, 1), hm(-29, 45, 1, 1), hm(-16, 34, 0.7), h(-4, 20), h(4, 4)], k), 6), 6, 0.8]], R.in, { dir: 2, len: 12, grain: 0.2, amb: -0.06 });
  const fx = clamp((p.ff - 8) * 0.5, -8, 8);
  a5Mass([['p', a5Sp(wkeMix([C(-2, -16), C(-10, -11), C(-9.6, 0), C(-8, 12), h(-11, 4), hm(-13, 22, 0.4), hm(-16, 40, 1, 1), hm(-3, 44, 1, 1), hm(-1, 26, 0.6), h(1, 10), h(4, 12), hm(8 + fx, 40, 0.7, 1), hm(14 + fx, 37, 0.7, 1), h(11, 10), h(9, -2), C(9, 10), C(9.4, 0), C(8.4, -11), C(3, -16)], [C(-2, -16), C(-10, -11), C(-9.6, 0), C(-8, 12), h(-12, 4), hm(-20, 20, 0.5), hm(-37, 38, 1, 1), hm(-20, 44, 1, 1), hm(-9, 26, 0.6), h(0, 10), h(5, 12), hm(8 + fx, 36, 0.5, 1), hm(15 + fx, 30, 0.5, 1), h(12, 8), h(9, -2), C(9, 10), C(9.4, 0), C(8.4, -11), C(3, -16)], k), 6), 8, 0.9]], R.ct, { dir: 1.6, len: 14, wid: 1.9, grain: 0.16, amb: 0.08, folds: [{ p: [C(5, -14), C(2, 0), h(0, 0), h(-3, 14)], w: 3, d: 0.36 }, { p: wkeMix([C(-7, -8), C(-7, 10), h(-11, 22), hm(-13, 38)], [C(-7, -8), C(-7, 10), h(-16, 22), hm(-30, 40)], k), w: 3.4, d: 0.32 }, { p: wkeMix([h(-3, 0), h(-6, 18), hm(-8, 40)], [h(-3, 0), h(-10, 18), hm(-20, 38)], k), w: 3, d: 0.28 }, { p: [h(6, 0), h(9, 14), hm(11 + fx, 34)], w: 2.6, d: 0.28 }] });
  for (const j of [-8, -1, 6, 13]) { const b = C(6.4, j); a5Dot(b.x, b.y, R.gd.t[3]); a5Dot(b.x, b.y + 1, R.gd.t[2]); }
  const tn = Math.round(p.tip / 6) * 6; a5Mass([['c', G.n, clbOff(hd, -0.4, 4), 3, 2.8]], R.skin, { grain: 0, amb: 0 }); a5Mass([['c', H(-3, -3), H(0, -5), 6.6, 6.2]], R.hair, { dir: 0.4, len: 3, wid: 1.1, grain: 0.4, amb: 0.1 }); a5eFace(hd, R.face, 'shut', tn);
  const hs = -z * 0.12 - 1.4 * k; a5Mass([...a5Lock([H(-1, -9), H(4, -9.6), H(7.4, -7)], 1.7, 0.7), ...a5Lock([H(-3, -8.6), H(-7.6 + hs * 0.4, -5), H(-8 + hs, 1)], 2.2, 0.7)], R.hair, { dir: 0.4, len: 3, wid: 1.1, grain: 0.36, amb: 0.2 });
  a5Mass([['p', a5Sp([H(8.4, 4.6), H(3, 6), H(-5, 4), H(-9, 6), C(-10, -12), C(-1, -9), C(6, -11), H(8.4, 9)], 5), 4, 0.9]], R.wh, { dir: 0.2, len: 7, grain: 0.18, amb: 0.14, folds: [{ p: [H(8, 7), H(0, 9), H(-9, 8)], w: 2, d: 0.34 }] });
  // hands in her pockets
  a5eSleeve(G.sR, G.eR, G.hR, 5.4, R.ct, { k: 1, m: { amb: 0.12 } }); a5Mass([['c', clbOff(G.hR, -3.4, 1), clbOff(G.hR, 3, -1), 1.3, 1.3]], R.ct, { grain: 0, soft: 0, amb: 0.26 });
}

// ---------------------------------------------------------------- from in front. f: 0 to 1, once round is two steps. The sun's straight behind her
function wkeFrontPaint(f) {
  prBegin(-46, -120, 70, 8); const R = WKE, w = f * TAU, bob = -1.6 * Math.abs(Math.cos(w)), Y = y => y + bob, P = (x, y) => ({ x, y: Y(y) }), lift = s => Math.max(0, Math.sin(w + (s > 0 ? 0 : Math.PI))) * 7, sway = 1.2 * Math.sin(w);
  // the scarf, off to one side and behind
  wkeCloth([P(4, -92), P(16, -90 + 2 * Math.sin(w)), P(28, -92 - 3 * Math.sin(w - 0.8)), P(40, -88 + 4 * Math.sin(w - 1.7)), P(52, -86 - 5 * Math.sin(w - 2.6)), P(62, -80 + 5 * Math.sin(w - 3.4))], [3, 5, 6, 5.6, 6, 5], 0, R.wh);
  for (const s of [-1, 1]) { const u = lift(s), a = { x: s * 4.6 + sway * 0.3, y: -4 - u }, h = P(s * 4.4 + sway * 0.4, -52), kn = { x: s * (5.6 - 0.04 * u), y: Y(-27) - u * 0.7 }; a5eTrouser(h, kn, a, 5.8, u > 1 ? R.ctF : R.bt, { k: 0.9, r2: 0.66 }); a5Mass([['c', { x: a.x, y: a.y - 12 }, { x: a.x, y: a.y }, 4, 3.6], ['c', { x: a.x - 0.6, y: a.y + 1 }, { x: a.x + 0.6, y: a.y + 2 }, 3.8, 3.4]], R.bt, { grain: 0.16, amb: 0.1 }); }
  a5Mass([['c', P(sway * 0.4, -86), P(sway * 0.4, -58), 5.4, 5]], R.ctF, { grain: 0.1, amb: 0.02 });
  // the coat: two sides of it, coming open below the last button
  for (const s of [-1, 1]) { const o = 2.4 * Math.sin(w * 1 + s); a5Mass([['p', a5Sp([P(s * 0.4 + sway * 0.4, -92), P(s * 11, -89), P(s * 12.4, -78), P(s * 10.6, -64), P(s * 12.6 + sway * 0.4, -52), P(s * 16 + o * 0.4, -30), [s * 21 + o, Y(-11), 1], [s * 10 + o * 0.8, Y(-8), 1], P(s * 6.4, -30), P(s * 1.4 + sway * 0.4, -56)], 6), 7, 0.9]], R.ct, { dir: 1.6, len: 14, wid: 1.9, grain: 0.16, amb: 0.02, folds: [{ p: [P(s * 5, -88), P(s * 4, -66), P(s * 6, -44)], w: 3, d: 0.34 }, { p: [P(s * 10, -56), P(s * 13, -32), P(s * 17 + o, -12)], w: 3, d: 0.3 }] }); }
  for (const j of [-84, -77, -70, -63, -56]) { a5Dot(-3 + sway * 0.4, Y(j), R.gd.t[2]); a5Dot(4 + sway * 0.4, Y(j), R.gd.t[2]); }
  for (const s of [-1, 1]) { const S = P(s * 11.6, -86), E = P(s * 17.4, -69), D = P(s * 12.4, -54); a5eSleeve(S, E, D, 5, R.ct, { k: 1, m: { amb: 0.06 } }); a5Mass([['c', clbOff(D, -2.6, 0), clbOff(D, 2.6, 0), 1.2, 1.2]], R.ct, { grain: 0, soft: 0, amb: 0.22 }); }
  // her face: two shut eyes, and her hair's all over the place
  const h = P(sway * 0.5, -101); a5Mass([['c', clbOff(h, -0.6, -3), clbOff(h, 0.6, -1.6), 8, 7.6]], R.hair, { dir: 1.6, len: 4, wid: 1.1, grain: 0.36, amb: 0.02 }); a5Mass([['c', clbOff(h, 0, 5), clbOff(h, 0, 10), 3.2, 3.2]], R.skin, { grain: 0, amb: -0.1 }); a5Map(['..asSSSsa..', '.asSSSSSsa.', '.sSSSTSSSs.', '.bbbSSSbbb.', '.sSSSTSSSs.', '.kkkSTSkkk.', '.sqSSTSSqs.', '.asSssSSsa.', '..sSSSSSs..', '...sSSSs...'], R.face, h.x, h.y, 5, 3, 0);
  a5Mass([...a5Lock([clbOff(h, 1, -10), clbOff(h, -4, -9), clbOff(h, -7.4, -4), clbOff(h, -7.6, 2)], 2.5, 0.7), ...a5Lock([clbOff(h, -1, -10), clbOff(h, 4, -9.4), clbOff(h, 7.4, -4), clbOff(h, 8, 1)], 2.5, 0.7), ...a5Lock([clbOff(h, 2, -9.6), clbOff(h, -1, -7), clbOff(h, -4.4, -3.4)], 2.2, 0.6), ...a5Lock([clbOff(h, 1, -9.6), clbOff(h, 3, -7), clbOff(h, 4.6, -4)], 2, 0.6), ...a5Lock([clbOff(h, -4, -10), clbOff(h, 0, -11.4), clbOff(h, 4, -10.6)], 1.8, 0.8)], R.hair, { dir: 1.5, len: 4, wid: 1.1, grain: 0.36, amb: 0.14 });
  a5Mass([['p', a5Sp([clbOff(h, -8, 7), clbOff(h, 0, 9), clbOff(h, 8, 7), clbOff(h, 10, 12), clbOff(h, 0, 15.6), clbOff(h, -10, 12)], 5), 4, 0.9]], R.wh, { dir: 0.1, len: 7, grain: 0.18, amb: 0.1, folds: [{ p: [clbOff(h, -8, 10), clbOff(h, 0, 12), clbOff(h, 8, 10)], w: 2, d: 0.34 }] });
  a6Light(1, { dim: 0.36, wash: 0.1, sun: '#ffd49c', cool: '#ffc488' });
}
const WKE_FR = { L: [], S: new Map(), n: 8 };
function wkeFrontShoot(i) { wkeFrontPaint(i / WKE_FR.n); const st = {}; sprKeep(st, true, null, '#ffe0b0'); const c = document.createElement('canvas'); c.width = st.w; c.height = st.h; c.getContext('2d').drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); WKE_FR.L[i] = { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy }; }
// her at k times her size. The small ones are made once each, with hard edges
function wkeFrontAt(i, k) {
  const A = WKE_FR.L[i] || WKE_FR.L[0]; if (!A) return null; if (k > 0.97) return Object.assign({ k }, A); const z = Math.max(4, Math.round(A.h * k)), id = i * 1000 + z; let e = WKE_FR.S.get(id); if (e) return e; const s = z / A.h, w = Math.max(3, Math.round(A.w * s)), c = document.createElement('canvas'); c.width = w; c.height = z; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(A.c, 0, 0, A.w, A.h, 0, 0, w, z);
  const im = g.getImageData(0, 0, w, z), D = im.data; for (let j = 0; j < D.length; j += 4) { const a = D[j + 3]; D[j + 3] = a > 96 ? 255 : 0; } g.putImageData(im, 0, 0); e = { c, w, h: z, ox: A.ox * s, oy: A.oy * s, k: 1 }; WKE_FR.S.set(id, e); return e;
}

a6Art('wake', 1, WKE_POSES, wkePaint, { piv: 46, hitY: 60, hitX: 0, hz: 30, stride: 100, lit: { front: true, dim: 0.14, wash: 0.34 }, smooth: { hold: { tip: 0.6, cl: 0.4 } },
  live(p, q, k) { const s = Math.sin(q * 0.9); p.cy -= 0.6 * s * k; p.cl += 0.4 * s * k; p.tip += 1.2 * Math.sin(q * 0.9 - 1) * k; p.wd += 0.05 * Math.sin(q * 0.5) * k; },
  state(v, p, t, a) {
    const F = View.F, S = v.wkSw && v.wkSw.F === F ? v.wkSw : (v.wkSw = { F, t, x: v.x, cx: p.cx, a: 0, va: 0, g: 0, ph: 0 }), dt = clamp(t - S.t, 0, 0.06), dx = v.x - S.x, on = Math.abs(dx) < 40;
    // her feet go down where they go down and stay there: once round is a hundred pixels. She only ever walks that way. The other way, something's taking her
    if (dt > 0) { const mine = (a && a.sf && a.actor === v.u) || (F && F.arrive && F.arrive[v.u.id] != null && t < F.arrive[v.u.id] + 2.4), sp = on && mine && dx < 0 ? -dx / dt : 0; if (sp > 0) S.ph -= dx / 100; S.g = clamp(S.g + (sp > 14 ? dt : -dt) / 0.2, 0, 1); const X = clamp((on ? -dx : 0) / dt * 0.4 + (p.cx - S.cx) / dt * 0.5, -260, 260), A = X * 0.028 + 0.7 * Math.sin(t * 0.8); S.va += ((A - S.a) * 60 - S.va * 9) * dt; S.a += S.va * dt; S.cx = p.cx; } S.t = t; S.x = v.x;
    p.wk = S.ph; p.wg = S.g; rfeWalk(p, 50, 8, 3.4); p.cl += 1.6 * S.g * Math.sin(S.ph * TAU * 2); p.sw = clamp(S.a, -14, 14); p.ht = Math.round(t * 15) / 15; if (p.shk > 0.3) p.cx += Math.sin(t * 84) * 0.8 * p.shk; v.wkP = p; v.wkG = S.g;
    if (a && a.sf && a.sf.hid && a.actor === v.u) { const s = jgClock(v, a, t); const z = s.w >= 0 ? a.lastL - a.t0 + s.w : s.s; if (z >= a.sf.hid[0] && z < a.sf.hid[1]) v.alpha = 0; }
    v.shK = 0.4; if (v.u.down) v.clipY = v.u.y + 1; if (typeof wkeEach === 'function') wkeEach(v, F, t, a);
  },
  art: { tall: 108, wide: 60, front: 26, mass: 1, camTall: 150, tagDown: -4, face: { x: 4, y: -101 }, hurt: (q, p) => { const H = WKE_POSES.hurt, o = { lean: p.lean - 3 }; for (const k of ['cx', 'cl', 'tip', 'hx']) if (k in p) o[k] = p[k] + (H[k] - WKE_B[k]) * 1.1; return o; } } });
