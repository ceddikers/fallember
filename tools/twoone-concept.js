'use strict';
// THE TWO AS ONE, looks (plan 50, step 1). Both halves are built now (js/foes/shroud.js, js/foes/saint.js), so these are drawn with their own
// parts: his cloak, steel hand, five-piece sword and wing; her coat, hair, hands and moonblade. Near-black, with a few hard lights.
//  tfA · THE ECLIPSE: one person, his back half and her front half. Wing and crescent shut round them into one full moon.
//  tfB · BACK TO BACK: both of them, joined at the back in one cloak, hair wound together. Whoever faces you is the one you fight.
//  tfC · THE TWO WINGS: nobody's shape any more, half as tall again. One wing of night, one of moonblades, his sword in pieces round the head.
// Needs roadboss-kit.js, onewing-concept.js (owLook), saint-concept.js (snMoon, snMotes), and the two bosses.
const TF_PAL = Object.assign({}, SAK.pal, { w: '#05050b', x: '#0e0f1c', y: '#1f2238', z: '#434d7a', j: '#f58aa0', Q: '#fff3de', V: '#e0b46c' });
const TF_RAW = Object.assign({}, SHK.ramps, SAK.ramps, { hairK: SHK.ramps.hair, hair: SAK.ramps.hair, steel: SHK.ramps.steel });
const tfO = saiOff, tfM = saiMix, tfPts = (x, y) => P => P.map(([a, b]) => ({ x: x + a, y: y + b }));

// ---------------------------------------------------------------- both bodies in one picture: one is drawn, lifted off the raster, and laid down again
const TF_BOX = [-218, -262, 218, 40];
function tfLift(fn) {
  const b = prBegin, k = sprKeep; let L = null; prBegin = () => b(...TF_BOX); sprKeep = () => { const n = PR.SW * PR.h; L = { col: PR.col.slice(0, n), id: PR.id.slice(0, n), nr: PR.nr.slice(), w: PR.w, h: PR.h }; };
  try { fn(); } finally { prBegin = b; sprKeep = k; } return L;
}
function tfLay(L, dx, dy, flip, base, o = {}) {          // base: where its part numbers start, so the two never share one
  const SW = PR.SW, cx = -TF_BOX[0]; dx = Math.round(dx); dy = Math.round(dy);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const i = y * SW + x, c = L.col[i]; if (!c) continue; const X = (flip ? 2 * cx - x - 1 : x) + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) continue; if (o.cut && o.cut(X + PR.ox, Y + PR.oy)) continue;
    const j = Y * SW + X, id = L.id[i]; if (o.under && PR.col[j]) continue; PR.col[j] = c; if (id === SMEAR) PR.id[j] = SMEAR; else { const n = 1 + (id % 84) + base; PR.id[j] = n; PR.nr[n] = L.nr[id]; }
  }
}
// ---------------------------------------------------------------- shared parts
// his sword on its own: grip g, an degrees, sp the gaps
function tfSword(g, an, R, o = {}) {
  const at = castAt(g, an), pc = []; let P = at(8.4); for (let i = 0; i < 5; i++) { const b = an + (o.bd || 0) * Math.pow(i / 4, 1.3) + 0.8 * [0, 1, -0.8, 1.1, -1][i]; pc.push({ x: P.x, y: P.y, a: b }); P = castAt(P, b)(i < 4 ? SHR_STEP * (1 + (o.sp || 0)) : SHR_PL * 1.25); }
  shrSword0({ at, pc }, { ln: 5, wn: o.wn || 0, T: 0.3 }, R);
  if (o.moon) saiMoonPix(at(4), { r: o.moon, open: an, mt: 0.3, mq: 0.92 }, R.moon);          // (her moon for its guard)
}
const tfMoon = (c, r, open, mt, mq, R, o = {}) => saiMoonPix(c, Object.assign({ r, open, mt, mq }, o), o.dark ? R.moonD : R.moon);
// long hair: [direction, length, width, bend, sway, ramp] for each lock
const tfHair = (a, L) => { for (const [d, l, w, b, s, A] of L) saiLock(saiBlow(a, d, l, b, s, 10), w, A); };
// his cloak in rags, rose along the ends of it
function tfRag(A, B, W, n, deep, R, folds = [], ph = 0) { saiCloth(A.map(q => tfO(q, -1.6, 1)), B.map(q => tfO(q, 1.2, 1.4)), R.wine, [], { pts: n, deep: deep * 0.94, ph }); saiCloth(A, B, W, folds, { pts: n, deep, ph }); }
function tfLegs(G, R, fly) {
  for (const [A, W] of [[G.back, R.blackF], [G.front, R.black]]) {
    prPart(); prCap(A.H, A.K, 3.2, 2.3, W); prLine(tfO(A.H, 1.2, 2), tfO(A.K, 1, -2), W.h, true); prPart(); prCap(A.K, A.F, 2.4, 1.3, W); prLine(tfO(A.K, 1.4, 0), tfO(A.F, 0.9, -1), W === R.black ? R.bone.l : W.h, true);
    prPart(); prPoly([tfO(A.K, -2, 2), tfO(A.K, 1, -6.4), tfO(A.K, 3.2, 1)], R.nightF, 0.4); prLine(tfO(A.K, 1, -6.4), tfO(A.K, 3.2, 1), W === R.black ? R.bone.h : W.h, true); const t = fly ? [1.6, 7] : [6, 1.2]; prPart(); prCap(tfO(A.F, 0, 0.4), tfO(A.F, t[0], t[1]), 1.4, 0.5, W);
  }
}
function tfEye(p, c, d, n = 9) { prPart(); prNoRim(); for (let k = 1; k < n; k++) prDot(tfO(p, -k * 0.9, -k * 0.34), k < n * 0.45 ? c : d); }

