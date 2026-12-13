'use strict';
// THE TWO AS ONE (plan 50): the Shrouded Man and the Saint in one body. Both its shapes, its poses and how it stands. How it comes, how it
// opens and how it falls: asone-fx.js; kit: asone-moves.js. Drawn with their own parts (js/foes/shroud.js, js/foes/saint.js: load those first).
//
// Picked 2026-12-13 off tools/twoone-concept.js, "A base C 2nd form":
//   THE FIRST   one person: his cloak, his steel hand and his sword; her coat, her bare hand, her face. One eye rose, the other under her gold
//               band. Her crescent in front and his wing behind are shut round them into a full moon.
//   THE SECOND  half again as tall and off the floor. One wing of night, one of moonblades; his sword in its five pieces round the head. Her
//               two hands are together, and his is held out.
//
// Pose channels over cast.js's. Both: fm which shape (0, 1), jy off the floor, cl cloth blown back, ra rf rs her near hand (where it points, its
// fingers folded, which way they fold), fa fg his steel hand (how it is turned, fingers folded 0 .. 5), el her elbow held out, kn down on the far
// knee, wg his wing open (0 shut, 1 wide), wf its beat (+ up), wlo feathers lost, ey her eyes uncovered, gw how bright both eyes, bo the body is
// there, T a slow clock for the light. First: pa the sword's angle, sp its gaps, ln how many pieces; the crescent as hers (saint.js): mn mx my mo
// mr mt mq ms gl; wx wy the wing pushed off its place; dc the whole moon shut in front of them, dg how far its halves are apart, ds how it is tilted,
// dh fingers in the gap. Second: bg the moonblades spread, bf their beat, bn how many, bt how thin (1 a hairline); hr the ring of pieces, ht turned,
// hn how many; ps her hands together.

const ASA = { hip: 44, sh: 20, sw: 6, thigh: 21, shin: 21, arm: 13.4, headUp: 36 }, ASC = { hip: 56, sh: 23, sw: 7, thigh: 27, shin: 27, arm: 16, headUp: 38.5 }, ASO_BOX = [-218, -250, 218, 60];
{
  const pal = Object.assign({}, SAK.pal, { w: '#05050b', x: '#0e0f1c', y: '#1f2238', z: '#434d7a', j: '#f58aa0', Q: '#fff3de' }), ramps = Object.assign({}, SHK.ramps, SAK.ramps, { hairK: SHK.ramps.hair });
  for (const C of [ASA, ASC]) { C.pal = pal; C.ramps = ramps; }
}
ASA.head = [
  '......yx332.....', '....yzyx4432....', '...yzzyx55443...', '..yzyzyx455443..', '..yzyyxSS54454..', '.yzyyxSSSSS444..', '.yzyxSSSSSSS44..', '.yzySSSSSSSSb4..',
  '.yzyeeeSSBbbb...', '.yy.jQsSbbBBb...', '..y.sSSSTSSb....', '..y.sSSSTTSS....', '....asSSSSS.....', '.....asSkKs.....', '......asSs......', '......asa.......'];
ASA.open = ASA.head.slice(); ASA.open[7] = '.yzySSSSSSSS44..'; ASA.open[8] = '.yzyeeeSSeee4...'; ASA.open[9] = '.yy.jQsSSiGs....'; ASA.open[10] = '..y.sSSSTSSS....';
ASC.open = [
  '......2332......', '....23444432....', '...2344554443...', '..234554455443..', '..23544SS54454..', '.23454SSSSS444..', '.2345SSSSSSS44..', '.234SSSSSSSS44..',
  '.234eeeSSeee4...', '.23.jQsSSiGs....', '..2.sSSSTSSS....', '..2.sSSSTTSS....', '....asSSSSS.....', '.....asSkKs.....', '......asSs......', '......asa.......'];
ASC.head = ASC.open.slice(); ASC.head[9] = '.23.eeeSSeee....'; ASC.head[8] = '.234SSSSSSSS4...';          // (both shut)
ASA.shut = ASA.open.slice(); ASA.shut[8] = '.yzySSSSSSSS4...'; ASA.shut[9] = '.yy.eeeSSeee....';

