'use strict';
// ONE WING, round two (plan 47, step 1). The user on the first three: "they all look great but i was hoping a bit more.. of a
// cool/mysterious vibe. think like sephiroth, vincent, seymour, etc from final fantasy". So: five heads tall and slim, long
// hair, long clothes, very still, a face that gives nothing away. The mood only: none of their clothes, colours or poses.
// The sword and the wing are round one's (tools/onewing-concept.js, loaded first); the sword is longer, and when four of its
// pieces are in the wing their places are held by a line of starlight.
//  D · THE FALLEN PRINCE: black hair to the knees that ends in starlight, a long closed coat, plates on the sword shoulder.
//  E · THE SHROUDED MAN: a torn cloak with its collar up over his mouth, one eye showing, a steel hand.
//  F · THE SAINT: ivory hair, a thin broken crown, layered robes with floor-length sleeves; the sword hangs in the air by him.

const OW2_R = Object.assign({}, OW_R, {
  hair: ['#06060f', '#131629', '#2b3154', '#7f8dc0'], hairF: ['#030308', '#090a13', '#151727', '#2c3150'],
  coat: ['#05050b', '#0e0f19', '#1b1d2e', '#4b5374'], coatF: ['#030307', '#090a11', '#131420', '#282c42'],
  skin: ['#5d4a5c', '#a78e9c', '#dcc8c8', '#faefe6'], cloak: ['#0a0710', '#181122', '#2b1d38', '#56406a'], cloakF: ['#060409', '#100b17', '#1d1426', '#36263f'],
  ivory: ['#8a7480', '#c9b4b0', '#ecdfce', '#fffaf0'], ivoryF: ['#453a42', '#776866', '#a39488', '#cfc0ae'],
  robe: ['#080a18', '#12152b', '#22274a', '#545c8c'], robeF: ['#05060f', '#0b0d1c', '#161a33', '#30365a'],
  trim: ['#5a3c44', '#a4777a', '#e0b8a6', '#fff0d8'], wine: ['#23091c', '#4c1734', '#8a3355', '#d8788c'],
});
const OW2_PAL = { 1: '#05050b', 2: '#0e0f1c', 3: '#1f2238', 4: '#434d7a', 5: '#7f8dc0', a: '#5d4a5c', s: '#a78e9c', S: '#dcc8c8', T: '#faefe6', e: '#08060e', i: '#f58aa0', G: '#fff3de', k: '#8a5560', c: '#05050b', C: '#0e0f19', d: '#1b1d2e', D: '#4b5374' };
const OW2_IV = Object.assign({}, OW2_PAL, { 1: '#6a5664', 2: '#a08c92', 3: '#c9b4b0', 4: '#ecdfce', 5: '#fffaf0' });

