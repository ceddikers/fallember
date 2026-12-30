'use strict';
// AREAS 1 TO 3, AGAIN: the Hush Owl (docs/plan/90-areas-1-to-3-again.md). Loaded last. Its rules are in hushowl-moves.js, its look (approved) and its old effects in hushowl.js and hushowl-fx.js.
//
// It watches one of them, and the others stop existing. So the face is nailed to that one: whatever the body does, the head stays level and still over it.
// Everything it hits with is itself: broad owl feathers, dark, with pale bars right across them and a soft comb along the edge; black horn claws; and dark. The only light is out of its own eyes.
//   Cloak      it opens like a double door, black inside, and shuts round them; behind them a whole wing folded shut
//   Long Step  the front of the cloak goes up like a curtain and a leg unfolds out of it. The kick stands one giant feather up on end behind them, torn in three where the claws went;
//              then it comes down on both their shoulders and its tail opens flat on the ground
//   Not You    the cloak winds round it like a wrung cloth under a head that doesn't move, holds, and snaps open with the leg in it
//   Full Stop  the moment: its own shape as a shadow on the floor, one light straight down, the light goes out, two feet, and then it stands over them with its wings out
// Pose channels on top of the old ones:
//   wl sp wk sl gc gt   walking: how much, how far its feet are along (in steps), how far its body is, and (set as it goes) how long a step is, where a foot ends up under it, when the one behind comes up
//   hl  the head stays where it is, whatever the shoulders do      wh wa  the lower half of the cloak thrown out by its own spin (1: flat), and how far round it has gone
//   tw  the cloak wound round it (1: half a turn)      cu  its front lifted like a curtain      hb  the hips carried out under the head      ww  wings opened wider than it's possible to like
//   tc  the toes closed (1) or open, 2: they're over somebody's shoulders and drawn there      fz  how much bigger the feet are (they're nearer to us)      la lb  the near and the far eyelid, one at a time
//   kl  how long each half of the leg is, whatever the foot does (a leg folded up has a knee out in front; 0: it's only as long as it has to be; -10: kicked out straight)
const reHoMixC = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
const REHO_CH = { wl: 0, sp: 0, sl: 0, gc: 0, gt: 0, hl: 0, tw: 0, cu: 0, hb: 0, ww: 0, tc: 0, fz: 0, la: 0, lb: 0, wk: 0, kl: 0, wh: 0, wa: 0, lk: 0 };
// how it walks. A foot comes out from under the hem and is set down flat; only then does the rest of it go over it, and by then the other one is under the cloak: there's never more than one out.
// n steps, fr how much of a step its body does while the foot is on its way, c where the foot ends up under it, to when the one behind comes up (0.5: as the other lands; before that it's a bound)
const reHoGait = { W: { n: 4, fr: 0.36, c: 0, to: 0.5 }, S: { n: 4, fr: 0.42, c: 1, to: 0.3 }, N: { n: 6, fr: 0.25, c: 2, to: 0.5 }, H: { n: 4, fr: 0.36, c: 0, to: 0.5 } }, reHoGo = { hoCloak: 'W', hoStep: 'S', hoNotYou: 'N' };
for (const reHoK in HO_POSES) for (const reHoC in REHO_CH) if (HO_POSES[reHoK][reHoC] === undefined) HO_POSES[reHoK][reHoC] = REHO_CH[reHoC];

// ---------------------------------------------------------------- where everything is
function reHoRig(p) {
  const W = clamp(p.wl || 0, 0, 1), jy = p.jy || 0, tw = Math.abs(p.tw || 0), hl = clamp(p.hl || 0, 0, 1), hb = p.hb || 0;
  let ax = p.ax, ay = p.ay, bx = p.bx, by = p.by, drop = p.drop, lean = p.lean, bob = 0, sway = 0, hemA = 0, hemX = 0, fA = 0, fB = 0, out = 0;
  if (W > 0) {          // it steps: one foot stays where it was put, the other is picked up, carried past and set down flat; the weight goes over the one it stands on
    const q = Math.max(0, p.sp || 0), n = Math.floor(q + 1e-6), f = q - n, l = Math.abs(p.sl || 40), D = p.sl < 0 ? -1 : 1, off = i => (i + 1 - (p.wk || 0)) * l + (p.gc || 0), to = p.gt || 0.5, A = n % 2 === 0, k = smooth(clamp(f * 2, 0, 1)), r = smooth(clamp((f - to) / (0.96 - to), 0, 1));
    const x1 = lerp(3, off(n), k), x0 = lerp(off(n - 1), 3, r), u1 = f < 0.5 ? 8 * Math.pow(Math.sin(Math.PI * k), 0.8) : 0, u0 = 2.5 * Math.sin(Math.PI * r), xa = D * (A ? x1 : x0), xb = D * (A ? x0 : x1); fA = A ? u1 : u0; fB = A ? u0 : u1;
    out = Math.abs(x1) > Math.abs(x0) ? x1 : x0; hemX = D * clamp(out, -14, 14); hemA = 10 * smooth(clamp((Math.abs(out) - 11) / 14, 0, 1)); bob = (p.cu > 0.15 ? 5.5 : 4.2) * Math.pow(Math.sin(Math.PI * f), 1.3); sway = -3.6 * D * Math.sin(Math.PI * clamp((f - 0.4) / 0.6, 0, 1));
    ax = lerp(ax, xa, W); bx = lerp(bx, xb, W); ay = lerp(ay, jy - fA, W); by = lerp(by, jy - fB, W); bob *= W; sway *= W; hemA *= W; drop += bob;
  }
  const sk = 1 - clamp(p.sink, 0, 1), Y = y => y * sk + drop * sk, K = y => clamp((y + 47) / 47, 0, 1), X = (x, y) => x * (1 + 0.28 * p.puff * Math.sin(K(y) * Math.PI) + 0.35 * p.sink) + lean * (1 - K(y)) + hb * K(y);
  const at = (x, y) => ({ x: X(x, y), y: Y(y) }), head = { x: Math.round(p.hx + lean * (1 - hl)), y: Math.round(-57 * sk + (drop - bob) * sk * (1 - hl) + p.hd * (0.5 + 0.5 * sk)) };
  return { p, Y, K, X, at, jy, sk, lean, drop, head, sway, hemA, hemX, tw, fA, fB, A: { x: ax, y: Math.min(jy - 1.8, ay - 1.8) }, B: { x: bx, y: Math.min(jy - 1.8, by - 2.4) }, eyes: { x: head.x + 10 * Math.sin(p.hy * D2R), y: head.y + 1.5 + 3 * p.hp }, chest: at(6, -30) };
}
hoRig = reHoRig;