// ---------------------------------------------------------------- A · the Eclipse
const TFA = { hip: 44, sh: 20, sw: 6, thigh: 21, shin: 21, arm: 13.4, headUp: 36, pal: TF_PAL, ramps: TF_RAW };
TFA.head = rbPad([
  '......yx332.....', '....yzyx4432....', '...yzzyx55443...', '..yzyzyx455443..', '..yzyyxSS54454..', '.yzyyxSSSSS444..', '.yzyxSSSSSSS44..', '.yzySSSSSSSSb4..',
  '.yzyeeeSSBbbb...', '.yy.jQsSbbBBb...', '..y.sSSSTSSb....', '..y.sSSSTTSS....', '....asSSSSS.....', '.....asSkKs.....', '......asSs......', '......asa.......']);
TFA.open = TFA.head.slice(); TFA.open[7] = '.yzySSSSSSSS44..'; TFA.open[8] = '.yzyeeeSSeee4...'; TFA.open[9] = '.yy.jQsSSiGs....'; TFA.open[10] = '..y.sSSSTSSS....';
owLook('tfA', 'The Eclipse', TFA, {
  idle: { ff: 8, fb: -6, lean: 0, tip: 6, rHx: -10, rHy: -42, lHx: 19, lHy: -47 },
  act: { air: 34, ff: 8, fb: -7, ffy: 15, lean: 2, tip: 4, hike: 1, rHx: -21, rHy: -60, lHx: 24, lHy: -71 },
}, { tall: 92, hitY: 38, hitX: 6, front: 8, mass: 1.6, face: { x: 2, y: -70 } }, (p, R, G, ch) => {
  castRamps(SHK); const fly = p.air > 18, k = fly ? 1 : 0, x = G.lean, y = G.hipY, f = tfPts(x * 0.6, y), o = (a, b) => rbOnHead(G, p.tip, a, b), n = o(2.6, 5), H = G.hand, L = G.handL;
  // the moon: her half light, his half night
  if (fly) { snMotes({ x: 0, y: y - 8 }, 46, 96, 78, 6); shrWing({ x: G.sR.x - 1, y: G.sR.y + 2 }, R, { a0: -128, a1: -262, bend: -30, R: 112, N: 15, p: 1.5, lo: 0, sky: 41, point: 0.44, bones: [0.03, 0.2, 0.39, 0.59] }, 1); tfMoon({ x: 10, y: y - 22 }, 72, 128, 0.2, 0.9, R); }
  else { const c = { x: 1, y: y - 18 }; shrWing(c, R, { a0: -98, a1: -278, bend: 18, R: 62, N: 15, p: 1.5, lo: 0, sky: 41, point: 0.2, bones: [0.1, 0.34, 0.58, 0.82] }, 1); tfMoon(c, 62, 168, 0.2, 0.9, R); }
  // the hair: his black and her white, wound together
  if (fly) tfHair(tfO(n, 0, 0), [[196, 78, 3.4, -42, 12, R.hairK], [178, 70, 3.2, -30, 12, R.hairF], [208, 66, 3.2, -30, 14, R.hairK], [190, 84, 3.4, -44, 15, R.hair], [202, 58, 2.4, -20, 16, R.hair]]);
  else tfHair(tfO(n, 0, 0), [[112, 60, 3.4, -10, 9, R.hairK], [122, 66, 3.4, -24, 9, R.hairF], [130, 56, 3, -30, 10, R.hairK], [118, 70, 3.2, -18, 10, R.hair], [104, 52, 2.4, -6, 10, R.hairK]]);
  // the train: his cloak behind, long and in rags
  tfRag(f([[-6, -14], [-13, 4], [-20 - k * 8, 22], [-38 - k * 20, 42 - k * 2]]), f([[2, -12], [0, 8], [-4 - k * 6, 26], [-10 - k * 14, 43 + k * 8]]), R.cloakF, 5, 0.26, R, [[0.3, 0.24, 0.2, 1, 2, 1.6], [0.6, 0.6, 0.1, 0.95, 2, 2], [0.82, 0.8, 0.3, 1, 0, 1.4]]);
  tfLegs(G, R, fly);
  // her coat: closed to the hip, one panel over the near leg, wine inside
  saiCloth(f([[-1, -6], [0, 8], [1 - k * 3, 22], [1 - k * 10, 36 + k * 2]]), f([[4.6, -6], [7, 8], [9 - k * 2, 22], [12 - k * 8, 35 + k * 4]]), R.blackF, [[0.5, 0.5, 0.1, 1, 2, 1.6], [0.95, 0.95, 0, 1, 3, 0.8]], { pts: 2, deep: 0.3 });
  saiCloth(f([[-5.6, -6], [-8, 8], [-11 - k * 4, 20], [-14 - k * 8, 34]]), f([[1.8, -6], [1, 8], [-1 - k * 4, 18], [-5 - k * 7, 29]]), R.black, [[0.82, 0.8, 0.05, 0.9, 3, 0.9], [0.5, 0.5, 0.2, 1, 2, 2]], { pts: 2, deep: 0.3, ph: 0.2 });
  const g = (a, b) => ({ x: x * 0.8 + a, y: y + b }); prPart(); prPoly([g(-6.6, -19), g(-2.6, -22), g(3, -22), g(6.6, -19), g(4.6, -10), g(3.4, -6), g(5, 0), g(-5.8, 0), g(-4.4, -6), g(-5.2, -10)], R.black, 0.5);
  prLine(g(1.8, -22), g(1.2, 0), R.bone.h, true); for (const q of [-19, -15.5, -12]) prDot(g(3, q), SAG.g); prLine(g(5.4, -18), g(3.8, -10), R.black.h, true); prPart(); prCap(g(-5, -5), g(4.4, -5), 1.1, 1.1, R.wine); prDot(g(1.2, -5), SHG.w);
  // the far arm is his: steel to the elbow, with the sword, her moon for its guard
  if (fly) { G.elL = tfO(G.sL, 11, -3); } else G.elL = tfO(tfM(G.sL, L, 0.5), -1, 7);
  tfSword(tfO(L, 1, 1), fly ? -34 : 17, R, { moon: 12, sp: fly ? 0.16 : 0 }); shrClaw(G, { fg: 4.2, fa: fly ? -14 : 30 }, R);
  // his cloak over the near shoulder, buckled, falling straight
  const s = (a, b) => tfO(G.sR, a, b);
  tfRag([s(-5, -2), s(-10 - k * 3, 12), s(-15 - k * 10, 30), s(-24 - k * 22, 52 - k * 12)], [s(4.4, -3), s(2, 10), s(-4 - k * 6, 28), s(-12 - k * 16, 54 - k * 4)], R.cloak, 3, 0.24, R, [[0.72, 0.72, 0.02, 0.9, 3, 0.9], [0.46, 0.46, 0.1, 1, 2, 2], [0.28, 0.2, 0.2, 1, 0, 1.2], [0.9, 0.9, 0.1, 1, 0, 1.2]]);
  prPart(); prPoly([s(-6, 2), s(-7, -3), s(-1.4, -5.4), s(4.6, -2.4), s(2.4, 2.4)], R.steel, 0.7); prLine(s(-6.6, -2.6), s(-1.4, -5), R.steel.h, true); prDot(s(-2, -1), SHG.w); prDot(s(-1, -1), SHG.r);
  // the near arm is hers: bare hand, gold at the wrist
  G.elR = fly ? tfO(G.sR, -12, 4) : G.elR; saiArm(G.sR, G.elR, H, 2.3, R.black, R); saiHand(H, fly ? -150 : 96, 0.05, R, fly ? -1 : 1);
  { const a = (u, v) => tfO(G.sR, u, v), b = (u, v) => tfO(G.sL, u, v); prPart(); prPoly([a(0, 0), a(0.4, -7.6), a(5.6, -3.4), b(-2, -3), b(1.4, -7.4), b(1, 0)], R.cloak, 0.5); prLine(a(0.4, -7.6), a(5.6, -3.4), R.cloak.h, true); prLine(b(-2, -3), b(1.4, -7.4), R.bone.l, true); }
  rbHead(G, fly ? TFA.open : TFA.head, ch, p.tip);
  if (!fly) { prPart(); prNoRim(); prLine(o(7, 9.4), o(13.4, 6.4), R.gold.l); } else tfEye(o(10.6, 9.6), SAG.c, SAG.d); tfEye(o(5, 9.6), SHG.w, SHG.d, fly ? 13 : 8);
  // locks in front: white before the face, black behind the ear
  saiLock([o(8, 1.6), o(11.6, 4), o(13.4, 8), o(13, 14), tfO(o(13.4, 20), -k * 5, 0)], 1.3, R.hair); saiLock([o(7.4, 1.6), o(4, 4), o(2.6, 9), o(2.4, 15), tfO(o(3.4, 24), -k * 8, 0)], 1.8, R.hairK); saiLock([o(7.6, 1.4), o(5.6, 3.4), o(4.6, 7)], 1, R.hair);
});