// a lock of hair down P, w thick at the root, tapering to a point; ends: how much of its end is starlight
function owLock(P, w, R, ends = 0, seed = 1) {
  const n = P.length; prPart(); prChain(P, P.map((q, i) => Math.max(0.5, w * Math.pow(1 - i / (n - 0.5), 0.7) * (i < 2 ? 0.85 + i * 0.1 : 1))), R, 0.8);
  for (let i = 0; i < n - 1; i++) {          // one long light down it, and one dark parting
    const k = i / (n - 1), d = Math.atan2(P[i + 1].y - P[i].y, P[i + 1].x - P[i].x), nx = -Math.sin(d), ny = Math.cos(d), h = w * (1 - k) * 0.45;
    if ((i + seed) % 5 < 3) prLine({ x: P[i].x - nx * h, y: P[i].y - ny * h }, { x: P[i + 1].x - nx * h, y: P[i + 1].y - ny * h }, (i + seed) % 5 === 1 ? R.h : R.l, true);
    prLine({ x: P[i].x + nx * h * 0.6, y: P[i].y + ny * h * 0.6 }, { x: P[i + 1].x + nx * h * 0.6, y: P[i + 1].y + ny * h * 0.6 }, R.d, true);
    if (ends && k > 1 - ends) { const e = (k - 1 + ends) / ends; prLine(P[i], P[i + 1], e > 0.66 ? OWG.c : e > 0.33 ? OWG.r : OWG.d, true); if (e > 0.5) prLine({ x: P[i].x + nx * 0.7, y: P[i].y + ny * 0.7 }, { x: P[i + 1].x + nx * 0.7, y: P[i + 1].y + ny * 0.7 }, OWG.r, true); }
  }
}
// a long fall of hair from a: n locks side by side, each a little longer and later than the last
function owFall(a, dir, len, n, w, R, o = {}) {
  for (let j = n - 1; j >= 0; j--) { const m = 14, L = len * (1 - 0.13 * (j % 3) - 0.04 * j); owLock(rbCurve({ x: a.x - (o.dx === undefined ? 1.5 : o.dx) * j, y: a.y + 0.7 * j }, dir + (o.fan || 5) * j, m, L / (m - 1), o.droop === undefined ? 0.5 : o.droop, o.wave || 6, (o.ph || 0) + j * 0.7), w, R, o.ends || 0, j); }
}
// the sword with four of its pieces gone to the wing: their places kept by light, the last piece still out at the end
function owGhost(H, ang, R, o = {}) {
  const g = castAt(H, ang), B = o.butt || 9, L = o.L || 17, st = o.step || 19, W = o.W || 3;
  prPart(); prCap(g(-B), g(5), 1.1, 1.2, R.grip); prPart(); prPoly([g(4.4, -4.6), g(6.6, 0), g(4.4, 3.6)], R.steel, 0.4); prDot(g(-B), OWG.r);
  prPart(); prNoRim();
  for (let i = 0; i < 4; i++) { const at = castAt(g(8 + i * st), ang); prLine(at(0, -W), at(L - 3, -W), OWG.d); prLine(at(L - 3, -W), at(L, 0), OWG.r); prLine(at(0, W), at(L - 3, W), PK('#551d44')); prLine(at(L - 3, W), at(L, 0), OWG.d); }
  prLine(g(7), g(8 + 4 * st), OWG.r); for (let k = 8; k < 8 + 4 * st; k += 1) if (hash2(k, 3, 3) < 0.62) prDot(g(k), OWG.w);
  owPiece(castAt(g(8 + 4 * st), ang), L * 1.3, W * 1.1, R, 1, false, 2);
  return g(8 + 4 * st + L * 1.3);
}
const ow2At = (S, p, q) => ({ x: S.x + p, y: S.y + q });
// a long narrow leg in a tall boot, toes down in the air
function owLeg(L, W, B, R, fly) {
  prPart(); prCap(L.H, L.K, 3.1, 2.2, W); prPart(); prCap(L.K, L.F, 2.3, 1.4, B); prLine(rbOff(L.K, 1.3, 0), rbOff(L.F, 0.8, -2), B.h, true);
  prPart(); prPoly([rbOff(L.K, -2.2, 1.6), rbOff(L.K, 0.6, -3.6), rbOff(L.K, 3, 1)], R.steel, 0.5);
  const t = fly ? [1.6, 6.4] : [5.4, 1.2]; prPart(); prCap(rbOff(L.F, fly ? 0 : -1, 0.4), rbOff(L.F, t[0], t[1]), 1.5, 0.6, B); prDot(rbOff(L.F, t[0] - 1, t[1] - 0.8), R.steel.h);
}

// ---------------------------------------------------------------- D · the Fallen Prince
const OWD = { hip: 38, sh: 20, sw: 6.8, thigh: 18.6, shin: 18.6, arm: 12, headUp: 37, pal: OW2_PAL, ramps: OW2_R };
OWD.head = rbPad([
  '.....12221......',
  '...112344321....',
  '..12234543321...',
  '.122345443432...',
  '.123444434343...',
  '1234443SS34331..',
  '123443SSSS3431..',
  '12343SSSSSS331..',
  '1234eeeSSeee1...',
  '1233siGSSiGs....',
  '1233sSSSTSSS....',
  '.123sSSSTTSS....',
  '.1233sSSSSS.....',
  '..123asSkkS.....',
  '..123.asSS......',
  '......asaa......']);