// ---------------------------------------------------------------- its coat
// one small feather straight into the sprite: round at the end, a dark line round it where it lies on another. c0, c1: its two sides; rim, bar: colors or 0
function reHoF(ax, ay, ang, l, w, R, c0, c1, rim, bar) {
  prPart(); const id = PR.cur, r = ang * D2R, c = Math.cos(r), s = Math.sin(r), SW = PR.SW, X = ax - PR.ox, Y = ay - PR.oy, ex = l * c, ey = l * s, m = w + 1.6;
  const X0 = Math.max(0, Math.floor(Math.min(X, X + ex) - m)), X1 = Math.min(PR.w - 1, Math.ceil(Math.max(X, X + ex) + m)), y0 = Math.max(0, Math.floor(Math.min(Y, Y + ey) - m)), y1 = Math.min(PR.h - 1, Math.ceil(Math.max(Y, Y + ey) + m));
  for (let y = y0; y <= y1; y++) { const dy = y + 0.5 - Y; let x0 = X0, x1 = X1; if (Math.abs(s) > 0.03) { const p = (dy * c - w - 1) / s + X, z = (dy * c + w + 1) / s + X; x0 = Math.max(x0, Math.floor(p < z ? p : z) - 1); x1 = Math.min(x1, Math.ceil(p < z ? z : p)); } for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 - X, a = dx * c + dy * s; if (a < 0 || a > l + 1) continue; const v = -dx * s + dy * c, av = v < 0 ? -v : v; if (av > w + 1) continue; const u = a / l, h = u >= 1 ? 0 : w * (u < 0.3 ? 0.6 + 1.33 * u : u < 0.66 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.66) / 0.34) ** 2))), i = y * SW + x;
    if (u >= 1 || av > h) { if (av <= h + 1 && PR.id[i] && PR.id[i] !== id) PR.col[i] = R.sep; continue; }
    const e = h - av < 1 || l - a < 1; PR.id[i] = id; PR.col[i] = rim && u > 0.5 && e ? rim : av < 0.5 && u < 0.8 ? R.d : bar && ((u > 0.36 && u < 0.36 + 1.5 / l) || (u > 0.66 && u < 0.66 + 1.6 / l)) ? bar : v < 0 ? c0 : c1;
  } }
}
// a long one: bars right across it, one lit side. From its root to its tip; T: tones as in REHO_T, packed      o: bars, bo where they start, bend, rim 0, 1 or 2
let reHoPks = null;
const reHoPk = () => reHoPks || (reHoPks = { T: REHO_T.map(PK), D: REHO_D.map(PK), U: REHO_U.map(PK) });
function reHoFL(ax, ay, bx, by, w, T, o = {}) {
  const L = Math.hypot(bx - ax, by - ay); if (L < 4) return; prPart(); const id = PR.cur, SW = PR.SW, X = ax - PR.ox, Y = ay - PR.oy, c = (bx - ax) / L, s = (by - ay) / L, nb = o.bars == null ? 5 : o.bars, bo = 0.3 + (o.bo || 0), bend = o.bend || 0, rim = o.rim == null ? 1 : o.rim, litS = -s * 0.45 - c * 0.9 > 0 ? 1 : -1, m = w + 1.6, v0 = Math.min(0, bend) - m, v1 = Math.max(0, bend) + m, mb = m + Math.abs(bend);
  const X0 = Math.max(0, Math.floor(Math.min(X, X + L * c) - mb)), X1 = Math.min(PR.w - 1, Math.ceil(Math.max(X, X + L * c) + mb)), Y0 = Math.max(0, Math.floor(Math.min(Y, Y + L * s) - mb)), Y1 = Math.min(PR.h - 1, Math.ceil(Math.max(Y, Y + L * s) + mb));
  for (let y = Y0; y <= Y1; y++) { const dy = y + 0.5 - Y; let x0 = X0, x1 = X1; if (Math.abs(s) > 0.03) { const g = (dy * c - v0) / s + X, z = (dy * c - v1) / s + X; x0 = Math.max(x0, Math.floor(g < z ? g : z)); x1 = Math.min(x1, Math.ceil(g < z ? z : g)); } for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 - X, a = dx * c + dy * s; if (a < 0 || a > L + 1) continue; const u = a / L, v = -dx * s + dy * c - bend * 4 * u * (1 - u), av = v < 0 ? -v : v; if (av > w + 1) continue; const h = u >= 1 ? 0 : w * (u < 0.3 ? 0.5 + 1.67 * u : u < 0.74 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - 0.74) / 0.26) ** 2))), i = y * SW + x;
    if (u >= 1 || av > h) { if (av <= h + 1 && PR.id[i] && PR.id[i] !== id) PR.col[i] = T[0]; continue; } const lit = (v < 0 ? -1 : 1) === litS, e = h - av, f = (a - av * 0.25) / L * nb + bo, bar = nb && u > 0.18 && f - Math.floor(f) < 0.26; PR.id[i] = id;
    PR.col[i] = av < 0.6 && u < 0.9 ? T[6] : e < 1 || L - a < 1.1 ? (u > 0.66 && rim ? (lit || u > 0.92 ? T[rim > 1 ? 5 : 4] : T[6]) : lit ? T[6] : T[0]) : bar ? (lit ? T[4] : T[6]) : lit ? T[3] : av > h * 0.55 ? T[1] : T[2];
  } }
}
// (Not You) wrung out, the cloak goes round on its own and stands out from it: a skirt of long barred feathers with nothing under it but one leg. half -1: what's behind it, 1: in front      cuff: only a few short ones, over where the leg comes out
function reHoWhirl(G, half, cuff) {
  const p = G.p, k = clamp(p.wh, 0, 1), P = reHoPk(), el = lerp(0.15, 1.32, k), sE = Math.sin(el), cE = Math.cos(el), N = 21, r0 = 8, C = G.at(0, -28), lag = 0.62 * k;
  for (const row of cuff ? [1] : [0, 1]) { const Q = []; for (let i = 0; i < N; i++) { const f = (i + row * 0.5 + 0.35 * hash2(i, row, 5)) / N * TAU + (p.wa || 0), sf = Math.sin(f - lag * 0.5); if (half < 0 ? sf < 0 : sf >= 0) Q.push([f, sf, i]); } Q.sort((a, b) => a[1] - b[1]);
    for (const [f, sf, i] of Q) { const h = hash2(i, row + 3, 5), g = f - lag; if (cuff && Math.cos(g) < 0.1) continue; const L = (cuff ? 12 : row ? 27 : 46) * lerp(0.62, 1, k) * (0.88 + 0.2 * h), cg = Math.cos(g), R = (r0 + L * sE) * (1 - 0.24 * Math.max(0, cg)), x0 = C.x + r0 * Math.cos(f), y0 = C.y + 0.34 * r0 * Math.sin(f) - row, x1 = C.x + R * cg, y1 = C.y + 0.34 * R * Math.sin(g) + L * cE * 0.95 - 0.15 * k * R * cg - row;
      reHoFL(x0, y0, x1, Math.min(G.jy - 1, y1), row ? 3.6 : 4.3, half < 0 ? P.U : cg > 0.35 && !row ? P.D : row ? (i % 2 ? P.T : P.D) : i % 2 ? P.D : P.T, { bars: row ? 3 : 5, bo: 0.4 * h, bend: 4 * k * (Math.sin(g) > 0 ? 1 : -1), rim: half < 0 ? 0 : row || cg > 0.3 ? 1 : 2 }); } }
}
let reHoRims = null;
const reHoRim = () => reHoRims || (reHoRims = ['#241912', '#46331f', '#735637', '#a3835f', '#cdb183'].map(PK));
// the cloak: two folded wings laid round a round body, their front edges meeting where it faces. It's worked out as something round, so it can be wound (tw) and turned
// (mid: what comes out from between the two front edges, over the one toward the party and under the other)
function reHoCloak(G, R, mid, under) {
  const p = G.p, tw = p.tw || 0, T = Math.abs(tw), cu = p.cu || 0, sk = G.sk, ph0 = p.turn * 0.55, sh = 0.45 + 0.55 * sk, M = reHoRim(), g = k => Math.pow(k, 0.85), Tw = Math.min(1, T), waist = k => (1 - 0.5 * Tw * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + k * 0.94)), 1.2)) * (1 + 0.46 * Tw * k * k * k * k);
  const rad = k => (9.4 + 8 * Math.pow(k, 0.45) + 1.6 * Math.sin(Math.PI * k)) * waist(k), cx = k => lerp(0.6, -1.4, k), gap = k => (0.5 + 1.1 * Math.sin(Math.PI * k) + cu * 9 * k) / 15, front = k => ph0 + tw * Math.PI * g(k);
  const up = (f, k, x) => (p.hem + cu * 17 * Math.exp(-(((f - ph0 - 0.4) / 0.8) ** 2)) + (G.hemA ? G.hemA * Math.exp(-(((x - G.hemX) / 9) ** 2)) : 0)) * k * k;
  const at = (f, y, l = 0) => { const k = G.K(y), x = G.X(cx(k) + rad(k) * Math.sin(f), y) + G.sway * k * k; return { x, y: Math.min(G.jy - 0.5, G.Y(y) - up(f, k, x)) }; }, cl = f => clamp(f, -Math.PI / 2, Math.PI / 2);
  const wh = p.wh > 0.18, y9 = wh ? -23 : -4; { const P = []; for (let y = -47; y <= y9; y += 4) P.push(at(-Math.PI / 2, y)); for (let y = y9; y >= -47; y -= 4) P.push(at(Math.PI / 2, y)); prPart(); prPoly(P, R.dark, 0.3); }          // (what is inside: black)
  if (cu > 0.3) for (const [y, l] of [[-19, 13], [-27, 12], [-35, 10]]) { const k = G.K(y), F = front(k); for (let i = -4; i <= 4; i++) { const f = F + (i + (y === -27 ? 0.5 : 0)) * 0.19, a = Math.abs(f) < 1.4 && at(f, y); if (a) reHoF(a.x, a.y, 90 - i * 3, l * (0.9 + 0.2 * hash2(i + 5, y + 40, 4)), 2.7, R.quill, R.quill.d, R.dark.m, 0, 0); } }          // (and its lining, nearly as black)
  if (under) under();
  const rows = [[-16.5, 15.5, 3.1, 'quill', 1], [-24, 14, 2.9, 'wing', 1], [-31, 11, 2.8, 'wing', 0], [-37, 8.6, 2.6, 'back', 0], [-41.5, 7.4, 2.3, 'back', 0], [-45.4, 6.6, 2.1, 'back', 0]];
  for (const side of mid ? [1, -1] : [0]) { rows.forEach(([y, l, w, r, bars], j) => { if (wh && j < 2) return; const k = G.K(y), r0 = 9.4 + 8 * Math.pow(k, 0.45), d = w * 1.6 / r0, n = Math.ceil(Math.PI / d), F = front(k), gp = gap(k), sl = tw ? Math.atan(tw * Math.PI * 0.85 * Math.pow(Math.max(0.05, k), -0.15) * rad(k) / 47) / D2R : 0, RR = R[r];
    for (let i = n; i >= 0; i--) for (const s of side ? [side] : [-1, 1]) {
      let f = F + s * (gp + (i + 0.42 + (j % 2) * 0.3) * d); f = ((f + Math.PI) % TAU + TAU) % TAU - Math.PI; const c = Math.cos(f), sn = Math.sin(f); if (c < -0.12) continue;
      // lit from behind its shoulder: that side and the front edges are bright, the middle is quiet, and the side toward the party is nearly black
      const L = -0.62 * sn + 0.36 * c + 0.3 * (1 - k) + (T > 0.05 ? 0.42 * Math.sin((f - F) * 4 + 1) * Tw : 0.1 * Math.sin((f - F) * 5)), edge = i === 0, hem = j === 0, q = hash2(i * 2 + (s > 0 ? 1 : 0), j, 8), B = L + (j > 3 ? 0.16 : hem ? 0.1 : -0.3) + (q - 0.5) * 0.36, lit = B > 0.98 ? 4 : B > 0.72 || (edge && s < 0 && B > 0.1) ? 3 : B > 0.42 ? 2 : B > 0.16 || (hem && q > 0.45) ? 1 : 0, a = at(f, y);
      const long = (l + (hem ? (i < 2 ? 2.6 : 0) + q * 2.4 - 1 : q * 1.5)) * sh * (1 + 0.12 * Tw), ang = 90 - (11 * sn + p.puff * 22 * sn) - clamp(sl, -52, 52) * Math.max(0, c);
      reHoF(a.x, a.y, ang, long, w * (0.72 + 0.28 * Math.max(0, c)), RR, L > 0.25 ? RR.m : RR.d, L > 0.5 ? RR.l : RR.m, lit ? M[lit] : 0, bars && L > -0.2 ? (L > 0.45 ? M[2] : L > 0.1 ? M[1] : RR.l) : 0);
    }
  });
  // the two front edges, from the shoulder down
  for (const s of side ? [side] : [-1, 1]) { const P = []; for (let y = -45; y <= (wh ? -26 : -12); y += 5) { const k = G.K(y), f = front(k) + s * (gap(k) + 0.05); if (Math.abs(f) < 1.45) P.push(at(f, y)); } if (P.length > 2) { prPart(); for (let i = 1; i < P.length; i++) { prLine(P[i - 1], P[i], M[s < 0 ? (i < 4 ? 4 : 3) : 2]); prLine(hoOff(P[i - 1], s, 0), hoOff(P[i], s, 0), s < 0 ? M[1] : R.wing.d); } } }
  if (side > 0) mid(); }
}
// with the front of the cloak up there's a bird under it: the lower half of its barred breast, in the shade, down to where the legs start
function reHoBelly(G, R) {
  const M = reHoRim(), B = [[-6, -37], [9, -37], [11, -26], [8, -14], [2, -11], [-5, -13], [-8, -25]]; prPart(); prPoly(B.map(([x, y]) => G.at(x, y)), R.wing, 0.6);
  for (let j = 4; j >= 0; j--) { const y = -38 + j * 5, w = 9.5 - Math.abs(j - 2) * 1.2; for (let x = 1.5 - w + (j % 2) * 2; x <= 1.5 + w; x += 4) { const a = G.at(x, y), q = (x - 1.5) / 9; reHoF(a.x, a.y, 90 - q * 14, 7.4, 2.6, R.back, q > 0.3 ? R.back.d : R.back.m, q > 0.3 ? R.back.m : R.back.l, j > 0 ? M[q < 0 ? 2 : 1] : 0, (j + (x > 1.5 ? 1 : 0)) & 1 ? R.wing.d : 0); } }
}
// a wing out of the cloak: the old one's bones, broader feathers with bars across them, and black inside
function reHoWing(G, S, s, R) {
  const p = G.p, k = clamp((p.open - 0.25) / 0.75, 0, 1), cl = clamp(p.clap, 0, 1), ww = p.ww || 0, z = 1 + 0.62 * ww * k, wu = p.wu * D2R * s, M = reHoRim(), T = (x, y) => { const c = Math.cos(wu), n = Math.sin(wu); return { x: S.x + (x * c - y * n) * z, y: S.y + (x * n + y * c) * z }; }, mix = (a, b, q) => [lerp(a[0], b[0], q), lerp(a[1], b[1], q)];
  const E0 = mix([s * 10, 9], [s * 13, -13], k), W0 = mix([s * 13, 22], [s * 25, -25], k), E1 = s > 0 ? [17, -3] : [13, 4], W1 = s > 0 ? [33, 0] : [30, 9], E = mix(E0, E1, cl), W = mix(W0, W1, cl), el = T(E[0], E[1]), wr = T(W[0], W[1]);
  const A = d => (s > 0 ? d : 180 - d) + p.wu * s, a0 = lerp(80, -30, k), N = 12, root = u => (u < 0.5 ? hoMix(wr, el, u * 2) : hoMix(el, S, (u - 0.5) * 2)), an = (u, sp) => lerp(A(lerp(a0 - sp, 96, Math.pow(u, 0.85))), (s > 0 ? lerp(58 - sp, 108, u) : lerp(66 - sp, 116, u)), cl), L = lerp(22, 36, k) * (1 + 0.36 * ww), short = cl * 6, fat = 1 + 0.42 * ww;
  for (let i = N; i >= 0; i--) { const u = i / N, a = root(u), r = i % 2 ? R.quill : R.wing; reHoF(a.x, a.y, an(u, 0), lerp(L, 25 * (1 + 0.3 * ww), u) - (i % 3) * 1.7 - short * (1 - u), 3.9 * fat, r, r.m, r.l, M[s < 0 ? 3 : 2], M[1]); }
  for (let i = N; i >= 0; i--) { const u = i / N, a = root(u), r = i % 3 ? R.dark : R.quill; reHoF(a.x, a.y - 0.6, an(u, 6), lerp(L * 0.56, 14, u), 3.3 * fat, r, r.d, r.m, i % 3 === 1 ? M[0] : 0, 0); }
  prPart(); prChain([S, el, wr], [4.6, 3.8, 2.5].map(q => q * (1 + 0.2 * ww)), R.back); prStrokes(R.back, s * 0.4, { len: 6, wid: 1, seed: 4 });
  for (let i = 0; i < 9; i++) { const u = i / 8, a = root(u); reHoF(a.x, a.y - 1.2, lerp(A(lerp(lerp(70, 20, k), 88, u)), lerp(70, 100, u), cl), 8 * (1 + 0.25 * ww), 2.3 * fat, R.back, R.back.m, R.back.l, M[s < 0 ? 4 : 3], 0); }
}
// ---------------------------------------------------------------- its legs: shaggy to the knee, one long scaled shank, and a big foot with a hook on every toe
// (mx -1: it points the other way)
function reHoFoot(f, R, ang, up, tc = 0, fz = 0, mx = 1) {
  const z = 1.16 + fz, to = (o, r, d) => ({ x: o.x + mx * Math.cos(d * D2R) * r * z, y: o.y + Math.sin(d * D2R) * r * z }), claw = (t, d, b, l) => { const m = to(t, l * 0.55, d), e = to(m, l * 0.6, b); prPart(); prNoRim(); prCap(t, m, 1.05 * z, 0.9 * z, R.claw); prCap(m, e, 0.9 * z, 0.5, R.claw); prDot(hoOff(t, 0.2, -0.8), R.claw.h); };
  const toe = (d, l, d2, b, cl) => { const m = to(f, l * 0.5, d), t = to(m, l * 0.55, d2); prPart(); prCap(f, m, 1.55 * z, 1.3 * z, R.leg); prCap(m, t, 1.35 * z, 1.15 * z, R.leg); prDot(hoOff(m, 0, -0.9), R.leg.h); claw(t, d2 * 0.5 + b * 0.5, b, cl); };
  if (!up) { toe(168, 5, 160, 100, 3); toe(16, 6, 12, 70, 3.4); toe(-4, 8, 14, 68, 3.8); prPart(); prEll({ x: f.x, y: f.y - 0.4 }, 2.2 * z, 1.7 * z, R.leg); return; }
  [[150, 5.4], [-46, 7.2], [44, 7.2], [-3, 8.4]].forEach(([sp, l], i) => { const o = clamp((1 - tc) * 2.6 - i * 0.42, 0, 1), d = ang + lerp(sp * 0.16, sp, o); toe(d, lerp(l * 0.62, l, o), d - (sp > 90 ? 40 : sp * 0.45) * o, ang + (sp > 90 ? 40 : sp * -0.5) * 1, 4.2); });
  prPart(); prEll(f, 2.3 * z, 2.1 * z, R.leg);
}
// (sh 1: it comes out from under the cloak: brown at the hip, the pale of the breast from the middle of the thigh, one lit edge all the way; 2: out of the skirt, so it starts as brown as that; 3: the one it stands on, in the shade in there)
function reHoLeg(H, F, R, off, tc, fz, kl = 0, sh = 0) {
  const dx = F.x - H.x, dy = F.y - H.y, d = Math.hypot(dx, dy), Lk = clamp(Math.max(d * (kl < 0 ? lerp(0.56, 0.512, Math.min(1, -kl / 10)) : 0.56), kl), 8.5, 25), D = Math.min(d, Lk * 2 + 0.9), a = Math.atan2(dy, dx), k = Math.acos(clamp((Lk * Lk + D * D - (Lk + 1) ** 2) / (2 * Lk * D || 1), -1, 1)), K = { x: H.x + Math.cos(a - k) * Lk, y: H.y + Math.sin(a - k) * Lk }, z = 1 + fz * 0.4, M = reHoRim();
  // the shank: scaled, lit along the top of it
  const sa = Math.atan2(F.y - K.y, F.x - K.x), up = Math.cos(sa) >= 0 ? -1 : 1, nx = -Math.sin(sa) * up, ny = Math.cos(sa) * up; prPart(); prCap(K, F, 2.5 * z, 1.9 * z, R.leg); const n = Math.max(5, Math.round(Math.hypot(F.x - K.x, F.y - K.y) / 2.8)); for (let i = 1; i < n; i++) { const q = hoMix(K, F, i / n); prLine(hoOff(q, nx * 1.2, ny * 1.2), hoOff(q, -nx * 2.4, -ny * 2.4), R.leg.d, true); } prLine(hoOff(K, nx * 1.7 * z, ny * 1.7 * z), hoOff(F, nx * 1.3 * z, ny * 1.3 * z), R.leg.h, true);
  // the thigh: a full sleeve of feathers, round over the knee and running out in single ones down the shank
  const ta = Math.atan2(K.y - H.y, K.x - H.x), tu = Math.cos(ta) >= 0 ? -1 : 1, px = -Math.sin(ta) * tu, py = Math.cos(ta) * tu, wd = t => (t < 0.35 ? 5.4 + 3 * t : lerp(6.4, 3.4, (t - 0.35) / 0.65)) * z, E = hoMix(K, F, 0.24), sd = sa / D2R;
  prPart(); prChain([H, hoMix(H, K, 0.4), hoMix(H, K, 0.8), K, E], [wd(0), wd(0.4), wd(0.8), wd(1), 1.9 * z], sh === 2 ? R.wing : sh ? R.back : R.front);
  for (const [t, m, l] of [[0.34, 0, 6], [0.2, 1, 6.5], [0.2, -1, 6.5], [0.04, 0, 7]]) { const q = hoMix(K, F, t); reHoF(q.x + nx * m * 1.7 * z, q.y + ny * m * 1.7 * z, sd - m * up * 8, l * Math.min(1.2, z), (t > 0.3 ? 1.5 : 2.1) * z, R.front, m < 0 ? R.back.l : R.front.d, R.front.m, m > 0 ? M[3] : 0, 0); }
  for (let j = 5; j >= (sh ? 0 : -1); j--) { const t = 0.02 + j * 0.165, c = sh ? t + 0.06 : 0.62 + t * 0.4, w = wd(t), q = hoMix(H, K, t); for (const m of [-1, 1, 0]) { const g = (sh === 3 ? 0.35 + t * 0.12 : sh === 2 ? 0.34 + t * 0.9 : sh ? 0.4 + t * 0.62 : j < 1 ? 0.58 : c) + (m > 0 ? 0.16 : m < 0 ? -0.14 : 0), Q = g > 0.78 ? [R.front, R.front.m, R.front.l, M[4]] : g > 0.56 ? [R.front, R.front.d, R.front.m, M[3]] : g > 0.34 ? [R.back, R.back.m, R.back.l, M[1]] : sh === 2 ? [R.wing, R.wing.d, R.wing.m, M[1]] : [R.back, R.back.d, R.back.m, M[1]];
    reHoF(q.x + px * m * w * 0.56, q.y + py * m * w * 0.56, ta / D2R - m * tu * 11, 8.4, w * 0.56, Q[0], m < 0 ? Q[1] : Q[1], m < 0 ? Q[1] : Q[2], m < 0 || (sh === 2 && !m) || j < (sh ? 0 : 1) ? 0 : Q[3], g > 0.5 && (j + m) & 1 ? R.back.m : 0); } }
  if (tc < 1.5) reHoFoot(F, R, off ? clamp(sd, -75, 100) : 90, off, tc, fz);
}
// walking: the thigh and the knee stay in the cloak. What comes out from under the hem is a shaggy shin, steep, and the foot on the end of it: closed while it's carried, spread as it's set down
function reHoShin(G, F, R, lift, D) {
  const K = { x: clamp(F.x * 0.55, -17, 17), y: -20 + 0.4 * (G.drop || 0) - lift * 0.5 }, M = reHoRim(), sa = Math.atan2(F.y - K.y, F.x - K.x) / D2R; prPart(); prCap(K, F, 2.6, 1.9, R.leg); for (let i = 3; i < 6; i++) { const q = hoMix(K, F, i / 6); prLine(hoOff(q, -2, 0), hoOff(q, 2, 0.6), R.leg.d, true); }
  prPart(); prChain([K, hoMix(K, F, 0.62)], [5, 2.6], R.back); for (const [t, m, l] of [[0.5, 0, 6], [0.3, 1, 7], [0.3, -1, 7], [0.1, 0, 8]]) { const q = hoMix(K, F, t); reHoF(q.x + m * 2, q.y, sa + m * 8, l, 2.3, R.back, m > 0 ? R.back.m : R.back.l, m < 0 ? R.front.d : R.back.l, M[m < 0 ? 3 : 2], 0); }
  if (lift > 2.2) reHoFoot(F, R, 62, true, clamp(lift / 8, 0.25, 0.8), 0, D); else reHoFoot(F, R, 90, false, 0, 0, D);
}
// ---------------------------------------------------------------- the whole of it
// one eyelid on its own, drawn down over the eye the head has (the same eye as in hoHead). s: which of the two
function reHoLid(G, R, s, k) {
  const p = G.p, c = G.head, ro = p.hr * D2R, cr = Math.cos(ro), sr = Math.sin(ro), th = (p.hy + s * 27) * D2R, z = Math.cos(th); if (z <= 0.2) return; const w = clamp(z * 1.15, 0.4, 1), X = 12.2 * Math.sin(th) * 0.96, Y = 1.5 + 2.2 * p.hp, o = { x: c.x + X * cr - Y * sr, y: c.y + X * sr + Y * cr }, e = { x: Math.floor(o.x) + 0.5, y: Math.floor(o.y) + 0.5 }, cut = -5 + 10.5 * clamp(k, 0, 1); prPart(); prNoRim();
  for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const a = (x * cr + y * sr) / w, b = -x * sr + y * cr; if (Math.hypot(a, b) <= 3.9 && b < cut) prDot(hoOff(e, x, y), b > cut - 1.4 ? R.horn.h : R.horn.m); }
}
// wide awake, the eye that's turned away from us had a plus sign for a pupil: a block of two by three, like the other one's three by three
function reHoPupil(G, R, s) {
  const p = G.p, c = G.head, ro = p.hr * D2R, cr = Math.cos(ro), sr = Math.sin(ro), th = (p.hy + s * 27) * D2R, w = Math.cos(th) * 1.15; if (w < 0.42 || w > 0.95 || Math.abs(sr) > 0.35 || !hoEyeC) return; const X = 12.2 * Math.sin(th) * 0.96, Y = 1.5 + 2.2 * p.hp, e = { x: Math.floor(c.x + X * cr - Y * sr) + 0.5, y: Math.floor(c.y + X * sr + Y * cr) + 0.5 }, d = th > 0 ? 1 : -1; prPart(); prNoRim();
  for (let y = -1; y <= 1; y++) { prDot(hoOff(e, 0, y), hoEyeC[4]); prDot(hoOff(e, d, y), hoEyeC[4]); prDot(hoOff(e, -d, y), hoEyeC[3]); }
}
// the same for the two eyes that are there before the rest of it is (its arrival)
FX_KINDS.hoEyes = (q, e, u, dt) => {
  const o = smooth(clamp((dt - 0.35) / 0.16, 0, 1)) * (dt > 0.78 && dt < 0.88 ? 0.1 : 1), a = 1 - smooth(clamp((dt - 1.1) / 0.45, 0, 1)); if (o <= 0.02 || a <= 0) return;
  for (const [dx, w, m] of [[-1.8, 4.6, 1], [-11, 2.8, 0]]) for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) { const r = Math.hypot(x / w * 4.2, y / Math.max(0.35, o)); if (r < 4.3) A1FX.px(q, e.x + dx + x, e.y + y, x >= -1 && x <= m && Math.abs(y) <= Math.round(o) ? '#0a0504' : r > 3.2 ? HO_AMB[2] : HO_AMB[1], a); }
};
ART.hushowl.draw = function (p, st, o = {}) {
  castRamps(HO_PAL); const R = HO_PAL.R, G = hoRig(p), open = p.open > 0.25, at = G.at, M = reHoRim(), fz = p.fz || 0, tc = p.tc || 0, W = p.wl || 0;
  prBegin(-120, -135, 120, 44);
  const SN = at(8, -43), SF = at(-7, -43), hips = [at(-4 + (W ? G.sway * 0.4 : 0), -17), at(5 + (W ? G.sway * 0.4 : 0), -17)], raised = f => f.y < -4.2 && G.jy < 3 || G.jy > 3;
  const whirl = p.wh > 0.18 && !open, dark = whirl ? 2 : !open && p.cu > 0.3 ? 1 : 0;
  const leg = (near, hip) => { const F = near ? G.A : G.B, H = hip || hips[near ? 1 : 0]; if (p.sink > 0.3) return; if (W > 0.3) { reHoShin(G, F, R, near ? G.fA : G.fB, p.sl < 0 ? -1 : 1); return; } const far = Math.hypot(F.x - H.x, F.y + 2) > 9; if (p.legs > 0.15 || open || far) reHoLeg(H, F, R, raised(F), tc, fz, near ? p.kl : 0, dark); else reHoFoot(F, R, 90, false, 0, fz); };
  const kick = p.bx > 12 && W < 0.3 || (p.legs > 0.5 && p.by < p.ay - 8), two = p.legs >= 0.5, inside = !open && two && p.cu > 0.3 && !whirl;
  if (open && p.clap < 0.5) { reHoWing(G, SF, -1, R); reHoWing(G, SN, 1, R); } else if (open) reHoWing(G, SN, 1, R);
  if (whirl) { reHoWhirl(G, -1); reHoLeg(at(1, -20), G.A, R, false, 0, 0, 0, 1); } else { if (!kick && !inside) leg(false); if (!two) leg(true); }
  if (open) {          // the body: a long barrel, barred down the breast like a shirt front
    const B = [[-8, -46], [9, -46], [12.5, -34], [11, -18], [6, -9], [-5, -9], [-10.5, -18], [-11.5, -34]]; prPart(); prPoly(B.map(([x, y]) => at(x, y)), R.front, 0.9);
    for (let j = 6; j >= 0; j--) { const y = -45 + j * 5.2, w = 10.8 - Math.abs(j - 2.4) * 0.9; for (let x = -w + (j % 2) * 2.1; x <= w + 0.5; x += 4.2) { const q = x / 12, a = at(x + 0.4, y); reHoF(a.x, a.y, 90 - x * 1.8, 7.6 * (0.4 + 0.6 * G.sk), 2.7, R.front, q > 0.45 ? R.front.d : R.front.m, q < -0.1 ? R.front.l : R.front.m, q < 0.2 ? R.front.h : 0, (j + (x > 0 ? 1 : 0)) & 1 || q > 0.5 ? R.back.m : 0); } }
  }
  if (!open) reHoCloak(G, R, inside ? () => leg(true, at(-1, -17)) : null, inside ? () => { reHoLeg(at(-1, -15), G.B, R, false, 0, 0, 0, 3); reHoBelly(G, R); } : null);
  if (whirl) { const o = two && G.B.x > 28, K = at(3, -27); if (two && !o) leg(false, K); reHoWhirl(G, 1); if (o) { leg(false, K); reHoWhirl(G, 1, true); } }          // (drawn up again, the leg goes back under)
  else { if (two && !inside) leg(true); if (kick) leg(false); }
  if (open && p.clap >= 0.5) reHoWing(G, SF, -1, R);
  { const n = at(1, -45), h = G.head; if (n.y - h.y > 13 || Math.abs(n.x - h.x) > 6) { prPart(); prCap(n, { x: h.x, y: h.y + 5 }, 10, 9, R.back); prStrokes(R.back, 1.5, { len: 5, wid: 1, seed: 12 }); } }          // (the neck, when the body leaves the head where it is)
  // a collar of small pale-edged feathers where the cloak closes
  for (let i = 0; i < 9; i++) { const k = i / 8, a = at(lerp(-11, 12, k), -47 + Math.sin(k * Math.PI) * 4); reHoF(a.x, a.y, lerp(122, 60, k), 7.4, 2.6, R.horn, R.horn.m, R.horn.l, M[k < 0.45 ? 4 : k < 0.75 ? 3 : 1], 0); }
  hoHead(G, R); if (p.glow > 1.05 && p.lid < 0.5) for (const z of [-1, 1]) reHoPupil(G, R, z); if (p.la > 0.05) reHoLid(G, R, -1, p.la); if (p.lb > 0.05) reHoLid(G, R, 1, p.lb);
  if (p.hide > 0.05) {          // (dazzled: the near wing thrown up over its eyes)
    const S = at(9, -42), el = hoMix(at(15, -32), hoOff(G.head, 25, 8), p.hide), wr = hoMix(at(12, -22), hoOff(G.head, 13, -9), p.hide), on = u => (u < 0.5 ? hoMix(wr, el, u * 2) : hoMix(el, S, u * 2 - 1));
    for (let i = 7; i >= 0; i--) { const u = i / 7, r = on(u), Q = i % 2 ? R.quill : R.wing; reHoF(r.x, r.y, lerp(90, lerp(188, 112, u), p.hide), lerp(22, 15, u), 3.7, Q, Q.m, Q.l, M[3], M[1]); }
    prPart(); prChain([S, el, wr], [3.8, 3.2, 2.2], R.back); for (let i = 0; i < 6; i++) { const u = i / 5, r = on(u); reHoF(r.x, r.y, lerp(170, 110, u), 7, 2.4, R.back, R.back.m, R.back.l, M[4], 0); }
  }
  sprKeep(st, true, o.tint, '#ffe2b0');
};

