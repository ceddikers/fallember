'use strict';
// Three looks for THE INK MASTER (plan 44 section 2; area 1 act 2's road), for the user to pick from before any animating.
// All three: a brush as tall as she is, its head soaked black; a dark body, paper-cream lights, and one accent, the
// vermilion seal block on a cord at her hip.
//  A · THE ROAD PAINTER: sleeves tied back with a cream cord, ink up to her elbows, scrolls and a straw hat on her back,
//      a messy topknot, baggy trousers tied at the shin. Idle: one thumb up at the party, measuring them.
//  B · THE COURT PAINTER: long layered robe, one sleeve off for the painting arm, mountains painted round the hem, hair
//      coiled high with two small brushes through it, red at the corners of her eyes. Never a drop on her.
//  C · THE INK CHILD: small, an oversized paper-grey coat with ink handprints wiped on it, uneven hair, a big ink jar
//      roped on her back like a pack.

const IM_INK = ['#07080f', '#11131f', '#20253a', '#4a5474'];
const IM_R = {
  ink: IM_INK, skin: ['#5a3428', '#9a6446', '#c88c62', '#e8b888'], pale: ['#8a6a68', '#c8a8a0', '#e8d0c4', '#fbeee2'],
  coat: ['#0a0e18', '#161d2e', '#25304a', '#3e4e70'], coatF: ['#070a12', '#0f1522', '#1a2338', '#2b3854'],
  leg: ['#12131a', '#23252f', '#383b48', '#565a6a'], legF: ['#0b0c11', '#181a22', '#282a35', '#3c404e'],
  robe: ['#0a0810', '#17131f', '#282233', '#443a52'], robeF: ['#060509', '#100d16', '#1c1825', '#2e2738'],
  paper: ['#6e6250', '#a89a80', '#d2c6aa', '#f0e8d2'], paperF: ['#4e4638', '#7c705c', '#a0947a', '#c4b89c'],
  straw: ['#4a3414', '#86622a', '#b88e44', '#e2bf74'], wood: ['#1c0e0a', '#38201a', '#5c382a', '#86583e'],
  seal: ['#5a0c08', '#a81c10', '#e03c20', '#ff8058'], jar: ['#1c1014', '#4a2a26', '#7a463a', '#b87e60'],
  grey: ['#4c4a48', '#84807a', '#b2ada2', '#dcd8cc'], greyF: ['#34322f', '#5c5953', '#7e7a71', '#a09b8f'],
};
const IM_PAL = { 1: '#07080f', 2: '#141826', 3: '#252d44', 4: '#435070', 5: '#7886a6', a: '#5a3428', s: '#9a6446', S: '#d09a6e', T: '#ecc094', e: '#0a0608', i: '#e03c20', k: '#141826',
  c: '#0a0e18', C: '#161d2e', d: '#25304a', D: '#3e4e70', w: '#a89a80', W: '#ece2ca', b: '#38201a', B: '#5c382a', r: '#c82c18' };
const IM_PALE = Object.assign({}, IM_PAL, { a: '#8a6a68', s: '#c8a8a0', S: '#eed8cc', T: '#fbeee2', 3: '#231f30', 4: '#3e3850', 5: '#7a7290', c: '#0a0810', C: '#17131f', d: '#282233', D: '#443a52' });
const IM_KID = Object.assign({}, IM_PAL, { c: '#4c4a48', C: '#84807a', d: '#b2ada2', D: '#dcd8cc', S: '#e0aa80', T: '#f4cca4', 4: '#3c4866', 5: '#5c6a8c' });