owLook('owD', 'The Fallen Prince', OWD, {
  // perfectly still, chin down, looking at them from under his hair; the sword held low and forgotten
  idle: { ff: 6, fb: -6, lean: 0, tip: 4, rHx: -12, rHy: -34, lHx: 14, lHy: -37, wa: 15 },
  // at rest in the air: one knee up, one arm open, the blade of light laid out toward them
  act: { air: 36, ff: 8, fb: -5, ffy: 13, fby: 0, lean: 1, tip: 8, hike: 1, rHx: -19, rHy: -46, elR: [-9, 6], lHx: 18, lHy: -44, wa: 17 },
}, { tall: 78, hitY: 34, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -62 } }, (p, R, G, ch) => {
  const fly = p.air > 10, x = G.lean, y = G.hipY, S = { x: G.sR.x - 1, y: G.sR.y + 2 }, nape = rbOnHead(G, p.tip, 3, 8);
  if (fly) { owMotes(S, 46, 110, 130, 13); owWing(S, R, { a0: -78, a1: -214, bend: -34, p: 1.6, R: 108, N: 15, point: 0.4, sky: 31, LB: 54, WB: 4.2, bones: [0.03, 0.21, 0.4, 0.6] }); }
  // his hair: to his knees, straight, its ends going to starlight
  owFall(nape, fly ? 150 : 104, fly ? 62 : 54, 6, 3, R.hair, { fan: fly ? 6 : 3.4, droop: fly ? 0.3 : 0.35, wave: fly ? 11 : 4, ends: 0.34, dx: 1 });
  // the coat's back, to the ankle, lifting a little in a wind nobody else feels
  const tail = (o, W, b) => { const f = fly ? 1 : 0, P = [[-5.4, -2], [1, -2], [3, 9], [1, 21], [-2, 35 + f * 4], [-5, 31], [-8 - f * 3, 37 + f * 4], [-12 - f * 5, 31], [-17 - f * 8, 35], [-19 - f * 10, 28], [-25 - f * 12, 29 - f * 2], [-19 - f * 8, 18], [-11 - f * 3, 8]]; prPart(); prPoly(P.map(([a, c]) => ({ x: x * 0.2 + a - o, y: y + c + (c > 0 ? o : 0) })), W, b); };
  tail(1.6, R.wine, 0.4); tail(0, R.coatF, 0.7); prStrokes(R.coatF, 1.95, { len: 16, wid: 1, seed: 5, clump: 0.15 });
  owLeg(G.back, R.legF, R.boot, R, fly); owLeg(G.front, R.leg, R.boot, R, fly);
  // its front panel, falling open over the near leg, edged in pale steel
  { const f = fly ? 1 : 0, P = [[-5.8, -3], [5, -3], [6.4 + f, 6], [5 + f * 2, 18], [2 + f * 2, 25], [0, 20], [-3 - f * 2, 30], [-7 - f * 5, 24], [-11 - f * 8, 28], [-9 - f * 5, 12]].map(([a, c]) => ({ x: x * 0.2 + a, y: y + c })); prPart(); prPoly(P, R.coat, 0.85); prStrokes(R.coat, 1.8, { len: 15, wid: 1, seed: 8, clump: 0.14 }); for (let i = 1; i < 4; i++) prLine(P[i], P[i + 1], R.steel.h, true); prLine(P[3], P[4], R.wine.h, true); }
  const nearArm = () => { owArm(G.sR, G.elR, G.hand, 2.3, R.coat, R.coat, R.coat); for (const d of [-1.2, 0, 1.2]) { prPart(); prNoRim(); prCap(rbOff(G.hand, d, 1), rbOff(G.hand, d * 1.5 + (fly ? -2.4 : 0.4), fly ? 2.4 : 4.2), 0.7, 0.5, R.coat); } prPart(); prCap(rbMix(G.elR, G.hand, 0.55), rbMix(G.elR, G.hand, 0.8), 2, 1.8, R.steel); };
  // the body: narrow, closed to the throat, a line of small clasps and one pale seam
  prPart(); prPoly([[-7.6, -19], [-3, -22], [4, -22], [7.4, -19], [6, -10], [4.4, -4], [5.4, 0], [-5.8, 0], [-5, -5], [-6.6, -11]].map(([a, b]) => ({ x: x * (b < -8 ? 1 : 0.4) + a, y: y + b })), R.coat, 0.9); prStrokes(R.coat, 1.6, { len: 10, wid: 1, seed: 9, clump: 0.1 });
  prLine({ x: x + 2.6, y: y - 21 }, { x: x * 0.4 + 1.6, y: y - 1 }, R.steel.h, true); for (let k = 3; k < 19; k += 4) prDot({ x: x * 0.8 + 4, y: y - 21 + k }, OWG.c);
  prLine({ x: x - 5, y: y - 18 }, { x: x * 0.4 - 3.4, y: y - 5 }, R.coat.h, true);
  prPart(); prCap({ x: x * 0.3 - 5, y: y - 3 }, { x: x * 0.3 + 4.6, y: y - 3 }, 1.1, 1.1, R.steel); prDot({ x: x * 0.3 + 2, y: y - 3.6 }, OWG.w);
  nearArm();
  // a tall collar standing open behind the jaw
  prPart(); prPoly([rbOff(G.sR, -0.6, -1), rbOff(G.sR, 0.4, -8.6), rbOff(G.sR, 5, -3.6), rbOff(G.sL, -2, -2.6), rbOff(G.sL, 1.6, -6), rbOff(G.sL, 0.6, 0.4), rbOff(G.sR, 6, 2)], R.coat, 0.5); prLine(rbOff(G.sR, 0.4, -8.2), rbOff(G.sR, 5, -3.6), R.steel.h, true);
  rbHead(G, OWD.head, ch, p.tip);
  // two long locks from the parting, framing the face and lying on his chest
  { const L = rbOnHead(G, p.tip, 8.4, 3), M = rbOnHead(G, p.tip, 4, 8), N = rbOnHead(G, p.tip, 4.4, 14), A = rbOnHead(G, p.tip, 12, 6), B = rbOnHead(G, p.tip, 12.6, 12);
    owLock([L, rbOnHead(G, p.tip, 4, 4.4), rbOff(M, -1.4, 0), rbOff(N, -1.4, 0), rbOff(N, -0.8, 7), rbOff(N, 0.6, 14), rbOff(N, fly ? -3 : 0, 20)], 1.7, R.hair, 0.3, 2);
    owLock([L, rbOnHead(G, p.tip, 12, 4), rbOff(A, 1.4, 0), rbOff(B, 1, 0), rbOff(B, 1, 6), rbOff(B, fly ? -1 : 0, 12)], 1.1, R.hair, 0.3, 3); }
  // the sword arm: three long plates at the shoulder, like folded feathers
  owArm(G.sL, G.elL, G.handL, 2.2, R.coat, R.coat, R.coat); prPart(); prCap(rbMix(G.elL, G.handL, 0.3), rbMix(G.elL, G.handL, 0.85), 2.2, 1.9, R.steel); prLine(rbMix(G.elL, G.handL, 0.3), rbMix(G.elL, G.handL, 0.85), R.steel.h, true);
  for (const [a, l] of [[78, 13], [52, 12], [24, 10]]) { const q = castAt(rbOff(G.sL, -0.6, -0.6), a); prPart(); prPoly([q(0, -1.6), q(l * 0.5, -3), q(l, 0), q(l * 0.5, 2.2), q(0, 2)], R.steel, 0.6); prLine(q(1, -1.6), q(l * 0.5, -2.6), R.steel.h, true); prLine(q(l * 0.5, -2.6), q(l, 0), OWG.c, true); }
  if (fly) owGhost(G.handL, p.wa, R); else owSword(G.handL, p.wa, R, { step: 19.4, L: 17, W: 2.9, butt: 10, drift: 0.8, off: 0.4 });
  prPart(); prEll(G.handL, 1.9, 1.8, R.coat); prDot(rbOff(G.handL, 0, -0.8), R.coat.h);
  if (fly) owRoot(S, 3);
});