// ---------------------------------------------------------------- the poses (up: the whole of it off the floor, its feet counted from the floor)
{
  const D = {}, G0 = Object.assign({}, HO_BASE, REHO_CH), add = (n, o, from) => { const q = Object.assign({}, G0, from || {}, o), up = q.up || 0; delete q.up; q.jy = up; q.ay += up; q.by += up; D[n] = q; };
  // walking: two poses a step, the foot down (a) and the body over it
  const st = { hy: -6, hp: 0.2, glow: 1, hl: 1 };
  for (const [g, A, B] of [['W', { lean: 0, hx: 2.5, hem: 1.5, hd: -0.5 }, { lean: 2.5, hx: 0, hem: 1.5, hd: -0.5 }], ['S', { lean: 2, drop: 5, hem: 3, hd: -2, cu: 0.3, hx: 4 }, { lean: 7, drop: 3, hem: 3, hd: -2, cu: 0.3, hx: 0 }], ['N', Object.assign({ lean: -1, turn: 0.8, hem: 1.5 }, st), Object.assign({ lean: 1.5, turn: 0.8, hem: 1.5 }, st)], ['H', { lean: 0, hem: 1.5, turn: -0.9 }, { lean: -2, hx: 2, hem: 1.5, turn: -0.9 }]])
    for (let i = 0; i < reHoGait[g].n; i++) { const { n, fr } = reHoGait[g], ad = q => (g === 'H' ? 1 - q / n : q / n); add('reHo' + g + (i + 1) + 'a', Object.assign({ wl: 1, adv: ad(i + fr), sp: i + 0.5 }, A)); add('reHo' + g + (i + 1), Object.assign({ wl: 1, adv: ad(i + 1), sp: i + 1 }, B)); }

  // ---- Cloak. It stops close and draws itself up; the hem lifts; two doors go open, black inside; they hang; they shut, and it stands perfectly still with her inside
  add('ckStop', { adv: 1, lean: -1, drop: 2.5, hp: 0.3 });
  add('ckHem', { adv: 1, lean: -3, drop: -2, hem: 5, hp: 0.9, hd: -2, glow: 0.9, puff: 0.25 });
  add('ckOpen', { adv: 1, lean: -5, drop: -3, open: 0.95, wu: 4, hp: 1, hd: -2, glow: 1, ax: 8, bx: -7, ww: 0.35 });
  add('ckWide', { adv: 1, lean: -9, drop: -4, open: 1, wu: -12, hp: 1.2, hd: -2, glow: 1.3, ax: 9, bx: -8, ww: 0.6 });
  add('ckShut', { adv: 1, lean: 11, drop: 5, open: 1, wu: 8, clap: 1, hx: 6, hp: 1.5, hd: 3, glow: 1, ax: 14, bx: -9, ww: 0.3 });
  add('ckSqueeze', { adv: 1, lean: 9, drop: 7, open: 1, wu: 14, clap: 1, hx: 6, hp: 1.6, hd: 4, glow: 0.7, puff: 0.4, ax: 14, bx: -9, ww: 0.25 });
  add('ckLet', { adv: 1, lean: -4, drop: 0, open: 0.8, wu: 10, hp: 0.3, glow: 0.6, ax: 8, bx: -7, ww: 0.2 });
  add('ckGather', { adv: 1, lean: -1, drop: 3, hp: 0, hem: 1 });

  // ---- Long Step. It leans back over one foot and the front of the cloak goes up like a curtain; the leg folds up, then out, toes last; then up over them and down on both feet
  add('lsStop', { adv: 1, lean: -3, drop: 5, hem: 2, cu: 0.2, hd: -2 });
  add('lsBack', { adv: 1, lean: -10, drop: 6, hem: 2, cu: 1, hx: 5, hd: -3, hp: 0.9, hb: -2, ax: 14, ay: -7, bx: -2, legs: 1, tc: 1, kl: 16, glow: 0.9 });
  add('lsOut', { adv: 1, lean: -15, drop: 7, hem: 2, cu: 1, hx: 10, hd: -3, hp: 1, hb: -3, ax: 12, ay: -12, bx: -2, legs: 1, tc: 0.7, fz: 0.15, kl: 15, glow: 1 });
  add('lsFoot', { adv: 1, lean: -9, drop: 4, hem: 2, cu: 1, hx: 5, hd: -2, hp: 1.1, hb: 5, ax: 36, ay: -15, bx: -2, legs: 1, tc: 0, fz: 0.3, kl: -10, glow: 1 });
  add('lsFootF', { adv: 1, lean: -5, drop: 5, hem: 2, cu: 0.9, hx: 2, hd: -2, hp: 1.1, hb: 4, ax: 35, ay: -13, bx: -2, legs: 1, tc: 0.1, fz: 0.25, kl: -8, glow: 0.9 });
  add('lsClimb', { adv: 1, px: 14, up: 20, lean: 4, drop: 2, open: 0.8, wu: 26, hx: 1, hd: -2, hp: 1.4, ax: 12, ay: -15, bx: -6, by: -18, legs: 1, tc: 0.5, glow: 0.9 });
  add('lsRaise', { adv: 1, px: 38, up: 46, lean: -3, drop: -3, open: 1, wu: -30, hx: 2, hp: 1.8, ax: 10, ay: -36, bx: -7, by: -34, legs: 1, tc: 0.7, fz: 0.15, glow: 1.1, ww: 0.5 });
  add('lsStamp', { adv: 1, px: 46, up: 30, lean: 2, drop: 8, open: 1, wu: -34, hx: 1, hp: 1.9, ax: 14, ay: -27, bx: -14, by: -26, legs: 1, tc: 0, fz: 0.3, glow: 1, ww: 0.35 });
  add('lsStampF', { adv: 1, px: 47, up: 20, lean: 4, drop: 12, open: 1, wu: -16, hx: 1, hp: 1.7, hd: 2, ax: 15, ay: -18, bx: -15, by: -17, legs: 1, tc: 0.1, fz: 0.25, glow: 0.9, ww: 0.25 });
  add('lsOff', { adv: 1, px: 58, up: 16, lean: 3, drop: 1, open: 0.9, wu: 6, hp: 0.6, ax: 9, ay: -8, bx: -9, by: -14, legs: 1, tc: 0.3 });
  add('lsLand', { adv: 1, px: 70, lean: 4, drop: 10, open: 0.6, wu: 14, hp: 0.4, ax: 8, bx: -8, legs: 0.6 });
  add('lsSettle', { adv: 1, px: 70, lean: -1, drop: 1, hem: 1, turn: -0.5 });
  add('lsHop', { adv: 1, px: 62, up: 12, lean: -8, drop: 3, open: 0.9, wu: 30, ax: 4, ay: -6, bx: -5, by: -4, legs: 0.6, turn: -0.5, tc: 0.4 });
  add('lsOver', { adv: 0.16, up: 46, lean: -10, open: 1, wu: -14, ax: 6, ay: -40, bx: -6, by: -38, legs: 0.8, turn: -0.4, tc: 0.7, ww: 0.3 });
  add('lsDown', { adv: 0, lean: 3, drop: 9, open: 0.6, wu: 12, ax: 8, bx: -7, legs: 0.4 });

  // ---- Not You. The head is set on the one it watches and stays there, to the pixel. The cloak winds round it, holds, and snaps open with the leg in it
  add('nyStop', Object.assign({ adv: 1, lean: -1, drop: 3, turn: 0.6 }, st));
  add('nyStare', Object.assign({ adv: 1, lean: -1, drop: 1, turn: 0.2 }, st, { glow: 1.5 }));
  add('nyTurn', Object.assign({ adv: 1, lean: -4, drop: 5, turn: 0.2, tw: 1.05, hem: -1, ax: 5, bx: -6 }, st, { hd: 1, glow: 1.5 }));
  add('nyHold', Object.assign({ adv: 1, lean: -6, drop: 10, turn: 0.2, tw: 1.6, hem: -1, ax: 5, bx: -7 }, st, { hd: 1, glow: 1.6 }));
  add('nyKick', Object.assign({ adv: 1, lean: -13, drop: 1, turn: 0.4, hb: 6, wh: 1, ax: 1, bx: 60, by: -27, legs: 1, tc: 0, fz: 0.6, tw: -0.3 }, st, { hd: 1, glow: 1.4 }));
  add('nyKickS', Object.assign({ adv: 1, lean: -14, drop: 2, turn: 0.4, hb: 7, wh: 1, wa: 0.4, ax: 1, bx: 63, by: -26, legs: 1, tc: 0.1, fz: 0.6, tw: -0.5 }, st, { hd: 1, glow: 1.4 }));
  add('nyKickF', Object.assign({ adv: 1, lean: -9, drop: 4, turn: 0.5, hb: 5, wh: 0.72, wa: 0.95, ax: 2, bx: 45, by: -19, legs: 1, tc: 0.5, fz: 0.4, tw: -0.5 }, st, { hd: 1, glow: 1.1 }));
  add('nyDown', Object.assign({ adv: 1, lean: -2, drop: 4, turn: 0.6, ax: 4, bx: 7, hem: 2, legs: 0.2, wa: 1.5 }, st));
  add('nyLook', { adv: 1, lean: -1, drop: 1, hy: 25, hp: 1, turn: 0.4, glow: 1.2, lk: 1, wa: 1.5 });

  // ---- Full Stop. Down into itself; straight up, without a sound; over them; it hangs with its wings wide; its eyes shut; and it falls. Then it stands over them
  add('fsCoil', { lean: 1, drop: 14, hd: 5, puff: 0.5, hp: -0.4, ax: 7, bx: -7, glow: 0.9 });
  add('fsRise', { up: 44, drop: -4, open: 1, wu: 36, hp: 0.6, ax: 3, ay: -36, bx: -4, by: -33, legs: 0.6, tc: 0.7, glow: 0.9, ww: 0.6 });
  add('fsUp', { up: 102, lean: -2, open: 1, wu: -22, hp: 1.4, ax: 5, ay: -94, bx: -5, by: -90, legs: 0.6, tc: 0.8, glow: 1.1, ww: 0.8 });
  add('fsOver', { adv: 1, px: 10, up: 110, open: 1, wu: -4, hy: 8, hp: 2.6, hd: 2, ax: 7, ay: -98, bx: -7, by: -96, legs: 0.6, tc: 0.8, glow: 1.3, ww: 1 });
  add('fsHang', { adv: 1, px: 14, up: 111, drop: 1, open: 1, wu: 6, hy: 0, hp: 3, hd: 3, ax: 8, ay: -93, bx: -8, by: -92, legs: 0.8, tc: 0.35, glow: 1.8, ww: 1 });
  add('fsShut', { adv: 1, px: 14, up: 112, drop: 0, open: 1, wu: 0, hy: 0, hp: 3, hd: 3, ax: 9, ay: -93, bx: -9, by: -92, legs: 1, tc: 0, glow: 0, lid: 1, ww: 1 });
  add('fsTuck', { adv: 1, px: 14, up: 115, drop: 4, open: 0.8, wu: -40, hy: 0, hp: 2.1, hd: 4, ax: 8, ay: -102, bx: -8, by: -101, legs: 1, tc: 0, fz: 0.3, glow: 0, lid: 1, ww: 0.5 });
  add('fsDrop', { adv: 1, px: 14, up: 70, drop: -3, open: 0.8, wu: -52, hy: 0, hp: 2.1, hd: 2, ax: 13, ay: -52, bx: -13, by: -51, legs: 1, tc: 0, fz: 0.5, glow: 0, lid: 1, ww: 0.4 });
  add('fsHit', { adv: 1, px: 14, up: 33, drop: 5, open: 1, wu: -22, hy: 6, hp: 2, hd: 2, ax: 17, ay: -27, bx: -16, by: -26, legs: 1, tc: 0, fz: 0.5, glow: 0, lid: 1, ww: 1 });
  add('fsCrouch', { adv: 1, up: 13, lean: 2, drop: 14, open: 1, wu: -4, hy: 14, hp: 1.9, hd: 6, ax: 25, ay: 0, bx: -24, by: 0, px: 21, legs: 1, fz: 0.25, glow: 2, ww: 1, puff: 0.3 });
  add('fsOverThem', { adv: 1, up: 15, lean: 1, drop: 11, open: 1, wu: -8, hy: 14, hp: 2, hd: 5, ax: 25, ay: 0, bx: -24, by: 0, px: 21, legs: 1, fz: 0.2, glow: 2, ww: 1, puff: 0.2 });
  add('fsDip', { adv: 1, up: 13, drop: 15, open: 1, wu: -34, hy: 18, hp: 1.6, hd: 5, ax: 25, bx: -24, px: 21, legs: 1, fz: 0.2, glow: 1.4, ww: 0.8 });
  add('fsBeat', { adv: 1, up: 34, drop: -3, open: 1, wu: 34, hy: 22, hp: 1.2, ax: 9, ay: -22, bx: -9, by: -18, px: 21, legs: 1, tc: 0.6, glow: 1, ww: 0.7 });
  add('fsStand', { adv: 1, lean: -1, drop: 1, hem: 1 });
  const S = new Set(Object.keys(D)); for (const k in D) HO_POSES[k] = Object.assign(HO_POSES[k] || {}, D[k]);
  if (typeof reCopies === 'function') reCopies(HO_POSES, S);
}
// ---------------------------------------------------------------- what it hits with: its own feathers, big
// (the second one, D: the same feather one shade further down, for every other one)
const REHO_D = ['#040303', '#0e0907', '#1a110d', '#2c1f17', '#7d6143', '#cdb183', '#4a3728'], REHO_T = ['#040303', '#130d0a', '#231812', '#3b2a1f', '#a08059', '#ead6ae', '#654e39'], REHO_B = ['#030204', '#0a080b', '#161017', '#281e27', '#54434e', '#ab97a4', '#3a2e38'], REHO_U = ['#040303', '#0c0807', '#170f0c', '#261a14', '#654e39', '#a08059', '#3b2a1f'];          // (the back of a feather, one of the black ones, and the rows underneath)
// one feather: a bare quill, a vane that's round at the end, pale bars right across it, a comb along the far edge, one lit side and one dark one
// o: T tones, sq how flat it lies (1: standing), bend, split [[where along it, how wide]...] torn along the barbs, bars, rim. For one that has to be told from its neighbors: out a black gap round it, bo its bars shifted along (0..1),
// bw how broad they are, sl how far they slant to the tip, sf 1: soft bars and a dark quill, tp how slim it starts
function reHoQ(q, X, Y, ang, L, W, o = {}) {
  if (L < 3 || W < 0.6) return; const T = o.T || REHO_T, sq = o.sq || 1, bend = o.bend || 0, r = ang * D2R, c = Math.cos(r), s = Math.sin(r), sd = o.sd || 1, S = o.split, nb = o.bars == null ? 6 : o.bars, out = o.out || 0, bo = 0.35 + (o.bo || 0), bw = o.bw || 0.25, sl = o.sl || 0.12, sf = o.sf || 0, tp = o.tp || 0, m = W + out + 1.5, E = L + out, litS = -s * 0.45 - c * 0.9 > 0 ? 1 : -1, rim = o.rim == null ? 1 : o.rim;
  const x1 = X + c * E - s * bend, y1 = Y + (s * E + c * bend) * sq, xm = X + c * E / 2 - s * bend / 4, ym = Y + (s * E / 2 + c * bend / 4) * sq, ax = Math.floor(Math.min(X, x1, xm) - m), bx = Math.ceil(Math.max(X, x1, xm) + m), ay = Math.floor(Math.min(Y, y1, ym) - m * sq), by = Math.ceil(Math.max(Y, y1, ym) + m * sq), v0 = Math.min(0, bend) - m, v1 = Math.max(0, bend) + m;
  const wide = (u, w) => (u < 0.09 ? 1.1 : w * Math.min(1, tp ? 0.3 + 0.7 * smooth(clamp((u - 0.05) / tp, 0, 1)) : 0.42 + (u - 0.09) * 3.4) * (u > 0.76 ? Math.sqrt(Math.max(0, 1 - ((u - 0.76) / 0.24) ** 2)) : 1));
  for (let y = ay; y <= by; y++) {
    const dy = (y + 0.5 - Y) / sq; let xa = ax, xb = bx; if (Math.abs(s) > 0.02) { const p = (dy * c - v0) / s + X, z = (dy * c - v1) / s + X; xa = Math.max(xa, Math.floor(Math.min(p, z))); xb = Math.min(xb, Math.ceil(Math.max(p, z))); } if (Math.abs(c) > 0.02) { const p = (-1 - dy * s) / c + X, z = (E + 1 - dy * s) / c + X; xa = Math.max(xa, Math.floor(Math.min(p, z))); xb = Math.min(xb, Math.ceil(Math.max(p, z))); }
    for (let x = xa; x <= xb; x++) {
      const dx = x + 0.5 - X, a = dx * c + dy * s; if (a < 0 || a >= E) continue; const u = a / L, v = -dx * s + dy * c - bend * u * u, av = v < 0 ? -v : v, side = v < 0 ? -1 : 1; if (av > W + out) continue;
      let h = u < 1 ? wide(u, W) * (side === litS || u < 0.09 ? (u < 0.09 ? 1 : 0.86) : 1) : 0; const b = a - av * 0.8; if (side !== litS && W > 4 && u >= 0.09) h -= 1.5 * hash2(Math.floor(b / 2), 3, sd); if (av > h) { if (out && u > 0.12 && av <= wide(a / E, W) + out * 0.9) fxPx(q, x, y, T[0]); continue; }
      if (S && u > 0.1) { let gap = false; for (const z of S) if (Math.abs(b - z[0] * L) < z[1] * (av / W + 0.12)) { gap = true; break; } if (gap) continue; }
      const lit = side === litS, e = h - av, f = (a - av * sl) / L * nb + bo, fr = f - Math.floor(f), bar = nb && u > 0.16 && fr < bw, th = ((Math.floor(b) % 3) + 3) % 3 === 0; let k;
      if (sf) k = av < (W > 6 ? 0.9 : 0.6) && u < 0.94 ? (u < 0.22 ? 6 : 0) : L - a < 1.4 || (e < 1.1 && u > 0.8) ? (lit || u > 0.93 ? (rim === 2 ? 5 : rim ? 4 : 6) : 3) : e < 1.1 ? (lit ? (rim ? 6 : 3) : 0) : bar ? (lit ? (fr > bw * 0.2 && fr < bw * 0.8 && u > 0.3 ? 4 : 6) : e < 2.2 ? 3 : 6) : lit ? (th ? 2 : 3) : th || av > h * 0.6 ? 1 : 2;
      else if (av < (W > 7 ? 1 : 0.6) && u < 0.92) k = u < 0.3 ? 4 : 6; else if (e < 1.15 || L - a < 1.3) k = u > 0.68 ? (lit || u > 0.9 ? (rim ? 5 : 6) : 6) : lit ? (rim === 2 ? 5 : 6) : 0; else if (bar) k = lit ? 4 : 6; else k = lit ? (th ? 2 : 3) : th || av > h * 0.55 ? 1 : 2; fxPx(q, x, y, T[k]);
    }
  }
}
// a small loose one: a bare bent quill, a soft vane that's widest past the middle, two bars. L about 10 to 26
function reHoSmall(q, X, Y, ang, L, o = {}) {
  const T = o.T || REHO_T, sq = o.sq || 1, r = ang * D2R, c = Math.cos(r), s = Math.sin(r), bd = (o.bend == null ? 0.16 : o.bend) * L, W = L * (o.w || 0.15) * (o.z == null ? 1 : o.z), n = Math.ceil(L * 1.25), up = c >= 0 ? -1 : 1; if (L < 3) return;
  for (let i = 0; i <= n; i++) { const u = i / n, a = u * L, b = bd * (u * u - u) * 2.2, cx = X + a * c - b * s, cy = Y + (a * s + b * c) * sq; if (u < 0.24) { fxPx(q, Math.round(cx), Math.round(cy), T[4]); continue; }
    const z = (u - 0.24) / 0.76, h = W * Math.pow(Math.sin(Math.PI * Math.pow(z, 0.8) * 0.94 + 0.12), 0.7), m = Math.ceil(h * 1.4); for (let j = -m; j <= m; j++) { const v = j / 1.4; if (Math.abs(v) > h) continue; const x = Math.round(cx - s * v), y = Math.round(cy + c * v * sq), lit = v * up > 0, zb = z - Math.abs(v) / L * 0.9, bar = (zb > 0.22 && zb < 0.33) || (zb > 0.55 && zb < 0.66); fxPx(q, x, y, T[Math.abs(v) < 0.5 ? (z < 0.8 ? 0 : 6) : h - Math.abs(v) < 0.8 ? (lit ? (z > 0.6 ? 4 : 6) : 0) : bar ? (lit ? 4 : 6) : lit ? 3 : 1]); } }
}
// a big one that has let go: s seconds ago it was at X, Y (its middle). First it folds narrow, then it rocks down as a small loose one and lies there; fy: the floor, z: how much of it is left at the end
const reHoLoose = (q, X, Y, ang, s, fy, i, sd, z, T) => { const h = j => hash2(i, j, sd), f = 5 * s + (26 + 16 * h(1)) * s * s, y0 = Y + f, yf = fy + (h(2) - 0.4) * 9, down = y0 >= yf, ro = Math.sin(s * (5 + 2 * h(3)) + h(4) * 6), a = down ? (h(5) < 0.5 ? 14 : 168) : lerp(ang, 90 + ro * 58, clamp(s * 4, 0, 1)), L = 15 + 6 * h(6), r = a * D2R, x = X + (h(7) - 0.5) * 26 * Math.min(1, s * 1.5) + (down ? 0 : ro * 4), y = Math.min(y0, yf); reHoSmall(q, x - Math.cos(r) * L / 2, y - Math.sin(r) * L / 2, a, L, { T, sq: down ? 0.7 : 1, z, bend: h(8) < 0.5 ? 0.18 : -0.18, w: 0.16 }); };
// a black hook of horn: from its root, bending as it goes
function reHoHook(q, x, y, ang, L, w, curl) { const T = ['#030304', '#0d0b10', '#1f1c26', '#7d758e']; let a = ang * D2R, X = x, Y = y; const n = Math.ceil(L * 1.3), st = L / n; for (let i = 0; i < n; i++) { const z = i / n, h = w * Math.pow(1 - z, 0.75) * Math.min(1, 0.35 + z * 6), c = Math.cos(a), s = Math.sin(a), m = Math.ceil(h * 1.4); for (let j = -m; j <= m; j++) { const f = j / 1.4; if (Math.abs(f) > h) continue; const up = c >= 0 ? -f : f; fxPx(q, Math.round(X - s * f), Math.round(Y + c * f), T[up > h * 0.62 && z < 0.86 ? 3 : up > h * 0.1 ? 2 : up > -h * 0.55 ? 1 : 0]); } X += c * st; Y += s * st; a += curl * D2R / n; } }
// Cloak: a whole wing comes down round them: the arm goes over their head, and from it the long feathers hang to the floor on the far side, laid on each other like a closed fan, their tips turned in under. Then it draws tight, twice
FX_KINDS.reHoShut = EnPaint.wrap((q, e, u, dt) => {
  // (in the end it goes back where it came from: the arm folds to the shoulder, the feathers swing down and shut, and it's behind the owl again)
  const R = e.R, D = e.dir, k = clamp(dt / 0.08, 0, 1), s = dt - e.hold, back = easeIn(clamp((s - 0.07) / 0.23, 0, 1)); if (back >= 0.3) return;          // (its real wing is out again by then)
  const sq = (0.55 * smooth(clamp((dt - 0.11) / 0.09, 0, 1)) + 0.45 * smooth(clamp((dt - 0.33) / 0.08, 0, 1))) * (1 - smooth(clamp(s / 0.1, 0, 1))), up = (1 - easeOut(k)) * 62 - 5 * Math.sin(Math.PI * clamp((dt - 0.08) / 0.14, 0, 1)) + 14 * smooth(clamp(s / 0.12, 0, 1)), N = 9, arm = 1 - 0.84 * back, len = 1 - 0.46 * back, fat = 1 - 0.5 * back;
  const S = [e.x - D * R * 0.92, e.fy - R * 0.98], w = (10 - up * 0.5) * D2R, Wr = [S[0] + D * R * (1.42 - 0.13 * sq) * arm * Math.cos(w), S[1] + R * 1.3 * arm * Math.sin(w) - R * (0.42 - 0.1 * sq) * arm], at = f => [lerp(S[0], Wr[0], f), lerp(S[1], Wr[1], f) - R * 0.24 * arm * Math.sin(Math.PI * Math.pow(f, 0.85))], dir = d => (D > 0 ? d : 180 - d), an = (d, f) => dir(lerp(d + 7 * sq * f - up * (0.4 + 0.6 * f), 96, back)), cv = f => D * R * (0.05 + 0.2 * f * f + 0.06 * sq) * (1 - back);
  for (let i = 0; i <= N; i++) { const f = i / N, [x, y] = at(f), a = an(lerp(93, 56, Math.pow(f, 1.5)), f), L = Math.min(R * lerp(1.0, 1.34, f), (e.fy + 2 - (i % 3) - y) / Math.max(0.2, Math.sin(a * D2R))); reHoQ(q, x, y, a, L * len * (0.97 + 0.05 * hash2(i, 1, e.seed)), R * fat * lerp(0.16, 0.15, f), { sd: i + 3, bars: 7, bo: 0.16 * (i % 3), out: 1, rim: back > 0.12 ? 0 : i === N ? 2 : 1, bend: cv(f) }); }
  for (let i = 0; i <= N; i++) { const f = i / N * 0.97, [x, y] = at(f); reHoQ(q, x, y - 1, an(lerp(90, 54, Math.pow(f, 1.5)), f), len * R * (0.55 + 0.05 * hash2(i, 2, e.seed)), R * fat * 0.14, { T: REHO_U, sd: i + 23, bars: 4, bend: cv(f) * 0.35 }); }
  for (let i = 0; i <= 13; i++) { const f = i / 13, [x, y] = at(f); reHoQ(q, x, y - 1, an(lerp(80, 40, f), f), R * 0.29 * len, R * 0.1 * fat, { sd: i + 43, bars: 0 }); }
});
// Long Step, the kick: one giant feather stood up on its quill behind them, thrown back by it, and torn in three where the claws went through. It rocks, and goes over
// (off: when the second blow comes. Just before it, the beat of the wings that takes the owl up takes the feather too: it goes off over the floor)
const reHoQuill0 = EnPaint.wrap((q, e, u, dt) => {
  const R = e.R, D = e.dir, k = easeOut(clamp(dt / 0.055, 0, 1)), over = clamp((dt - 0.21) / 0.17, 0, 1), fall = over * over, hit = clamp((dt - 0.38) / 0.1, 0, 1), sway = Math.exp(-dt * 7) * Math.cos(dt * 30), tear = easeOut(clamp((dt - 0.015) / 0.07, 0, 1)) * (0.75 + 0.25 * Math.exp(-dt * 5)), L = R * 2 * (0.5 + 0.5 * k), go = easeIn(clamp((dt - e.off + 0.17) / 0.17, 0, 1));
  reHoQ(q, e.x + D * (5 + 54 * go), e.fy + 1, -90 + D * (7 + 7 * sway + 74 * fall - 4 * Math.sin(Math.PI * hit) + 6 * go), L, R * 0.4, { bend: D * R * (0.3 + 0.4 * sway * (1 - over) + 0.12 * fall), split: [[0.42, 4.2 * tear], [0.57, 5 * tear], [0.71, 4.2 * tear]], bars: 8, sd: e.seed, rim: 2 });
});
FX_KINDS.reHoQuill = (q, e, u, dt, t) => { const a0 = q.globalAlpha, a = Math.ceil((1 - clamp((dt - e.off + 0.11) / 0.1, 0, 1)) * 4) / 4; if (a <= 0) return; q.globalAlpha = a0 * a; reHoQuill0(q, e, u, dt, t); q.globalAlpha = a0; };
// Long Step, coming down: its own tail, thrown open flat on the floor behind them, the way an owl braces itself on what it has caught. Shut, it points straight away from us; it opens to both sides like a fan, and shuts again as the owl leaves. It goes where the owl goes
const REHO_TL = ['#140c08', '#1a110c', '#2a1c14', '#46321f', '#a98862', '#ead6ae', '#6d543c'], REHO_TM = ['#140c08', '#150e0a', '#21160f', '#382718', '#8a6c4a', '#d8bf92', '#584330'];
FX_KINDS.reHoTail = EnPaint.wrap((q, e, u, dt) => {
  const v = e.v, R = e.R, N = 5; let X = e.x; const Y = e.fy - 7; if (v && v.p) X = reHoX(v, hoRig(v.p).at(-1, -12).x);
  const k = clamp(dt / 0.075, 0, 1), op = k < 1 ? easeOut(k) * 1.05 : 1 + 0.05 * Math.exp(-(dt - 0.075) * 9) * Math.cos((dt - 0.075) * 26), shut = smooth(clamp((dt - e.hold) / 0.16, 0, 1)), o = op * (1 - shut); if (shut >= 1) return;
  // (from the middle outward: the outermost lies on top, whole. The bars are all the same distance out, so they run on from feather to feather)
  for (let i = N; i >= 0; i--) for (const s of i < N ? [-1, 1] : [1]) {
    const th = (90 - (i < N ? 94 - i * 19.5 : 0) * o) * D2R, L = R * (1.6 - 0.045 * i + 0.09 * hash2(i, s + 2, 8)) * (0.5 + 0.5 * k) * (1 - 0.25 * shut), dx = s * L * Math.cos(th), dy = -L * 0.56 * Math.sin(th);
    reHoQ(q, X + (i < N ? s * 2.4 : 0), Y, Math.atan2(dy, dx) / D2R, Math.hypot(dx, dy), R * (0.18 + 0.006 * i) * (1 - 0.35 * shut) * (0.6 + 0.4 * o), { T: i % 2 ? REHO_TM : REHO_TL, out: 1, bars: 5, bw: 0.2, bo: 0.1, sl: 0.7, sd: i * 2 + (s > 0 ? 10 : 9), bend: s * R * 0.05, rim: i ? 1 : 2, tp: 0.75 });
  }
});
// Not You: the skirt goes out with the leg. Its own long feathers lash past whoever was hit, all of them one torn sheet: laid on each other like tiles, broad ends out, the longest on top, split along the barbs where the claws went through.
// They whip, let go of it one after the other and sink quill first, and what's left lies on the floor within the second, all of it on the far side. Blocked: half as long, wide apart      { g: who, sp: how far apart, dn: how much lower they are than most }
const REHO_LASH = [[-17, 0.9, 0.165, -9, [[0.62, 2.6], [0.8, 2]], 2.2], [15, 0.8, 0.16, 8, [[0.7, 2.4]], 1.8], [6.5, 1.12, 0.18, 4, [[0.5, 3], [0.74, 2.8]], 1.2], [-5, 1.36, 0.205, -2, [[0.44, 3.4], [0.6, 4], [0.79, 2.8]], 0]];
FX_KINDS.reHoSweep = EnPaint.wrap((q, e, u, dt) => {
  if (dt > 0.45 && e.g) e.hitBehind = e.g;          // (the owl is back in its own place by then: they stay behind the fighter)
  const R = e.R, D = e.dir, S = e.sp || 1, F = easeOut(clamp(dt / 0.1, 0, 1)), wh = Math.exp(-dt * 8) * Math.cos(dt * 30);
  REHO_LASH.forEach(([a0, l0, w0, dy, sp, lt], i) => {
    if (S > 1 && i === 1) return; const h = hash2(i, 3, e.seed), s = dt - 0.23 - 0.035 * lt, go = Math.max(0, s), let0 = smooth(clamp(go / 0.3, 0, 1)), z = smooth(clamp((go - 0.08) / 0.2, 0, 1)), L = R * l0 * (0.4 + 0.6 * F) * (1 - 0.62 * z), an = a0 * S - 5 * wh - 40 * let0 - 10 * h * let0, a = (D > 0 ? an : 180 - an) * D2R;
    const x0 = e.x + D * (5 + 5 * F + 26 * (1 - Math.exp(-go * 4))), y0 = e.fy - (e.dn || 0) - 27 + dy * S + 104 * go * go * (1 + 0.25 * h);
    if (z >= 0.8) {          // (in pieces: two small loose ones of each)
      for (const n of [0, 1]) { const m = hash2(i * 2 + n, 7, e.seed), g0 = go - 0.24, fy = e.fy + 1 + (m - 0.3) * 12, X = x0 + D * (8 + 24 * m + n * 9), y = e.fy - 24 + dy + (50 + 60 * m) * g0 + 130 * g0 * g0, down = y >= fy, g = down ? (m < 0.5 ? 9 : 172) : (n ? 48 : 122) + 26 * Math.sin(g0 * 7 + m * 6), len = n ? 11 + 3 * m : 16 + 5 * m, w = Math.cos(g * D2R); if ((X - e.x) * D < 20) continue; reHoSmall(q, X - w * len / 2, Math.min(y, fy) - Math.sin(g * D2R) * len / 2 * (down ? 0.6 : 1), g, len, { T: i & 1 ? REHO_T : REHO_D, sq: down ? 0.6 : 1, bend: 0.05, w: n ? 0.17 : 0.15, z: 1 - clamp((u - 0.84) / 0.14, 0, 1) }); }
      return; }
    const tear = easeOut(clamp((dt - 0.02) / 0.08, 0, 1));
    reHoQ(q, x0, y0, a / D2R, L, R * w0 * (1 - 0.6 * z), { T: i === 3 ? REHO_TL : i === 1 ? REHO_U : REHO_TM, out: 1, bars: 7, bw: 0.2, bo: 0.3 * h, sl: 0.55, sd: i * 3 + 5, bend: D * R * (0.07 + 0.09 * wh) * (1 - let0), rim: i === 3 ? 2 : i === 1 ? 0 : 1, tp: 0.2, split: z > 0.4 ? null : sp.map(([b, w]) => [b, w * tear * (1 + 0.4 * let0)]) });
  });
});
// ---------------------------------------------------------------- what the ground keeps
// (Not You) the foot it turned on: its claws have gone a third of the way round with it, and scratched the stone. Three short bends, one inside the other, deep where they start      { x, y, dir }
FX_KINDS.reHoPivot = (q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), F = easeOut(clamp(dt / 0.13, 0, 1)), gone = bxFade(u, 0.55); for (const [i, r, a0, sp] of [[0, 9, 34, 92], [1, 14, 22, 112], [2, 19.5, 48, 74]]) { const n = Math.round(r * sp * D2R * 1.3); let lx = null, ly = null; for (let g = 0; g < n * F; g++) {
    const z = g / n, a = (a0 + sp * z) * D2R, x = Math.round(e.x + e.dir * Math.cos(a) * r * (1 + 0.05 * Math.sin(z * 7 + i))), y = Math.round(e.y + Math.sin(a) * r * 0.44); if (x === lx && y === ly) continue; lx = x; ly = y; if (hash2(x, i, 5) < gone || (z > 0.72 && hash2(x, i, 6) > 0.55)) continue;
    q.fillStyle = T[z < 0.3 ? 0 : 1]; q.fillRect(x, y, 1, z > 0.08 && z < 0.5 ? 2 : 1); if (z < 0.42 && hash2(x, i, 8) > 0.25) { q.fillStyle = T[3]; q.fillRect(x, y + (z > 0.08 ? 2 : 1), 1, 1); }
  } }
};
// where its feet stood: each has pushed its flagstone down. It's the floor's own stone, only lower: darker, with the shadow of the edge above it, a lit lip below, and the joints beside it broken open      { P: [[x, y, r]...] }
FX_KINDS.reHoPress = (q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), k = easeOut(clamp(dt / 0.07, 0, 1)), a0 = q.globalAlpha, al = a0 * Math.ceil((1 - clamp((u - 0.72) / 0.28, 0, 1)) * 6) / 6; if (al <= 0) return;
  e.P.forEach(([X, Y, r], i) => {
    const C = (i ? [[-0.94, -0.1], [-0.5, -0.92], [0.42, -1], [1, -0.28], [0.72, 0.78], [-0.42, 0.96]] : [[-1, 0.12], [-0.62, -0.86], [0.3, -0.98], [0.9, -0.42], [0.98, 0.4], [0.2, 0.98], [-0.66, 0.8]]).map(([x, y]) => [X + x * r, Y + y * r * 0.36]), y0 = Math.floor(Y - r * 0.38), y1 = Math.ceil(Y + r * 0.38), dn = 3 * k, cut = (x, y) => { let n = 0; for (let a = 0, b = C.length - 1; a < C.length; b = a++) if ((C[a][1] > y) !== (C[b][1] > y) && x < C[a][0] + (y - C[a][1]) * (C[b][0] - C[a][0]) / (C[b][1] - C[a][1])) n++; return n & 1; };
    for (let y = y0; y <= y1; y++) { const Z = []; for (let a = 0, b = C.length - 1; a < C.length; b = a++) if ((C[a][1] > y + 0.5) !== (C[b][1] > y + 0.5)) Z.push(C[a][0] + (y + 0.5 - C[a][1]) * (C[b][0] - C[a][0]) / (C[b][1] - C[a][1])); if (Z.length < 2) continue; Z.sort((a, b) => a - b); const xa = Math.round(Z[0]), xb = Math.round(Z[Z.length - 1]);
      q.globalAlpha = al * 0.5 * k; q.fillStyle = T[0]; q.fillRect(xa, y, xb - xa + 1, 1);          // (the stone itself shows through)
      q.globalAlpha = al; for (let x = xa; x <= xb; x++) if (!cut(x + 0.5, y + 0.5 - dn) || x - xa < 2) q.fillRect(x, y, 1, 1); q.fillStyle = T[3]; for (let x = xa + 1; x <= xb; x++) if (!cut(x + 0.5, y + 1.5)) q.fillRect(x, y, 1, 1); q.fillStyle = T[2]; q.fillRect(xb, y, 1, 1); }
    // two of its corners have cracked on, straight, along the joints
    q.globalAlpha = al; for (const [c, dx, dy, L] of i ? [[3, 1, -0.22, 0.8], [4, 0.8, 0.42, 0.6]] : [[0, -1, 0.14, 0.75], [6, -0.7, 0.4, 0.5]]) { const n = Math.round(L * r * k), z = C[c]; for (let g = 1; g < n; g++) { const x = Math.round(z[0] + dx * g), y = Math.round(z[1] + dy * g + (g > n * 0.55 ? (g - n * 0.55) * 0.35 * (i ? -1 : 1) : 0)), w = g < n * 0.5 ? 2 : 1; q.fillStyle = T[0]; q.fillRect(x, y, 1, w); q.fillStyle = T[3]; q.fillRect(x, y + w, 1, 1); } }
  });
  q.globalAlpha = a0;
};
// dust pressed out along the floor by something big, to both sides: flat puffs that run into each other, no higher than a shin. It runs out, sinks and thins, all of it at once
// { x, fy, R: how far it goes, h: how high, s0: how far from the middle it starts, way: 0 both sides, 1 or -1 only that way, T }
const reHoLow0 = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = (G => [reHoMixC(G[0], G[1], 0.35), reHoMixC(G[0], G[1], 0.85), reHoMixC(G[1], G[2], 0.4), reHoMixC(G[1], G[2], 0.85), reHoMixC(G[2], G[3], 0.45)])(RE_G())), R = e.R, go = 1 - Math.exp(-dt * 7), rise = easeOut(clamp(dt / 0.09, 0, 1)), sink = smooth(clamp((dt - 0.12) / (e.life - 0.1), 0, 1)), n = e.n || Math.max(7, Math.round(R / 6.5)), s0 = e.s0 == null ? 8 : e.s0, B = [];
  for (const s of e.way ? [e.way] : [-1, 1]) for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n, h = j => hash2(i * 2 + (s > 0 ? 1 : 0), j, e.seed || 3), d = s0 + (R - s0) * Math.pow(f, 0.8) * (0.3 + 0.7 * go) + 5 * (h(4) - 0.5), z = Math.sin(Math.PI * (0.2 + 0.68 * f)), ry = e.h * 0.62 * (0.45 + 0.55 * z) * (0.7 + 0.6 * h(1)) * rise * (1 - 0.55 * sink); if (ry < 0.8) continue;
    B.push([e.x + s * d, e.fy + (h(2) - 0.45) * (3 + d * 0.13), ry * 1.7 + R / n * 0.7, ry, h(3) * 6 + dt * (3 + 2 * h(5)) * s, s]);
  }
  B.sort((a, b) => a[1] - b[1]);
  for (const [X, fy, rx, ry, ph, s] of B) for (let y = Math.floor(fy - ry * 1.9); y <= fy + 1; y++) for (let x = Math.floor(X - rx); x <= X + rx; x++) {
    const a = (x + 0.5 - X) / rx, b = (y + 0.5 - fy + ry * 0.8) / ry, g = Math.atan2(b, a), k = Math.hypot(a, b) / (0.88 + 0.09 * Math.sin(g * 5 + ph) + 0.05 * Math.sin(g * 9 - ph)); if (k > 1) continue; const l = 1.9 - b * 1.5 + a * s * 0.35 + (((x + y) & 1) - 0.5) * 0.5; fxPx(q, x, y, T[l > 3.1 && k > 0.62 && e.h > 6 ? 4 : l > 2.5 && e.h > 3.5 ? 3 : l > 1.6 ? 2 : l > 0.8 ? 1 : 0]);
  }
});
FX_KINDS.reHoLow = (q, e, u, dt, t) => { const a0 = q.globalAlpha, a = Math.ceil((1 - clamp((u - 0.4) / 0.6, 0, 1)) * 5) / 5 * 0.92; if (a <= 0) return; q.globalAlpha = a0 * a; reHoLow0(q, e, u, dt, t); q.globalAlpha = a0; };
// its hem dragged over the floor from both sides, to where they stand      { x, y, R }: two sweeps in the dust, never touching
FX_KINDS.reHoHem = (q, e, u, dt) => { const T = e.T || (e.T = RE_G()), F = easeOut(clamp(dt / 0.1, 0, 1)), gone = bxFade(u, 0.65); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const L = e.R * (0.8 - 0.13 * j) * F, y0 = e.y + 3 + j * 2.4; for (let g = 0; g < L; g++) { const z = g / (e.R * 0.8), x = Math.round(e.x + s * (e.R * (1.02 - 0.1 * j) - g)), y = Math.round(y0 + s * 1.5 - 7 * (1 - z) ** 2 + 1.2 * Math.sin(g * 0.2 + j)); if (hash2(x >> 1, j, 3 + s) < 0.28 + gone) continue; q.fillStyle = T[j % 2 ? 1 : 0]; q.fillRect(x, y, 1, 1); if (hash2(x >> 1, j, 9) > 0.62) { q.fillStyle = T[3]; q.fillRect(x, y + 1, 1, 1); } } } };
// loose ones: the old feathers (shaken off, rocking down, lying there), as feathers instead of splinters
FX_KINDS.hoFluff = (q, e, u, dt) => {
  const bk = e.black || 0; for (let i = 0; i < e.n; i++) {
    const h = k => hash2(i, k, e.seed), a = e.ring ? (i + h(1) * 0.7) / e.n * TAU : -Math.PI / 2 + (h(1) - 0.5) * 2.4 + e.dir * 0.5, v = e.sp * (0.45 + 0.75 * h(2)), d = 1 - Math.exp(-dt * 4.2), T = Math.max(0, dt - 0.1), fall = (9 + 7 * h(3)) * T + 10 * T * T, ro = Math.sin(dt * (3 + 2 * h(4)) + h(5) * 6);
    const y0 = e.y + Math.sin(a) * v * d * (e.ring ? 0.16 : 0.36) + fall, fy = (e.fy || e.y + 30) + (h(6) - 0.5) * 14, down = y0 >= fy, x = e.x + Math.cos(a) * v * d * 0.42 + ro * 5 * Math.min(1, dt * 1.6) * (down ? 0.4 : 1), y = Math.min(y0, fy), L = 10 + 7 * h(9), ang = down ? (h(7) < 0.5 ? 12 : 166) : 90 + ro * 62 + (1 - d) * 200 * (h(8) - 0.5);
    reHoSmall(q, x - Math.cos(ang * D2R) * L / 2, y - Math.sin(ang * D2R) * L / 2, ang, L, { T: bk && h(10) < bk ? REHO_B : REHO_T, sq: down ? 0.6 : 1, bend: h(12) < 0.5 ? 0.2 : -0.2, z: 1 - clamp((u - 0.82 - 0.08 * h(13)) / 0.1, 0, 1) });
  }
};
// struck: the feathers that leave it jump clear of it, to both sides, in a tenth of a second, and go down to the floor. (Drawn behind it: nothing sticks to its cloak.) Dodging: all the blade gets is one out of the hem, and it drops where it stood      { x, y, fy, n, cut }
FX_KINDS.reHoShed = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) {
    const h = k => hash2(i, k, e.seed), sd = i & 1 ? 1 : -1, k = 1 - Math.exp(-dt * 13), T = Math.max(0, dt - 0.07), ro = Math.sin(dt * (6 + 3 * h(4)) + h(5) * 6), x = e.x + (e.cut ? 2 - 17 * smooth(clamp((dt - 0.1) / 0.5, 0, 1)) : sd * (12 + (22 + 13 * h(1)) * k)) + ro * 3 * Math.min(1, dt * 3), fy = e.fy + (h(6) - 0.35) * 9, y0 = e.y + (h(2) - 0.5) * (e.cut ? 6 : 20) - (e.cut ? 4 : 5 + 9 * h(3)) * k + (e.cut ? 10 : 30) * T + (50 + 26 * h(7)) * T * T, down = y0 >= fy, y = Math.min(y0, fy), L = 10 + 6 * h(9);
    const a = down ? (h(10) < 0.5 ? 11 : 167) : lerp(sd > 0 ? -28 : 208, 90 + ro * 52, clamp(dt * 3.4, 0, 1)); reHoSmall(q, x - Math.cos(a * D2R) * L / 2, y - Math.sin(a * D2R) * L / 2, a, L, { T: h(11) < 0.4 ? REHO_D : REHO_T, sq: down ? 0.6 : 1, bend: h(12) < 0.5 ? 0.2 : -0.2, z: 1 - clamp((u - 0.8 - 0.08 * h(13)) / 0.1, 0, 1) });
  }
};
ART.hushowl.hitFx = (v, t, dir, k, c) => { Fx.kind('reHoShed', { x: v.x, y: c.y - 6, fy: v.u.y + 1, n: 3 + Math.round(3 * k), seed: Math.floor((t * 53 + c.x) % 97), t0: t, life: 2.2, hitBehind: v.u }); };
{ const reHoFluff0 = hoFluff; hoFluff = function (o) { return o.n === 2 && o.sp === 40 ? Fx.kind('reHoShed', { x: o.x, y: o.fy - 9, fy: o.fy + 3, n: 1, cut: 1, seed: Math.floor((o.t0 * 53) % 97), t0: o.t0, life: 2.2 }) : reHoFluff0(o); }; }
// ---------------------------------------------------------------- both feet on their shoulders
// it lands from behind them, so its toes come over: two on each shoulder, each with its hook. Painted once, standing at 0, 0 between the shoulders      (w: half as wide as they are)
let reHoGrips = {};
function reHoGrip(big) {
  if (reHoGrips[big]) return reHoGrips[big]; castRamps(HO_PAL); const R = HO_PAL.R, st = {}, z = big ? 1.12 : 1; prBegin(-30, -20, 30, 24);
  for (const s of [-1, 1]) { const J = { x: s * 9, y: 0 }, P = (x, y) => ({ x: J.x - s * x * z, y: J.y + y * z });
    for (const [a, b, c, d] of [[[-0.8, 2], [-1.2, 4], [-1.1, 6], [-0.2, 7.6]], [[2, 1.6], [3.2, 3.6], [3.7, 5.6], [3, 7.2]]]) { prPart(); prCap(J, P(...a), 1.45 * z, 1.3 * z, R.leg); prCap(P(...a), P(...b), 1.3 * z, 1.1 * z, R.leg); prDot(P(a[0], a[1] - 0.8), R.leg.h); prPart(); prNoRim(); prCap(P(...b), P(...c), 0.95 * z, 0.8 * z, R.claw); prCap(P(...c), P(...d), 0.8 * z, 0.45, R.claw); prDot(P(b[0] + 0.4, b[1] + 0.2), R.claw.h); }
    prPart(); prEll({ x: J.x, y: J.y - 0.6 }, 2.1 * z, 1.7 * z, R.leg); prDot({ x: J.x - 0.6, y: J.y - 1.4 }, R.leg.h); }
  return (reHoGrips[big] = sprKeep(st, true, null, '#ffe2b0'));
}
// how much lower somebody's shoulders are than most: Ash fights in a crouch
const reHoSquat = u => (u && u.kind === 'hero' ? 8 : 0), reHoSh = u => 18 - reHoSquat(u) / 2, REHO_GRIP = { hoStep: 0.17, hoStop: 0.15 };          // (for how long its toes are on them)
// ---------------------------------------------------------------- Full Stop
// its shadow: its own shape with the wings out, on the flagstones. Big and faint while it's high up; small, dark and sharp just before      { v: whose, L: when it lands }
FX_KINDS.reHoShape = (q, e, u, dt, t) => {
  const v = e.v, st = v.st, h = -(v.lift || 0); if (!st || !st.c || !st.w || h < 8 || v.u.down) return; const near = 1 - clamp(h / 128, 0, 1), W = Math.round(st.w * lerp(1.42, 0.9, near)), H = Math.round(st.h * lerp(0.4, 0.34, near)), a = lerp(0.6, 0.95, near) * clamp(dt / 0.25, 0, 1), x = Math.round(reHoX(v, 0) - W / 2), y = Math.round(v.y + 6 - H * 0.52), n = Math.round(lerp(3, 0, near)), sm = q.imageSmoothingEnabled; q.imageSmoothingEnabled = false;
  for (const [dx, k] of n ? [[-n, 0.55], [n, 0.55], [0, 0.75]] : [[0, 1.5]]) { q.globalAlpha = Math.min(1, a * k); q.drawImage(st.c, st.w, 0, st.w, st.h, x + dx, y, W, H); } q.globalAlpha = 1; q.imageSmoothingEnabled = sm;
};
// the light out of its eyes: over the stage to whoever it's watching, and straight down on them while it hangs there. Soft, as the stage's own lights are
const reHoPool = (q, x, y, r, ry, k) => { q.save(); q.translate(x, y); q.scale(1, ry / r); const g = q.createRadialGradient(0, 0, 1, 0, 0, r); g.addColorStop(0, `rgba(255,196,100,${(0.42 * k).toFixed(3)})`); g.addColorStop(0.6, `rgba(255,164,60,${(0.24 * k).toFixed(3)})`); g.addColorStop(1, 'rgba(255,140,40,0)'); q.fillStyle = g; q.fillRect(-r, -r, r * 2, r * 2); q.restore(); };
// where a point of its body is on the stage (drawn mirrored while v.flip; v.x already has its px in it)
const reHoX = (v, x) => v.x + (v.flip ? -x : x);
FX_KINDS.hoBeam = (q, e, u, dt, t) => {
  const v = e.v, F = View.F, U = v.u; if (!F || !v.p || View.vis.indexOf(v) < 0) return; const A = F.act && F.act.actor === U && F.act.id === 'hoStop' && t < (F.act.blows[0] || {}).L + 0.1 ? F.act.target : null, who = A || U.watch, w = !U.down && who && !who.down && !U.hoDazed ? View.of(who) : null, st = clamp(t - (e.lt == null ? t : e.lt), 0, 0.1); e.lt = t;
  // (it only shows as a beam while the face is turned that way. Up against somebody else, with its back to the one it watches, there's just the light on them. The same while it's over them in Long Step: straight down is Full Stop's)
  const M = F.act && F.act.actor === U ? F.act : null, off = M && M.id !== 'hoNotYou' && M.id !== 'hoStop' && (M.target !== who && v.p.adv > 0.6 || M.id === 'hoStep' && M.blows[1] && t > M.blows[0].L + 0.1 && t < M.blows[1].L + 1.2) ? 1 : 0; e.cone = e.cone == null ? 1 - off : e.cone + (1 - off - e.cone) * (1 - Math.exp(-st * (off ? 22 : 8))); const cone = e.cone < 0.03 ? 0 : e.cone;
  if (w) { if (e.tx == null) { e.tx = w.x; e.ty = w.y; } const k = 1 - Math.exp(-st * 9); e.tx += (w.x - e.tx) * k; e.ty += (w.y - e.ty) * k; }
  const turning = t - (v.hoTurn || -9), see = Math.cos(v.p.hy * D2R) > 0.1 ? 1 : 0, want = w && see && !(turning >= 0 && turning < 0.75) ? clamp(v.p.glow * 1.3 + 0.35, 0, 2) * (1 - Math.min(1, v.p.lid + (v.p.la + v.p.lb) * 0.3)) : 0; e.k = (e.k || 0) + (want - (e.k || 0)) * (1 - Math.exp(-st * (want > e.k ? 7 : v.p.lid > 0.5 ? 60 : 16))); if (e.k < 0.08 || e.tx == null) return;
  const G = hoRig(v.p), x0 = reHoX(v, G.eyes.x), y0 = v.y + v.lift + G.eyes.y, x1 = e.tx, hi = Math.max(smooth(clamp((-(v.lift || 0) - 40) / 50, 0, 1)), -(v.lift || 0) > 8 ? 1 - clamp((Math.abs(x1 - x0) - 14) / 26, 0, 1) : 0), k = clamp(e.k, 0, 1.6); q.globalAlpha = 1;
  if (hi < 1 && cone) for (const [w2, al, c] of [[25, 0.1, '255,160,60'], [15, 0.1, '255,200,110']]) { const y1 = e.ty - 16, K = Math.min(1.4, k) * (1 - hi) * cone, g = q.createLinearGradient(x0, 0, x1 === x0 ? x1 + 1 : x1, 0), m = i => al * K * (0.7 + 0.3 * Math.sin(t * 1.1 + i * 2.1 + w2)); g.addColorStop(0, `rgba(${c},${(al * 1.5 * K).toFixed(3)})`); for (const i of [1, 2, 3, 4]) g.addColorStop(i / 5, `rgba(${c},${m(i).toFixed(3)})`); g.addColorStop(1, `rgba(${c},${(al * 0.55 * K).toFixed(3)})`); q.fillStyle = g; q.beginPath(); q.moveTo(x0, y0 - 3); q.lineTo(x1, y1 - w2); q.ellipse(x1, y1, w2 * 0.5, w2, 0, -Math.PI / 2, Math.PI / 2, x1 < x0); q.lineTo(x0, y0 + 3); q.fill(); }
  if (hi > 0 && cone) for (const [w0, w1, al, c] of [[5, 22, 0.27, '255,150,50'], [3, 13, 0.34, '255,206,120']]) { const y1 = e.ty + 1, g = q.createLinearGradient(0, y0, 0, y1), K = k * hi * cone; g.addColorStop(0, `rgba(${c},${(al * 1.3 * K).toFixed(3)})`); g.addColorStop(0.5, `rgba(${c},${(al * 0.55 * K).toFixed(3)})`); g.addColorStop(1, `rgba(${c},${(al * 0.9 * K).toFixed(3)})`); q.fillStyle = g; q.beginPath(); q.moveTo(x0 - w0, y0); q.lineTo(x0 + w0, y0); q.lineTo(x1 + w1, y1); q.ellipse(x1, y1, w1, w1 * 0.34, 0, 0, Math.PI); q.lineTo(x0 - w0, y0); q.fill(); }
  reHoPool(q, x1, e.ty + 1, lerp(19, 27, hi), lerp(7, 10, hi), clamp(0.6 * k, 0, 1) * (1 + 0.6 * hi));
};
// and over its own breast and legs, where the light goes past them: it comes from the eyes, not from under the feet      { v }
FX_KINDS.reHoDown = (q, e) => {
  const v = e.v, b = v.hoBeam, up = -(v.lift || 0); if (!b || !v.p || !(b.k > 0.08) || b.tx == null || up < 40) return; const G = hoRig(v.p), x0 = reHoX(v, G.eyes.x), y0 = v.y + v.lift + G.eyes.y + 3, x1 = b.tx, y1 = b.ty + 1, yE = Math.min(y1 - 46, y0 + 52), f = (yE - y0) / (y1 - y0), K = clamp(b.k, 0, 1.6) * smooth(clamp((up - 40) / 50, 0, 1)); if (yE < y0 + 8) return; q.globalAlpha = 1;
  for (const [w0, w1, al, c] of [[6, 22, 0.1, '255,150,50'], [3.5, 13, 0.12, '255,206,120']]) { const g = q.createLinearGradient(0, y0, 0, yE); g.addColorStop(0, `rgba(${c},${(al * 1.1 * K).toFixed(3)})`); g.addColorStop(0.6, `rgba(${c},${(al * 0.8 * K).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`); q.fillStyle = g; q.beginPath(); q.moveTo(x0 - w0, y0); q.lineTo(x0 + w0, y0); q.lineTo(lerp(x0 + w0, x1 + w1, f), yE); q.lineTo(lerp(x0 - w0, x1 - w1, f), yE); q.fill(); }
};
// feathers that have stopped in the air. When it lands they go: flat along the floor, away from it, and they lie there pointing away for the rest of its turn      { x, y: where it comes down, w, n, own: how many come off it as it lands, L, low: the ones on the ground (under everybody) }
FX_KINDS.reHoHang = (q, e, u, dt, t) => {
  for (let i = 0; i < e.n + e.own; i++) {
    const h = j => hash2(i, j, e.seed), mine = i >= e.n, s = t - e.L - 0.02 * h(8), len = mine ? 20 + 13 * h(7) : 14 + 8 * h(7), T = mine || h(12) < 0.4 ? REHO_T : REHO_B; let x, y, a, sq = 1, low = false;
    const hx = e.x + (h(1) - 0.45) * e.w, hy = e.y - 20 - 104 * h(3), an = mine ? lerp(158, 382, ((i - e.n) + 0.2 + 0.6 * h(1)) / e.own) * D2R : Math.atan2((h(4) - 0.62) * 0.9, hx - e.x);
    if (s < 0) { if (mine) continue; const p = Math.min(dt, 0.55); x = hx + Math.sin(p * 5 + h(2) * 6) * 6; y = hy + p * 16; a = 90 + Math.sin(h(6) * 6 + p * 4) * 68; if (dt < h(5) * 0.45) continue; }
    else { const D = mine ? 44 + 62 * h(9) : Math.max(56, Math.abs(hx - e.x)) + 30 + 40 * h(9), k = 1 - Math.exp(-s * (mine ? 13 : 7)), X = e.x + Math.cos(an) * D * (Math.abs(Math.cos(an)) * 0.25 + 0.95), Y = e.y + 2 + Math.sin(an) * D * 0.34, x0 = mine ? e.x + Math.cos(an) * 26 : hx, y0 = mine ? e.y - 8 : hy + 8.8; x = lerp(x0, X, k); const f = clamp(s / (mine ? 0.24 : 0.34), 0, 1), z = Math.max(0, (1 - f * f) * (Y - y0) * (mine ? 1 : 1)); y = Y - z; low = f >= 1; a = Math.atan2(Math.sin(an) * 0.34, Math.cos(an)) / D2R + (low ? 0 : 30 * (1 - k) * (h(10) - 0.5)); sq = low ? 0.75 : 1; }
    if (low !== !!e.low) continue; const r = a * D2R; reHoSmall(q, x - Math.cos(r) * len / 2, y - Math.sin(r) * len / 2 * sq, a, len, { T, sq, z: 1 - clamp((u - 0.84 - 0.1 * h(13)) / 0.06, 0, 1), bend: h(11) < 0.5 ? 0.18 : -0.18, w: mine ? 0.17 : 0.15 });
  }
};
// the old drop of light, the ring of the hush and the clap of air: nothing of theirs is left
for (const k of ['reHoShape', 'reHoPress', 'reHoPivot', 'reHoHem']) FX_FLOOR.add(k);
Object.assign(FOE_SHAPES, {
  hoCloak: (V, o) => o.put('reHoShut', { R: 46, y: 'floor', life: 1.02, hold: 0.52, hitBehind: o.a.actor }),
  hoStep: (V, o) => (o.i === 0 && o.n > 1 ? o.put('reHoQuill', { R: 62, y: 'floor', life: 1.1, off: o.a.blows[1].L - o.t }) : o.put('reHoTail', { R: 50, y: 'floor', life: 0.72, hold: 0.5, v: o.foe, hitBehind: o.a.actor })),
  hoNotYou: (V, o) => o.put('reHoSweep', { R: 56, y: 'floor', life: 1.9, hitBehind: o.g === 'clean' ? o.u : o.a.actor, g: o.u, dn: reHoSquat(o.u) * 0.7, ...(o.g === 'clean' ? { R: 33, sp: 2, dir: o.side } : {}) }),
  hoStop: () => {},          // (the hit itself is the feathers that go; the stones give when its feet get there: actFx)
});
FOE_TONES.hushowl = [REHO_T[0], REHO_T[2], REHO_T[3], REHO_T[4], REHO_T[5]]; reQuietSnd('hoCloak', 'hoStep', 'hoNotYou', 'hoStop');
// ---------------------------------------------------------------- the moves
// (it comes on in steps: the foot goes out and down, and the rest of it goes over it)
const reHoSteps = (g, t0, t1) => { const n = reHoGait[g].n, d = (t1 - t0) / n, L = []; for (let i = 0; i < n; i++) { const a = +(t0 + d * (i + 0.5)).toFixed(3), b = +(t0 + d * (i + 1)).toFixed(3); L.push([a, 'reHo' + g + (i + 1) + 'a', +(d * 0.5).toFixed(3)], [b, 'reHo' + g + (i + 1), +(d * 0.5).toFixed(3)]); } return L; };
reKeys('hoCloak', { lead: [...reHoSteps('W', 0, 1.1), [1.24, 'ckStop', 0.13, 'out'], [1.45, 'ckHem', 0.19], [1.67, 'ckOpen', 0.19, 'in'], [1.83, 'ckWide', 0.16, 'out']],
  blows: [[[0, 'ckShut', 0.11, 'in'], [0.1, 'ckSqueeze', 0.1, 'out'], [0.52, 'ckSqueeze', 0.3]]], tail: [[0.72, 'ckLet', 0.18, 'out'], [0.98, 'ckGather', 0.25], ...reHoSteps('H', 0.98, 1.8), [2.04, 'idle', 0.22, 'out']] });