// ---------------------------------------------------------------- the brush, the seal, the ink
// the great brush: the hand at H, the shaft running f ahead of it and b behind at ang; a vermilion band, a horn collar, and
// a fat head of hair, cream at the root and soaked black to a point that bends (bend, + toward the floor side)
function imBrush(H, ang, R, f, b, bend = 0, big = 1) {
  const at = castAt(H, ang);
  prPart(); prCap(at(-b), at(f), 1.1, 1.2, R.wood);
  for (let k = -b + 5; k < f - 4; k += 8) { prDot(at(k, -0.6), R.wood.h); prDot(at(k + 1, -0.6), R.wood.l); }          // (bamboo joints catching the light)
  prPart(); prCap(at(-b - 1), at(-b + 0.6), 1.4, 1.2, R.paper); prPart(); prNoRim(); prChain([at(-b - 1.6), at(-b - 3.6, 1)], [0.6, 0.5], R.paper);
  // the hair: ellipse-ish, drawn strand by strand along its length
  const L = 18 * big, ux = Math.cos(ang * D2R), uy = Math.sin(ang * D2R), T = at(f + L), B0 = at(f);
  prPart();
  const [x0, y0, x1, y1] = prBox(Math.min(B0.x, T.x) - 14, Math.min(B0.y, T.y) - 14, Math.max(B0.x, T.x) + 14, Math.max(B0.y, T.y) + 14);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x + 0.5 + PR.ox - B0.x, dy = y + 0.5 + PR.oy - B0.y, k = (dx * ux + dy * uy) / L, w0 = -uy * dx + ux * dy;
    if (k < 0 || k > 1) continue;
    const w = w0 - bend * k * k * k, hw = (k < 0.4 ? lerp(2, 5, Math.sin(k / 0.4 * Math.PI / 2)) : 5 * Math.pow(Math.max(0, 1 - (k - 0.4) / 0.6), 0.6)) * big;
    if (Math.abs(w) > hw + 0.15) continue;
    const i = y * PR.SW + x, s = Math.floor(w + 20), wet = 0.26 + 0.22 * hash2(s, 3, 5), lit = -w / hw;          // (each strand soaked to its own height)
    if (k < wet) prPut(i, R.paper, lit > 0.3 ? 3 : lit > -0.4 ? 2 : 1);
    else prPut(i, R.ink, lit > 0.45 && k < 0.8 && hash2(s, Math.floor(k * 5), 9) < 0.75 ? 3 : lit > 0.1 ? 2 : hash2(s, 1, 7) < 0.5 ? 1 : 0);
  }
  prPart(); prCap(at(f - 3), at(f + 0.6), 1.9, 2.3, R.ink); prLine(at(f - 0.4, -2), at(f - 0.4, 2), R.paper.l, true); prDot(at(f - 2, -0.8), R.ink.h);
  return { tip: { x: T.x - uy * bend, y: T.y + ux * bend }, root: B0 };
}
// drops off the brush's tip, falling straight down
function imDrip(t, R, n = 3) { for (let i = 0; i < n; i++) { const y = t.y + 3 + i * 6; if (y > -1) break; rbSpeck({ x: t.x + (i % 2), y }, R.ink.m); rbSpeck({ x: t.x + (i % 2), y: y - 1 }, R.ink.l); } }
// the seal: a little vermilion block with a pale carved face, on a cord from the belt
function imSeal(a, R, dx = 0) {
  prPart(); prNoRim(); prCap(a, { x: a.x + dx, y: a.y + 4 }, 0.5, 0.5, R.paper);
  const c = { x: a.x + dx, y: a.y + 4 };
  prPart(); prPoly([{ x: c.x - 2, y: c.y }, { x: c.x + 2, y: c.y }, { x: c.x + 2, y: c.y + 5 }, { x: c.x - 2, y: c.y + 5 }], R.seal, 0.3);
  prLine({ x: c.x - 2, y: c.y }, { x: c.x + 1.9, y: c.y }, R.seal.h, true); prDot({ x: c.x - 1, y: c.y + 2.5 }, R.seal.h); prDot({ x: c.x + 0.8, y: c.y + 3.5 }, R.seal.d);
  prLine({ x: c.x - 2, y: c.y + 4.2 }, { x: c.x + 1.9, y: c.y + 4.2 }, R.paper.h, true);
}
// a brush stroke hung in the air: wet and solid where the brush is now (along 1), each bristle running dry at its own
// length behind it, a blue shine along the wet edge, drops flung off the outside
function imStroke(c, r0, r1, a0, a1, R, seed = 1, sq = 1) {
  rbArc(c, r0, r1, a0, a1, (r, k, x, y) => {
    const br = Math.floor(r * (r1 - r0)), dry = 0.08 + 0.62 * hash2(br, seed, 11), start = 0.04 + 0.1 * hash2(br, seed, 12);
    if (k < start) return 0;
    if (k < dry && hash2(br, Math.floor(k * 26), seed + 2) < 0.75 - k) return 0;
    if ((br === 0 || br >= r1 - r0 - 1) && hash2(Math.floor(k * 40), br, seed + 4) < 0.35) return 0;
    return r > 0.62 && r < 0.8 && k > 0.35 && hash2(br, Math.floor(k * 18), seed + 5) < 0.7 ? R.ink.h : hash2(br, 4, seed) < 0.3 ? R.ink.l : hash2(br, 5, seed) < 0.5 ? R.ink.m : R.ink.d;
  }, sq);
  for (let i = 0; i < 16; i++) {
    const k = 0.25 + 0.75 * hash2(i, seed, 21), a = lerp(a0, a1, k) * D2R, r = r1 + 2 + 11 * hash2(i, seed, 22) * k;
    const p = { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r * sq };
    if (p.y < -1) rbSpeck(p, hash2(i, seed, 23) < 0.3 ? R.ink.l : R.ink.d, hash2(i, seed, 24) < 0.3 ? 1 : 0);
  }
}