// ---------------------------------------------------------------- B · back to back
const TFB = Object.assign({}, SAK, { pal: TF_PAL, ramps: TF_RAW });
owLook('tfB', 'Back to back', TFB, { idle: {}, act: { air: 30 } }, { tall: 88, hitY: 36, hitX: 8, front: 14, mass: 1.6, face: { x: 10, y: -66 } }, (p, R, G, ch) => {
  const fly = p.air > 18, up = fly ? 32 : 0, k = fly ? 1 : 0, hers = Object.assign({}, SAI_POSES.idle, { mn: 0, T: 0 }, fly ? { ey: 1, ff: 9, fb: 0, ffy: 14, fby: -2, lean: 2, tip: 4, lHx: 20, lHy: -80, la: -60, rHx: 10, rHy: -34, ra: 70 } : { ff: 10, fb: 3, lean: 1, lHx: 21, lHy: -50, la: 0, rHx: 6, rHy: -32, ra: 92 });
  const his = Object.assign({}, SHR_POSES.idle, { T: 0 }, fly ? { eye: 2, ff: 8, fb: 2, ffy: 9, fby: -2, lean: 2, lHx: 21, lHy: -34, pa: 38, fa: 34, fg: 4, cl: -3 } : { ff: 10, fb: 4, lean: 1, lHx: 17, lHy: -34, pa: 22, fg: 4, fa: 40, cl: -3 });
  const A = tfLift(() => shrDraw(his, {})), B = tfLift(() => saiDraw(hers, {})); castRamps(SHK); castRamps(SAK); castRamps(TFB); R = TFB.R; prBegin(...TF_BOX);
  if (fly) { snMotes({ x: 0, y: -54 - up }, 46, 100, 78, 6); shrWing({ x: -8, y: -58 - up }, R, { a0: -100, a1: -236, bend: -30, R: 112, N: 15, p: 1.5, lo: 0, sky: 41, point: 0.44, bones: [0.03, 0.2, 0.39, 0.59] }, 1); tfMoon({ x: 8, y: -58 - up }, 74, 160, 0.2, 0.92, R); }
  else { const c = { x: 0, y: -60 }; shrWing(c, R, { a0: -98, a1: -278, bend: 18, R: 60, N: 15, p: 1.5, lo: 0, sky: 41, point: 0.2, bones: [0.1, 0.34, 0.58, 0.82] }, 1); tfMoon(c, 60, 176, 0.2, 0.9, R); }
  // one cloak for both, open at each side
  PR.cur = 50; const y = -38 - up; tfRag([{ x: -9, y: y - 14 }, { x: -13, y: y + 4 }, { x: -15 - k * 4, y: y + 20 }, { x: -24 - k * 8, y: y + 37 + k * 6 }], [{ x: 8, y: y - 14 }, { x: 10, y: y + 4 }, { x: 10 + k * 3, y: y + 20 }, { x: 16 + k * 6, y: y + 37 + k * 8 }], R.cloakF, 6, 0.24, R, [[0.5, 0.5, 0, 1, 0, 2], [0.3, 0.26, 0.1, 1, 2, 1.6], [0.7, 0.74, 0.1, 1, 2, 1.6]]);
  tfLay(A, -13, -up, true, 80, { cut: (X, Y) => X > (Y < -78 - up ? 4 : 0) }); tfLay(B, 12, -up, false, 165, { cut: (X, Y) => X < 1 });
  PR.cur = 66; tfHair({ x: -6, y: -78 - up }, [[70 + k * 14, 70, 3, 24, 8, R.hairK], [80 + k * 14, 60, 2.6, 18, 8, R.hairK]]); tfHair({ x: 8, y: -83 - up }, [[122 + k * 8, 74, 3, -36, 7, R.hairF], [112 + k * 6, 80, 3.2, -22, 7, R.hair]]); tfLay(A, -13, -up, true, 80, { cut: (X, Y) => X > -5 || Y > -66 - up }); tfLay(B, 12, -up, false, 165, { cut: (X, Y) => X < 8 || Y > -68 - up });
});