reKeys('hoStep', { lead: [...reHoSteps('S', 0, 0.92), [1.03, 'lsStop', 0.11, 'out'], [1.29, 'lsBack', 0.24]],
  blows: [[[-0.07, 'lsOut', 0.11, 'in'], [0, 'lsFoot', 0.065, 'in'], [0.12, 'lsFootF', 0.11, 'out'], [0.26, 'lsClimb', 0.14]], [[-0.13, 'lsRaise', 0.16, 'out'], [0, 'lsStamp', 0.1, 'in'], [0.11, 'lsStampF', 0.1, 'out']]],
  tail: [[0.3, 'lsStampF', 0.15], [0.46, 'lsOff', 0.15], [0.58, 'lsLand', 0.12, 'in'], [0.8, 'lsSettle', 0.2], [0.98, 'lsHop', 0.17, 'out'], [1.45, 'lsOver', 0.46, 'lin'], [1.62, 'lsDown', 0.17, 'in'], [1.95, 'idle', 0.32, 'out']] });
reKeys('hoNotYou', { lead: [...reHoSteps('N', 0, 0.98), [1.09, 'nyStop', 0.11, 'out'], [1.22, 'nyStare', 0.12], [1.46, 'nyTurn', 0.23], [1.765, 'nyHold', 0.3, 'lin']],
  blows: [[[0, 'nyKick', 0.075, 'in'], [0.1, 'nyKickS', 0.09, 'out'], [0.24, 'nyKickF', 0.13]]], tail: [[0.44, 'nyDown', 0.19], [0.84, 'nyLook', 0.36], ...reHoSteps('H', 0.86, 1.59), [1.85, 'idle', 0.24, 'out']] });