// ---------------------------------------------------------------- A · the Road Painter
const IMA = { hip: 15.8, sh: 11, thigh: 6.8, shin: 7, headUp: 28.4, pal: IM_PAL, ramps: IM_R };
IMA.head = rbPad([
  '...1...11.......',
  '..121.1231.1....',
  '...1212343121...',
  '....12344321....',
  '.....1wWw1......',
  '...111333311....',
  '..1233444332....',
  '.123344554333...',
  '.1234455444431..',
  '123443S43SS4331.',
  '12343SSS3SSS31..',
  '1233sSeSSSSeS1..',
  '.123sSeSSSSeS...',
  '.12.asTSSSTkk...',
  '..1..asSSSSk....',
  '......aasa......']);
IMA.torso = rbPad([
  '......aSSa......',
  '....cCWSTWDc....',
  '...cCdDWWdDDc...',
  '..cCdDWddWDDdc..',
  '..cCdWDddDWDdc..',
  '..cCWDDcdDDWdc..',
  '...cWdDcdDDWc...',
  '...cCdDcdDDdc...',
  '...cCdDcdDdc....',
  '....cCdcDDdc....',
  '....cCdcDDc.....',
  '....bBBBBBBb....',
  '....wWwWwWwb....',
  '...cCdDcdDdc....',
  '...cCdDcdDDdc...',
  '..cCdDDccDDDdc..']);