// ---------------------------------------------------------------- where everything is for a pose
const asoK = p => (p.fm > 0.5 ? ASC : ASA);
function asoRig(p) {
  const K = asoK(p), G = castRig(K, p), x = G.lean, y = G.hipY, L = K.arm, X = x * 0.8; G.x = x; G.y = y; G.sR = { x: X - K.sw, y: y - K.sh }; G.sL = { x: X + K.sw * 0.9, y: y - K.sh + 0.6 };
  const rch = (S, H) => { const d = Math.hypot(H.x - S.x, H.y - S.y), m = 2 * L - 0.4; if (d > m) { H.x = S.x + (H.x - S.x) * m / d; H.y = S.y + (H.y - S.y) * m / d; } }; rch(G.sR, G.hand); rch(G.sL, G.handL);
  G.elR = bwElbow(G.sR, G.hand, L, L); G.elL = bwElbow(G.sL, G.handL, L, L, 0.4);
  if (p.el > 0.02) { const o = (S, H, s) => { const m = saiMix(S, H, 0.5), d = Math.hypot(H.x - S.x, H.y - S.y) || 1, h = Math.sqrt(Math.max(0, L * L - d * d / 4)); return { x: m.x + s * Math.abs(H.y - S.y) / d * h, y: m.y + h * 0.3 }; }; G.elR = saiMix(G.elR, o(G.sR, G.hand, -1), p.el); G.elL = saiMix(G.elL, o(G.sL, G.handL, 1), p.el); }
  if (p.kn > 0.02) { const b = G.back, Q = { x: b.H.x - 2, y: Math.min(-3, b.H.y + K.thigh) }; b.K = saiMix(b.K, Q, p.kn); b.F = saiMix(b.F, { x: Q.x - 18, y: -3 }, p.kn); }
  // (the sword's point kept out of the floor)
  G.grip = saiOff(G.handL, 1, 1); let a = p.pa * D2R, ux = Math.cos(a), uy = Math.sin(a); const len = 8 + 4 * SHR_STEP * (1 + p.sp) + SHR_PL * 1.25, fl = (p.jy || 0) + 1 - G.grip.y; if (uy * len > fl && Math.abs(ux) > 0.12) { uy = Math.max(-1, fl / len); ux = Math.sign(ux) * Math.sqrt(1 - uy * uy); }
  G.an = Math.atan2(uy, ux) / D2R; G.at = castAt(G.grip, G.an); G.pc = []; let P = G.at(8.4); for (let i = 0; i < 5; i++) { const b = G.an + p.bd * Math.pow(i / 4, 1.3) + 0.8 * [0, 1, -0.8, 1.1, -1][i]; G.pc.push({ x: P.x, y: P.y, a: b }); P = castAt(P, b)(i < 4 ? SHR_STEP * (1 + p.sp) : SHR_PL * 1.25); } G.tip = P;
  G.moon = { x: p.mx, y: p.my }; G.M = { r: p.mr, open: p.mo, mt: p.mt, mq: p.mq, sx: p.ms }; G.knot = saiOnHead(G, p.tip, 2.6, 5); G.eyeR = saiOnHead(G, p.tip, 5, 9.6); G.eyeG = saiOnHead(G, p.tip, 10.6, 9.6); G.halo = saiOnHead(G, p.tip, 7, 7); return G;
}
// his wing: shut it is the back half of the moon; open it comes from the shoulder
const asoL = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
function asoWing(p, G) {
  const k = clamp(p.wg, 0, 1), f = p.wf, e = smooth(k); if (p.fm > 0.5) return [{ x: G.sR.x - 1, y: G.sR.y + 2 }, { a0: lerp(-196, -112, e) - f * 20, a1: lerp(-268, -250, e) - f * 10, bend: lerp(22, -34, e) + f * 20, R: lerp(92, 122, e), N: 14, p: 1.45, lo: p.wlo, sky: 41, point: 0.44, bones: asoL([0.05, 0.26, 0.46, 0.66], [0.03, 0.2, 0.39, 0.59], e) }];
  return [{ x: lerp(p.mx, G.sR.x - 1, e) + p.wx, y: lerp(p.my, G.sR.y + 2, e) + p.wy }, { a0: lerp(-98, -128, e) - f * 18, a1: lerp(-278, -262, e) - f * 9, bend: lerp(18, -30, e) + f * 18, R: lerp(p.mr, 112, e), N: 15, p: 1.5, lo: p.wlo, sky: 41, point: lerp(0.2, 0.44, e), bones: asoL([0.1, 0.34, 0.58, 0.82], [0.03, 0.2, 0.39, 0.59], e) }];
}
// her moonblades, i of 5: [direction, length, how thick]. They spread one after another, the top one last to go and first to come home
const ASO_SHUT = [[88, 62, 0.13], [95, 72, 0.125], [103, 82, 0.12], [114, 90, 0.12], [126, 92, 0.12]], ASO_WIDE = [[46, 74, 0.13], [26, 94, 0.125], [6, 112, 0.12], [-15, 126, 0.115], [-37, 134, 0.11]];
function asoBlade(p, G, i) { const k = smooth(clamp(p.bg * 1.5 - (4 - i) * 0.125, 0, 1)), q = asoL(ASO_SHUT[i], ASO_WIDE[i], k), a = q[0] - p.bf * (10 + 5 * i) * k + 2.2 * k * Math.sin(p.T * 1.6 - i * 0.7); return Object.assign(asoArc(saiOff(G.sL, 1, 2), a, q[1], -1, lerp(q[2], 0.016, clamp(p.bt, 0, 1))), { a, l: q[1] }); }
// an arc of moon from S out along a, l long: th how thick (of its length), w which way it bends, g0 half of what is missing of its circle
function asoArc(S, a, l, w, th, g0 = 122) { const g = g0 * D2R, r = l / (2 * Math.sin(g)), u = th * 2 * Math.sin(g), C = Math.cos(g), mt = (1 - (1 - u) * (1 - u)) / (2 * C + 2 * (1 - u)), c = castAt(S, a)(l / 2, -w * r * C); return { x: c.x, y: c.y, r, open: a + w * 90, mt, mq: 1 - u + mt }; }
// the ring of his sword round the head, piece i
function asoPiece(p, G, i) { const a = -94 + (i - 2) * 46 + p.ht; return { x: G.halo.x + Math.cos(a * D2R) * p.hr, y: G.halo.y + Math.sin(a * D2R) * p.hr, a }; }