// ---------------------------------------------------------------- E · the Shrouded Man
const OWE = { hip: 37, sh: 20, sw: 7, thigh: 18, shin: 18.2, arm: 12.4, headUp: 36.4, pal: OW2_PAL, ramps: OW2_R };
OWE.head = rbPad([
  '....1..11.......',
  '..11212231......',
  '.122334332211...',
  '1223445443321...',
  '12344544344321..',
  '123444443443431.',
  '1234443S34434321',
  '123443SS34443432',
  '12344eeSS3443431',
  '.1233SiGS344432.',
  '.1234sSSS34432..',
  '..123sSSSS3431..',
  '..1233sSSSS32...',
  '...123asSSs.....',
  '....12.asa......',
  '................']);
owLook('owE', 'The Shrouded Man', OWE, {
  // wrapped in the cloak, side on, the sword held backhand behind him where they can only see the end of it
  idle: { ff: 6, fb: -5, lean: 1, tip: 6, rHx: -5, rHy: -32, lHx: 15, lHy: -38, wa: 170 },
  // the wing round him like the other half of the cloak; the steel hand out, open, asking for something
  act: { air: 30, ff: 5, fb: -7, ffy: 7, fby: 0, lean: 3, tip: 10, hike: 1, rHx: -13, rHy: -38, elR: [-8, 7], lHx: 21, lHy: -50, wa: 168 },
}, { tall: 76, hitY: 33, hitX: 7, front: 8, mass: 1.5, face: { x: 2, y: -60 } }, (p, R, G, ch) => {
  const fly = p.air > 10, x = G.lean, y = G.hipY, S = { x: G.sR.x - 1, y: G.sR.y + 2 }, nape = rbOnHead(G, p.tip, 2.6, 8);
  if (fly) { owMotes(S, 44, 110, 120, 17); owWing(S, R, { a0: -118, a1: -248, bend: -40, p: 1.5, R: 104, N: 15, point: 0.44, sky: 41, LB: 50, WB: 4.2, bones: [0.03, 0.2, 0.39, 0.59], len: v => lerp(0.95, 1, smooth(clamp(v / 0.2, 0, 1))) * (1 - 0.42 * Math.pow(v, 1.5)) }); }
  else owSword(G.handL, p.wa, R, { step: 19.4, L: 17, W: 2.9, butt: 8, drift: 0.8, off: 0.4 });
  owFall(nape, fly ? 168 : 112, fly ? 40 : 36, 6, 2.9, R.hair, { fan: fly ? 8 : 7, droop: 0.3, wave: 12, dx: 0.8, ph: 1 });
  const torn = (pts, W, b, sd, ang) => { prPart(); prPoly(pts, W, b); prStrokes(W, ang, { len: 17, wid: 1, seed: sd, clump: 0.16 }); };
  // the cloak's back half, long and in rags, dragging behind
  { const f = fly ? 1 : 0, P = [[-6, -20], [4, -20], [2, 8], [-2, 33], [-6, 27 + f * 4], [-9 - f * 3, 36], [-14 - f * 4, 28], [-20 - f * 6, 36 - f * 2], [-22 - f * 8, 25], [-30 - f * 12, 33 - f * 6], [-29 - f * 10, 22], [-38 - f * 16, 24 - f * 10], [-27 - f * 8, 9], [-15 - f * 4, -8]].map(([a, c]) => ({ x: x * 0.4 + a, y: y + c }));
    prPart(); prPoly(P.map((q, i) => rbOff(q, i > 2 ? -1.6 : 0, i > 2 ? 1.4 : 0)), R.wine, 0.4); torn(P, R.cloakF, 0.75, 4, 2.15); }
  owLeg(G.back, R.legF, R.boot, R, fly); owLeg(G.front, R.leg, R.boot, R, fly);
  // the body under it: dark, belts crossed
  prPart(); prPoly([[-7, -19], [7.4, -19], [5.6, -8], [6, 1], [-6, 1], [-6, -9]].map(([a, b]) => ({ x: x * 0.7 + a, y: y + b })), R.coat, 0.9); for (const [a, b] of [[-9, -3], [-4, 0]]) { prPart(); prCap({ x: x * 0.4 - 5, y: y + a }, { x: x * 0.4 + 5.6, y: y + b }, 1, 1, R.grip); prDot({ x: x * 0.4 + 2, y: y + lerp(a, b, 0.66) }, R.steel.h); prDot({ x: x * 0.4 + 3, y: y + lerp(a, b, 0.7) }, OWG.c); }
  // the steel hand: plated from the elbow, long fingers ending in points
  const claw = () => {
    const h = G.handL, d = fly ? -14 : 28; owArm(G.sL, G.elL, h, 2.3, R.coat, R.coat, R.steel);
    for (const [a, b, r] of [[0.1, 0.4, 2.9], [0.38, 0.66, 2.6], [0.62, 0.94, 2.3]]) { const A = rbMix(G.elL, h, a), B = rbMix(G.elL, h, b); prPart(); prCap(A, B, r, r * 0.85, R.steel); prLine(rbOff(A, 0, -r * 0.6), rbOff(B, 0, -r * 0.5), R.steel.h, true); }
    prPart(); prPoly([rbOff(G.elL, -2, -1.6), rbOff(G.elL, -6.4, -3.6), rbOff(G.elL, -1, 2)], R.steel, 0.5);
    if (fly) owGhost(h, -58, R, { butt: 8 });
    if (fly) for (const [a, l] of [[d + 20, 4], [d + 46, 4.6], [d + 72, 4.6], [d + 98, 4]]) { const q = castAt(h, a), z = castAt(q(l * 0.5), a + (a < d ? 14 : 30)); prPart(); prNoRim(); prChain([q(0.6), q(l * 0.5), z(l * 0.55)], [1.2, 1, 0.5], R.steel); prDot(z(l * 0.55), OWG.w); }
    else for (const [a, l] of [[14, 8], [36, 10], [58, 10], [80, 9], [128, 6]]) { const q = castAt(h, a), z = castAt(q(l * 0.5), a + 26); prPart(); prNoRim(); prChain([q(0.6), q(l * 0.5), z(l * 0.6)], [1.2, 1, 0.5], R.steel); prDot(q(l * 0.5), R.steel.h); prDot(z(l * 0.6), OWG.c); }
  };
  claw();
  // the front half, wrapped round him from the near shoulder across the chest
  { const f = fly ? 1 : 0, P = [[-9, -18], [-5, -23], [6, -22.6], [9, -17], [7.6, -10], [3, -6], [5 - f * 3, 4], [2 - f * 6, 14], [4 - f * 8, 21], [-1 - f * 6, 18], [-4 - f * 8, 28], [-8 - f * 6, 20], [-13 - f * 9, 29 - f * 4], [-14 - f * 6, 17], [-19 - f * 10, 20 - f * 8], [-14 - f * 4, 2]].map(([a, c]) => ({ x: x * (c < 0 ? 0.9 : 0.4) + a, y: y + c }));
    torn(P, R.cloak, 0.9, 11, (px, py) => py < y - 12 ? 2.6 : 1.85); for (let i = 4; i < 8; i++) prLine(P[i], P[i + 1], R.wine.h, true); for (const [a, b, c, d] of [[-5, -18, -9, 12], [0, -17, -4, 14], [4, -15, -1, 4]]) prLine({ x: x * 0.8 + a, y: y + b }, { x: x * 0.4 + c, y: y + d }, R.cloak.d, true); prLine(rbOff(P[0], 1, 1), rbOff(P[15], 1, 0), R.cloak.h, true); }
  if (fly) { const e = rbOff(G.elR, 0, 0); owArm(G.sR, e, G.hand, 2.2, R.cloak, R.coat, R.coat); }
  rbHead(G, OWE.head, ch, p.tip);
  // the collar: high, stiff, buckled shut across the nose, so only one eye is left
  { const o = (a, b) => rbOnHead(G, p.tip, a, b); prPart(); prPoly([o(1.4, 10), o(5, 11.6), o(10, 11.4), o(13, 9.6), o(14, 16), o(12, 21), o(3, 21), o(0.4, 16)], R.cloak, 0.8); prLine(o(1.4, 10.4), o(5, 11.8), R.cloak.h, true); prLine(o(5, 11.8), o(10, 11.6), R.cloak.h, true); prLine(o(10, 11.6), o(13, 10), R.cloak.h, true); prLine(o(10.6, 12), o(9.6, 20.6), R.cloak.l, true); prLine(o(4, 13.4), o(3.4, 20), R.cloak.d, true); prDot(o(9.8, 20), OWG.c); }
  { const E = rbOnHead(G, p.tip, 6.4, 9.4); prPart(); prNoRim(); prDot(E, OWG.w); prDot(rbOff(E, 1, 0), OWG.r); if (fly) for (let d = 1; d < 9; d++) prDot(rbOff(E, -d, -d * 0.45), d < 3 ? OWG.w : d < 6 ? OWG.r : OWG.d); }          // (the eye, and in the air the light it leaves behind it)
  owLock([rbOnHead(G, p.tip, 8, 3), rbOnHead(G, p.tip, 11, 6), rbOnHead(G, p.tip, 10.6, 11), rbOnHead(G, p.tip, 12, 17)], 1.7, R.hair, 0, 2); owLock([rbOnHead(G, p.tip, 5, 5), rbOnHead(G, p.tip, 2.6, 9), rbOnHead(G, p.tip, 3, 15), rbOnHead(G, p.tip, 1.4, 21), rbOnHead(G, p.tip, 2.2, 26)], 1.8, R.hair, 0, 4);
  if (fly) owRoot(S, 3);
});