rbLook('imA', 'The Road Painter', IMA, {
  // the brush stood up beside her, her weight on it; the far arm straight out, thumb up, one eye on the party
  idle: { ff: 6, fb: -5, lean: -1, tip: -4, rEx: -8, rEy: -21, rHx: -10, rHy: -25, wa: -88, lEx: 8, lEy: -26, lHx: 16, lHy: -31 },
  // Broad Stroke: run in, foot planted, the whole brush swung up through them
  act: { ff: 14, fb: -12, drop: 5, lean: 6, tip: -4, rEx: 4, rEy: -26, rHx: 13, rHy: -29, wa: -34, lEx: 8, lEy: -20, lHx: 8, lHy: -25 },
}, { tall: 52 }, (p, R, G, ch) => {
  const act = p.drop > 3, sx = G.sR.x, sy = G.sR.y;
  // on her back: the straw hat hung by its cord, and three scrolls tied slantwise under it
  for (const [i, o] of [[0, -4], [1, 0], [2, 4]]) {
    const a = { x: sx - 12 + o * 0.4, y: sy + 11 + o * 0.9 }, b = { x: sx + 5 + o * 0.4, y: sy - 9 + o * 0.9 - (i === 1 ? 3 : 0) };
    prPart(); prCap(a, b, 2, 2, i === 1 ? R.paper : R.paperF); prPart(); prCap(a, rbMix(a, b, 0.05), 1.3, 1.3, R.wood); prPart(); prCap(rbMix(a, b, 0.97), b, 1.3, 1.1, i === 1 ? R.seal : R.wood);
  }
  { // (seen side on: a wide shallow cone, the rim's line against her back, the point out behind)
    const a = act ? -12 : 14, u = castAt({ x: sx - 4, y: sy + 5 }, 90 + a), rim0 = u(-16), rim1 = u(14), top = u(-1, 7.5);
    prPart(); prPoly([rim0, u(-2.4, 7.4), u(0.4, 7.4), rim1, u(6, -1.4), u(-8, -1.4)], R.straw, 0.5);
    for (let i = -14; i <= 12; i += 2) prLine(top, u(i, 0), i % 4 === 1 || i % 4 === -3 ? R.straw.d : R.straw.l, true);
    for (const k of [0.45, 0.75]) prLine(rbMix(top, rim0, k), rbMix(top, rim1, k), R.straw.m, true);
    prLine(rim0, rim1, R.straw.h, true); prDot(top, R.straw.h); }
  const brush = () => imBrush(G.hand, p.wa, R, act ? 19 : 18, act ? 21 : 22, act ? 5 : 1.5);
  // the far arm: a short tied sleeve, bare, then black with ink from the elbow to the thumb
  const arm = (s, e, h, far) => {
    prPart(); prCap(s, rbMix(s, e, 0.6), 2.4, 2.3, far ? R.coatF : R.coat); prPart(); prCap(rbMix(s, e, 0.6), e, 1.5, 1.4, R.skin);
    prPart(); prCap(e, h, 1.4, 1.3, R.ink); prDot(rbMix(e, h, 0.2), R.skin.m); prPart(); prEll(h, 1.7, 1.5, R.ink); prDot(rbOff(h, -0.6, -0.8), R.ink.h);
  };
  if (!act) { arm(G.sL, G.elL, G.handL, true); prPart(); prCap(G.handL, rbOff(G.handL, 0.4, -3.4), 0.9, 0.7, R.ink); prDot(rbOff(G.handL, 0, -3.6), R.ink.h); }
  // baggy trousers, full at the knee and tied in with cream cord at the shin; bare ankles, straw sandals
  for (const [L, W, f] of [[G.back, R.legF, 1], [G.front, R.leg, 0]]) {
    const m = rbMix(L.K, L.F, 0.55);
    prPart(); prCap(L.F, m, 1.1, 1.2, R.skin); prPart(); prCap(rbOff(L.F, -1, 1), rbOff(L.F, 3, 1.2), 1, 0.9, R.straw); prDot(rbOff(L.F, 1, -0.4), R.straw.h);
    prPart(); prChain([L.H, L.K, m], [2.8, 3.6, 2], W); prStrokes(W, Math.PI / 2, { len: 8, wid: 1, seed: 5 + f, clump: 0.25 });
    prPart(); prCap(rbOff(m, -1.6, 0), rbOff(m, 1.6, 0), 0.7, 0.7, f ? R.paperF : R.paper);
  }
  // the jacket's short tail, then the body
  prPart(); prPoly([{ x: G.lean * 0.1 - 6, y: G.hipY - 1 }, { x: 5, y: G.hipY - 1 }, { x: 6, y: G.hipY + 4 }, { x: -2, y: G.hipY + 5 }, { x: -9 - (act ? 4 : 0), y: G.hipY + 5 - (act ? 2 : 0) }], R.coat, 0.5);
  castTorso(IMA, G, IMA.torso, ch);
  imSeal({ x: 4, y: G.hipY - 1 }, R, act ? -2 : 0);
  rbHead(G, IMA.head, ch, p.tip);
  { const n = rbOnHead(G, p.tip, 4, 4); for (const d of [150, 172]) { prPart(); prNoRim(); prChain(rbCurve(n, act ? d + 10 : d - 20, 5, 2, act ? 0.1 : 0.6), [0.7, 0.6, 0.6, 0.5, 0.5], R.paper); } }          // (the topknot's tie)
  if (act) arm(G.sL, G.elL, G.handL, true);
  const B = brush();
  arm(G.sR, G.elR, G.hand, false);
  if (act) { imStroke({ x: 8, y: -27 }, 25, 38, 88, -30, R, 3); } else imDrip({ x: B.tip.x + 3, y: B.tip.y + 12 }, R, 2);
});

// ---------------------------------------------------------------- B · the Court Painter
const IMB = { hip: 17.2, sh: 11.4, thigh: 7.4, shin: 7.8, headUp: 29, pal: IM_PALE, ramps: IM_R };
IMB.head = rbPad([
  '....11111.......',
  '...1234321......',
  '..123454321.....',
  '..123455432.....',
  '..1223443321....',
  '...112222211....',
  '..1234444332....',
  '.123455554433...',
  '.1234544445431..',
  '1234433SS44431..',
  '12343SSSSSS431..',
  '1233SreSSSSer1..',
  '.123sSeSSSSes1..',
  '.1231sTSSSSS.2..',
  '..121.sSSSs..1..',
  '..1....aaa......']);