// ---------------------------------------------------------------- the whole moon, shut: his half night, her half light. gap: how far apart; tilt: the line
// between them (0 upright); hands: fingers of both in the gap, pulling
function asoDisc(c, r, gap, tilt, R, o = {}) {
  const a = tilt * D2R, nx = Math.cos(a), ny = Math.sin(a), [x0, y0, x1, y1] = prBox(c.x - r - gap - 1, c.y - r - gap - 1, c.x + r + gap + 1, c.y + r + gap + 1), SW = PR.SW; prPart(); prNoRim(); const id = PR.cur;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const X = x + 0.5 + PR.ox - c.x, Y = y + 0.5 + PR.oy - c.y, s0 = X * nx + Y * ny, jag = 1.6 * Math.sin((X * -ny + Y * nx) * 0.5) + (hash2(Math.round(X * -ny + Y * nx) >> 1, 3, 9) - 0.5) * 3, sd = s0 - jag > 0 ? 1 : -1; if (Math.abs(s0 - jag) < gap) { if (gap && Math.hypot(X, Y) < r && Math.abs(s0 - jag) < gap * 0.8) { if (o.lit) { PR.col[y * SW + x] = Math.abs(s0 - jag) < gap * 0.45 ? SAG.w : SAG.c; PR.id[y * SW + x] = SMEAR; } } continue; }
    const U = X - nx * gap * sd, V = Y - ny * gap * sd, d = Math.hypot(U, V); if (d > r) continue; const i = y * SW + x, ck = (x + y) % 2 ? 0.3 : -0.3, near = Math.abs(s0 - jag) - gap;
    if (sd > 0) {          // hers: ivory, a few craters
      let b = 1.9 - 0.9 * clamp((U * 0.5 + V * 0.86) / r, -1, 1) + ck; if (d > r - 1.4 || near < 1.2) b = 3; for (let n = 0; n < 17; n++) { const A = hash2(n, 3, 71) * TAU, Q = r * Math.sqrt(hash2(n, 4, 71)) * 0.94, w = r * (0.03 + 0.11 * Math.pow(hash2(n, 5, 71), 2)), m = Math.hypot(U - Math.cos(A) * Q, (V - Math.sin(A) * Q) * 1.15); if (m < w) b -= 1; else if (m < w + 1 && U + V > (Math.cos(A) + Math.sin(A)) * Q) b = 3; } prPut(i, R.moon, clamp(Math.round(b), 0, 3));
    } else { const bd = Math.sin((U * 0.62 + V * 0.9) * 0.06 + 2 + ASO_T * 0.3) * 0.5 + 0.5, q = 0.4 + 2.4 * Math.pow(bd, 1.6) + hash2((U + 99) >> 3, (V + 99) >> 3, 5) * 0.5 + ck; let C = SHR_SKY[clamp(Math.floor(q), 0, 4)]; const h = hash2(Math.floor(U), Math.floor(V), 77); if (h < 0.016) C = h < 0.006 ? SHG.w : SHG.c; if (d > r - 1.4) C = SHG.w; else if (d > r - 2.6) C = SHG.r; else if (near < 1.2) C = SHG.r; PR.col[i] = C; PR.id[i] = id; }
  }
}
let ASO_T = 0;
// fingers over an edge: e the middle of the edge, n which way they come over it
function asoGrip(e, an, R, steel) { for (let i = 0; i < 4; i++) { const b = castAt(e, an)(0, (i - 1.5) * 4.6), q = castAt(b, an), l = [6.4, 7.6, 7.2, 5.6][i]; prPart(); if (steel) { prChain([q(-2), q(l * 0.5, 0.6), q(l, 1.8)], [1.6, 1.3, 0.6], R.steel); prDot(q(l * 0.5), R.steel.h); prDot(q(l, 1.6), SHG.c); } else { prChain([q(-2), q(l * 0.5, 0.4), q(l * 0.9, 1.2)], [1.3, 1.1, 0.7], R.skin); prDot(q(l * 0.5), R.skin.h); } } }

