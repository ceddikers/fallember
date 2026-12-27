'use strict';
// THE GIANT: its hands, live (docs/plan/88-arena-salt-glass-last.md 4.4). Its head, its body and the palm you're standing in are painted ahead (js/fields-arena-palm.js). Moves: ar-giant-moves.js. What it does: ar-giant-fx.js, ar-giant-up.js.
//
// The hands are the two from area 3, helmets for knuckles and swords for claws (js/foes/hands.js draws a bone, a helmet, a blade and keeps the picture), but the light between their plates and in the helmets is the green of its eyes, and here they can turn any way:
//   A HAND IS A SET OF NUMBERS. x, y where its wrist is on the stage, s how many px one finger's width is (GIA_HAND is in those), yaw, pitch and roll (degrees): at 0 0 0 it's held up with its back to you. yaw turns it round its own length (180: the palm to you),
//   pitch tips its fingers away (+) or toward you (-), roll turns it on the picture (180: fingers down). f0..f3: how far each finger is shut (0 straight, 1 in a fist), sp how far they're spread, th the thumb (0 out, 1 shut over the fist, 2 holding the middle finger back), ex, ey where its elbow is.
//   e0..e3: how bright the eyes are in the helmets of each finger. lit: how much light there is between its plates
const GIA_GR = ['#04201c', '#083a32', '#0f5c4c', '#1f8468', '#3cae86', '#74d4a4', '#b4f0c8', '#f0fff0'];
// the ramps of hands.js, in its order (iron, rust, brass, red, blue, light, cloth), for daylight
const GIA_PAL = (() => { const R = { iron: ['#0a0c14', '#131824', '#1f2736', '#303a4a', '#475464', '#66747f', '#97a4a6', '#ecebd8'], rust: ['#0d0b0e', '#19141a', '#292024', '#3e2f30', '#5a443e', '#7c604e', '#ab8f6c', '#f0e2bc'], brz: ['#0c0c0d', '#181715', '#28261f', '#3f3a2a', '#5e563a', '#857a52', '#b8ac78', '#f4eec4'], red: ['#0d070b', '#1c0d14', '#34141d', '#50202a', '#702f36', '#944c48', '#bf8068', '#f2d2ae'], blue: ['#070b16', '#0f1728', '#18243a', '#263852', '#3a506a', '#567086', '#86a0ae', '#dce8e2'], fire: GIA_GR, cloth: ['#12060b', '#22090f', '#380e16', '#561722', '#7a242c', '#a23a3a', '#c85c4c', '#e88c6c'] }, N = typeof HND_N !== 'undefined' ? HND_N : Object.keys(R), P = new Uint32Array(N.length * 8); N.forEach((k, i) => (R[k] || R.iron).forEach((h, j) => { P[i * 8 + j] = PK(h); })); return P; })();
// what a piece of it is dressed in: hoops one over the other, w px each. Per px along (from -r) and 1/128 of a turn round, as hndSkin has it
const GIA_SKINS = new Map(), GIA_HOOPS = [0, 0, 0, 0, 0, 1, 0, 0, 0, 4, 0, 0, 0, 2, 0, 0, 0, 0, 3, 0];
function giaDress(seed, len, r, w) {
  len = Math.ceil(len); r = Math.ceil(r); w = Math.max(4, Math.round(w)); const key = seed + ',' + len + ',' + r + ',' + w, old = GIA_SKINS.get(key); if (old) return old; const VB = 128, L = len + r * 2 + 2, N = L * VB, S = { L, r, R: new Uint8Array(N), d: new Float32Array(N), tx: new Float32Array(N), ty: new Float32Array(N) }, H = (a, b, c) => hndHash(a, b, seed * 7 + c), cr = TAU * r / VB, fine = w < 9;
  for (let ui = 0; ui < L; ui++) for (let vi = 0; vi < VB; vi++) {
    const a = vi * cr, bow = 0.16 * w * Math.sin(vi / VB * TAU * 2 + seed), u = ui - r + bow + 400 + seed * 3, b = Math.floor(u / w), f = u / w - b, o = ui * VB + vi, sc = [H(b, 1, 1) * VB, H(b, 1, 1) * VB + VB * (0.36 + 0.2 * H(b, 2, 1))]; let d = 0, R = GIA_HOOPS[Math.floor(H(b, 3, 2) * GIA_HOOPS.length)], sm = 99; for (const q of sc) { const e = Math.abs(((vi - q) % VB + VB * 1.5) % VB - VB / 2) * cr; if (e < sm) sm = e; }
    if (f * w < 1.1) d += fine ? 1.4 : 1.9; else if (f * w > w - 1.6) d -= fine ? 2.6 : 3.8; else if (f > 0.74) d -= 0.8; if (sm < 0.8) d -= 3.2; else if (sm < 2) d += 0.8;
    if (!fine) { const rv = (a + H(b, 4, 3) * 9) % (w * 0.62), q = f * w - w * 0.3; if (Math.abs(q) < 1.2 && rv < 2.2) d += 2.2; else if (q > 0 && q < 2.6 && rv < 2.6) d -= 1.3; const dent = hndNoise(u / 7, a / 7, seed + 9); if (dent > 0.76) d -= 1.6; else if (dent > 0.7) d += 1; }
    d += 1.7 * (hndNoise(u / 2.1, a / 9, seed + 5) - 0.5) + (H(b, 5, 4) - 0.5) * 0.9; if (f * w > w - 1.9 && hndNoise(u / 10, a / 9, seed + 6) < 0.36) { R = 5; d = 1 + 4 * hndNoise(u / 3, a / 3, 8); }
    S.R[o] = R; S.d[o] = d; S.tx[o] = (H(b, 6, 5) - 0.5) * 0.22; S.ty[o] = (H(b, 7, 6) - 0.5) * 0.22;
  }
  GIA_SKINS.set(key, S); return S;
}
// ---------------------------------------------------------------- the hand itself, in finger widths. U from the first finger to the little one, V from the wrist to the points, W out of its back
const GIA_HAND = {
  K: [[-3.4, 8.4, 0.3], [-1.2, 9.1, 0.75], [1.05, 8.7, 0.65], [3.1, 7.7, 0.15]], L: [[4.3, 3.2, 3.6], [4.9, 3.5, 3.9], [4.5, 3.3, 3.6], [3.5, 2.6, 3.0]], r: [1.24, 1.32, 1.24, 1.06], flex: [86, 104, 58],
  // the thumb's four points: out, shut over the fist, holding the middle finger back
  T: [[[-2.5, 2.0, -0.4], [-4.7, 4.6, -0.8], [-6.4, 7.2, -0.9], [-7.6, 10.2, -0.7]], [[-2.5, 2.0, -0.6], [-4.2, 4.8, -2.2], [-3.2, 6.6, -4.6], [0.4, 6.9, -5.7]], [[-2.5, 2.0, -0.6], [-4.0, 4.6, -3.0], [-3.0, 6.9, -5.4], [-1.3, 9.0, -5.9]]],
};
const GIA_H0 = { x: 0, y: 0, z: 0, s: 6, yaw: 0, pitch: 0, roll: 0, f0: 0, f1: 0, f2: 0, f3: 0, g0: 0, g1: 0, g2: 0, g3: 0, sp: 0.4, th: 0, ex: 0, ey: 100, e0: 1, e1: 1, e2: 1, e3: 1, lit: 0, wind: 0, side: 1 };
const giaMat = h => { const y = h.yaw * D2R, p = h.pitch * D2R, r = h.roll * D2R, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r); return (U, V, W) => { const a = U * (h.side || 1), b = -V, c = W, x = a * cy + c * sy, z = -a * sy + c * cy, y1 = b * cp - z * sp, z1 = b * sp + z * cp; return [x * cr - y1 * sr, x * sr + y1 * cr, z1]; }; };
// where every joint of it is on the stage: { W wrist, E elbow, F: four fingers of four points, T the thumb, B(U, V, W) any other point }. z: nearer is more
function giaJoints(h) {
  const M = giaMat(h), at = (U, V, W) => { const q = M(U, V, W); return [h.x + q[0] * h.s, h.y + q[1] * h.s, (h.z || 0) + q[2] * h.s]; }, H = GIA_HAND, F = H.K.map((k, i) => {
    const c = h['f' + i], sp = (i - 1.5) * 0.115 * h.sp * (1 - 0.7 * clamp(c, 0, 1)), P = [at(...k)]; let U = k[0], V = k[1], W = k[2], a = (h['g' + i] || 0) * D2R; for (let j = 0; j < 3; j++) { a += (c * H.flex[j] + (j ? 5 : 2) * (1 - Math.min(1, c))) * D2R; const l = H.L[i][j]; U += l * Math.sin(sp) * Math.cos(a); V += l * Math.cos(sp) * Math.cos(a); W -= l * Math.sin(a); P.push(at(U, V, W)); } return P;
  });
  const t = clamp(h.th, 0, 2), A = H.T[Math.floor(Math.min(t, 1.999))], B = H.T[Math.min(2, Math.floor(Math.min(t, 1.999)) + 1)], k = t - Math.floor(Math.min(t, 1.999)); return { W: at(0, -0.6, 0), F, T: A.map((q, i) => at(lerp(q[0], B[i][0], k), lerp(q[1], B[i][1], k), lerp(q[2], B[i][2], k))), at, E: [h.ex, h.ey, (h.z || 0) - 6 * h.s * 0.4] };
}
const GIA_HM = [['iron', 0], ['brz', 1], ['iron', 2], ['rust', 0], ['blue', 1]], GIA_CLAW = [1, 4, 6, 7].map(i => GIA_PAL[i]), GIA_HILT = [GIA_PAL[8 + 2], GIA_PAL[16 + 4], GIA_PAL[16 + 6]], GIA_HORN = [2, 4, 6, 7].map(i => GIA_PAL[8 + i]), GIA_FIRE = GIA_GR.map(PK);
const giaBin = s => (s < 5 ? 4 : s < 8 ? 6 : s < 13 ? 10 : s < 20 ? 16 : 24);          // (the hoops are worked out for a few sizes only)
// draws it into st (a picture of its own). o: tick for the flicker, clip [x0, y0, x1, y1]
function giaHand(st, h, o = {}) {
  const J = giaJoints(h), s = h.s, P = GIA_PAL, bin = giaBin(s), C = o.clip || [-24, -24, 664, 384], fl = o.tick || 0, far = s < 8; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of [J.W, J.E, ...J.T].concat(...J.F)) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const dry = o.dry, m = 4.5 * s; x0 = Math.max(C[0], x0 - m); y0 = Math.max(C[1], y0 - m); x1 = Math.min(C[2], x1 + m); y1 = Math.min(C[3], y1 + m); if (x1 - x0 < 4 || y1 - y0 < 4) { st.w = 0; return J; } hndBegin(x0, y0, dry ? x0 + 4 : x1, dry ? y0 + 4 : y1);
  const bone = (a, b, ra, rb, sd, k = {}) => { ra *= s; rb *= s; if (dry) { dry.push([() => giaDress(sd, (k.len || 5) * bin, Math.max(1.6, (k.r || 1.4) * bin), (k.w || 1.5) * bin), [sd, bin].join()]); return; } hndBone(a, b, ra, rb, giaDress(sd, (k.len || 5) * bin, Math.max(1.6, (k.r || 1.4) * bin), (k.w || 1.5) * bin), P, { len: (k.len || 5) * bin, flick: fl, heat: h.lit, v: sd * 37 % HND_VB, bulge: (k.bulge || 0) * s * 0.06 }); };
  // the arm, the hand
  { const a = J.W, b = J.E; bone(a, b, 2.9, 3.7, 3, { len: 22, r: 3.6, w: 2.6 }); const c = [lerp(a[0], b[0], 0.1), lerp(a[1], b[1], 0.1), lerp(a[2], b[2], 0.1)], d = [lerp(a[0], b[0], 0.2), lerp(a[1], b[1], 0.2), lerp(a[2], b[2], 0.2)]; bone(c, d, 3.9, 3.6, 5, { len: 4, r: 3.9, w: 1.7 }); }
  bone(J.at(-1.7, 0.6, -0.4), J.at(-2.2, 6.6, -0.2), 2.0, 1.9, 7, { len: 7, r: 2.4, w: 2.2 }); bone(J.at(1.5, 0.6, -0.4), J.at(1.9, 6.2, -0.3), 2.0, 1.8, 8, { len: 7, r: 2.4, w: 2.2 }); bone(J.at(0, 0.2, -0.2), J.at(0, 7.2, -0.1), 2.1, 1.9, 9, { len: 7, r: 2.4, w: 2.2 });
  J.F.forEach((f, i) => bone(J.at((i - 1.5) * 1.1, 1.6, 0.7), f[0], 1.15, 1.35 * GIA_HAND.r[i] / 1.2, 20 + i, { len: 7, r: 1.5, w: 1.6 }));
  const nrm = J.at(0, 0, 1), nx = (nrm[0] - h.x) / s, ny = (nrm[1] - h.y) / s, nz = (nrm[2] - (h.z || 0)) / s, helm = (p, r, i, j, e) => { r *= s; if (r < 2.2) return; r = r < 9 ? Math.round(r) : r < 20 ? Math.round(r / 2) * 2 : Math.round(r / 3) * 3; const [mt, k] = GIA_HM[(i + j * 2) % 5], q = 0.32 * r; if (dry) { for (const g of [0, 1, 2]) dry.push([() => hndHelm(i === 0 && j === 0 ? 0 : k, i === 0 && j === 0 ? 'iron' : mt, r, g, 11 + i * 7 + j), ['h', i, j, r, g].join()]); return; } hndHead(p[0] + nx * q, p[1] + ny * q, p[2] + nz * q + 1, hndHelm(i === 0 && j === 0 ? 0 : k, i === 0 && j === 0 ? 'iron' : mt, r, e < 0.3 ? 0 : e > 1.2 ? 2 : 1, 11 + i * 7 + j), P); if ((i + j) % 3 === 0 && !far) for (const sd of [-1, 1]) hndBlade(p[0] + sd * r * 0.62, p[1] - r * 0.66, p[2] + 9, -Math.PI / 2 + sd * 0.75, r * 0.9, r * 0.13, GIA_HORN, { point: 0.3, bend: -sd * r * 0.28 }); };
  if (dry) { bone(0, 0, 1, 1, 3, { len: 22, r: 3.6, w: 2.6 }); }
  // the points: three swords to a finger
  const claw = (a, b, w, i) => { if (dry) return; const an = Math.atan2(b[1] - a[1], b[0] - a[0]), ll = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.cos(an), q = Math.sin(an); if (ll < 1.2 * s) return; for (const [da, f, l] of far ? [[0, 0, 1]] : [[0.07, 0.44, 0.84], [-0.06, -0.42, 0.9], [0, 0, 1]]) hndBlade(a[0] + c * ll * 0.34 - q * f * s * w, a[1] + q * ll * 0.34 + c * f * s * w, b[2] + s * (f ? 0.9 : 1.2), an + da, ll * 0.66 * l, (f ? 0.27 : 0.34) * s * w * (far ? 2.3 : 1), GIA_CLAW, { point: far ? 0.08 : 0.5, nick: far ? 0 : 11 + i * 3 + (f > 0 ? 1 : 0), hilt: far ? null : GIA_HILT, bare: true, hot: (i < 4 ? h['e' + i] : h.et) > 1.2 ? 0.75 : h.lit > 0.3 ? (h.lit - 0.3) * 0.8 : 0, F: GIA_FIRE }); };
  J.F.forEach((f, i) => {
    const w = GIA_HAND.r[i], L = GIA_HAND.L[i], e = h['e' + i] ?? 1; bone(f[0], f[1], w * 1.06, w * 0.94, 30 + i * 3, { len: L[0], r: 1.3, w: 1.35 }); bone(f[1], f[2], w * 0.94, w * 0.82, 31 + i * 3, { len: L[1], r: 1.2, w: 1.2 }); const md = [lerp(f[2][0], f[3][0], 0.42), lerp(f[2][1], f[3][1], 0.42), lerp(f[2][2], f[3][2], 0.42)]; bone(f[2], md, w * 0.82, w * 0.66, 32 + i * 3, { len: L[2] * 0.42, r: 1, w: 1 }); claw(f[2], f[3], w, i);
    helm(f[0], w * 1.36, i, 0, e); if (s > 18) helm(f[1], w * 1.16, i, 1, e); if (s > 22) helm(f[2], w * 0.92, i, 2, e);
  });
  { const t = J.T; bone(t[0], t[1], 2.0, 1.6, 50, { len: 4.4, r: 2, w: 1.6 }); bone(t[1], t[2], 1.6, 1.3, 51, { len: 3.4, r: 1.6, w: 1.3 }); const md = [lerp(t[2][0], t[3][0], 0.45), lerp(t[2][1], t[3][1], 0.45), lerp(t[2][2], t[3][2], 0.45)]; bone(t[2], md, 1.3, 1.0, 52, { len: 1.6, r: 1.3, w: 1.1 }); claw(t[2], t[3], 1.25, 4); helm(t[1], 1.75, 4, 0, h.et ?? 1); if (!far) helm(t[2], 1.4, 4, 1, h.et ?? 1); }
  if (dry) return J;
  // two torn banners round the wrist, in the wind
  { const w = [lerp(J.W[0], J.E[0], 0.12), lerp(J.W[1], J.E[1], 0.12)], k = s / 13; if (k > 0.3) for (const b of HND_BAN) for (const [x, y, em] of b.M) { const st0 = k < 0.9 ? 2 : 1; if (st0 > 1 && (x % 2 || y % 2)) continue; const sw = (Math.sin(y / 13 + b.dx - fl * 0.3) * 4 + (h.wind + 0.5) * y * 0.42) * (y / b.ln), v = 3.4 + Math.sin((x + sw) * 0.8 + y * 0.03) * 1.6, X = w[0] + (b.dx + sw + x) * k * 0.9, Y = w[1] + (4 + y) * k * 0.8; for (let j = 0; j < Math.max(1, Math.ceil(k * 0.8 * st0)); j++) for (let i = 0; i < Math.max(1, Math.ceil(k * st0)); i++) hndPut(X + i, Y + j, J.W[2] + 3.9 * s, em ? P[16 + 5] : P[48 + clamp(Math.round(v), 0, 7)]); } }
  hndKeep(st, o.tint); J.st = st; return J;
}
const giaShow = (q, st, dx = 0, dy = 0) => { if (st.w) q.drawImage(st.c, 0, 0, st.w, st.h, Math.round(st.ox + dx), Math.round(st.oy + dy), st.w, st.h); };
// the thumb you're fighting: it stands at the edge of the palm like a wall, seen from the side, its claw bent over you. p: lean (toward you is less), dn how far it has sunk, cl how far it's bent, e its eyes, lit
function giaThumb(st, x, y, p, o = {}) {
  const P = GIA_PAL, L = p.lean || 0, dn = p.dn || 0, cl = p.cl || 0, lit = p.lit || 0, e = p.e ?? 1, fl = o.tick || 0;
  const b = [x + 66, y + 20, 0], k1 = [x + 50 + L * 24, y - 50 + dn * 0.5, 6], a1 = -Math.PI / 2 - 0.42 + L * 0.5 - cl * 0.5, k2 = [k1[0] + Math.cos(a1) * 58, k1[1] + Math.sin(a1) * 58 + dn * 0.3, 10], a2 = a1 - 0.36 - cl * 0.9, md = [k2[0] + Math.cos(a2) * 27, k2[1] + Math.sin(a2) * 27, 12], c = Math.cos(a2), q = Math.sin(a2);
  hndBegin(x - 90, y - 190, x + 240, y + 62); const bone = (a, d, ra, rb, sd, len, w) => hndBone(a, d, ra, rb, giaDress(sd, len, Math.max(ra, rb), w), P, { len, flick: fl, heat: lit, v: sd * 37 % HND_VB, bulge: 0 });
  bone(b, k1, 45, 37, 61, 74, 17); bone(k1, k2, 36, 29, 62, 58, 14); bone(k2, md, 28, 20, 63, 27, 11);
  for (const [da, f, l] of [[0.1, 11, 0.8], [-0.1, -10, 0.86], [0, 0, 1]]) hndBlade(md[0] - c * 8 - q * f, md[1] - q * 8 + c * f, 44 + (f ? 0 : 5), a2 + da, 62 * l, f ? 6.4 : 8, GIA_CLAW, { point: 0.42, bend: -13 * l, nick: 31 + (f > 0 ? 1 : 0), hilt: GIA_HILT, bare: true, hot: lit > 0.3 ? (lit - 0.3) * 0.8 : 0, F: GIA_FIRE });
  // its two knuckles are at the back of it: you see them from the side
  for (const [j, r, k, m, sd, ox, oy] of [[k1, 31, 0, 'iron', 71, 25, -8], [k2, 24, 1, 'brz', 72, 17, -9]]) { const hx = j[0] + ox, hy = j[1] + oy; hndHead(hx, hy, 14, hndHelm(k, m, r, e < 0.3 ? 0 : e > 1.2 ? 2 : 1, sd), P); if (k === 0) for (const sg of [-1, 1]) hndBlade(hx + sg * r * 0.66, hy - r * 0.6, 50, -Math.PI / 2 + sg * 0.85, r, r * 0.13, GIA_HORN, { point: 0.3, bend: -sg * 9 }); }
  // it comes out of the palm through a collar: everything under that line is away
  { const B = HNDB, cy0 = b[1] - 14, W = 50; for (let i = -W - 6; i <= W + 40; i++) { const u = clamp(i / W, -1, 1), ay = cy0 + 19 * Math.sqrt(1 - u * u), X = Math.round(b[0] + i) - B.x0; if (X < 0 || X >= B.W) continue; for (let yy = Math.max(0, Math.round(ay) - B.y0); yy < B.H; yy++) B.Z[yy * B.W + X] = -1e6; if (Math.abs(i) > W) continue; const lt = clamp(0.62 - u * 0.75, 0, 1), stud = Math.abs(((Math.asin(u) * 7.2 + 40) % 1) - 0.5) < 0.17;
    for (let v = -11; v <= 2; v++) { const c0 = v < -9 ? 2.2 : v > 0 ? -2.4 : v === -2 || v === -8 ? -1.6 : 0; hndPut(b[0] + i, ay + v, 70, P[(v < -8 || v > -2 ? 0 : 16) + clamp(Math.round(1.6 + 3.6 * lt + c0 + (stud && v > -7 && v < -3 ? 1.9 : 0) + (hndNoise(i / 4, v / 2, 5) - 0.5) * 1.6), 0, 7)]); } } }
  hndKeep(st, o.tint); st.at = { k1, k2, md, tip: [md[0] + c * 54, md[1] + q * 54] }; return st;
}
// its eyes: light a long way back under the brow. (x, y) the middle of its face in the picture, k how big the head is (84: one unit), look [-1..1] which way, a how bright
function giaEyes(q, x, y, k, look, a, t, only) {
  const s = k / 72; for (const sd of only || [-1, 1]) { const X = x + sd * 29 * s + look * 4 * s, Y = y + 3 * s, w = 15 * s, h = 5.2 * s; for (let j = -Math.ceil(h); j <= h; j++) for (let i = -Math.ceil(w); i <= w; i++) { const u = i / w, v = (j - sd * i * -0.12) / h, d = u * u + v * v * (v < 0 ? 2.4 : 1) + 0.12 * Math.sin(t * 3 + i * 0.7) * 0.5; if (d > 1) continue; const c = d < 0.12 * a ? 7 : d < 0.3 * a ? 6 : d < 0.52 * a ? 5 : d < 0.75 ? 3 : 1; q.fillStyle = GIA_GR[c]; q.fillRect(Math.round(X + i), Math.round(Y + j), 1, 1); } }
}
// ================================================================ ALL OF IT, AS NUMBERS
// (arPose, js/foes/ar-draw.js.) What a move does is a list of times in GIA_KEYS[id](M, a, v), in ar-giant-fx.js and ar-giant-up.js. s is seconds into the move (arS)
//   tp wx wy    how the world outside the palm leans (degrees) and has moved: the palm is what stays still
//   pa pd by tr how far the palm itself has turned over, how far it has dropped, how deep its body still is behind it, how deep the thumb
//   hx hy ey lk its head, how bright its eyes are, which way they look
//   c...        the hand that counts, far off: cx cy cs ca cp cr (where, how big, turned), cf0..3 ct csp fingers and thumb, ce0..4 its helmets' eyes, cl light, cv there or not, cex cey where its elbow is from it
//   n... m...   a hand close by, the same letters, nz how near the front it's drawn (a floor y), nv there or not. m: the other one of them (for the clap)
//   tl td tc te tt   the thumb: leaning, sunk, bent, its eyes, light
const GIA_HANDK = { x: 0, y: -500, s: 24, a: 0, p: 0, r: 180, f0: 1, f1: 1, f2: 1, f3: 1, g0: 0, g1: 0, g2: 0, g3: 0, t: 1, sp: 0.4, e0: 0.8, e1: 0.8, e2: 0.8, e3: 0.8, e4: 0.8, l: 0, v: 0, z: 5e4, ex: 0, ey: -300, sd: 1 };
const GIA_R0 = (() => { const o = { tp: 0, pa: 0, pd: 0, by: 0, tr: 0, wx: 0, wy: 0, hx: 0, hy: 0, ey: 1, lk: 0, tl: 0, td: 0, tc: 0, te: 1, tt: 0 }; for (const p of ['c', 'n', 'm']) for (const k in GIA_HANDK) o[p + k] = GIA_HANDK[k]; return Object.assign(o, { cx: 114, cy: 218, cs: 6.9, ca: 0, cp: -4, cr: 1, csp: 1.15, cv: 1, cex: -18, cey: 112, msd: -1 }); })();
const giaV = () => { const F = typeof View !== 'undefined' && View.F, u = F && giaOf(F); return u ? View.of(u) : null; }, giaAct = v => { const F = View.F, a = F && F.act; return a && v && a.actor === v.u && a.sf && a.sf.gia ? a : null; };
const GIA_KEYS = {}, GIA_BEHIND = [], GIA_FRONT = [];          // (what a move draws behind everybody, and in front of them: (q, v, P, a, s, t), a may be null)
// how far finger i of the counting hand is shut, and how bright it is: it goes up or down as its own moment (the event giaCount)
function giaCounted(v, i, t) { const n = v.giaSh ?? (v.u.giaN || 1), C = v.giaCt; if (C && t - C.t0 < 0.95) { const was = i < C.was, now = i < C.n; if (was !== now) { const ord = now ? i - C.was : C.was - 1 - i, k = clamp((t - C.t0 - 0.12 - ord * 0.1) / (now ? 0.26 : 0.2), 0, 1), z = t - C.t0 - 0.3 - ord * 0.1; return now ? [1 - AR_EASE.over(k), k > 0.6 ? 1.4 + (z > 0 && z < 0.4 ? 0.9 * (1 - z / 0.4) : 0) : 0] : [AR_EASE.in2(k), k < 0.4 ? 1.4 : 0]; } } return i < n ? [0, 1.4] : [1, 0]; }
function giaRest(t, v) {
  const R = Object.assign({}, GIA_R0), u = v.u, op = arOpenK(v, t), b = Math.sin(t * 0.8), z = v.hit && t - v.hit.t0 < 0.5 ? t - v.hit.t0 : 9; for (let i = 0; i < 5; i++) { const [f, e] = giaCounted(v, i, t); if (i < 4) R['cf' + i] = f; else R.ct = f; R['ce' + i] = e; }
  R.cx += 8 + 1.4 * Math.sin(t * 0.55); R.cy += 13 + 2.2 * Math.sin(t * 0.8 + 1); R.hy = 1.7 * b; R.hx = 0.8 * Math.sin(t * 0.37); R.lk = -0.7; const bl = (t + 1.3) % 5.7; if (bl < 0.16) R.ey = 0.25; R.tl = 0.02 * Math.sin(t * 0.8 + 2); R.tc = 0.03 * Math.sin(t * 1.1);
  if (v.giaSh > 4 && !u.down) { R.ey = 1.5 + 0.25 * Math.sin(t * 7); R.cl = 0.32 + 0.12 * Math.sin(t * 7); R.cs = 7.3; }
  { const C = v.giaCt, c = C ? t - C.t0 : 9; if (c < 0.95) { const k = Math.sin(Math.PI * clamp(c / 0.95, 0, 1)), up = C.n > C.was; R.lk = lerp(R.lk, -1.5, Math.min(1, k * 1.6)); R.ey = up ? 1 + 0.9 * k : 1 - 0.55 * k; R.hx -= 3 * k; R.hy += (up ? -4 : 4) * k; R.cy -= (up ? 9 : -5) * k; R.cs += (up ? 0.7 : -0.2) * Math.round(2 * k) / 2; } }
  if (v.giaUp) { R.cx -= 16; R.cy += 4; R.lk = -0.3 + 0.12 * Math.sin(t * 0.6); }
  if (z < 0.5) { const j = Math.exp(-z * 7) * Math.cos(z * 30); R.tl += 0.16 * Math.exp(-z * 8); R.tc += 0.1 * j; R.te = 1.5; R.hx += v.giaUp ? 3.5 * j : 1.2 * j; }
  if (op > 0) { const dz = 1 + 0.04 * Math.sin(t * 2.1); for (let i = 0; i < 4; i++) { R['cf' + i] = lerp(R['cf' + i], 0.46 + 0.07 * i, op); R['ce' + i] = lerp(R['ce' + i], 0, op); } R.ct = lerp(R.ct, 0.35, op); R.ce4 = 0; R.cr = lerp(R.cr, 38 * dz, op); R.cp = lerp(R.cp, 46, op); R.cy = lerp(R.cy, R.cy + 20, op); R.cx = lerp(R.cx, R.cx + 10, op); R.ey = lerp(R.ey, 0.42, op); R.hy += 5 * op; R.tl = lerp(R.tl, 0.2, op); R.tc = lerp(R.tc, 0.34, op); R.te = lerp(R.te, 0.2, op); R.td = 10 * op; }
  if (u.down) R.ey = 0.4; return R;
}
function giaNow(v, t) { const a = giaAct(v), M = a && a.sf.gia, f = M && GIA_KEYS[M.id]; if (f && !M.K) M.K = f(M, a, v); const P = arPose(v, t, giaRest, M && M.K ? M.K : null, { in: 0.25, out: 0.55 }); if (typeof giaArrive === 'function') giaArrive(v, P, t); return P; }
// one hand out of the numbers. p: which of them
const giaHandOf = (P, p) => ({ x: P[p + 'x'], y: P[p + 'y'], z: 0, s: P[p + 's'], yaw: P[p + 'a'], pitch: P[p + 'p'], roll: P[p + 'r'], f0: P[p + 'f0'], f1: P[p + 'f1'], f2: P[p + 'f2'], f3: P[p + 'f3'], g0: P[p + 'g0'], g1: P[p + 'g1'], g2: P[p + 'g2'], g3: P[p + 'g3'], sp: P[p + 'sp'], th: P[p + 't'], e0: P[p + 'e0'], e1: P[p + 'e1'], e2: P[p + 'e2'], e3: P[p + 'e3'], et: P[p + 'e4'], lit: P[p + 'l'], ex: P[p + 'x'] + P[p + 'ex'], ey: P[p + 'y'] + P[p + 'ey'], wind: 0.4, side: P[p + 'sd'] < 0 ? -1 : 1 });
// the picture of it is kept as long as only its place changes. pad: how far outside the screen it's drawn as well (for one that comes in from there)
const GIA_HS = {};
function giaPutHand(q, key, h, t, o = {}) {
  const S = GIA_HS[key] || (GIA_HS[key] = { st: {}, sig: '' }), r = (v, e) => Math.round(v / e), fq = h.lit > 0.35 ? Math.floor(t * 9) : 0, sig = [r(h.s, h.s * 0.012), r(h.yaw, 1.3), r(h.pitch, 1.3), r(h.roll, 0.8), r(h.f0, 0.015), r(h.f1, 0.015), r(h.f2, 0.015), r(h.f3, 0.015), r(h.g0, 1.5), r(h.g1, 1.5), r(h.g2, 1.5), r(h.g3, 1.5), r(h.sp, 0.05), r(h.th, 0.02), r(h.e0, 0.4), r(h.e1, 0.4), r(h.e2, 0.4), r(h.e3, 0.4), r(h.et, 0.4), r(h.lit, 0.12), r(h.ex - h.x, 5), r(h.ey - h.y, 5), fq, h.side].join();
  const p = o.pad ?? 40, off = S.sig === sig ? Math.max(Math.abs(h.x - S.x), Math.abs(h.y - S.y)) : 0; if (S.sig !== sig || off > p) { S.J = giaHand(S.st, h, { tick: fq, clip: [-12 - p, -12 - p, 652 + p, 372 + p] }); S.x = h.x; S.y = h.y; S.sig = sig; } if (!o.hide) giaShow(q, S.st, h.x - S.x, h.y - S.y); return S;
}
// where a point of a hand is (finger 0..3, 4 the thumb; joint 0..3)
const giaTip = (h, i, j = 3) => { const J = giaJoints(h); return i > 3 ? J.T[j] : J.F[i][j]; };
// ---------------------------------------------------------------- behind everybody
// cloud going by, and birds a long way down
function giaClouds(q, K, t, near) { const L = near ? [[0, 34, 238, 0.0], [1, 27, 300, 0.45], [2, 40, 268, 0.7]] : [[2, 13, 128, 0.2], [0, 10, 152, 0.75]]; for (const [i, sp, y, o] of L) { const im = K['c' + i]; if (!im) continue; const W = AW + im.width + 60, x = ((t * sp + o * W) % W) - im.width - 30; q.drawImage(im, Math.round(x), y); } }
function giaGulls(q, t, x0, y0) { for (let i = 0; i < 6; i++) { const H = j => hash2(i, j, 41), a = t * (0.35 + 0.2 * H(1)) + H(2) * 6.28, x = Math.round(x0 + (H(3) - 0.5) * 120 + Math.cos(a) * (30 + 40 * H(4))), y = Math.round(y0 + (H(5) - 0.5) * 50 + Math.sin(a) * (8 + 8 * H(6))), f = Math.sin(t * (5 + 3 * H(7)) + i), w = 2 + (i % 2); q.fillStyle = i % 3 ? '#f8f8f0' : '#dfe8ea'; for (let k = -w; k <= w; k++) q.fillRect(x + k, y - Math.round((f > 0.2 ? 1 : f > -0.4 ? 0.4 : -0.5) * Math.abs(k) * 0.8), 1, 1); q.fillStyle = '#5a6a78'; q.fillRect(x, y + 1, 1, 1); } }
// how dark it is over the palm (GIA_DIM: moves say it themselves)
const GIA_DIM = {}, giaDimK = (v, a, s, t) => { const f = a && GIA_DIM[a.sf.gia.id]; return f ? clamp(f(a.sf.gia, a, s, t), 0, 1) : 0; }, GIA_NIGHT = [0.2, 0.25, 0.42];
function giaLight(v, a, s, t) { const A = FIELDS[Stage.field].amb, k = v.giaDk = giaDimK(v, a, s, t); Light.amb = k > 0.004 ? A.map((c, i) => lerp(c, GIA_NIGHT[i], k)) : A; }
// a picture drawn with that much night over it
const GIA_SCR = { c: null, g: null }; function giaDark(st, k) { if (k < 0.02 || !st.w) return st.c; const S = GIA_SCR; if (!S.c || S.c.width < st.w || S.c.height < st.h) { S.c = document.createElement('canvas'); S.c.width = Math.max(st.w, S.c && S.c.width || 0, 200); S.c.height = Math.max(st.h, 280); S.g = S.c.getContext('2d'); } const g = S.g; g.globalCompositeOperation = 'copy'; g.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(5,9,26,' + (k * 0.74).toFixed(3) + ')'; g.fillRect(0, 0, st.w, st.h); return S.c; }
function giaBack(q) {
  const v = giaV(), K = FIELDS.arpalm.parts; if (!v || !K) return; const F = View.F, t = F.t, P = giaNow(v, t), a = giaAct(v), s = a ? arS(v, a, t) : 0, tl = Math.abs(P.tp) > 0.02; giaLight(v, a, s, t);
  if (tl) { q.save(); q.translate(320, 262); q.rotate(P.tp * D2R); q.translate(-320, -262); } const wx = Math.round(P.wx), wy = Math.round(P.wy); q.drawImage(K.sky, -70 + Math.round(P.wx * 0.4), -60 + Math.round(P.wy * 0.4)); giaClouds(q, K, t, false);
  const bx = Math.round(P.hx * 0.4) + wx, by = Math.round(P.hy * 0.5 + P.by * 0.86) + wy; q.drawImage(K.body, -70 + bx, 40 + by); const X = Math.round(K.at[0] - 105 + P.hx) + wx, Y = Math.round(K.at[1] - 122 + P.hy + P.by) + wy; q.drawImage(K.head, X, Y); if (P.ey > 0.02) giaEyes(q, X + 105, Y + 122, 72, P.lk, P.ey, t); giaClouds(q, K, t, true); giaGulls(q, t, 566, 232);
  for (const f of GIA_BEHIND) if (f.far) f(q, v, P, a, s, t); if (P.cv > 0.5) giaPutHand(q, 'c', Object.assign(giaHandOf(P, 'c'), { x: P.cx + wx, y: P.cy + wy }), t); if (tl) q.restore(); const pa = Math.abs(P.pa) > 0.1; if (pa) { q.save(); q.translate(GIA_PIV[0], Math.round(GIA_PIV[1] + P.pd)); q.rotate(P.pa * D2R); q.translate(-GIA_PIV[0], -GIA_PIV[1]); } q.drawImage(K.palm, -8, -8); for (const f of GIA_BEHIND) if (!f.far) f(q, v, P, a, s, t); if (pa) q.restore();
}
const GIA_PIV = [330, 330], GIA_TH = { st: {}, sig: '' };
function giaThumbDraw(q, v, t) {
  const P = giaNow(v, t), sig = [P.tl, P.td / 60, P.tc, P.te / 12, P.tt / 3].map(e => Math.round(e / 0.012)).join() + (P.tt > 0.35 ? Math.floor(t * 9) : ''); if (GIA_TH.sig !== sig) { giaThumb(GIA_TH.st, 462, 288, { lean: P.tl, dn: P.td, cl: P.tc, e: P.te, lit: P.tt }, { tick: Math.floor(t * 9) }); GIA_TH.sig = sig; } if (P.tr > 240) return; const mv = Math.abs(P.pa) > 0.1 || P.tr > 0.5; if (mv) { q.save(); if (P.tr > 0.5) { q.beginPath(); q.rect(0, 0, AW, 304); q.clip(); q.translate(0, Math.round(P.tr)); } else { q.translate(GIA_PIV[0], Math.round(GIA_PIV[1] + P.pd)); q.rotate(P.pa * D2R); q.translate(-GIA_PIV[0], -GIA_PIV[1]); } } if (GIA_TH.st.w) q.drawImage(giaDark(GIA_TH.st, v.giaDk || 0), 0, 0, GIA_TH.st.w, GIA_TH.st.h, GIA_TH.st.ox, GIA_TH.st.oy, GIA_TH.st.w, GIA_TH.st.h); giaFlash(q, v, t, GIA_TH.st.c, 0, 0, GIA_TH.st.w, GIA_TH.st.h, GIA_TH.st.ox, GIA_TH.st.oy); if (mv) q.restore();
}
// it's been hit: the picture once more, as light
function giaFlash(q, v, t, im, x, y, w, h, X, Y) { const f = v.hit ? clamp(1 - (t - v.hit.t0) / 0.14, 0, 1) : 0; if (f <= 0 || !w) return; q.save(); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.6 * f; q.drawImage(im, x, y, w, h, Math.round(X), Math.round(Y), w, h); q.restore(); }
if (typeof View !== 'undefined' && typeof a5Art === 'function') {
  const st = Object.assign({ lean: 0 }, EDG_STAND), P = edgPoser(st), POSES = { idle: P({}), guard: P({}), hurt: P({ lean: -4 }), daze: P({}) };
  a5Art('arGiant', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 58, hitX: 16, smooth: { hold: {} }, state: (v, p, t) => { v.shK = 0; if (View.F) { const g = Stage.field === 'arpalmsea' ? [318, 176] : v.giaUp ? [448, 226] : [446, 146]; v.tag = { x: g[0], y: g[1], t }; } }, art: { tall: 74, wide: 60, front: 26, mass: 6, camTall: 270, planted: true, blurK: () => 0, face: { x: 70, y: 72, size: 60 }, hurt: () => ({}) } });
  const rs = View.reset; View.reset = function () {
    const r = rs.apply(this, arguments), u = this.F && giaOf(this.F); if (!u) return r; const v = this.of(u); v.giaUp = !!u.arHalf; v.giaSh = u.giaN || 1; v.giaCt = null; v.giaPd = null; if (v.arS) v.arS.now = null; for (const k in GIA_HS) GIA_HS[k].sig = ''; if (/^arpalm/.test(Stage.field)) { const f = v.giaUp ? 'arpalmup' : 'arpalm'; if (Stage.field !== f) Stage.use(f); }
    sfkProp(v, '!giaTh', () => FIGHT_Y - 0.6, (q, t) => { if (!v.giaUp && Stage.field === 'arpalm') giaThumbDraw(q, v, t); });
    for (const p of ['n', 'm']) sfkProp(v, '!gia' + p, () => (this.F ? giaNow(v, this.F.t)[p + 'z'] : 5e4), (q, t) => { const P = giaNow(v, t); if (P[p + 'v'] > 0.5 && P[p + 'z'] >= 0) giaPutHand(q, p, giaHandOf(P, p), t, { pad: 260 }); });
    sfkProp(v, '!giaFr', () => 5e4, (q, t) => { const P = giaNow(v, t), a = giaAct(v), s = a ? arS(v, a, t) : 0; for (const f of GIA_FRONT) f(q, v, P, a, s, t); }); return r;
  };
  const on = View.on; View.on = function (e) { if (e.type === 'giaCount') { const v = this.of(e.unit); if (v) { v.giaCt = { t0: this.F.t, was: e.was, n: e.n, why: e.why }; v.giaSh = e.n; if (typeof giaCountFx === 'function') giaCountFx(this, v, e); } return; } return on.apply(this, arguments); };
}
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.arpalm = { back: giaBack };
if (typeof a6Need === 'function') a6Need('arGiant', ['arpalm', 'arpalmup', 'arpalmsea']);
if (typeof AR_BARE !== 'undefined') for (const f of ['arpalm', 'arpalmup', 'arpalmsea']) AR_BARE.add(f);