IMB.torso = rbPad([
  '......aSSa......',
  '.....WSSTWDc....',
  '....sSWSWdDDc...',
  '...sSTWWwDDDdc..',
  '...sSWWwdDDDdc..',
  '....WWWwdDDDdc..',
  '....wWWwdDDdc...',
  '....wWwddDDdc...',
  '....cwwdDDDc....',
  '....cCddDDDc....',
  '....rrrrrrrr....',
  '....cCCCCCCc....',
  '....CdDDDDdc....',
  '....rrrrrrrr....',
  '...cCdDwDDdc....',
  '..cCdDWdDDDdc...']);
rbLook('imB', 'The Court Painter', IMB, {
  // very straight, the brush laid back along her arm behind her like a court sword, the seal turned in her other hand
  idle: { ff: 3, fb: -3, lean: 0, tip: -6, rEx: -7, rEy: -22, rHx: -7, rHy: -17, wa: -142, lEx: 7, lEy: -21, lHx: 9, lHy: -26 },
  // one long level stroke from the shoulder, the empty sleeve and the robe swinging late behind it
  act: { ff: 10, fb: -10, drop: 3, lean: 3, tip: 0, rEx: 6, rEy: -27, rHx: 14, rHy: -28, wa: -6, lEx: -6, lEy: -24, lHx: -12, lHy: -28 },
}, { tall: 54 }, (p, R, G, ch) => {
  const act = p.drop > 2, y = G.hipY, sw = act ? 1 : 0;
  const back = !act;
  let B = null;
  if (back) B = imBrush(G.hand, p.wa, R, 20, 19, 2);
  // the sleeve she has taken off, hanging from the sash behind, wide and lined in cream
  { const P = rbCurve({ x: -4, y: y - 5 }, act ? 168 : 112, 7, 3.1, act ? 0.35 : 0.8, act ? 8 : 3);
    prPart(); prRibbon(P, 2.6, 5.6, R.paperF, { phase: 1 }); prPart(); prRibbon(P, 2, 4.6, R.robe, { phase: 1 }); }
  // the far sleeve, still on: long, wide, hanging to her knee, a cream lining at its mouth
  { const h = G.handL, e = G.elL, fall = act ? 0.35 : 1;
    prPart(); prCap(G.sL, e, 2.4, 2.8, R.robeF);
    prPart(); prPoly([rbOff(e, -1, -2.6), rbOff(h, 0, -2), rbOff(h, 1 - sw * 2, 3), rbOff(h, 2.5 - sw * 12, 5 + 12 * fall), rbOff(h, -5 - sw * 11, 5 + 13 * fall), rbOff(e, -3 - sw * 9, 3 + 4 * fall), rbOff(e, -2.5, 2)], R.robeF, 0.5);
    prStrokes(R.robeF, act ? 2.6 : 1.5, { len: 9, wid: 1, seed: 14, clump: 0.2 });
    prLine(rbOff(h, 2 - sw * 12, 4 + 12 * fall), rbOff(h, -5 - sw * 11, 4 + 13 * fall), R.paper.l, true); prLine(rbOff(h, 2 - sw * 12, 3 + 12 * fall), rbOff(h, -5 - sw * 11, 3 + 13 * fall), R.paper.d, true);
    prPart(); prEll(h, 1.4, 1.3, R.pale); }
  if (!act) { const c = rbOff(G.handL, 0, -1.4); prPart(); prPoly([rbOff(c, -2, -6), rbOff(c, 2, -6), rbOff(c, 2, 0), rbOff(c, -2, 0)], R.seal, 0.3); prLine(rbOff(c, -2, -6), rbOff(c, 1.5, -6), R.seal.h, true); prDot(rbOff(c, 0, -3), R.seal.d); prPart(); prEll(rbOff(G.handL, 0, 0), 1.6, 1.2, R.pale); }
  // feet under the hem
  for (const L of [G.back, G.front]) { prPart(); prCap(rbOff(L.F, -1, 1), rbOff(L.F, 3, 1), 1.2, 1, R.paperF); if (act) { prPart(); prCap(L.K, L.F, 1.4, 1.2, R.paperF); } }
  // the robe: three layers, cream, vermilion's thin edge, then black with mountains painted round the hem
  const hx = act ? G.back.F.x - 5 : -13, fx = act ? G.front.F.x - 2 : 8, hem = act ? -5 : -0.5;
  const skirt = (o, W, bulge) => [{ x: -5, y: y - 4 }, { x: 5, y: y - 4 }, { x: 6.2, y: y + 4 }, { x: fx + o * 0.4, y: hem + o }, { x: 1, y: hem + o + 0.9 }, { x: -6, y: hem + o + 0.3 }, { x: hx - o * 0.6 - sw * 4 - (act ? 0 : 6), y: hem + o * 0.6 + (act ? -2 : 0.8) }, { x: hx + 1, y: lerp(y, hem, 0.72) }, { x: -7 - sw * 3, y: y + 5 }];
  prPart(); prPoly(skirt(1.4), R.paper, 0.4); prPart(); prPoly(skirt(-0.8), R.robe, 0.7);
  prStrokes(R.robe, act ? 2.0 : Math.PI / 2, { len: 12, wid: 1, seed: 17, clump: 0.18 });
  { // the painted mountains: cream ridge lines over a grey wash, only on the robe
    const x0 = Math.floor(hx - 9 - sw * 4), x1 = Math.ceil(fx);
    for (let x = x0; x <= x1; x++) { const u = x * 0.5, h1 = 3.4 + 6.2 * Math.pow(Math.abs(Math.sin(u * 0.5 + 0.9)), 1.6) + 1 * Math.sin(u * 2.1), ry = hem - 1 - h1 - (act ? (x - x0) * 0.05 : 0);
      for (let d = 0; d < 4; d++) { const q = { x: x + 0.5, y: ry + d }, i = Math.floor(q.y - PR.oy) * PR.SW + Math.floor(q.x - PR.ox); if (PR.id[i] === PR.cur && !(act && x > fx - 7) && (d === 0 || hash2(x, d, 31) < 0.6 - d * 0.14)) PR.col[i] = d === 0 ? R.paper.l : d === 1 ? R.paper.d : R.robe.h; } } }
  // the overlap down the front, cream inside it
  rbFold({ x: 2, y: y - 2 }, { x: fx - 3, y: hem - 1 }, R.paper.m); rbFold({ x: 3, y: y - 2 }, { x: fx - 2, y: hem - 1 }, R.robe.d);
  castTorso(IMB, G, IMB.torso, ch);
  { const c = { x: -5, y: y - 4 }; prPart(); prEll(c, 2.4, 3, R.robe); prPart(); prCap(rbOff(c, -0.5, -2.4), rbOff(c, -0.5, 2.4), 0.6, 0.6, R.seal); }          // (the sash's knot)
  if (act) imSeal({ x: 4, y: y - 1 }, R, -2);
  // two small brushes crossed through the coil of her hair
  for (const [a, b] of [[[-1, -2], [12, 5]], [[14, -3], [1, 6]]]) {
    const A = rbOnHead(G, p.tip, a[0], a[1]), Z = rbOnHead(G, p.tip, b[0], b[1]);
    prPart(); prNoRim(); prCap(A, Z, 0.6, 0.6, R.seal); prPart(); prNoRim(); prCap(A, rbMix(A, Z, 0.2), 0.5, 1.1, R.ink); prDot(rbMix(A, Z, 0.24), R.paper.h); prDot(rbMix(A, Z, 0.2), R.paper.l);
  }
  rbHead(G, IMB.head, ch, p.tip);
  if (act) B = imBrush(G.hand, p.wa, R, 17, 24, 3);
  // the painting arm: bare from the shoulder, one black glove to the elbow
  prPart(); prCap(G.sR, G.elR, 1.6, 1.5, R.pale); prPart(); prCap(G.elR, G.hand, 1.5, 1.3, R.pale); prPart(); prCap(rbMix(G.elR, G.hand, 0.3), G.hand, 1.5, 1.4, R.robe); prDot(rbMix(G.elR, G.hand, 0.25), R.seal.l); prPart(); prEll(G.hand, 1.6, 1.4, R.robe);
  if (act) imStroke({ x: 6, y: -24 }, 30, 42, 176, 356, R, 8, 0.34);
});