// ---------------------------------------------------------------- cloth and hair: the drawn shape, pushed about by the chains
const ASO_REST = [null, null];
function asoChains(p, G) {
  const C = p.fm > 0.5, z = C ? 1.36 : 1, c = p.cl * 5, f = clamp((p.jy || 0) / 40, 0, 1), w = 3 + Math.min(10, Math.abs(p.cl)) * 0.6, X = G.x * 0.5;
  return {
    k0: { at: { x: X + 1, y: G.y - 6 }, dir: 95 + c * 0.8, n: 7, seg: 7 * z, droop: 0.2, K: 14, Z: 0.34, wave: w * 0.6, wf: 1.7, front: 22 },
    k1: { at: { x: X - 7, y: G.y - 10 }, dir: 112 + c + f * 14, n: 8, seg: 7 * z, droop: 0.12, K: 10, Z: 0.28, wave: w, wf: 1.5, front: 12 },
    k2: { at: { x: G.sR.x - 3, y: G.sR.y }, dir: 106 + c * 1.1 + f * 14, n: 8, seg: 7.4 * z, droop: 0.14, K: 9, Z: 0.27, wave: w * 1.1, wf: 1.4, front: 8 },
    hr: { at: { x: G.knot.x, y: G.knot.y }, dir: 112 + c + f * 22, n: 10, seg: 7 * z, droop: 0.3, K: 9, Z: 0.24, wave: w * 1.3, wf: 1.3, front: 10 },
  };
}
function asoSway(C, f, name, k, sg) { const R = ASO_REST[f][name], P = C && C[name]; if (!P) return { x: 0, y: 0 }; const z = clamp(k, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(z)), u = z - i, a = P[i], b = P[i + 1], c = R[i], d = R[i + 1], L = (name === 'hr' ? 30 : 24) * k + 1; let y = lerp(a.y, b.y, u) - P[0].y - (lerp(c.y, d.y, u) - R[0].y); if (y < 0) y = -L * (1 - Math.exp(y / L)); return { x: sg * (lerp(a.x, b.x, u) - P[0].x - (lerp(c.x, d.x, u) - R[0].x)), y }; }
function asoEyeLine(e, c, d, n) { prPart(); prNoRim(); for (let k = 1; k < n; k++) prDot(saiOff(e, -k * 0.9, -k * 0.34), k < n * 0.45 ? c : d); }