reKeys('hoStop', { lead: [[0.36, 'fsCoil', 0.34], [0.62, 'fsRise', 0.22, 'out'], [1.05, 'fsUp', 0.42, 'out'], [1.8, 'fsOver', 0.74], [2.3, 'fsHang', 0.4], [2.46, 'fsShut', 0.09, 'in'], [2.68, 'fsTuck', 0.16]],
  blows: [[[-0.07, 'fsDrop', 0.15, 'in'], [0, 'fsHit', 0.07, 'lin'], [0.1, 'fsCrouch', 0.1, 'out'], [0.3, 'fsOverThem', 0.2], [0.66, 'fsOverThem', 0.3]]], tail: [[0.82, 'fsDip', 0.15], [1.02, 'fsBeat', 0.19, 'out'], [1.52, 'lsOver', 0.48, 'lin'], [1.72, 'lsDown', 0.19, 'in'], [2.05, 'idle', 0.32, 'out']] });
MOVES.hoStep.lagOff = MOVES.hoNotYou.lagOff = MOVES.hoCloak.lagOff = ['wu']; MOVES.hoStep.camTall = 176; MOVES.hoCloak.camTall = 150;

// how far round its head goes for each of them: never so far that one of its eyes is lost behind the beak. It looks up the field with its chin up, and down it with its chin on its chest
const reHoYawTo = (u, w) => (w ? clamp(18 - (w.y - u.y) * 0.5, 4, 25) : 0), reHoTip = (u, w) => (w ? clamp((w.y - u.y) * 0.022, -0.55, 0.6) : 0);
// the one it's watching strikes at it: will it be out of the way? (Only asked, never decided here: before the first blow only when it's certain; after that the engine has said it)
const reHoSees = (F, A, u) => { if (A.move.ult || A.move.pair || u.exposed > 0 || u.broken || u.hoDazed || u.watch !== A.actor || (typeof fxHelpless === 'function' && fxHelpless(u)) || F.living('hero').length < 2) return false; const k = A['ho' + u.id]; return k === undefined ? hoChance(F, u) >= 1 : k; };
// the dodge. The face stays exactly where it was, over whoever is striking. Everything under it has gone: the cloak swings away like a bell, a step to the side, so the blade goes through where the body stood; then it swings back under the head
function reHoDodge(v, p, t) {
  const u = v.u, F = View.F, A = F && F.act; let D = v.reHoDg; if (D && t < D.t0 - 0.02) D = v.reHoDg = null;
  if (A && A.actor.side === 'hero' && A.blows && u.watch === A.actor && reHoSees(F, A, u)) for (const b of A.blows) if ((b.tgt || A.target) === u && t >= b.L - 0.12 && t < b.L + 0.05 && (!D || b.L > D.L + 0.001) && hoStrikes(b) && !b.def.noEvade) D = v.reHoDg = D && t < D.L + 0.34 ? { t0: D.t0, L: b.L, n: D.n + 1, at: t } : { t0: b.L - 0.12, L: b.L, n: 0, at: b.L - 0.12, in: 0.1 };
  const s = v.hoDodge == null ? null : v.hoDodge + 0.04; if (s != null && t >= s && t < s + 0.1 && (!D || s > D.L + 0.12)) D = v.reHoDg = { t0: s - 0.03, L: s, n: 0, at: s - 0.03, in: 0.07 };
  if (!D || t > D.L + 1.1) return; const k = easeOut(clamp((t - D.t0) / (D.in || 0.1), 0, 1)) * (1 - smooth(clamp((t - D.L - 0.2) / 0.36, 0, 1))), z = t - D.L - 0.56, over = z > 0 ? 3.2 * Math.exp(-z * 7) * Math.sin(z * 15) : 0, again = D.n ? Math.exp(-(t - D.at) * 9) * Math.sin(Math.min(1, (t - D.at) / 0.1) * Math.PI / 2) : 0, side = D.n & 1 ? -1 : 1, lift = 5 * Math.sin(Math.PI * clamp((t - D.t0) / 0.12, 0, 1)) + 3 * Math.sin(Math.PI * clamp((t - D.L - 0.22) / 0.3, 0, 1));
  p.lean -= 10 * k; p.hx += 10 * k; p.hb = (p.hb || 0) - (31 + 5 * again) * k + over; p.drop += (3 + 2 * again) * k; p.hd -= (3 + 2 * again) * k; p.hem += 5 * k; p.tw = (p.tw || 0) + (0.34 + 0.3 * again) * side * k; p.ax -= 28 * k; p.bx -= 30 * k; p.ay -= lift * (k > 0 ? 1 : 0); p.by -= lift * 0.6 * (k > 0 ? 1 : 0);
}
// where its feet are as it walks: the steps come out of how far it has come, so a foot that's down stays where it is
ART.hushowl.state = function (v, p, t, a) {
  const u = v.u, mine = a && a.actor === u ? a : null, w = u.watch && !u.watch.down ? u.watch : null; v.shK = 1; if (mine) v.hoAct = t;
  if (p.wl > 0.01) {
    if (mine && mine.target) { const S = View.strikeAt(mine), B = mine.blows, home = mine.done || (B.length && t > B[B.length - 1].L), g = reHoGait[home ? 'H' : reHoGo[mine.id] || 'W'], n = g.n, b = clamp(home ? n * (1 - p.adv) : n * p.adv, 0, n); p.wk = b; p.sp = clamp(p.sp, 0, n); p.sl = (home ? -1 : 1) * Math.abs(S.x - u.x) / n; p.gc = g.c; p.gt = g.to; p.wl *= smooth(clamp(Math.min(b, n - b) * 7, 0, 1)); } else p.wl = 0;
  }
  if (!mine && !u.down && !p.hide) reHoDodge(v, p, t);
  if (!mine || u.down) return;
  // its face stays on the one it watches
  if (mine.id === 'hoNotYou') { if (mine.reHoYaw === undefined) { const S = View.strikeAt(mine); mine.reHoYaw = w && w !== mine.target ? clamp(26 - (w.y - S.y) * 0.9, -16, 31) : 26; } p.hy += (mine.reHoYaw + 6) * clamp(p.hl, 0, 1) - (mine.reHoYaw > 20 ? 30 : 0) * (p.lk || 0); }          // (no further round than that: both its eyes stay in sight. Afterward it turns to the one it hit: the other way, if that's where they are)
  else if (w && mine.id !== 'hoStop') p.hy += (reHoYawTo(u, w) - 24) * (1 - clamp(p.adv, 0, 1));
  if (mine.id === 'hoStop') v.shK = clamp(1 - (p.jy - 4) / 16, 0, 1);
  // its feet go to whoever they're meant for: lower on the one who fights in a crouch, and at the landings one on each shoulder
  const B = mine.blows, g = mine.target; if (!B.length || !g || mine.id === 'hoCloak') return; const td = View.dispTime ? View.dispTime(mine, t) : t, Z = B[B.length - 1].L, L0 = B[0].L, dn = reHoSquat(g), win = (a, b, c, d) => smooth(clamp((td - a) / (b - a), 0, 1)) * (1 - smooth(clamp((td - c) / (d - c), 0, 1)));
  if (mine.id === 'hoNotYou') { p.by += dn * 0.8 * win(L0 - 0.08, L0 - 0.01, L0 + 0.24, L0 + 0.4); return; }
  if (mine.id === 'hoStep' && B.length > 1) p.ay += dn * win(L0 - 0.08, L0 - 0.01, L0 + 0.12, L0 + 0.24);
  const w1 = mine.id === 'hoStop' ? win(Z - 0.09, Z - 0.01, Z + 0.015, Z + 0.09) : win(Z - 0.13, Z - 0.02, Z + 0.12, Z + 0.4); if (w1 <= 0 || p.jy < 8) return;
  const gv = View.of(g), gx = clamp(gv && gv.x != null ? gv.x : g.x, g.x - 7, g.x + 7), n = Math.round(dn * w1), s = v.flip ? 1 : -1, hx = s * (v.x - gx); v.lift += n; p.jy -= n; const y0 = g.y - v.y - reHoSh(g) - v.lift; p.ax = lerp(p.ax, hx + 9, w1); p.bx = lerp(p.bx, hx - 9, w1); p.fz = lerp(p.fz, 0.1, w1); p.tc = t >= Z - 0.03 && t < Z + REHO_GRIP[mine.id] && !mine.reHoOff ? 2 : lerp(p.tc, 1, w1); p.ay = lerp(p.ay, y0, w1); p.by = lerp(p.by, y0 + 1, w1);
};
// (the head stays exactly where it was; a weak blow still moves it: m makes up for how little of it the view lets through)
ART.hushowl.hurt = (h, p) => { const m = clamp(0.42 / Math.max(0.1, h && h.fl || 1), 1, 3); return { puff: p.puff + (0.8 - p.puff) * m, lean: p.lean - 7 * m, hx: p.hx + 7 * m, hd: p.hd - 2.4 * m, drop: p.drop + 2.5 * m, tw: (p.tw || 0) + 0.16 * m, hem: p.hem + 2 * m, glow: p.glow + (1.4 - p.glow) * m }; };
// standing by. The body breathes under a head that doesn't move. It shuts one eye, then the other. It puts a foot down somewhere better. And now and then the head goes over sideways, stops, and goes on, further than it should
ART.hushowl.idle = function (p, t, id, c) {
  const v = c && c.hoV, u = v && v.u, w = u && u.watch && !u.watch.down ? u.watch : null, q = Math.floor(t * 12) / 12 + id * 1.7, br = 0.5 + 0.5 * Math.sin(q * 1.9); p.drop += 1.7 * br; p.hd -= 1.7 * br; p.puff += 0.16 * (1 - br); p.lean += 0.7 * Math.sin(q * 0.8); p.hx -= 0.7 * Math.sin(q * 0.8);
  if (c && c.stance === 'dazed') { p.lean += 2.5 * Math.sin(q * 2.6); p.hr += 6 * Math.sin(q * 2.6 + 0.8); return; }
  const want = reHoYawTo(u || { y: 0 }, w); p.hp += reHoTip(u || { y: 0 }, w);
  if (v) {          // (the head eases to a new place; it never jumps)
    const dt = clamp(t - (v.hoT == null ? t : v.hoT), 0, 0.1); v.hoT = t; v.hoYaw = v.hoYaw == null ? want : v.hoYaw + (want - v.hoYaw) * (1 - Math.exp(-dt * 12)); p.hy = v.hoYaw;
    const s = t - (v.hoTurn || -9); if (s >= 0 && s < 0.8) { const k = smooth(s / 0.8); p.hy = v.hoFrom + (want + 360 - v.hoFrom) * k; v.hoYaw = want; p.hd -= 1.5 * Math.sin(Math.PI * k); p.glow += 0.6 * k; }
    const h = t - (v.hoHuff || -9), far = h > 0 ? castBump(h, 0.05, 1.7, 0.35, 0.4) : 0; if (far) { p.hy = lerp(p.hy, -58, far); p.hp -= 0.9 * far; p.lid = Math.max(p.lid, 0.45 * far); p.glow *= 1 - 0.6 * far; }          // (it wasn't really trying)
  }
  const T = (t + id * 3.7) % 13, on = c && c.aimed ? 0 : 1, tip = castBump(T, 6, 9.2, 0.3, 0.5) * 0.42 + castBump(T, 7.1, 9.0, 0.24, 0.4) * 0.58, ft = castBump(T, 4.5, 4.9, 0.3, 0.16) * on, set = castBump(T, 4.7, 5.6, 0.34, 0.5) * on;
  p.hr += 142 * tip * on; p.hd += 1.5 * tip * on; p.hx += 2 * tip * on; p.ax += 6 * set; p.ay -= 5 * ft; p.hem += 3 * ft; p.lean -= 1.5 * ft; p.hx += 1.5 * ft;
  p.la = Math.max(castBump(T, 3, 3.1, 0.07, 0.1), castBump(T, 11.3, 11.4, 0.07, 0.1)); p.lb = Math.max(castBump(T, 3.17, 3.3, 0.07, 0.12), castBump(T, 11.47, 11.6, 0.07, 0.12));
  if (c && c.aimed) { const me = w && typeof View !== 'undefined' && View.F && View.F.turn === w; p.glow += me ? 0.7 : 0; p.lean -= me ? 3 : 0; p.hx += me ? 3 : 0; p.drop -= me ? 1.5 : 0; p.puff = me ? 0 : p.puff; }          // (the one it's watching takes aim: it draws itself up, ready)
};
// ---------------------------------------------------------------- what comes with them
ART.hushowl.actFx = function (V, a, t, due, dir) {
  const K = reDo(V, a, t, due, dir), { av, u, T0 } = K, B = a.blows; if (!av || !B.length) return; const id = a.id, S = V.strikeAt(a), ty = a.target.y, tx = a.target.x, L = B[0].L, E = B[B.length - 1].L, snd = (k, T, n, o) => K.once(k, T, () => K.play(n, T, o));
  const lands = (i, amp, name, more) => K.hit(i, (b, x, y0, out) => { const g = b.tgt || a.target; K.play(name, b.L, out ? 0 : 1); if (out) { a.reHoOff = true; return; } K.jolt('j' + i, b.L, amp, { dir }); if (more) more(b, g.x, g.y, g); });
  // (g: whose feet it runs out behind. o.y: the floor there)
  const low = (key, T, x, y, R, h, o) => K.once('lo' + key, T, () => Fx.kind('reHoLow', Object.assign({ x, y, fy: y, R, h, dir, seed: (Math.round(T * 61) % 97) + 1, t0: T, life: 0.62, hitBehind: u }, o)));
  const front = (t0, t1) => { if (t > t0 && t < t1) av.ord = { t, y: ty - 1 }; }, fluff = (T, x, y, fy, o) => hoFluff(Object.assign({ x, y, fy, dir, t0: T }, o));
  // the toes over their shoulders while it stands on them: among the fighters, just in front of the one it's on
  const grip = (T, big) => K.once('gr', T - 0.03, () => { const g = a.target, F = V.F; (V.props = V.props || []).push({ F, t0: T - 0.03, t1: T + REHO_GRIP[id], y: () => ty + 0.5, draw: (q, n) => { const gv = V.of(g); if (F.act !== a || a.reHoOff || !gv || !av.p || av.p.jy < 6 || av.alpha === 0) return; const G = hoRig(av.p), l = av.lit || {}; sprDraw(q, reHoGrip(big), Math.round((reHoX(av, G.A.x) + reHoX(av, G.B.x)) / 2), Math.round(av.y + av.lift + (G.A.y + G.B.y) / 2 + 1), { shade: l.shade, rimL: l.rimL, rimR: l.rimR }); } }); });
  // one foot after the other: a soft pad on stone, and hardly any dust
  const walk = home => { const gt = home ? 'H' : reHoGo[id], g = reHoGait[gt], D = Math.abs(S.x - u.x) / g.n, B0 = home ? E : T0; for (const q of home ? MOVES[id].tail : MOVES[id].lead) { const m = /^reHo[WSNH](\d)a$/.exec(q[1]); if (!m) continue; const i = +m[1], T = B0 + q[0]; K.once((home ? 'sh' : 'so') + i, T, () => { K.play('reHoPadS', T, (home ? 0.7 : 1) * (gt === 'S' ? 1.3 : gt === 'N' ? 0.8 : 1)); low((home ? 'wh' : 'wo') + i, T, home ? S.x - dir * (D * i + g.c) : u.x + dir * (D * i + g.c), (home ? u.y : lerp(u.y, S.y, i / g.n)) + 2, gt === 'S' ? 17 : 13, gt === 'S' ? 4 : 3, { s0: 2, n: 4, life: 0.42, floor: true }); }); } };

  if (id === 'hoCloak') {
    walk(); front(L - 0.46, E + 1.05); snd('he', T0 + 1.24, 'hoRustle'); snd('op', T0 + 1.5, 'reHoDoorS'); snd('sw', L - 0.12, 'hoSweep');
    lands(0, 3.4, 'reHoShutS', (b, x, y, g) => { K.once('hem', b.L, T => Fx.kind('reHoHem', { x, y, R: 50, t0: T, life: 5, floor: true })); low('d', b.L, x, y + 2, 52, 7); fluff(b.L + 0.5, x, y - 24, y + 4, { n: 9, sp: 165, ring: true, black: 0.65, life: 3, hitBehind: u }); });
    snd('le', L + 0.54, 'hoRustle'); walk(true);
  }
  if (id === 'hoStep') {
    walk(); front(E - 0.25, E + 0.72); snd('cr', T0 + 1.02, 'reHoLegS'); snd('to', L - 0.14, 'reHoToesS'); snd('s0', L - 0.09, 'hoSweep');
    if (B.length > 1) lands(0, 2.6, 'reHoKickS', (b, x, y, g) => { K.brk('q', b.L, x + dir * 6, y + 2, 15, { n: 7, life: 4 }); low('d0', b.L, x + dir * 4, y + 2, 34, 5, { way: dir, s0: 6, life: 0.5, hitBehind: g }); fluff(b.L + 0.02, x + dir * 8, y - 40, y + 3, { n: 4, sp: 90, life: 2.6, hitBehind: g }); });
    const j = B.length - 1; grip(E, 0); snd('up', E - 0.3, 'hoOpen'); snd('s1', E - 0.1, 'hoSweep');
    lands(j, 4.6, 'reHoStampS', (b, x, y, g) => { K.brk('f', b.L, x, y + 2, 33, { n: 13, life: 5 }); low('d1', b.L + 0.02, x, y + 2, 122, 8, { s0: 66, floor: true }); fluff(b.L + 0.02, x, y - 12, y + 6, { n: 9, sp: 190, ring: true, black: 0.4, life: 2.8, hitBehind: g }); });
    snd('l1', E + 0.58, 'reHoPadS', 1.2); low('dl', E + 0.58, S.x + dir * 70, S.y + 2, 26, 4, { life: 0.45 }); snd('ho', E + 0.82, 'hoGlide'); snd('la', E + 1.6, 'reHoPadS', 1.2); low('dh', E + 1.6, u.x, u.y + 2, 26, 4, { life: 0.45 });
  }
  if (id === 'hoNotYou') {
    walk(); front(L - 0.12, E + 0.92); snd('st', T0 + 1.08, 'hoHoot'); snd('tw', T0 + 1.23, 'reHoWringS'); snd('sn', L - 0.1, 'reHoSnapS');
    lands(0, 4, 'reHoRakeS', (b, x, y, g) => { K.once('go', b.L, T => Fx.kind('reHoPivot', { x: S.x + dir, y: S.y + 1, dir, t0: T, life: 3, floor: true })); low('d', b.L, x + dir * 6, y + 2, 58, 6, { way: dir }); });
    snd('dn', L + 0.4, 'reHoPadS', 1); snd('lk', L + 0.46, 'hoTurn'); walk(true);
  }
  if (id === 'hoStop') { K.once('dn0', T0 + 0.9, T => Fx.kind('reHoDown', { v: av, x: S.x, y: S.y, t0: T, life: Math.max(0.1, L - T) }));
    const H0 = T0 + HO_HUSH[0], H1 = L - 0.3; front(L - 0.3, E + 1.3); snd('co', T0 + 0.08, 'hoRustle'); snd('hu', H0, 'hoOut'); low('up', T0 + 0.46, u.x, u.y + 2, 42, 6);
    K.once('dk', H0, T => { if (typeof sfkDark === 'function') sfkDark(T, L - T + 1.7, 0.44, { in: 0.6, out: 1.35, c: '#070512' }); Fx.kind('reHoShape', { v: av, x: u.x, y: u.y, t0: T, life: L - T + 0.02, floor: true }); const o = { x: tx, y: ty, w: 330, n: 15, own: 19, L, seed: 7, t0: T, life: L - T + 3.4 }; Fx.kind('reHoHang', Object.assign({ hitBehind: a.target }, o)); Fx.kind('reHoHang', Object.assign({ low: true, floor: true }, o)); });
    snd('ba', H1, 'hoBack'); snd('ti', T0 + 2.4, 'reHoLidS');
    lands(0, 7, 'reHoLandS'); grip(L, 1);
    // and then, on both sides of them, the feet get to the floor. The stones under them go down, and the wings press the dust out
    { const down = L + 0.1, td = V.dispTime ? V.dispTime(a, t) : t; if (B[0].grade && !u.down && td >= down) { const T = Math.max(L, t - (td - down)), X = S.x + dir * (HO_POSES.fsCrouch.px - 3); K.once('pr', T, () => { Fx.kind('reHoPress', { x: X, y: S.y, P: [[X + dir * 25, S.y + 2, 21], [X - dir * 24, S.y + 2, 22]], t0: T, life: 5, floor: true }); K.jolt('jp', T, 2.2, { dir }); low('pr', T, X, S.y + 1, 96, 9, { s0: 22, life: 0.75 }); }); } }
    K.once('op', L + 0.1, T => { const e = hoRig(HO_POSES.fsCrouch).eyes; if (B[0].grade !== 'clean') K.light(av.x + dir * e.x, ty - 13 + e.y, 46, [255, 180, 70], 0.34, T, 0.6); });
    if (B[0].grade === 'clean') { snd('dz', L + 0.06, 'hoDazzle'); K.once('dl', L + 0.06, T => K.light(av.x, ty - 66, 40, [255, 236, 200], 0.5, T, 0.24)); }
    snd('ho', E + 0.84, 'hoGlide'); low('do', E + 0.86, S.x + dir * 21, S.y + 2, 44, 6); snd('dn', E + 1.7, 'reHoPadS', 1.3); low('dh', E + 1.7, u.x, u.y + 2, 28, 4, { life: 0.45 });
  }
};
// Full Stop: both of them, and all that air between; then down, close, to where it stands over them
ART.hushowl.cineCam = function (V, a, t, c) {
  const s = t - a.t0, g = a.target, L = a.blows[0] && a.blows[0].L; if (!g || !L) return null; const lo = Math.min(g.x, a.actor.x), hi = Math.max(g.x, a.actor.x);
  if (a.id === 'hoStop') { if (s < 0.4) return null; const o = { from: 0.4, y: g.y, min: 1, stay: 0.75 }; if (s < 1.55) return sfkFrame(V, a, t, c, lo - 70, hi + 80, Object.assign(o, { z: 1.24, up: 92, ease: 4 })); if (t < L - 0.05) return sfkFrame(V, a, t, c, g.x - 150, g.x + 170, Object.assign(o, { z: 1.28, up: 92, ease: 3.4 })); if (t < L + 0.3) return sfkFrame(V, a, t, c, g.x - 120, g.x + 120, Object.assign(o, { z: 1.62, up: 66, ease: 16 })); return sfkFrame(V, a, t, c, g.x - 115, g.x + 115, Object.assign(o, { z: 1.85, up: 54, ease: 6 })); }
  return null;
};
ART.hushowl.glowOf = function (v, t, out) {
  const p = v.p; if (!p || p.glow < 0.1 || p.lid > 0.8) return; const G = hoRig(p), b = Math.min(1.8, p.glow) * (1 - p.lid) * (1 - 0.4 * Math.min(1, (p.la || 0) + (p.lb || 0))) * (v.alpha == null ? 1 : v.alpha); if (Math.cos(p.hy * D2R) > -0.1) out.push({ x: reHoX(v, G.eyes.x), y: v.y + v.lift + G.eyes.y, r: 18 + 8 * b, col: [255, 176, 60], a: 0.08 + 0.09 * b });
  const A = View.F && View.F.act, w = A && A.actor === v.u && A.id === 'hoStop' ? A.target : v.u.watch; if (w && !w.down && !v.u.down) { const V = View.of(w); if (V) out.push({ x: V.x, y: V.y - 18, r: 34, col: [255, 180, 70], a: 0.1 + 0.1 * b }); }
};
ART.hushowl.blurK = v => 1 - smooth(clamp((-(v.lift || 0) - 40) / 45, 0, 1));
Object.assign(SOUNDS, {
  // a big soft foot on stone, and the four claws after it
  reHoPadS(S, t, k = 1) { S.thump(t, { f0: 104, f1: 46, dur: 0.13, gain: 0.13 * k }); S.noise(t, 0.06, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.04 * k, attack: 0.004 }); for (let i = 0; i < 3; i++) S.burst(t + 0.022 + i * 0.014, { dur: 0.008, f: 2700 + 260 * i, q: 4, gain: 0.022 * k }); },
  reHoDoorS(S, t) { S.swish(t, { dur: 0.36, f0: 110, fp: 520, f1: 170, q: 0.7, gain: 0.2, peak: 0.55 }); S.noise(t + 0.06, 0.3, { filter: 'lowpass', f0: 700, f1: 220, gain: 0.08, attack: 0.1 }); for (let i = 0; i < 7; i++) S.noise(t + 0.05 + i * 0.03, 0.05, { filter: 'bandpass', f0: 1500 + 130 * i, f1: 1100, gain: 0.03, attack: 0.01 }); },
  reHoShutS(S, t, k = 1) { const g = k ? 1 : 0.55; S.thump(t, { f0: 128, f1: 34, dur: 0.36, gain: 0.5 * g }); S.noise(t, 0.14, { filter: 'lowpass', f0: 1500, f1: 220, gain: 0.3 * g, attack: 0.002 }); S.thump(t + 0.05, { f0: 90, f1: 40, dur: 0.24, gain: 0.2 * g }); S.noise(t + 0.09, 0.55, { filter: 'lowpass', f0: 420, f1: 120, gain: 0.08 * g, attack: 0.06 }); },
  reHoLegS(S, t) { S.scrape(t, { dur: 0.34, f0: 330, f1: 210, q: 6, gain: 0.05, flutter: 20 }); S.noise(t + 0.02, 0.24, { filter: 'bandpass', f0: 1900, f1: 1200, gain: 0.04, attack: 0.08 }); S.burst(t + 0.2, { dur: 0.02, f: 780, q: 5, gain: 0.06 }); },
  reHoToesS(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.022, { dur: 0.016, f: 1700 + 260 * i, q: 3, gain: 0.2 }); },
  reHoKickS(S, t, k = 1) { const g = k ? 1 : 0.55; S.thump(t, { f0: 176, f1: 50, dur: 0.2, gain: 0.42 * g }); S.burst(t, { dur: 0.05, f: 900, f1: 300, type: 'lowpass', gain: 0.24 * g }); S.scrape(t + 0.01, { dur: 0.16, f0: 2400, f1: 900, q: 1.6, gain: 0.09 * g, flutter: 46, peak: 0.2 }); S.noise(t + 0.03, 0.22, { filter: 'bandpass', f0: 1500, f1: 600, q: 0.7, gain: 0.07 * g }); S.thump(t + 0.82, { f0: 96, f1: 54, dur: 0.1, gain: 0.08 * g }); },
  reHoStampS(S, t, k = 1) { const g = k ? 1 : 0.55; S.thump(t, { f0: 132, f1: 32, dur: 0.42, gain: 0.54 * g }); S.burst(t, { dur: 0.04, f: 1500, q: 1.4, gain: 0.2 * g }); S.noise(t, 0.2, { filter: 'lowpass', f0: 1500, f1: 200, gain: 0.22 * g, attack: 0.002 }); S.debris(t + 0.05, 9, 0.4, 600, 2000, 0.045 * g); S.noise(t + 0.05, 0.4, { filter: 'lowpass', f0: 500, f1: 140, gain: 0.08 * g, attack: 0.05 }); },
  reHoWringS(S, t) { S.scrape(t, { dur: 0.42, f0: 180, f1: 420, q: 3.4, gain: 0.07, flutter: 18, peak: 0.8 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 1700, gain: 0.05, attack: 0.24 }); S.tone(t, 0.42, { type: 'triangle', f0: 66, f1: 98, gain: 0.05, attack: 0.2 }); },
  reHoSnapS(S, t) { S.swish(t, { dur: 0.17, f0: 200, fp: 1500, f1: 420, q: 0.8, gain: 0.22, peak: 0.75 }); for (let i = 0; i < 5; i++) S.burst(t + i * 0.014, { dur: 0.012, f: 800 + 170 * i, q: 2, gain: 0.05 }); },
  reHoRakeS(S, t, k = 1) { const g = k ? 1 : 0.55; S.thump(t, { f0: 160, f1: 42, dur: 0.26, gain: 0.46 * g }); for (let i = 0; i < 3; i++) S.scrape(t + i * 0.026, { dur: 0.2, f0: 3000 - 420 * i, f1: 900, q: 2.6, gain: 0.08 * g, flutter: 54, peak: 0.3 }); S.noise(t + 0.02, 0.24, { filter: 'lowpass', f0: 1300, f1: 260, gain: 0.16 * g, attack: 0.004 }); S.debris(t + 0.1, 7, 0.4, 900, 2600, 0.035 * g); },
  reHoLidS(S, t) { S.thump(t, { f0: 190, f1: 90, dur: 0.07, gain: 0.07 }); S.burst(t, { dur: 0.03, f: 620, q: 1.6, gain: 0.16 }); },
  // everything comes back at once
  reHoLandS(S, t, k = 1) { const g = k ? 1 : 0.55; S.thump(t, { f0: 118, f1: 24, dur: 0.7, gain: 0.66 * g }); S.thump(t + 0.045, { f0: 170, f1: 48, dur: 0.24, gain: 0.34 * g }); S.burst(t, { dur: 0.05, f: 1300, q: 1.1, gain: 0.3 * g }); S.noise(t, 0.34, { filter: 'lowpass', f0: 2200, f1: 170, gain: 0.3 * g, attack: 0.002 }); for (let i = 0; i < 6; i++) S.burst(t + 0.03 + i * 0.024, { dur: 0.02, f: 1100 + 230 * i, q: 3, gain: 0.09 * g * (1 - i * 0.12) }); S.debris(t + 0.08, 16, 0.7, 500, 2000, 0.06 * g); S.swish(t + 0.05, { dur: 0.5, f0: 240, fp: 620, f1: 160, q: 0.7, gain: 0.14 * g, peak: 0.3 }); S.noise(t + 0.2, 1.1, { filter: 'lowpass', f0: 360, f1: 110, gain: 0.08 * g, attack: 0.12 }); },
});
// its arrival: no puffs under two eyes that have nobody round them yet. The dust comes when its hem gets to the floor
ARRIVE.hushowl.cues = ARRIVE.hushowl.cues.map(c => (c[0] === 0.8 ? [0.8, () => Sfx.play('hoRustle')] : c)).concat([[1.2, (V, v, t) => Fx.kind('reHoLow', { x: v.u.x, y: v.u.y + 2, fy: v.u.y + 2, R: 34, h: 5, dir: 0, s0: 10, seed: 6, t0: t, life: 0.8, hitBehind: v.u })]]);