// ---------------------------------------------------------------- F · the Saint
const OWF = { hip: 38, sh: 20, sw: 6.4, thigh: 18.6, shin: 18.6, arm: 12, headUp: 37, pal: OW2_IV, ramps: OW2_R };
OWF.head = rbPad([
  '.....2332.......',
  '...12345432.....',
  '..1234555432....',
  '.123455444543...',
  '.123454434454...',
  '1234543SS3453...',
  '123443SSSS343...',
  '12343SSSSSS43...',
  '1233SSSSSSSS2...',
  '1233eeeSSeee....',
  '.123siGSSiGs....',
  '.123asSSSTSS....',
  '.1233sSSSSS.....',
  '..123asSkkT.....',
  '..12..asSS......',
  '......asa.......']);
// the headdress: one thin crescent moon standing behind his head, and a pale band across his brow
function owMoon(G, tip, R) {
  const c = rbOnHead(G, tip, 4.6, 4), r = 15.5, k = { x: c.x + 4.2, y: c.y - 3.4 }, q = 13.6, [x0, y0, x1, y1] = prBox(c.x - 18, c.y - 18, c.x + 18, c.y + 18);
  prPart();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5 + PR.ox, Y = y + 0.5 + PR.oy, d = Math.hypot(X - c.x, Y - c.y), e = Math.hypot(X - k.x, Y - k.y); if (d > r || e < q) continue; prPut(y * PR.SW + x, R.trim, d > r - 1.1 ? 3 : e < q + 1 ? 2 : 1); }
}
function owBand(G, tip, R) { const o = (a, b) => rbOnHead(G, tip, a, b); prPart(); prNoRim(); prChain([o(1, 6), o(5, 5), o(9, 4.8), o(12.4, 6)], [0.5, 0.5, 0.5, 0.5], R.trim); prDot(o(8.6, 5.6), OWG.r); prDot(o(8.6, 6.6), OWG.w); }
owLook('owF', 'The Saint', OWF, {
  // one hand up as if he were about to bless them; the sword hangs by itself in a ring over it
  idle: { ff: 4, fb: -4, lean: -1, tip: 2, rHx: 3, rHy: -42, lHx: 20, lHy: -50, wa: -90 },
  act: { air: 30, ff: 3, fb: -3, ffy: 0, fby: 3, lean: -1, tip: 6, hike: 1, rHx: -19, rHy: -54, elR: [-9, 3], lHx: 20, lHy: -54, wa: -90 },
}, { tall: 80, hitY: 34, hitX: 6, front: 7, mass: 1.4, face: { x: 2, y: -62 } }, (p, R, G, ch) => {
  const fly = p.air > 10, x = G.lean, y = G.hipY, S = { x: G.sR.x - 1, y: G.sR.y + 2 }, nape = rbOnHead(G, p.tip, 2.6, 7), hem = fly ? 41 : 37;
  if (fly) { owMotes(S, 50, 110, 130, 21); owWing(S, R, { a0: -84, a1: -236, bend: -16, p: 1.4, R: 104, N: 17, point: 0.34, sky: 53, r0: 20, LB: 44, WB: 4, bones: [0.04, 0.25, 0.46, 0.67], len: v => 1 - 0.3 * Math.pow(v, 1.7) }); }
  owMoon(G, p.tip, R);
  owFall(nape, fly ? 146 : 104, fly ? 60 : 56, 6, 2.8, R.ivory, { fan: 3.6, droop: 0.35, wave: 5, dx: 1 });
  const sleeve = (s, e, h, W, In, far) => {          // a sleeve as long as he is, cut open, lined in wine
    const l = fly ? 30 : far ? 27 : 26, bk = fly ? 12 : 5, A = rbMix(e, h, 0.72);
    prPart(); prCap(s, e, 2.6, 3, W); prPart(); prPoly([rbOff(e, -1, -2.8), rbOff(h, -1, -2.6), rbOff(h, 0, 2), rbOff(h, -bk * 0.4, l * 0.6), rbOff(A, -bk, l), rbOff(A, -bk - 4, l - 5), rbOff(e, -bk - 3, l * 0.62), rbOff(e, -3, 3)], W, 0.7); prStrokes(W, 1.7, { len: 14, wid: 1, seed: far ? 3 : 7, clump: 0.14 });
    prLine(rbOff(h, 0, 2), rbOff(h, -bk * 0.4, l * 0.6), In.h, true); prLine(rbOff(h, -bk * 0.4, l * 0.6), rbOff(A, -bk, l), In.h, true); prLine(rbOff(h, -1, 2), rbOff(h, -bk * 0.4 - 1, l * 0.6), In.l, true); prLine(rbOff(h, -bk * 0.4 - 1, l * 0.6), rbOff(A, -bk - 1, l - 1), In.l, true);
    prPart(); prCap(rbOff(h, -1, 0), h, 1.4, 1.2, R.skin); for (const [a, l2] of far ? [[-78, 5], [-58, 5], [-38, 4.4], [8, 3]] : fly ? [[-165, 4.6], [175, 5], [150, 4.6], [110, 3]] : [[-20, 4], [0, 4.4], [20, 4]]) { const q = castAt(h, a); prPart(); prNoRim(); prCap(q(0.6), q(l2), 0.7, 0.5, R.skin); }
  };
  if (!fly) sleeve(G.sL, G.elL, G.handL, R.robeF, R.wine, true);
  // three robes, one over another, each a little shorter, each with its own pale hem, pooling behind him
  const robe = (o, W, up, hemC, b) => { const f = fly ? 1 : 0, P = [[-4.6, -5], [4.2, -5], [5, 7], [4.4 - o * 0.2, 20], [7 - o * 0.5 - f * 3, hem - up], [1 - f * 2, hem - up + 1.6 + f * 2], [-6 - f * 4, hem - up + 1 + f * 4], [-16 + o * 0.5 - f * 6, hem - up + 1.4 + f * 4], [-28 + o * 1.4 - f * 8, hem - up + 0.4 - f * 2], [-41 + o * 2.4 - f * 10, hem - up + (f ? -6 : 1)], [-24 + o - f * 6, 28 - up * 0.5 - f * 5], [-12 - f * 4, 15], [-6.4, 4]].map(([a, c]) => ({ x: x * 0.2 + a, y: y + c })); prPart(); prPoly(P, W, b); prStrokes(W, fly ? 1.95 : 1.8, { len: 17, wid: 1, seed: 5 + o, clump: 0.13 }); for (let i = 4; i < 9; i++) { prLine(P[i], P[i + 1], hemC.h, true); prLine(rbOff(P[i], 0, -1), rbOff(P[i + 1], 0, -1), hemC.l, true); } return P; };
  if (fly) for (const L of [G.back, G.front]) { prPart(); prCap(L.K, L.F, 1.6, 1.1, R.skin); prPart(); prCap(L.F, rbOff(L.F, 1.2, 5.6), 1.2, 0.5, R.skin); }
  robe(0, R.ivoryF, 0, R.trim, 0.5); robe(3, R.wine, 3.4, R.trim, 0.6); const O = robe(7, R.robe, 7.4, R.trim, 0.85);
  prLine({ x: x * 0.4 + 1.6, y: y - 4 }, { x: 3.4, y: y + hem - 13 }, R.trim.h, true); prLine({ x: x * 0.4 + 2.6, y: y - 4 }, { x: 3.6, y: y + hem - 12 }, R.robe.d, true);
  for (let i = 0; i < 16; i++) { const q = { x: -14 + 19 * hash2(i, 1, 61), y: y + 4 + (hem - 18) * hash2(i, 2, 61) }; prLine(q, q, hash2(i, 3, 61) < 0.4 ? OWG.c : R.robe.h, true); } void O;
  // the body: robes crossed at the throat, a wide sash, a cord with a star on it
  prPart(); prPoly([[-7, -18.6], [-3, -22], [3.6, -22], [7, -18.6], [5.4, -9], [4.6, -2], [-5, -2], [-5.6, -10]].map(([a, b]) => ({ x: x * 0.8 + a, y: y + b })), R.robe, 0.9); prStrokes(R.robe, 1.5, { len: 9, wid: 1, seed: 13, clump: 0.1 });
  prLine({ x: x - 4, y: y - 21 }, { x: x * 0.6 + 3.4, y: y - 9 }, R.trim.h, true); prLine({ x: x - 5, y: y - 21 }, { x: x * 0.6 + 2.4, y: y - 9 }, R.ivory.l, true); prLine({ x: x + 5, y: y - 21 }, { x: x * 0.6 + 1, y: y - 13 }, R.trim.h, true);
  prPart(); prPoly([[-5.4, -9], [5, -9], [4.8, -2], [-5.2, -2]].map(([a, b]) => ({ x: x * 0.5 + a, y: y + b })), R.wine, 0.7); for (const b of [-8.4, -2.8]) prLine({ x: x * 0.5 - 5, y: y + b }, { x: x * 0.5 + 4.8, y: y + b }, R.trim.l, true);
  { const c = { x: x * 0.5 + 1.6, y: y - 5 }; prPart(); prNoRim(); prCap(c, { x: c.x + 0.6, y: c.y + 17 }, 0.5, 0.5, R.trim); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) prDot(rbOff(c, a, b), a || b ? OWG.c : OWG.w); prDot({ x: c.x + 0.6, y: c.y + 18 }, OWG.w); }
  // the collar: two tall curved wings of stiff cloth behind the head
  for (const [s, w] of [[G.sL, 1], [G.sR, -1]]) { prPart(); prPoly([rbOff(s, -2 * w, 1), rbOff(s, 3 * w, -1), rbOff(s, 7 * w, -7), rbOff(s, 8.4 * w, -13), rbOff(s, 4 * w, -8), rbOff(s, -1 * w, -3.4)], R.robe, 0.6); prLine(rbOff(s, 3 * w, -1), rbOff(s, 7 * w, -7), R.trim.h, true); prLine(rbOff(s, 7 * w, -7), rbOff(s, 8.4 * w, -13), R.trim.h, true); }
  rbHead(G, OWF.head, ch, p.tip); owBand(G, p.tip, R);
  { const o = (a, b) => rbOnHead(G, p.tip, a, b), N = o(4, 15); owLock([o(8, 2), o(4.4, 5), o(3.2, 10), N, rbOff(N, -0.6, 8), rbOff(N, 0.6, 16), rbOff(N, -1, 23)], 1.6, R.ivory, 0, 2); const B = o(12.6, 12); owLock([o(9, 2.4), o(12, 5), o(12.6, 9), B, rbOff(B, 0, 8), rbOff(B, -1, 15)], 1.2, R.ivory, 0, 3); }
  if (fly) sleeve(G.sL, G.elL, G.handL, R.robeF, R.wine, true);
  sleeve(G.sR, G.elR, G.hand, R.robe, R.wine, false);
  // the sword, hanging by itself: on foot five pieces in a slow arc over his hand; in the air only the last, upright
  if (!fly) { const c = { x: G.handL.x + 12, y: G.handL.y - 29 }; for (let i = 0; i < 5; i++) { const a = -214 + i * 57, at0 = castAt(c, a)(18), at = castAt(at0, a + 97); owPiece((k, w) => at(k - 8, w), 17, 2.9, R, 1, false, i === 4 ? 2 : 1); } for (let t = -228; t < 40; t += 4) { const q = castAt(c, t)(18); rbSpeck(q, hash2(t + 300, 1, 1) < 0.4 ? OWG.w : OWG.d); } for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) rbSpeck(rbOff(c, a, b), Math.abs(a) + Math.abs(b) > 1 ? OWG.r : OWG.w); }
  else { const c = rbOff(G.handL, 2, -10), at = castAt(c, -90); owPiece(at, 24, 3.6, R, 1, false, 2); for (let k = -6; k < 0; k++) rbSpeck(at(k), OWG.c); owRoot(S, 3); }
});
