'use strict';
// THE ORCAS (area 6 act 1, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its body: poses, paint, how it comes in and how it falls. Names of its own start with orc.
//
// Two of them in one picture: him (0), with the fin as tall as Ash, and her (1), behind him and a bit further on. No faces to speak of: they're animals. What says anything is how high they lie, where their noses point, and their fins.
// Each one's drawn along the line of its back, nose to tail, wherever that is (p.O[i].P). At rest that's a line lying in the water (orcLie); going somewhere, it's where its nose has just been (orcSpine, in orcas-moves.js).
// Whatever of it is under the water line is taken away again after it's painted, but for the first few pixels, which show through (orcSink). Drawn looking right, as they all are, and the stage turns them round.
const ORC_BK = a5R(['#030409', '#080c18', '#111a2c', '#20304a', '#3c5878', '#94b8cc']), ORC_WH = a5R(['#5c7088', '#a0b4c0', '#dce4e4', '#ffffff', '#ffffff']), ORC_SD = a5R(['#28384c', '#4c6078', '#7c94a8', '#b0c4cc']), ORC_FM = ['#3c5c80', '#8cacc4', '#dcecf4', '#ffffff'].map(PK), ORC_UW = ['#0a1838', '#10244c', '#1a3460'].map(PK);
const ORC_AT = [{ x: 17, y: 8, z: 1, fin: 37 }, { x: -36, y: -20, z: 0.78, fin: 20 }];          // where each one lies, from where it's standing
// x across, s how deep, p nose up (degrees), a its back arched, r rolled over toward you (1: on its side), f its fin leaning back, m how hard it's swimming
const ORC_B0 = Object.assign({}, EDG_STAND, { ox0: 0, os0: 0, op0: 0, oa0: 0, or0: 0, of0: 0, ox1: 0, os1: 0, op1: 0, oa1: 0, or1: 0, of1: 0, lean: 0, tip: 0, drop: 0 }), ORC_POSES = {}, ORC_N = ['ox', 'os', 'op', 'oa', 'or', 'of'].flatMap(k => [k + 0, k + 1]);
{
  const W = (n, a = {}, b = {}) => { const P = ORC_POSES[n] = Object.assign({}, ORC_B0); for (const k in a) P['o' + k + '0'] = a[k]; for (const k in b) P['o' + k + '1'] = b[k]; };
  W('idle'); W('on');
  // somebody's picked them: their heads come up to see who
  W('guard', { s: -7, p: 17, a: 5, x: 3 }, { s: -5, p: 13, a: 4, x: -3 });
  W('hurt', { s: 9, p: -13, a: -11, x: 9, r: 0.2, f: 9 }, { s: 6, p: -8, a: -6, x: 6, f: 5 });
  // rolled right over on their sides, bellies out, and going wherever the water takes them
  W('daze', { s: 3, p: 3, a: -3, r: 0.95, f: 16 }, { s: 3, p: -4, a: 3, r: 0.85, f: 10 });
  W('fins', { s: 15, p: -3 }, { s: 11, p: -3 }); W('under', { s: 72, p: 12 }, { s: 72, p: 12 }); W('breathe', { s: -7, p: 9, a: 3 }, { s: -5, p: 7, a: 2 });
  W('last', { s: -4, p: 8, a: 4, x: 4, r: 0.1 }, { s: -3, p: 6, x: 2 }); W('roll', { s: 12, p: -17, a: 16, x: -14 }, { s: 9, p: -14, a: 12, x: -12 }); W('gone', { s: 76, p: -24, a: -4, x: -20 }, { s: 76, p: -22, a: -4, x: -18 });
}
// ---------------------------------------------------------------- one of them. o: P its back, [x, y] nose first; s which side its belly's on; z how big, fin how tall, ro rolled, fl fin leaning, tw its flukes turned toward you
const ORC_TH = [[0, 0.14], [0.035, 0.46], [0.1, 0.7], [0.2, 0.9], [0.34, 1], [0.5, 0.92], [0.68, 0.62], [0.82, 0.32], [0.93, 0.15], [1, 0.12]];
function orcAlong(P) {
  const S = a5Sp(P, 10, true), n = S.length - 1, Q = [0]; let D = 0; for (let i = 1; i <= n; i++) { D += Math.hypot(S[i].x - S[i - 1].x, S[i].y - S[i - 1].y); Q.push(D); }
  return k => { const d = clamp(k, 0, 1) * D; let i = 1; while (i < n && Q[i] < d) i++; const z = (d - Q[i - 1]) / (Q[i] - Q[i - 1] || 1), a = S[i - 1], b = S[i], j = Math.max(1, i - 2), e = Math.min(n, i + 2), an = Math.atan2(S[e].y - S[j - 1].y, S[e].x - S[j - 1].x); return { x: lerp(a.x, b.x, z), y: lerp(a.y, b.y, z), an }; };
}
const orcTh = (k, z) => { for (let i = 1; i < ORC_TH.length; i++) if (k <= ORC_TH[i][0]) return lerp(ORC_TH[i - 1][1], ORC_TH[i][1], (k - ORC_TH[i - 1][0]) / (ORC_TH[i][0] - ORC_TH[i - 1][0])) * 17.5 * z; return 2 * z; };
// a patch of another color, on the part that was painted last and nowhere else
function orcPatch(L, R, a, id) {
  const M = a5Sp(L, 6); prPart(); prNoRim(); let y0 = 1e9, y1 = -1e9; for (const q of M) { y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } const n = R.t.length - 1;
  for (let y = Math.max(Math.floor(y0), PR.oy); y <= Math.min(y1, PR.oy + PR.h - 1); y++) { const X = []; for (let i = 0, j = M.length - 1; i < M.length; j = i++) if ((M[i].y > y + 0.5) !== (M[j].y > y + 0.5)) X.push((M[j].x - M[i].x) * (y + 0.5 - M[i].y) / (M[j].y - M[i].y) + M[i].x); X.sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.round(X[i]); x < X[i + 1]; x++) { const xx = x - PR.ox, yy = y - PR.oy, j = yy * PR.SW + xx; if (xx < 0 || yy < 0 || xx >= PR.w || yy >= PR.h || PR.id[j] !== id) continue; const u = (x - X[i]) / (X[i + 1] - X[i] || 1), v = (y - y0) / (y1 - y0 || 1); PR.col[j] = R.t[clamp(Math.floor((1 - v) * 2.4 + u * 1.4 + a * 4 + (hash2(x >> 1, y >> 1, 3) - 0.5) * 0.9), 0, n)]; } }
}
function orcBody(o) {
  const at = orcAlong(o.P), z = o.z || 1, s = o.s, ro = o.ro || 0, up = 1 - 0.62 * Math.min(1, ro), th = k => orcTh(k, z), off = (k, v) => { const p = at(k), r = th(k); return { x: p.x - Math.sin(p.an) * v * r * s, y: p.y + Math.cos(p.an) * v * r * s }; }, abs = (k, u, v) => { const p = at(k), c = Math.cos(p.an), d = Math.sin(p.an); return { x: p.x + u * c - v * d * s, y: p.y + u * d + v * c * s }; }, C = q => [q.x, q.y, 1], K = ORC_BK, pf = (o.pf || 0) * z;
  // the flipper on the far side, and the flukes
  a5Mass([['p', a5Sp([off(0.24, 0.7 - ro), abs(0.26, -2 * z + pf * 0.5, 26 * z), abs(0.34, 4 * z + pf, 34 * z), abs(0.38, pf, 26 * z), off(0.36, 0.7 - ro)], 5), 4 * z, 0.7]], K, { grain: 0.1, amb: -0.02 });
  { const w = o.tw == null ? 1 : o.tw, f = (u, v) => abs(1, u * z, v * z * w); a5Mass([['p', a5Sp([C(f(-6, -1)), f(4, -5), f(16, -12), C(f(27, -13)), f(21, -6), C(f(17, 0)), f(22, 8), C(f(26, 21)), f(13, 15), f(2, 6)], 5), 3 * z, 0.8]], K, { grain: 0.1, amb: 0.1 }); }
  // the fin on its back. His stands straight up, and it's slower to turn than he is
  { const h = o.fin * up, fl = (o.fl || 0) * z, T = 17.5; a5Mass([['p', a5Sp([off(0.34, -0.7), abs(0.38, fl * 0.3, -(T * up + h * 0.6) * z), C(abs(0.44, 6 * z + fl, -(T * up + h) * z)), abs(0.47, 2 * z + fl * 0.6, -(T * up + h * 0.5) * z), off(0.5, -0.8)], 6), 4 * z, 0.8]], K, { grain: 0.08, amb: 0.06 }); }
  const top = [], bot = []; for (let i = 0; i <= 30; i++) { top.push(off(i / 30, -1)); bot.push(off(i / 30, 1)); } a5Mass([['p', top.concat(bot.reverse()), 13 * z, 1]], K, { grain: 0.12, len: 12, wid: 1.6, amb: 0.08, dir: at(0.4).an }); const id = PR.cur;
  // the white: chin and belly, the flame up its side, the patch behind the eye. And the gray saddle
  const v = (k, y) => off(k, Math.max(-1.1, y - ro * 1.15)); orcPatch([v(0.015, 0.3), v(0.05, 0.42), v(0.14, 0.46), v(0.24, 0.66), v(0.36, 0.74), v(0.5, 0.62), v(0.6, 0.1), v(0.66, -0.06), v(0.67, 0.2), v(0.62, 0.72), v(0.7, 0.86), off(0.62, 1.06), off(0.4, 1.08), off(0.2, 1.08), off(0.06, 1.1)], ORC_WH, 0.2, id);
  if (ro < 0.6) { orcPatch([v(0.095, -0.36), v(0.13, -0.56), v(0.185, -0.52), v(0.2, -0.32), v(0.16, -0.16), v(0.11, -0.2)], ORC_WH, 0.4, id); orcPatch([v(0.47, -0.96), v(0.52, -0.5), v(0.6, -0.34), v(0.64, -0.6), v(0.56, -0.98)], ORC_SD, 0.1, id); const e = v(0.088, -0.1); prDot(e, PK('#e8f4f8')); prDot({ x: e.x + 1, y: e.y }, PK('#000000')); }
  // the flipper on this side: a paddle, not a wing
  a5Mass([['p', a5Sp([off(0.22, 0.5 - ro), abs(0.2, -2 * z + pf * 0.5, (24 - 16 * ro) * z), abs(0.25, pf, (36 - 26 * ro) * z), abs(0.32, 4 * z + pf, (36 - 26 * ro) * z), abs(0.36, pf * 0.8, (24 - 16 * ro) * z), off(0.34, 0.46 - ro)], 5), 5 * z, 0.8]], K, { grain: 0.1, amb: 0.14 }); return at;
}
// what's under the water. W(x): how far down the water is there. n0: the part it began with. dp: how deep you can still see it
function orcSink(n0, W, t, dp = 13) {
  prPart(); prNoRim(); const sub = PR.cur, { SW, w, h, ox, oy, col, id } = PR, k5 = Math.floor(t * 5); for (let x = 0; x < w; x++) {
    const X = x + ox, yw = W(X); if (yw > 900) continue; if (yw < -500) { for (let j = x, e = h * SW; j < e; j += SW) if (id[j] > n0 && id[j] !== SMEAR) { col[j] = 0; id[j] = 0; } continue; } const y0 = Math.max(0, Math.floor(yw - oy + 0.9 * Math.sin(X * 0.13 + t * 2.6) + 0.7 * Math.sin(X * 0.31 - t * 1.7))); for (let y = y0, j = y0 * SW + x; y < h; y++, j += SW) {
      if (!col[j] || id[j] <= n0 || id[j] === SMEAR) continue; const d = y - y0; if (d < 2) { col[j] = ORC_FM[clamp(Math.floor(3.6 - d * 1.3 - 2.2 * hash2(X >> 1, k5, 11)), 0, 3)]; id[j] = sub; continue; }
      if (d < dp && hash2((X + k5 * 2) >> 3, y, 12) > d / dp * 0.95) { col[j] = ORC_UW[clamp(Math.floor(2.6 - d / dp * 2.4 + ((col[j] & 255) > 150 ? 0.8 : 0)), 0, 2)]; id[j] = sub; } else { col[j] = 0; id[j] = 0; } } }
}
// the part of it that's still inside the wave: the light's behind it, so it's only a shape, darker the nearer it is. c: where it's coming out, d: which way, all in the body's own pixels. hid(x, y): what's in front of it there
const ORC_IN = ['#03101c', '#062236', '#0b3a4c', '#1a5c60', '#3c8c7c'].map(PK);
function orcInside(n0, c, d, z, hid, t) {
  const { SW, w, h, ox, oy, col, id, nr } = PR; prPart(); prNoRim(); const sub = PR.cur; void nr; for (let y = 0; y < h; y++) for (let x = 0, j = y * SW; x < w; x++, j++) { if (!col[j] || id[j] <= n0 || id[j] === SMEAR) continue; const X = x + ox, Y = y + oy; if (d && (X - c.x) * d.x + (Y - c.y) * d.y > 0) continue; if (hid && hid(X, Y)) { col[j] = 0; id[j] = 0; continue; }
    const k = col[j], lum = ((k & 255) * 0.3 + (k >> 8 & 255) * 0.59 + (k >> 16 & 255) * 0.11) / 255, top = y < 1 || !col[j - SW] || id[j - SW] <= n0, n = hash2((X + (t * 30 | 0)) >> 2, Y, 14); if (n > 0.965) { col[j] = 0; id[j] = 0; continue; } col[j] = ORC_IN[clamp(Math.floor(lum * 2.9 + (top ? 1.5 : 0) + 1.5 * (1 - z) + bayer(X, Y) * 0.8 - 0.25), 0, 4)]; id[j] = sub; }
}
// ---------------------------------------------------------------- his tail, stood on end. b: where it comes out of the water, L how long, th cu which way (orcTailAt), op: its flukes, 1 square on to you, up: how much of it is out
function orcLine(b, L, th, cu, up, m) {          // the middle of it, from the water up. m: which way round x goes
  const N = 9, P = []; let x = 0, y = 0; const A = []; for (let i = 0; i <= N; i++) { const k = i / N, a = (th + cu * (1.7 * k * k - 0.55)) * D2R; A.push([x, y, a]); x += Math.sin(a) * L / N * -1; y -= Math.cos(a) * L / N; } const e = A[N], fx = -Math.sin(th * D2R) * L - e[0], fy = -Math.cos(th * D2R) * L - e[1], dn = (1 - up) * L; for (let i = 0; i <= N; i++) { const k = i / N; P.push({ x: b.x + m * (A[i][0] + fx * k * k + Math.sin(th * D2R * 0.6) * dn), y: b.y + A[i][1] + fy * k * k + dn, k }); } const q = P[0], s = Math.sin(th * D2R * 0.5); return [{ x: q.x + m * s * 34, y: q.y + 40, k: 0 }, { x: q.x + m * s * 15, y: q.y + 17, k: 0 }].concat(P);
}
function orcStand(o) {
  const L = o.C, n = L.length - 1, S = L[n], S0 = L[n - 1], u = Math.atan2(S.y - S0.y, S.x - S0.x), z = o.z, w = k => (3.6 + 11.5 * Math.pow(1 - k, 1.25)) * z, U = [], D = []; L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], t = Math.atan2(b.y - a.y, b.x - a.x), r = w(q.k); U.push({ x: q.x - Math.sin(t) * r, y: q.y + Math.cos(t) * r }); D.push({ x: q.x + Math.sin(t) * r, y: q.y - Math.cos(t) * r }); });
  const f = (a, b) => ({ x: S.x + (Math.cos(u) * a * (0.5 + 0.5 * o.op) - Math.sin(u) * b * o.op) * z, y: S.y + (Math.sin(u) * a * (0.5 + 0.5 * o.op) + Math.cos(u) * b * o.op) * z }), C = (a, b) => { const q = f(a, b); return [q.x, q.y, 1]; }, fluke = (k, g) => a5Sp([f(-13 + g, -4 * k), f(-6 + g, -15 * k), f(3 + g * 0.6, -30 * k), C(15 - g, -44 * k), f(15 - g, -27 * k), f(17 - g, -11 * k), C(9 - g, 0), f(17 - g, 11 * k), f(15 - g, 27 * k), C(15 - g, 44 * k), f(3 + g * 0.6, 30 * k), f(-6 + g, 15 * k), f(-13 + g, 4 * k)], 5);
  a5Mass([['p', U.concat(D.slice().reverse()), 9 * z, 1]], ORC_BK, { grain: 0.12, len: 11, wid: 1.6, amb: 0.1, dir: u }); { const id = PR.cur, W = []; const e = Math.round(n * 0.62); for (let i = 0; i <= e; i++) W.push(clbMix(L[i], D[i], 0.16 + 0.5 * i / e)); for (let i = e; i >= 0; i--) W.push(clbMix(L[i], D[i], 1.1)); if (o.wh !== 0) orcPatch(W, ORC_WH, 0.05, id); }
  a5Mass([['p', fluke(1, 0), 5 * z, 0.75]], ORC_BK, { grain: 0.12, len: 8, wid: 1.4, amb: 0.12, dir: u + Math.PI / 2 }); const id = PR.cur; if (o.op > 0.25) { orcPatch(fluke(0.8, 3.4), ORC_WH, 0.12, id); prPart(); for (const k of [-1, 1]) a5Ln([f(-4, 3 * k), f(3, 13 * k), f(9, 26 * k)], ORC_WH.t[0]); a5Ln([f(-8, 0), f(8, 0)], ORC_WH.t[0]); }
}
// ---------------------------------------------------------------- both of them
// him up out of the water to have a look round: what goes in the row of turns
const orcFace = () => ({ i: 0, P: [[-32, -46], [-16, -24], [6, 4], [24, 34], [32, 62], [36, 90]], s: 1, z: ORC_AT[0].z, zk: 1, fin: ORC_AT[0].fin, ro: 0.25, fl: 0, pf: 4, tw: 1, W: null, wl: 24, ln: 0, hid: false, dp: 13 });
function orcPaint(p) {
  const O = p.O || [orcFace()], T = p.tq || 0, Z = O.filter(o => o && !o.hid), tl = p.tl; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (x, y, r) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  for (const o of Z) { let yb = 1e9; for (const q of o.P) { add(q[0], q[1], 34 * o.z); yb = Math.max(yb === 1e9 ? -1e9 : yb, q[1]); } const m = o.P[2]; add(m[0], m[1], (24 + o.fin) * o.z); if (o.wl != null) y1 = Math.min(y1, Math.max(o.wl + 20, o.wy || -1e9)); } if (tl) for (const q of tl.C) if (q.y < tl.b.y + 14) add(q.x, q.y, 48 * tl.z);
  if (x1 < x0) { prBegin(-3, -3, 3, 3); return; } const M = p.lim || [-700, 700, -340, 120]; prBegin(Math.max(x0, M[0]), Math.max(y0, M[2]), Math.min(x1, M[1]), Math.min(y1, M[3]));
  for (const o of Z.slice().sort((a, b) => (a.ln || 0) - (b.ln || 0))) { const n0 = PR.cur; orcBody(o); if (o.inn) orcInside(n0, o.inn.c, o.inn.d, o.zk, o.inn.hid, T); if (o.W) orcSink(n0, o.W, T, o.dp); } if (tl) { const n0 = PR.cur; orcStand(tl); orcSink(n0, () => tl.b.y + 1, T, 6); }
}
// lying in the water: its back, from where the water meets it. L: the line, from its middle
const orcLive = (p, i, T) => { const P = 5.4 + i * 0.7, c = (T % P) / P, b = c < 0.3 ? Math.sin(Math.PI * c / 0.3) : 0, d = c >= 0.3 && c < 0.62 ? Math.sin(Math.PI * (c - 0.3) / 0.32) : 0; p['ox' + i] += 9 * Math.sin(T * 0.43 + i) - 5 * b; p['os' + i] += 2.4 * Math.sin(T * 1.25) - 5 * b + 7 * d; p['op' + i] += 2.2 * Math.sin(T * 1.25 + 0.9) + 8 * b - 7 * d; p['oa' + i] += 3 * b + 6 * d; p['or' + i] += 0.07 * Math.sin(T * 0.7); };
const ORC_LIE = [[-90, 7], [-62, -3], [-24, -9], [20, -8], [64, 2], [98, 15]];
function orcLie(i, p, t, sw) {
  const A = ORC_AT[i], z = A.z, c = Math.cos(p['op' + i] * D2R), s = Math.sin(p['op' + i] * D2R), a = p['oa' + i], ph = t * 3.1 + i * 2; return ORC_LIE.map(([x, y], j) => { const k = j / 5, g = k > 0.4 ? Math.pow((k - 0.4) / 0.6, 2) : -0.0, h = k < 0.4 ? Math.pow((0.4 - k) / 0.4, 2) * 0.35 : 0, Y = y + a * (g + h) + sw * Math.sin(ph - 3.2 * k) * k * k; return [A.x + p['ox' + i] + (x * c + Y * s * 0.3) * z, A.y + p['os' + i] + (Y * c + x * s) * z]; });
}
a6Art('orcas', 1, ORC_POSES, orcPaint, { rim: '#ffe0c0', piv: 20, hitY: 22, hitX: 34, stride: 400, hz: 60, lit: p => (p.O && p.O.some(o => o && !o.hid && o.inn && !o.inn.d) ? null : { dim: 0.12, wash: 0.16 }), smooth: { hold: {} },
  // they lie there and the sea goes up and down under them. Every so often one of them comes up, breathes out, and goes down again. It goes on while the other one's busy
  live() {},
  state(v, p, t, a) {
    const u = v.u, m = p.fl > 0.5 ? -1 : 1, X = x => m * (x - v.x), oy = v.y + (v.lift || 0), M = v.orcM, S = M && M.S, z = M ? M.z : 0, sh = M ? M.Q : { x: 0, y: 0 }, C = v.orcC || (v.orcC = { f: [0, 0], t, ph: [null, null] }), dt = clamp(t - C.t, 0, 0.1); C.t = t; p.tq = t; p.O = []; p.tl = null; v.orcO = [null, null]; const fk = View.flinchOf ? View.flinchOf(v, t) : 0;
    for (const i of [0, 1]) {
      if (!u.down && !(S && orcTrk(S, i, z))) orcLive(p, i, t + i * 2.7 + u.id * 0.9);
      const K = S && orcTrk(S, i, z), A = ORC_AT[i]; let P, f = -1, ro = p['or' + i], W, wl, sp = 0, ln = i ? -1 : 1, an, zk = 1, inn = null; if (K) {
        zk = K.zf ? K.zf(z) : 1; P = orcSpine(K.K, z, ORC_L[i] * zk).map(q => [q[0] + sh.x, q[1] + sh.y]); (C.h || (C.h = [null, null]))[i] = { P, t0: null }; f = K.f; ro = K.ro || 0; const n = orcHm(K.K, z); sp = Math.hypot(n.vx, n.vy); W = x => K.W(x - sh.x) + sh.y; ln = K.y != null ? K.y : u.y + (i ? -10 : 0); an = Math.atan2(n.vy, n.vx);
        if (K.inn) { const MK = typeof ORC_JB !== 'undefined' && ORC_JB.mk && ORC_JB.mk.v, bk = z < K.inn + 0.5 && MK; inn = { c: { x: X(K.at[0] + sh.x), y: K.at[1] + sh.y - oy }, d: z < K.inn ? null : { x: K.n[0] * m, y: K.n[1] }, hid: bk ? (lx, ly) => { const sx = Math.round(m * lx + v.x) + 8, sy = Math.round(ly + oy) + 8; return sx >= 0 && sy >= 0 && sx < 656 && sy < 384 && (bk[sy * 656 + sx] || (v.orcCy && z < K.inn && sy < v.orcCy[sx] + 11)); } : null }; } }
      else { const R = S ? orcRest(S, i, z) : null; if (R) { p['ox' + i] += R.x; p['os' + i] += R.sk; p['op' + i] += R.pt; p['oa' + i] += R.ar; } if (fk > 0) { p['os' + i] += 5 * fk; p['op' + i] -= 7 * fk; p['oa' + i] -= 9 * fk; } P = orcLie(i, p, t, 2.6 + (S ? 2 : 0)).map(q => [u.x + q[0], u.y + q[1]]); { const H = C.h || (C.h = [null, null]), h = H[i]; if (h && h.t0 == null) { h.t0 = t; h.d = P.map((q, j) => [h.P[j][0] - q[0], h.P[j][1] - q[1]]); if (Math.abs(h.d[1][0]) > 60 || Math.abs(h.d[1][1]) > 60) H[i] = null; } if (H[i]) { const e = 1 - smooth(clamp((t - h.t0) / 0.4, 0, 1)); if (e <= 0) H[i] = null; else P = P.map((q, j) => [q[0] + h.d[j][0] * e, q[1] + h.d[j][1] * e]); } } wl = u.y + A.y; W = () => wl; ln = u.y + (i ? -10 : 0); an = Math.PI + p['op' + i] * D2R; }
      // its fin's always a bit behind the rest of it
      const pa = C.ph[i]; let w = pa == null ? 0 : ((an - pa + Math.PI * 3) % TAU) - Math.PI; if (Math.abs(w) > 1) w = 0; C.ph[i] = an; const to = clamp(sp / 60 + (dt > 0 ? -w / dt * f * 3 : 0), -9, 13) + p['of' + i]; C.f[i] += (to - C.f[i]) * Math.min(1, dt * 9);
      const hid = !K && p['os' + i] > 62, o = { i, P: P.map(q => [X(q[0]), q[1] - oy]), s: (f < 0 ? 1 : -1) * m, z: A.z * zk, zk, inn, fin: A.fin, ro, fl: C.f[i], pf: 3 * Math.sin(t * 2.1 + i * 2) + (K ? 7 : 0), tw: 1 + 0.35 * Math.sin(t * 3.1 + i * 2 - 3), W: lx => W(m * lx + v.x) - oy, wl: wl != null ? wl - oy : null, ln, hid, dp: K && K.W ? 15 : 13 };
      if (K && P.every(q => q[1] > W(q[0]) + 26 || q[0] < -60 || q[0] > AW + 60)) o.hid = true; p.O[i] = o; v.orcO[i] = { P, hid: o.hid, W, trk: K, f, sp, sk: p['os' + i] };
    }
    if (S && S.tl) { const q = S.tl, T = orcTailAt(S, z); if (T.up > 0.01) { const Bx = q.x + sh.x, By = q.y + sh.y, C0 = orcLine({ x: Bx, y: By }, q.L, T.th, T.cu, T.up, 1); v.orcTl = { C: C0, T, b: { x: Bx, y: By } }; p.tl = { C: C0.map(c => ({ x: X(c.x), y: c.y - oy, k: c.k })), b: { x: X(Bx), y: By - oy }, op: T.op, z: clamp(q.L / 125, 0.95, 1.22) }; } else v.orcTl = null; } else v.orcTl = null;
    p.lim = m < 0 ? [v.x - AW - 24, v.x + 24, -AH, 90] : [-v.x - 24, AW + 24 - v.x, -AH, 90]; v.shK = 0; if (v.a6R) { v.a6R.L.length = 0; v.a6R.x = v.x; v.a6R.t = t; } v.orcRf = !S; if (S) v.key = '';
  },
  art: { tall: 60, camTall: 214, wide: 170, front: 92, mass: 1.7, face: { x: -12, y: -26, size: 60 }, hurt: (h, p) => { const o = {}; for (const i of [0, 1]) { o['os' + i] = p['os' + i] + 6; o['op' + i] = p['op' + i] - 9; o['oa' + i] = p['oa' + i] - 9; } return o; } } });