// ---------------------------------------------------------------- drawn
function asoDraw(p, st, o = {}) {
  castRamps(SHK); castRamps(SAK); castRamps(ASA); castRamps(ASC); const c2 = p.fm > 0.5, K = asoK(p), R = K.R, ch = K.ch, G = asoRig(p), x = G.x, y = G.y, C = o.cloth || null, sg = p.fl > 0.5 ? 1 : -1, fi = c2 ? 1 : 0, k = clamp((p.jy || 0) / 26, 0, 1) * (c2 ? 0.55 : 1), hd = (a, b) => saiOnHead(G, p.tip, a, b), H = G.hand, L = G.handL; ASO_T = p.T; prBegin(...ASO_BOX);
  for (const f of [0, 1]) if (!ASO_REST[f]) { const q = Object.assign({}, f ? ASO_POSES.two : ASO_POSES.idle); ASO_REST[f] = clothRest(asoChains(q, asoRig(q))); }
  const lim = q => { const m = (p.jy || 0) - 1; if (q.y > m) q.y = m; return q; }, sw = (n, t, w = 1) => { const s = asoSway(C, fi, n, t, sg); return { x: s.x * w, y: s.y * w }; }, len = c2 ? 64 : 46;
  const hang = (P, n, w = 1) => P.map(([a, b]) => { const s = b < -2 ? { x: 0, y: 0 } : sw(n, (b + 6) / len, w); return lim({ x: x * (b < 0 ? 0.6 : 0.4) + a + s.x, y: y + b + s.y }); }), f = P => P.map(([a, b]) => ({ x: x * 0.8 + a, y: y + b })), g = (a, b) => f([[a, b]])[0];
  const s = (a, b) => saiOff(G.sR, a, b), drape = P => P.map(([a, b]) => { const q = sw('k2', b / (len + 6), 0.9); return lim({ x: G.sR.x + a + q.x, y: G.sR.y + b + q.y }); });
  const rag = (A, B, W, n, deep, F, ph = 0) => { saiCloth(A.map(q => saiOff(q, -1.6, 1)), B.map(q => saiOff(q, 1.2, 1.4)), R.wine, [], { pts: n, deep: deep * 0.94, ph }); saiCloth(A, B, W, F, { pts: n, deep, ph }); };
  const here = p.bo > 0.5;
  // ---- behind them: the wing, and her moon (or her moonblades)
  if (p.wg > -0.5) { const [S, W] = asoWing(p, G); shrWing(S, R, W, p.T, p.sx || 0, p.sy || 0); }
  if (!c2 && p.mn > 0.5) {
    saiMoonPix(G.moon, G.M, R.moon); if (p.gl > 0.01 && p.gl < 0.99) { const z = saiGap(p.mt, p.mq), q = saiRim(G.moon, G.M, p.mo + z + (360 - 2 * z) * p.gl, 0.985); prPart(); prNoRim(); for (const [i, j, c] of [[0, 0, SAG.w], [1, 0, SAG.c], [-1, 0, SAG.c], [0, 1, SAG.c], [0, -1, SAG.c], [2, 0, SAG.g], [-2, 0, SAG.g], [0, 2, SAG.g], [0, -2, SAG.g]]) prDot(saiOff(q, i, j), c); }
  }
  if (c2) for (let i = 0; i < Math.min(5, Math.round(p.bn)); i++) { const M = asoBlade(p, G, i); saiMoonPix(M, M, R.moon); }
  if (c2 && p.hn > 0) { prPart(); prNoRim(); for (let i = 0; i < 64; i++) { const a = (-94 + p.ht - 112 + i * 224 / 63) * D2R; if (i / 63 > p.hn / 5) break; shrSpeck(G.halo.x + Math.cos(a) * (p.hr - 3), G.halo.y + Math.sin(a) * (p.hr - 3), i % 4 ? SHG.r : SHG.w); } for (let i = 0; i < Math.round(p.hn); i++) { const q = asoPiece(p, G, i), at = castAt(q, q.a); shrPiece((u, v = 0) => at(u * 0.86 - 2, v * 0.95), R, i === 2); } }
  if (here) {
    // ---- the hair: his black and her white
    const HR = c2 ? [[108 + k * 30, 80, 3.8, -14 - k * 40, 8, R.hairK], [116 + k * 34, 86, 3.8, -22 - k * 40, 9, R.hairF], [124 + k * 20, 72, 3.2, -30, 9, R.hairK], [112 + k * 32, 92, 3.8, -18 - k * 44, 10, R.hair], [102 + k * 40, 68, 2.8, -6 - k * 50, 9, R.hair]]
      : [[112 + k * 60, 62, 3.4, -10 - k * 24, 9, R.hairK], [122 + k * 50, 67, 3.4, -24 - k * 6, 9, R.hairF], [130 + k * 60, 58, 3, -30, 10, R.hairK], [118 + k * 60, 72, 3.2, -18 - k * 20, 10, R.hair], [104 + k * 60, 54, 2.4, -6 - k * 10, 10, R.hairK]];
    HR.forEach(([d, l, w, b, sy, A]) => { const P = saiBlow(G.knot, d, l, b, sy, 10), n = P.length - 1; saiLock(P.map((q, i) => { const z = sw('hr', i / n); return lim(saiOff(q, z.x * (0.86 + 0.04 * w), z.y)); }), w, A); });
    // ---- the train of his cloak, the legs, her coat
    const fly = k > 0.35 || c2;
    if (c2) rag(hang([[-6, -16], [-12, 8], [-17 - k * 8, 32], [-27 - k * 18, 60 + k * 2]], 'k1'), hang([[3, -14], [2, 10], [-1 - k * 4, 36], [-5 - k * 10, 66 + k * 2]], 'k1', 0.8), R.cloakF, 5, 0.3, [[0.3, 0.24, 0.2, 1, 2, 1.6], [0.62, 0.6, 0.1, 0.95, 2, 2]]);
    else rag(hang([[-6, -14], [-13, 4], [-20 - k * 8, 22], [-38 - k * 20, 42 - k * 2]], 'k1'), hang([[2, -12], [0, 8], [-4 - k * 6, 26], [-10 - k * 14, 43 + k * 8]], 'k1', 0.8), R.cloakF, 5, 0.26, [[0.3, 0.24, 0.2, 1, 2, 1.6], [0.6, 0.6, 0.1, 0.95, 2, 2], [0.82, 0.8, 0.3, 1, 0, 1.4]]);
    for (const [A, W, up] of [[G.back, R.blackF, p.fby], [G.front, R.black, p.ffy]]) {
      prPart(); prCap(A.H, A.K, 3.2, 2.3, W); prLine(saiOff(A.H, 1.2, 2), saiOff(A.K, 1, -2), W.h, true); prPart(); prCap(A.K, A.F, 2.4, 1.3, W); prLine(saiOff(A.K, 1.4, 0), saiOff(A.F, 0.9, -1), W === R.black ? R.bone.l : W.h, true);
      const sh = Math.atan2(A.F.y - A.K.y, A.F.x - A.K.x) / D2R, kn = castAt(A.K, sh); prPart(); prPoly([kn(2, 2), kn(-6.4, -1), kn(1, -3.2)], R.nightF, 0.4); prLine(kn(-6.4, -1), kn(1, -3.2), W === R.black ? R.bone.h : W.h, true); const up1 = fly || up > 2.5, an = up1 ? lerp(12, sh, clamp(up / 8 + k * 0.6 + (c2 ? 0.8 : 0), 0.55, 1)) : 12, tp = castAt(A.F, an); prPart(); prCap(saiOff(A.F, 0, 0.4), tp(6.6), 1.4, 0.5, W);
    }
    if (c2) {
      saiCloth(hang([[0, -6], [1, 14], [3, 34], [2 - k * 5, 58]], 'k0'), hang([[5, -6], [8, 14], [10, 34], [15 - k * 5, 54]], 'k0', 1.1), R.blackF, [[0.5, 0.5, 0.1, 1, 2, 1.6], [0.95, 0.95, 0, 1, 3, 0.8]], { pts: 2, deep: 0.3 });
      saiCloth(hang([[-6, -6], [-9, 12], [-12 - k * 4, 30], [-15 - k * 8, 52]], 'k1', 0.8), hang([[2, -6], [1, 12], [-1 - k * 3, 28], [-4 - k * 6, 46]], 'k0', 0.9), R.black, [[0.82, 0.8, 0.05, 0.9, 3, 0.9], [0.5, 0.5, 0.2, 1, 2, 2]], { pts: 2, deep: 0.3, ph: 0.2 });
      prPart(); prPoly(f([[-7.4, -22], [-3, -25], [3.4, -25], [7.4, -22], [5, -12], [3.4, -6], [5, 0], [-5.8, 0], [-4.2, -6], [-5.6, -12]]), R.black, 0.5); prLine(g(1.8, -25), g(1.2, 0), R.bone.h, true); for (const q of [-21, -17, -13]) prDot(g(3, q), SAG.g); prLine(g(6, -20), g(4, -10), R.black.h, true);
    } else {
      saiCloth(hang([[-1, -6], [0, 8], [1 - k * 3, 22], [1 - k * 10, 36 + k * 2]], 'k0'), hang([[4.6, -6], [7, 8], [9 - k * 2, 22], [12 - k * 8, 35 + k * 4]], 'k0', 1.1), R.blackF, [[0.5, 0.5, 0.1, 1, 2, 1.6], [0.95, 0.95, 0, 1, 3, 0.8]], { pts: 2, deep: 0.3 });
      saiCloth(hang([[-5.6, -6], [-8, 8], [-11 - k * 4, 20], [-14 - k * 8, 34]], 'k1', 0.8), hang([[1.8, -6], [1, 8], [-1 - k * 4, 18], [-5 - k * 7, 29]], 'k0', 0.9), R.black, [[0.82, 0.8, 0.05, 0.9, 3, 0.9], [0.5, 0.5, 0.2, 1, 2, 2]], { pts: 2, deep: 0.3, ph: 0.2 });
      prPart(); prPoly(f([[-6.6, -19], [-2.6, -22], [3, -22], [6.6, -19], [4.6, -10], [3.4, -6], [5, 0], [-5.8, 0], [-4.4, -6], [-5.2, -10]]), R.black, 0.5); prLine(g(1.8, -22), g(1.2, 0), R.bone.h, true); for (const q of [-19, -15.5, -12]) prDot(g(3, q), SAG.g); prLine(g(5.4, -18), g(3.8, -10), R.black.h, true);
    }
    prPart(); prCap(g(-5, -5), g(4.4, -5), 1.1, 1.1, R.wine); prDot(g(1.2, -5), SHG.w);
    // ---- his arm, far: steel to the elbow, the sword in it, her moon for its guard
    if (!c2 && p.ln > 0.5) { shrSword0(G, { ln: Math.round(p.ln), wn: 0, T: p.T }, R); saiMoonPix(G.at(4), { r: 12, open: G.an, mt: 0.3, mq: 0.92 }, R.moon); } shrClaw(G, { fg: p.fg, fa: p.fa }, R);
    const pray = c2 && p.ps > 0.5, hc = saiOff(H, 0, 0); if (pray) { saiArm(saiOff(G.sL, 0, 2), saiOff(G.sL, 7, 14), saiOff(hc, 1.4, 1), 2.1, R.blackF, R); saiHand(saiOff(hc, 1.4, 1), p.ra + 8, p.rf, R, -1); }
    // ---- his cloak on the near shoulder, and her arm out of it
    if (c2) rag(drape([[-5, -2], [-11 - k * 3, 14], [-16 - k * 10, 36], [-24 - k * 24, 66 - k * 12]]), drape([[4.4, -3], [0, 12], [-5 - k * 6, 34], [-13 - k * 18, 70 - k * 4]]), R.cloak, 3, 0.24, [[0.72, 0.72, 0.02, 0.9, 3, 0.9], [0.46, 0.46, 0.1, 1, 2, 2], [0.28, 0.2, 0.2, 1, 0, 1.2]]);
    else rag(drape([[-5, -2], [-10 - k * 3, 12], [-15 - k * 10, 30], [-24 - k * 22, 52 - k * 12]]), drape([[4.4, -3], [2, 10], [-4 - k * 6, 28], [-12 - k * 16, 54 - k * 4]]), R.cloak, 3, 0.24, [[0.72, 0.72, 0.02, 0.9, 3, 0.9], [0.46, 0.46, 0.1, 1, 2, 2], [0.28, 0.2, 0.2, 1, 0, 1.2], [0.9, 0.9, 0.1, 1, 0, 1.2]]);
    prPart(); prPoly([s(-6.2, 2), s(-7.2, -3), s(-1.4, -5.6), s(4.8, -2.4), s(2.4, 2.4)], R.steel, 0.7); prLine(s(-6.8, -2.6), s(-1.4, -5.2), R.steel.h, true); prDot(s(-2, -1), SHG.w); prDot(s(-1, -1), SHG.r);
    saiArm(G.sR, pray ? saiOff(G.sR, 5, 16) : G.elR, H, 2.3, R.black, R); saiHand(H, p.ra, p.rf, R, p.rs >= 0 ? 1 : -1);
    { const b = (u, v) => saiOff(G.sL, u, v), z = c2 ? 1 : 0; prPart(); prPoly([s(0, 0), s(0.4, -7.6 - z), s(5.6, -3.4), b(-2, -3), b(1.4, -7.4 - z), b(1, 0)], R.cloak, 0.5); prLine(s(0.4, -7.6 - z), s(5.6, -3.4), R.cloak.h, true); prLine(b(-2, -3), b(1.4, -7.4 - z), R.bone.l, true); }
    // ---- the head
    prPart(); prArtRot(p.ey > 0.5 ? K.open : c2 ? ASC.head : p.es > 0.5 ? ASA.shut : ASA.head, ch, G.headX, G.headY, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    if (!c2 && p.ey < 0.5 && p.es < 0.5) { prPart(); prNoRim(); prLine(hd(7, 9.4), hd(13.4, 6.4), R.gold.l); } const gw = p.gw; if (gw > 0.1) { if (p.ey > 0.5) asoEyeLine(G.eyeG, SAG.c, SAG.d, Math.round(9 * gw)); if (p.ey > 0.5 || (!c2 && p.es < 0.5)) asoEyeLine(G.eyeR, SHG.w, SHG.d, Math.round((p.ey > 0.5 ? 13 : 8) * gw)); }
    const h1 = sw('hr', 0.3, 0.4), h2 = sw('hr', 0.5, 0.5); saiLock([hd(8, 1.6), hd(11.6, 4), hd(13.4, 8), hd(13, 14), saiOff(hd(13.5, c2 ? 24 : 20), h1.x - k * 5, 0)], 1.3, R.hair); saiLock([hd(7.4, 1.6), hd(4, 4), hd(2.6, 9), hd(2.4, 15), saiOff(hd(3.5, c2 ? 30 : 24), h2.x - k * 8, 0)], 1.8, R.hairK); saiLock([hd(7.8, 1.4), hd(5.2, 3.6), hd(4, 8)], 1, R.hair);
  }
  // ---- shut: the whole moon, in front of them
  if (p.dc > 0.02) { const r = p.mr * p.dc, q = { x: p.mx, y: p.my }; asoDisc(q, r, p.dg, p.ds, R, { lit: p.dl > 0.5 }); if (p.dh > 0.05) { const n = castAt(q, p.ds), k = clamp(p.dh, 0, 1); asoGrip(n(p.dg + 3 * (1 - k), -6), p.ds, R, false); asoGrip(n(-p.dg - 3 * (1 - k), 7), p.ds + 180, R, true); } }
  if (p.dk > 0) prTint([5, 4, 12], clamp(p.dk, 0, 1));
  sprKeep(st, true, o.tint, '#ffe4c8');
}

// ---------------------------------------------------------------- poses
const ASO_BASE = Object.assign({}, CAST_BASE, { fl: 1, fm: 0, ff: 8, fb: -6, lean: 0, tip: 6, rHx: -10, rHy: -42, lHx: 19, lHy: -47, ra: 96, rf: 0.05, rs: 1, fa: 30, fg: 4.2, el: 0, kn: 0, cl: 0, jy: 0, ey: 0, es: 0, gw: 1, bo: 1, T: 0, wg: 0, wf: 0, wlo: 0, wx: 0, wy: 0, pa: 17, sp: 0, bd: 0, ln: 5, mn: 1, mx: 1, my: -62, mo: 168, mr: 62, mt: 0.2, mq: 0.9, ms: 1, gl: 0, dc: 0, dg: 0, ds: 0, dh: 0, dl: 0, dk: 0, bg: 0, bf: 0, bn: 5, bt: 0, hr: 24, ht: 0, hn: 5, ps: 0, sx: 0, sy: 0 });
const ASO_TWO = Object.assign({}, ASO_BASE, { fm: 1, ey: 1, jy: 8, ff: 3, fb: -1, fby: 2, tip: 8, rHx: 12, rHy: -71, ra: -80, rf: 0, lHx: 31, lHy: -58, fa: 18, fg: 0.3, ps: 1, ln: 0, mn: 0 });
const ASO_POSES = (() => {
  const A = (...o) => Object.assign({}, ASO_BASE, ...o), B = (...o) => Object.assign({}, ASO_TWO, ...o), P = { idle: A(), two: B() }; P.home = P.idle; P.guard = P.idle;
  P.wide = B({ ps: 0, jy: 24, wg: 1, bg: 1, rHx: -22, rHy: -90, ra: -110, rs: -1, lHx: 33, lHy: -70, fa: -8, tip: -4, hr: 30, cl: 3 }); return P;
})();
ART.asone = {
  rest: 'idle', mirror: true, poses: ASO_POSES, mass: 1.7, stepSfx: 'saiStep', noSwing: true, hz: 60, hitY: 40, hitX: 6, front: 9, tall: 92, tagDown: 62, wide: 70, face: { x: 2, y: -70 },
  shoulder: p => ({ x: p.lHx, y: p.lHy }), cloth: p => asoChains(p, asoRig(p)), draw: asoDraw,
  hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10, cl: p.cl - 4, wf: p.wf - 0.1, bf: p.bf - 0.15, mo: p.mo - 5 }),
  // Standing, the first: one breath, and the moon round them breathes a little after it. The steel hand does not like being still: it tightens, the
  // sword comes up a hand's width, its pieces part. Her bare hand goes across and rests on his wrist, and it goes down again
  idle(p, t, id, ctx) {
    const q = Math.floor(t * 12) / 12, T = t % 11; p.T = q; p.cl += 1.3 * Math.sin(t * 0.6); p.tip += 1.8 * Math.sin(q * 0.5);
    if (p.fm > 0.5) {          // The second: it hangs there. The moonblades lift and settle one after another, the wing a beat behind; the ring of pieces swings like a scale
      p.jy += 2.4 * Math.sin(t * 1.1); p.ffy -= 1; p.fby += 1.5 * Math.sin(t * 1.1 + 0.8); p.wf += 0.06 * Math.sin(t * 1.1 - 0.6); p.bf += 0.05 * Math.sin(t * 1.1); p.ht += 7 * Math.sin(t * 0.45); p.hr += Math.sin(t * 1.1 + 1.4);
      const b = castBump(T, 3, 6, 0.8, 0.9); p.bg += 0.2 * b; p.wg += 0.16 * b; p.fg += 2.6 * castBump(T, 7.4, 9.6, 0.5, 0.7); p.lHy -= 2 * Math.sin(t * 0.8); if (ctx && ctx.aimed) { p.tip += 5; p.gw = 1.4; p.lHx += 2; p.bg += 0.12; } return;
    }
    p.drop += 0.5 + 0.5 * Math.sin(q * 1.05 + 0.6); p.mo += 2.4 * Math.sin(t * 0.6 + 0.5); p.wf += 0.05 * Math.sin(t * 0.6 + 0.1); if (T > 1.2 && T < 2.8) p.gl = (T - 1.2) / 1.6;
    const u = castBump(T, 4.2, 7.1, 0.7, 0.5), h = castBump(T, 5.9, 9.2, 0.8, 0.9); p.lHy -= 5 * u * (1 - 0.6 * h); p.pa -= 12 * u * (1 - 0.8 * h); p.sp += 0.14 * u * (1 - h); p.fg += 0.5 * u; p.rHx += 25 * h; p.rHy -= 3 * h; p.ra += (6 - 96) * h; p.tip += 5 * h; p.lean += 1.5 * h;
    if (ctx && ctx.aimed) { p.tip -= 4; p.pa -= 5; p.gw = 1.5; p.sp += 0.05; }          // (it looks up at whoever is choosing)
  },
  state(v, p, t, a) { const u = v.u, me = a && a.actor === u; p.T = Math.floor(t * 12) / 12; if (typeof asoState === 'function') asoState(v, p, t, me ? a : null); },
  glowOf(v, t, out) { const p = v.p; if (!p || p.mx == null || p.bo < 0.5 || asoDim(p)) return; { const A = View.F && View.F.act; if (A && A.id === 'asoOpen') { const z = View.dispTime(A, t) - A.t0; if (z > ASW.shut && z < ASW.wide) return; } } const s = v.flip ? -1 : 1, al = v.alpha == null ? 1 : v.alpha; out.push({ x: v.x + s * (p.fm > 0.5 ? 34 : p.mx + 26), y: v.y + (v.lift || 0) + (p.fm > 0.5 ? -84 - p.jy : p.my), r: 84, col: [255, 226, 180], a: 0.15 * al }); },
};
function asoDim(p) { return p.fm < 0.5 && p.mn < 0.5 && p.dc < 0.1; }
smoothArt(ART.asone, { lag: { cl: 0.14, wf: 0.08 }, hold: { tip: 0.6, lean: 0.3 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.asone = { slant: 0.1, line: '#14081c', drop: '#3a1430', fill: ['#ffffff', '#fff6e2', '#ffd6bc', '#f58aa0', '#a43e66'] };