// ---------------------------------------------------------------- C · the Ink Child
const IMC = { hip: 11.6, sh: 10, thigh: 5, shin: 5.2, headUp: 26.4, pal: IM_KID, ramps: IM_R };
IMC.head = rbPad([
  '.....1...1......',
  '..1.121.121.1...',
  '..121231231121..',
  '.1.1234344321...',
  '..123444543321..',
  '1123445544432 1.',
  '.12344544444321.',
  '1234454444434321',
  '.123443S443S4321',
  '12343SSSSSSSS31.',
  '.1234SeSSSSeS21.',
  '1.12sSeSSSSeS1..',
  '..1.sTSkkSSTs...',
  '.....sSSkSSs....',
  '......sSSSs.....',
  '................']);
IMC.torso = rbPad([
  '...cCCdDDDCc....',
  '..cCdDDDDDDDc...',
  '..CdDddDDDDDdc..',
  '.cCdDkDkDDDDdc..',
  '.cCdkkkkDDcDdc..',
  '.cCdDkkkDDcDdc..',
  '.cCdDDkDDDcDdc..',
  '.cCdDDDDDDcDdc..',
  '.cCddDDDDDcDDc..',
  '.cCdDDDDDDcDkc..',
  '.cCdDDDDkDckkc..',
  '.cCddDDkkkcDkc..',
  '.cCdDDDDkDcDdc..',
  '.cCdDDDDDDcDdc..',
  '.cCddDDDDDcDDc..',
  'cCCddDDDDDcDDdc.']);