// ---------------------------------------------------------------- C · the Two Wings
const TFC = { hip: 56, sh: 23, sw: 7, thigh: 27, shin: 27, arm: 16, headUp: 38.5, pal: TF_PAL, ramps: TF_RAW };
TFC.head = rbPad([
  '......2332......', '....23444432....', '...2344554443...', '..234554455443..', '..23544SS54454..', '.23454SSSSS444..', '.2345SSSSSSS44..', '.234SSSSSSSSb4..',
  '.234eeeSSBbbb...', '.23.eeeSbbBBb...', '..2.sSSSTSSb....', '..2.sSSSTTSS....', '....asSSSSS.....', '.....asSkKs.....', '......asSs......', '......asa.......']);
TFC.open = TFC.head.slice(); TFC.open[7] = '.234SSSSSSSS44..'; TFC.open[8] = '.234eeeSSeee4...'; TFC.open[9] = '.23.jQsSSiGs....'; TFC.open[10] = '..2.sSSSTSSS....';
// the other wing: moonblades for feathers, from the shoulder S. each: [direction, length, which way it bends, how thick]
function tfBlades(S, L, R) { for (const [a, l, w, th, g0 = 122] of L) { const g = g0 * D2R, r = l / (2 * Math.sin(g)), u = th * 2 * Math.sin(g), C = Math.cos(g), mt = (1 - (1 - u) * (1 - u)) / (2 * C + 2 * (1 - u)), mq = 1 - u + mt, c = castAt(S, a)(l / 2, -w * r * C); tfMoon(c, r, a + w * 90, mt, mq, R); } }          // (an arc from the shoulder out; th: how thick, of its length; g: half the part of the circle that is missing)
owLook('tfC', 'The Two Wings', TFC, {
  idle: { air: 6, ff: 3, fb: -1, fby: 2, lean: 0, tip: 10, rHx: 6, rHy: -66, lHx: 31, lHy: -62 },
  act: { air: 26, ff: 3, fb: -2, fby: 3, lean: 0, tip: -4, rHx: -20, rHy: -96, lHx: 33, lHy: -92 },
}, { tall: 120, hitY: 50, hitX: 8, front: 12, mass: 1.8, face: { x: 2, y: -84 } }, (p, R, G, ch) => {
  castRamps(SHK); const fly = p.air > 18, k = fly ? 1 : 0, y = G.hipY, f = tfPts(0, y), o = (a, b) => rbOnHead(G, p.tip, a, b), n = o(2.6, 5), H = G.hand, L = G.handL, hc = o(7, 7);
  if (fly) snMotes({ x: 0, y: y - 8 }, 60, 120, 90, 6);
  // the wing of night, and the wing of moonblades
  shrWing({ x: G.sR.x - 1, y: G.sR.y + 2 }, R, fly ? { a0: -112, a1: -250, bend: -34, R: 122, N: 15, p: 1.5, lo: 0, sky: 41, point: 0.44, bones: [0.03, 0.2, 0.39, 0.59] } : { a0: -196, a1: -268, bend: 22, R: 92, N: 11, p: 1.4, lo: 0, sky: 41, point: 0.44, bones: [0.06, 0.3, 0.56] }, 1);
  tfBlades({ x: G.sL.x + 1, y: G.sL.y + 2 }, fly ? [[46, 74, -1, 0.13], [26, 94, -1, 0.125], [6, 112, -1, 0.12], [-15, 126, -1, 0.115], [-37, 134, -1, 0.11]] : [[126, 92, -1, 0.12], [114, 90, -1, 0.12], [102, 82, -1, 0.12]], R);
  // the sword, in its five pieces, round the head
  { const r = fly ? 30 : 24; for (let i = 0; i < 5; i++) { const a = -90 + (i - 2) * 46 - 4, q = { x: hc.x + Math.cos(a * D2R) * r, y: hc.y + Math.sin(a * D2R) * r }, at0 = castAt(q, a); const at = (u, v = 0) => at0(u * 0.86 - 2, v * 0.95); shrPiece(at, R, i === 2); } prPart(); prNoRim(); for (let i = 0; i < 60; i++) { const a = (-90 - 110 + i * 220 / 59) * D2R, q = { x: hc.x + Math.cos(a) * (r - 3), y: hc.y + Math.sin(a) * (r - 3) }; rbSpeck(q, i % 4 ? SHG.r : SHG.w, 0); } }
  // ivory hair and black, nearly as long as they are
  tfHair(n, fly ? [[128, 92, 3.8, -60, 12, R.hairK], [142, 98, 3.8, -64, 12, R.hairF], [112, 84, 3.4, -40, 10, R.hairK], [134, 104, 3.8, -60, 14, R.hair], [150, 78, 2.8, -64, 14, R.hair]] : [[108, 78, 3.8, -14, 8, R.hairK], [116, 84, 3.8, -22, 9, R.hairF], [124, 70, 3.2, -30, 9, R.hairK], [112, 90, 3.8, -18, 10, R.hair], [102, 66, 2.8, -6, 9, R.hair]]);
  // the train, then the legs: two long black points, one behind the other
  tfRag(f([[-6, -16], [-12, 8], [-17 - k * 8, 32], [-27 - k * 18, 60 + k * 2]]), f([[3, -14], [2, 10], [-1 - k * 4, 36], [-5 - k * 10, 66 + k * 2]]), R.cloakF, 5, 0.3, R, [[0.3, 0.24, 0.2, 1, 2, 1.6], [0.62, 0.6, 0.1, 0.95, 2, 2]]);
  tfLegs(G, R, true);
  saiCloth(f([[0, -6], [1, 14], [3, 34], [2 - k * 5, 58]]), f([[5, -6], [8, 14], [10, 34], [15 - k * 5, 54]]), R.blackF, [[0.5, 0.5, 0.1, 1, 2, 1.6], [0.95, 0.95, 0, 1, 3, 0.8]], { pts: 2, deep: 0.3 });
  saiCloth(f([[-6, -6], [-9, 12], [-12 - k * 4, 30], [-15 - k * 8, 52]]), f([[2, -6], [1, 12], [-1 - k * 3, 28], [-4 - k * 6, 46]]), R.black, [[0.82, 0.8, 0.05, 0.9, 3, 0.9], [0.5, 0.5, 0.2, 1, 2, 2]], { pts: 2, deep: 0.3, ph: 0.2 });
  const g = (a, b) => ({ x: a, y: y + b }); prPart(); prPoly([g(-7.4, -22), g(-3, -25), g(3.4, -25), g(7.4, -22), g(5, -12), g(3.4, -6), g(5, 0), g(-5.8, 0), g(-4.2, -6), g(-5.6, -12)], R.black, 0.5);
  prLine(g(1.8, -25), g(1.2, 0), R.bone.h, true); for (const q of [-21, -17, -13]) prDot(g(3, q), SAG.g); prLine(g(6, -20), g(4, -10), R.black.h, true); prPart(); prCap(g(-5, -5), g(4.4, -5), 1.1, 1.1, R.wine); prDot(g(1.2, -5), SHG.w);
  // his arm, steel, reaching for you
  G.elL = fly ? tfO(tfM(G.sL, L, 0.5), 0, 6) : tfO(tfM(G.sL, L, 0.5), -1, 8); shrClaw(G, { fg: 0.3, fa: fly ? -16 : 18 }, R);
  // both of hers: hands together at the heart; or let go, one to each side
  const s = (a, b) => tfO(G.sR, a, b);
  if (!fly) { const c = { x: 12, y: y - 13 }; saiArm(tfO(G.sL, 0, 2), tfO(G.sL, 7, 14), tfO(c, 1.4, 1), 2.1, R.blackF, R); saiHand(tfO(c, 1.4, 1), -72, 0, R, -1); }
  tfRag([s(-5, -2), s(-11 - k * 3, 14), s(-16 - k * 10, 36), s(-24 - k * 24, 66 - k * 12)], [s(4.4, -3), s(0, 12), s(-5 - k * 6, 34), s(-13 - k * 18, 70 - k * 4)], R.cloak, 3, 0.24, R, [[0.72, 0.72, 0.02, 0.9, 3, 0.9], [0.46, 0.46, 0.1, 1, 2, 2], [0.28, 0.2, 0.2, 1, 0, 1.2]]);
  prPart(); prPoly([s(-6.4, 2), s(-7.6, -3), s(-1.4, -6), s(5, -2.4), s(2.4, 2.6)], R.steel, 0.7); prLine(s(-7, -2.6), s(-1.4, -5.6), R.steel.h, true); prDot(s(-2, -1), SHG.w); prDot(s(-1, -1), SHG.r);
  if (!fly) { const c = { x: 12, y: y - 13 }; saiArm(G.sR, tfO(G.sR, 5, 16), c, 2.3, R.black, R); saiHand(c, -80, 0, R, 1); } else { G.elR = tfO(G.sR, -8, -12); saiArm(G.sR, G.elR, H, 2.3, R.black, R); saiHand(H, -104, 0.05, R, -1); }
  { const a = (u, v) => tfO(G.sR, u, v), b = (u, v) => tfO(G.sL, u, v); prPart(); prPoly([a(0, 0), a(0.4, -8.6), a(6, -3.4), b(-2, -3), b(1.4, -8.4), b(1, 0)], R.cloak, 0.5); prLine(a(0.4, -8.6), a(6, -3.4), R.cloak.h, true); prLine(b(-2, -3), b(1.4, -8.4), R.bone.l, true); }
  rbHead(G, fly ? TFC.open : TFC.head, ch, p.tip); if (!fly) { prPart(); prNoRim(); prLine(o(7, 9.4), o(13.4, 6.4), R.gold.l); } else { tfEye(o(10.6, 9.6), SAG.c, SAG.d); tfEye(o(5, 9.6), SHG.w, SHG.d, 14); }
  saiLock([o(8, 1.6), o(11.6, 4), o(13.4, 8), o(13, 14), tfO(o(13.8, 24), -k * 4, 0)], 1.3, R.hair); saiLock([o(7.4, 1.6), o(4, 4), o(2.6, 9), o(2.4, 15), tfO(o(3.8, 30), -k * 8, 0)], 1.8, R.hairK); saiLock([o(8, 1.4), o(4.8, 4), o(3.4, 9), o(3.6, 14)], 1.1, R.hair);
});
for (const C of [TFA, TFB, TFC]) castRamps(C);