// where it's counted as being: over whichever of them is doing something, so whoever hits back goes to the right one. Everything's drawn from there, so nothing jumps when that changes
ART.orcas.liftOf = function (p, v, t, a) {
  v.orcM = null; if (!a || a.actor !== v.u || !a.sf || !a.sf.tr) return null; const C = jgClock(v, a, t), S = a.sf, z = Math.max(0, C.w >= 0 ? a.lastL - a.t0 + C.w : a.done && (a.move.tail || []).length ? Math.min(C.s, a.lastL - a.t0) : C.s), Q = sfkShift(a, z), u = v.u; v.orcM = { S, z, Q, a }; a.orcDz = z - (t - a.t0); p.fl = 1;
  let x = u.x, y = u.y; const B = a.blows[Math.min(a.bi, a.blows.length - 1)], d = B && B.def, i = d && (d.orcN != null ? d.orcN : d.orcA != null ? d.orcA : null); if (S.tl && z > S.tl.t0 && z < S.tl.T + 0.84) { x = S.tl.x - S.tl.L * 0.4 + Q.x; y = S.tl.g.y + 3 + Q.y; }
  else for (const j of i === 1 ? [1, 0] : [0, 1]) { const K = orcTrk(S, j, z); if (!K || (K.inn && z < K.inn)) continue; const q = orcSpine(K.K, z, ORC_L[j] * 0.5, 0.02)[3]; if (q[0] < -40 || q[0] > AW + 40) continue; x = q[0] + Q.x; y = (K.y != null ? K.y + 3 : u.y) + Q.y; break; }
  p.dz = (p.dz || 0) - (y - u.y); return { x: Math.round(x - u.x), y: 0 };
};
// ---------------------------------------------------------------- how they come: two fins, a long way out, and then all of it
ARRIVE.orcas = { len: 3.1, there: false, cam: { z: 0.08, dx: -30, dy: -30 }, keys: [[0, 'fins', 0], [1.5, 'fins', 0], [1.86, 'breathe', 0.3], [2.15, 'breathe', 0], [3.1, 'idle', 0.6]], at: (v, s) => { const k = clamp(s / 1.9, 0, 1); return { dx: 262 * Math.pow(1 - k, 1.6), dy: 0 }; }, cues: [[0.05, (V, v, t) => { if (typeof orcComes === 'function') orcComes(V, v, t); }]] };
// and how they go: one more breath, and down. Nothing's hurt that won't mend. A good way out, two fins, going
FALL.orcas = { len: 3.4, lie: 0.4, at: () => ({ dx: 0, dy: 0 }), keys: [[0, 'hurt', 0.06, 'out'], [0.42, 'last', 0.34], [0.7, 'last', 0], [1.0, 'roll', 0.3], [1.34, 'gone', 0.34, 'in'], [3.4, 'gone', 0]], cues: [[0.02, (V, v, t) => { if (typeof orcGoes === 'function') orcGoes(V, v, t); }]] };