rbLook('imC', 'The Ink Child', IMC, {
  // the brush slung over a shoulder, far too big, its wet end dripping behind; rocking on the heels
  idle: { ff: 5, fb: -5, lean: 1, tip: 0, rEx: -2, rEy: -15, rHx: 3, rHy: -18, wa: -150, lEx: 7, lEy: -14, lHx: 8, lHy: -9 },
  // off the floor with both hands, the brush coming down over the top like a mallet
  act: { air: 11, ff: 9, fb: -8, ffy: 5, fby: 3, lean: 4, tip: 6, rEx: 3, rEy: -15, rHx: 12, rHy: -17, wa: 4, lEx: 8, lEy: -17, lHx: 15, lHy: -17 },
}, { tall: 44, hitY: 20, face: { x: 1, y: -27 } }, (p, R, G, ch) => {
  const act = p.air > 3, y = G.hipY, lx = G.lean;
  let B = null;
  if (!act) B = imBrush(G.hand, p.wa, R, 21, 13, 4, 1.1);
  // the ink jar roped on her back: round, glazed, a paper cover tied over its mouth, ink run down one side
  { const c = { x: lx - 12, y: y - 8 };
    prPart(); prPoly([rbOff(c, -4.5, -10), rbOff(c, 4.5, -10), rbOff(c, 8.6, -5), rbOff(c, 9, 1), rbOff(c, 6, 8.5), rbOff(c, -6, 8.5), rbOff(c, -9, 1), rbOff(c, -8.6, -5)], R.jar, 0.95);
    for (const [dx, l] of [[-7, 6], [-6, 10], [-5, 13], [-4, 9], [-2, 5], [-1, 11], [0, 7], [2, 4], [4, 8], [6, 5]]) rbFold(rbOff(c, dx, -9), rbOff(c, dx, -9 + l), hash2(dx, 1, 3) < 0.3 ? R.ink.l : R.ink.m);          // (black glaze run down it)
    for (const [dx, dy] of [[-6, -3], [-6, -2], [-5, -4], [-6, -1]]) prDot(rbOff(c, dx, dy), R.ink.h);
    prPart(); prCap(rbOff(c, -5, -10), rbOff(c, 5, -10), 1.4, 1.4, R.jar);
    prPart(); prPoly([rbOff(c, -4.5, -15), rbOff(c, 4.5, -15), rbOff(c, 6.6, -10), rbOff(c, 5, -8.4), rbOff(c, 2.6, -9.6), rbOff(c, 0, -8), rbOff(c, -3, -9.6), rbOff(c, -6.6, -8.6)], R.paper, 0.7);
    prPart(); prCap(rbOff(c, -5, -11.4), rbOff(c, 5, -11.4), 0.6, 0.6, R.seal); }
  // the far arm: a sleeve well past the hand, a smear of ink on its end
  const sleeve = (s, e, h, W) => { prPart(); prCap(s, e, 2.8, 3, W); prPart(); prCap(e, h, 2.8, 2.8, W); prPart(); prPoly([rbOff(h, -2.8, -2), rbOff(h, 2.4, -2.4), rbOff(h, 3.4, 1), rbOff(h, act ? 5 : 3.4, act ? 5 : 4), rbOff(h, act ? 0 : -3, act ? 6 : 4.6), rbOff(h, -3.6, 2)], W, 0.5); prDot(rbOff(h, 0, 1), R.ink.m); prDot(rbOff(h, 1, 2), R.ink.d); prDot(rbOff(h, 0, 2), R.ink.d); prDot(rbOff(h, 1, 0), R.ink.l); };
  if (!act) sleeve(G.sL, G.elL, G.handL, R.greyF);
  // thin legs in black leggings, wooden clogs a size too big
  for (const [L, f] of [[G.back, 1], [G.front, 0]]) {
    castLeg(L, f ? R.legF : R.leg, f ? R.legF : R.leg, { r: 1.5, boot: 0.6 });
    prPart(); prPoly([rbOff(L.F, -2.4, -0.4), rbOff(L.F, 4, -0.4), rbOff(L.F, 4, 1.2), rbOff(L.F, -2.4, 1.2)], R.wood, 0.4); for (const dx of [-1.6, 2.4]) prDot(rbOff(L.F, dx, 1.8), R.wood.m);
  }
  // the coat: so big it hangs to her shins and spreads, its hem uneven
  { const s = act ? 1 : 0, yy = y - 2;
    prPart(); prPoly([{ x: -7, y: yy }, { x: 5, y: yy }, { x: 7 - s, y: yy + 7 - s * 2 }, { x: 4 - s, y: yy + 8 - s * 2 }, { x: 1, y: yy + 7 }, { x: -4 - s * 3, y: yy + 9 - s * 2 }, { x: -10 - s * 6, y: yy + 8 - s * 4 }], R.grey, 0.6);
    prStrokes(R.grey, act ? 2.2 : 1.6, { len: 8, wid: 1, seed: 24, clump: 0.2 }); rbFold({ x: 2, y: yy }, { x: 1.5, y: yy + 7 }, R.grey.d);
    for (const [dx, dy] of [[-5, 3], [-4, 3], [-5, 4], [-4, 5], [-3, 4], [-6, 2], [-2, 2]]) prDot({ x: dx - s, y: yy + dy }, R.ink.m); }
  castTorso(IMC, G, IMC.torso, ch);
  imSeal({ x: 3 + lx * 0.2, y: y - 2 }, R, act ? -2 : 1);
  prPart(); prCap({ x: G.sR.x + 1, y: G.sR.y + 1 }, { x: lx + 2, y: y - 3 }, 0.6, 0.6, R.wood);          // (the jar's rope across her front)
  // hair cut with a knife: big uneven locks thrown back and up, one long one left down the near side
  const lock = (a, b, w, c = R.coat) => { const A = rbOnHead(G, p.tip, a[0], a[1]), B1 = rbOnHead(G, p.tip, (a[0] + b[0]) / 2 + 0.6, (a[1] + b[1]) / 2 - 1), Z = rbOnHead(G, p.tip, b[0], b[1]); prPart(); prChain([A, B1, Z], [w, w * 0.75, 0.5], c, 0.8); prLine(rbOff(A, -0.4, -0.8), rbOff(B1, 0, -0.6), c.h, true); };
  for (const [a, b, w] of [[[4, 10], [-5, 12], 2.4], [[4, 7], [-6, 6], 2.8], [[5, 5], [-4, -1], 2.8], [[7, 4], [2, -5], 2.6], [[9, 4], [10, -4], 2.2]]) lock(a, b, w, R.coatF);
  rbHead(G, IMC.head, ch, p.tip);
  for (const [a, b, w] of [[[8, 3], [15, 0], 1.8], [[2.6, 8], [1.6, 18], 1.6], [[8, 4], [13.4, 7], 1.4]]) lock(a, b, w);
  // the big collar stands up round her chin
  prPart(); prPoly([{ x: lx - 6, y: G.sR.y - 1.4 }, { x: lx + 4.4, y: G.sR.y - 2 }, { x: lx + 5, y: G.sR.y + 1.6 }, { x: lx - 5, y: G.sR.y + 2.2 }], R.grey, 0.5);
  if (act) { sleeve(G.sL, G.elL, G.handL, R.greyF); B = imBrush(G.hand, p.wa, R, 17, 17, 6, 1.1); }
  sleeve(G.sR, G.elR, G.hand, R.grey);
  if (act) imStroke({ x: 4, y: -24 }, 26, 40, 215, 362, R, 13); else imDrip(B.tip, R, 3);
});
