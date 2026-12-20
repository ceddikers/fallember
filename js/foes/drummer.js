'use strict';
// THE STORM DRUMMER's body (plan 66). Drawn the way Six-Shot and the Ink Master are: head and torso in pixel letters, the
// limbs, the sticks, the rope and the ring of drums in code. Facing the party (+x), every pose fl 1: shown mirrored.
// Dark body. One glow: the gold-white of a lit drum. One accent: the red rope round his waist and the paint under his eye.
//   W J H h  his hair, white and swept back like a cloud      s S T a skin   e eye   R r red   G g Y gold   c C d D cloth
// Extra channels:
//   rr   the ring's size (1 on his back; near 2 it opens wide over him)      ry   the ring lowered, pixels
//   dsp  the ring turned, degrees          ch   the sticks' tips lit (0..1)
//   (set by state, not by poses)  dl  how many drums are lit          thF  how hard each drum has just been hit (0..1)

const THD_PAD = (rows, w = 24) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
const THD = { hip: 18, sh: 12.2, thigh: 8, shin: 8.4, headUp: 30,
  pal: { W: '#f4f2ec', J: '#c8c8d0', H: '#8c8e9c', h: '#4a4c5c', a: '#3e2016', s: '#7c4c30', S: '#b07c50', T: '#d4a070', e: '#0a0606', i: '#ffd860',
    R: '#b83038', r: '#6a1420', P: '#e86454', G: '#dca83c', g: '#946418', Y: '#ffe69c', c: '#07070c', C: '#13131c', d: '#22222e', D: '#383848', w: '#f4f2ec' },
  ramps: {
    night: ['#07070c', '#13131c', '#22222e', '#383848'], nightF: ['#050508', '#0d0d14', '#181820', '#282834'],
    skin: ['#3e2016', '#7c4c30', '#b07c50', '#d4a070'], skinF: ['#2c160f', '#5c3824', '#885e3c', '#a87c56'],
    red: ['#3a0810', '#6a1420', '#b83038', '#e86454'], gold: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'],
    wood: ['#1c0e08', '#4a2a16', '#7a4a28', '#b07c48'], hide: ['#5a5040', '#948670', '#c2b498', '#e6dcc2'],
    lit: ['#c88a1c', '#ffd040', '#fff0a0', '#ffffff'], wrap: ['#5a5040', '#948670', '#c2b498', '#e6dcc2'],
  } };
THD.head = THD_PAD([
  '', '', '',
  '....W..W.W..............',
  '..WWJWWJWJW.W...........',
  '.WJJHJJWJJWJWW..........',
  'WJHHJJHJJWJJJJW.........',
  '.WJHHJJJHJJJJJJW........',
  'WJHhHJJJJJJJJJJJs.......',
  '.WHhHHJJJJhsSSSSSS......',
  '..WHhHJJhhsSSSSSSSS.....',
  '...WHhJHhsSeeSSSSee.....',
  '....HhJhhsSiSSTSSiS.....',
  '....hHh.hsRRPSSTSSs.....',
  '.....h...sSSSSSSSs......',
  '.........aSSSSSSSa......',
  '..........asSSSSa.......',
  '...........sSSs.........',
  '............ss..........']);
THD.torso = THD_PAD([
  '....sSSSSSSs....',
  '...cCSSTSSSDc...',
  '..cCdSSSSSSDdc..',
  '..cCdsSSSSsDdc..',
  '.cCdDsSTSSsDDdc.',
  '.cCdDsSSSSsDDdc.',
  '.cCdDdsSSsdDDdc.',
  '..cCdDsSSsDDdc..',
  '..cCdDdssdDDdc..',
  '..cCdDDddDDDdc..',
  '..rRPRRPRRPRRr..',
  '..rPRRPRRPRRPr..',
  '...rRRGYGRRRr...',
  '..cCdDgGgDDDdc..',
  '..cCdDDGDDDDdc..',
  '.cCdDDd.dDDDDdc.'], 16);

const THD_BASE = { fl: 1, rr: 1, ry: 0, dsp: 0, ch: 0, dl: 0, wa: -160, wb: 70 };
const THD_POSES = (function () {
  const P = {}, up = { air: 12, rr: 1.9, ff: 3, fb: -3, ffy: 2, fby: 1 };
  // standing by: one stick lying back on his shoulder, the other loose at his side
  P.idle = { ff: 7, fb: -4, lean: -1, tip: -4, rEx: -7, rEy: -24, rHx: -3, rHy: -30, wa: -160, lEx: 8, lEy: -23, lHx: 10, lHy: -16, wb: 70 };
  P.home = Object.assign({}, P.idle);
  P.ready = { ff: 9, fb: -6, drop: 2, lean: 1, tip: 0, rEx: 2, rEy: -26, rHx: 8, rHy: -30, wa: -60, lEx: 6, lEy: -24, lHx: 11, lHy: -22, wb: -30 };
  P.hover = Object.assign({}, P.ready, { tip: 4 });
  P.parry = { ff: 8, fb: -7, drop: 3, lean: -2, tip: 2, rEx: 3, rEy: -27, rHx: 9, rHy: -32, wa: -100, lEx: 5, lEy: -24, lHx: 10, lHy: -27, wb: -70 };
  P.hurt = { ff: 4, fb: -7, drop: 2, lean: -5, tip: -14, rEx: -9, rEy: -26, rHx: -14, rHy: -32, wa: -140, lEx: 7, lEy: -26, lHx: 12, lHy: -31, wb: -40 };
  P.bow = { ff: 8, fb: -5, drop: 1, lean: 7, tip: 22, rEx: 2, rEy: -20, rHx: 7, rHy: -15, wa: 80, lEx: 6, lEy: -20, lHx: 10, lHy: -14, wb: 85 };
  // a beat with the near stick: up in front, then back onto a drum behind his head
  P.tUpR = { ff: 8, fb: -5, drop: 1, lean: 2, tip: 4, rEx: 2, rEy: -37, rHx: 6, rHy: -45, wa: -95, lEx: 8, lEy: -24, lHx: 12, lHy: -19, wb: 40, ch: 0.5 };
  P.tHitR = { ff: 8, fb: -5, drop: 2, lean: -2, tip: -10, rEx: -6, rEy: -37, rHx: -10, rHy: -42, wa: -152, lEx: 8, lEy: -25, lHx: 12, lHy: -22, wb: 20, ch: 1 };
  P.tUpL = { ff: 8, fb: -5, drop: 1, lean: 1, tip: 0, rEx: -8, rEy: -28, rHx: -11, rHy: -36, wa: -150, lEx: 7, lEy: -37, lHx: 11, lHy: -45, wb: -92, ch: 0.5 };
  P.tHitL = { ff: 8, fb: -5, drop: 2, lean: -2, tip: -8, rEx: -8, rEy: -27, rHx: -12, rHy: -32, wa: -140, lEx: -1, lEy: -38, lHx: -5, lHy: -44, wb: -150, ch: 1 };
  // the clap: gathered low, then both sticks as high as they go, then both down on the top of the ring
  P.cSet = { ff: 9, fb: -7, drop: 5, lean: 4, tip: 10, rEx: 4, rEy: -20, rHx: 9, rHy: -15, wa: 30, lEx: 6, lEy: -20, lHx: 11, lHy: -17, wb: 40 };
  P.cUp = { ff: 6, fb: -5, air: 2, lean: -4, tip: -16, rEx: -2, rEy: -39, rHx: 0, rHy: -48, wa: -84, lEx: 4, lEy: -39, lHx: 6, lHy: -48, wb: -80, ch: 1 };
  P.cHit = { ff: 10, fb: -8, drop: 5, lean: -2, tip: 6, rEx: -8, rEy: -34, rHx: -13, rHy: -38, wa: -165, lEx: -2, lEy: -35, lHx: -7, lHy: -40, wb: -160, ch: 1 };
  // Skyfall
  P.dCrouch = { ff: 8, fb: -7, drop: 8, lean: 5, tip: 10, rEx: -9, rEy: -20, rHx: -13, rHy: -15, wa: 150, lEx: -4, lEy: -19, lHx: -9, lHy: -14, wb: 150 };
  P.dAir = { adv: 0.45, air: 34, ff: 6, fb: -6, ffy: 5, fby: 7, lean: 2, tip: -6, rEx: 0, rEy: -38, rHx: 3, rHy: -46, wa: -70, lEx: 5, lEy: -38, lHx: 8, lHy: -46, wb: -70, ch: 0.5 };
  P.dAirHi = { adv: 0.82, air: 46, ff: 5, fb: -7, ffy: 6, fby: 8, lean: -3, tip: -14, rEx: -4, rEy: -39, rHx: -6, rHy: -47, wa: -125, lEx: 0, lEy: -39, lHx: -2, lHy: -47, wb: -120, ch: 1 };
  P.dFall = { adv: 0.97, air: 16, ff: 8, fb: -6, fby: 5, lean: 6, tip: 8, rEx: 6, rEy: -34, rHx: 12, rHy: -36, wa: -20, lEx: 8, lEy: -33, lHx: 14, lHy: -35, wb: -15, ch: 1 };
  P.dLand = { adv: 1, ff: 13, fb: -9, drop: 7, lean: 8, tip: 12, rEx: 8, rEy: -22, rHx: 15, rHy: -14, wa: 55, lEx: 10, lEy: -21, lHx: 17, lHy: -13, wb: 50, ch: 1 };
  P.dBack = { adv: 0.5, air: 14, ff: 5, fb: -6, ffy: 3, fby: 4, lean: -3, tip: -4, rEx: -7, rEy: -26, rHx: -6, rHy: -33, wa: -150, lEx: 8, lEy: -25, lHx: 12, lHy: -20, wb: 30 };
  // Storm Front: wound up to one side, round once, both sticks out at them
  P.fWind = { ff: 9, fb: -6, drop: 3, lean: -5, tip: -6, rEx: -10, rEy: -26, rHx: -16, rHy: -28, wa: 170, lEx: -6, lEy: -26, lHx: -12, lHy: -31, wb: 175 };
  P.fSpin = { fl: 0, ff: 6, fb: -6, drop: 2, lean: 0, tip: 0, rEx: -9, rEy: -30, rHx: -17, rHy: -30, wa: 180, lEx: 9, lEy: -30, lHx: 17, lHy: -30, wb: 0, ch: 0.6, dsp: 150 };
  P.fOut = { ff: 12, fb: -9, drop: 4, lean: 6, tip: 4, rEx: 6, rEy: -28, rHx: 15, rHy: -30, wa: -10, lEx: 8, lEy: -26, lHx: 16, lHy: -22, wb: 15, ch: 1, dsp: 360 };
  // Five Thunders: he is lifted, the ring opens wide over him
  P.uRise = Object.assign({ lean: -2, tip: -14, rEx: -8, rEy: -36, rHx: -14, rHy: -42, wa: -130, lEx: 9, lEy: -36, lHx: 15, lHy: -42, wb: -50, ch: 1 }, up);
  P.uUpR = Object.assign({}, P.tUpR, up); P.uHitR = Object.assign({}, P.tHitR, up, { rHx: -13, rHy: -45 });
  P.uUpL = Object.assign({}, P.tUpL, up); P.uHitL = Object.assign({}, P.tHitL, up, { lHx: -8, lHy: -47 });
  P.uBig = Object.assign({}, P.cUp, up, { air: 20, rr: 2.1 });
  // how he is found: his back to the road, tapping one drum
  P.eBack = Object.assign({}, P.idle, { fl: 0, tip: 6 }); P.eTap = Object.assign({}, P.tHitR, { fl: 0, ch: 0.3 }); P.eLook = Object.assign({}, P.idle, { tip: -10, lean: -2 });
  // how he falls: thrown back, down on one knee, then sat in the dust with his legs out
  P.fHit = { ff: 3, fb: -8, drop: 2, lean: -8, tip: -18, rEx: -8, rEy: -34, rHx: -12, rHy: -41, wa: -120, lEx: 9, lEy: -34, lHx: 13, lHy: -40, wb: -60 };
  P.fKnee = { ff: 9, fb: -8, drop: 9, lean: 3, tip: 16, rEx: 5, rEy: -14, rHx: 8, rHy: -8, wa: 85, lEx: 3, lEy: -14, lHx: 5, lHy: -7, wb: 95, ry: 6 };
  P.down = { ff: 13, fb: 9, drop: 10, lean: -3, tip: 22, rEx: -6, rEy: -9, rHx: -9, rHy: -3, wa: 175, lEx: 6, lEy: -8, lHx: 10, lHy: -3, wb: 5, ry: 10, rr: 0.95 };
  P.kneel = Object.assign({}, P.down);
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, THD_BASE, P[n]);
  return P;
})();

// ---------------------------------------------------------------- his rig, the ring
const thdMix = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), thdOff = (a, x, y) => ({ x: a.x + x, y: a.y + y });
const THD_ANG = [168, 208, 250, 292, 334];
// where the five drums are for a pose (the body's own pixels, +x toward the party)
function thdRing(p, G) {
  G = G || castRig(THD, p); const rr = p.rr || 1, c = { x: -4 + G.lean * 0.8, y: G.sR.y - 4 - (rr - 1) * 15 + (p.ry || 0) }, R = 19 * rr;
  return { c, R, D: THD_ANG.map(a => { const A = (a + (p.dsp || 0)) * D2R; return { x: c.x + Math.cos(A) * R, y: c.y + Math.sin(A) * R * (0.92 - 0.12 * (rr - 1)) }; }) };
}
const thdTip = (h, ang, L = 9) => castAt(h, ang)(L);
function thdStick(h, ang, R, ch, far) {
  const at = castAt(h, ang); prPart(); prCap(at(-2), at(8.5), 0.85, 1.05, R.wood); prDot(at(3, -0.6), R.wood.h);
  if (ch > 0.05) { prPart(); prNoRim(); prCap(at(7), at(9), 1.1, 1.2, R.lit); if (ch > 0.6) prDot(at(9.6), R.lit.h); }
}
function thdDrum(d, R, lit, hit, i) {
  const r = 4.2 + hit * 1.2;
  prPart(); prEll(d, r, r, R.wood); prPart(); prNoRim(); prEll(d, r - 1.3, r - 1.3, lit ? R.lit : R.hide);
  // the mark on its skin: three commas chasing each other, as three dots
  for (let k = 0; k < 3; k++) { const a = (k * 120 + i * 40) * D2R; prDot({ x: d.x + Math.cos(a) * 1.3, y: d.y + Math.sin(a) * 1.3 }, lit ? R.gold.m : R.red.m); }
  for (const a of [45, 135, 225, 315]) prDot({ x: d.x + Math.cos(a * D2R) * (r - 0.6), y: d.y + Math.sin(a * D2R) * (r - 0.6) }, R.gold.l);
  if (lit || hit > 0.2) for (let k = 0; k < 8; k++) { const a = (k * 45 + 22) * D2R, q = r + 1.6 + hit * 2.5; if ((k + i) & 1 || hit > 0.4) prDot({ x: d.x + Math.cos(a) * q, y: d.y + Math.sin(a) * q }, hit > 0.4 ? R.lit.h : R.lit.m); }
}

ART.drummer = {
  rest: 'idle', mirror: true, wonPose: 'bow', poses: THD_POSES, hz: 60,
  face: { x: 1, y: -34 }, hitY: 24, hitX: 5, front: 5, tall: 58, mass: 1, stride: 18,
  shoulder: p => castRig(THD, p).sR,
  hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }),
  idle(p, t, id) {
    castBreath(p, t, id); p.wb += 16 * Math.sin(t * 2.1 + id); p.lHy += 0.8 * Math.sin(t * 2.1 + id + 1); p.dsp += 3 * Math.sin(t * 0.8 + id); p.ry += 0.8 * Math.sin(t * 1.6 + id);
  },
  // what he is doing to the ring right now, and where its drums are on the stage (for the effects)
  state(v, p, t) {
    const u = v.u, K = v.thdK || (v.thdK = { hit: [-9, -9, -9, -9, -9] }), dir = View.dirOf(u), G = castRig(THD, p), Rg = thdRing(p, G), m = p.fl > 0.5 ? 1 : -1;
    p.dl = u.down ? 0 : u.thdLit || 0; p.thF = K.hit.map(h => clamp(1 - (t - h) / 0.22, 0, 1));
    v.thdD = Rg.D.map(d => ({ x: v.x + dir * m * d.x, y: v.y + (v.lift || 0) + d.y })); v.thdC = { x: v.x + dir * m * Rg.c.x, y: v.y + (v.lift || 0) + Rg.c.y };
    v.thdTips = [thdTip(G.hand, p.wa), thdTip(G.handL, p.wb)].map(d => ({ x: v.x + dir * m * d.x, y: v.y + (v.lift || 0) + d.y }));
  },
  draw(p, st, o = {}) {
    const ch = castRamps(THD), R = THD.R, G = castRig(THD, p), Rg = thdRing(p, G), y0 = G.hipY, F = p.thF || [0, 0, 0, 0, 0];
    prBegin(-120, -150, 120, 16);
    // the ring: a thin gold hoop, the five drums on it, the lit ones first to last
    for (let i = 0; i < 4; i++) { const a = Rg.D[i], b = Rg.D[i + 1], mid = thdMix(a, b, 0.5), k = 1 + 0.07; const c = { x: Rg.c.x + (mid.x - Rg.c.x) * k, y: Rg.c.y + (mid.y - Rg.c.y) * k }; prPart(); prNoRim(); prChain([a, c, b], [0.6, 0.6, 0.6], R.gold); }
    Rg.D.forEach((d, i) => thdDrum(d, R, i < (p.dl || 0), F[i] || 0, i));
    // the rope's two ends, behind him
    for (const [dx, ph, len] of [[-3, 0.4, 7], [-1, 1.7, 6]]) { const P = [{ x: dx, y: y0 - 4 }]; for (let i = 1; i < len; i++) { const q = P[i - 1], a = (118 - i * 5 + 8 * Math.sin(ph + i)) * D2R; P.push({ x: q.x + Math.cos(a) * 2.4, y: Math.min(-1, q.y + Math.sin(a) * 2.4) }); } prPart(); prRibbon(P, 1.5, 1.2, R.red, { phase: ph }); const e = P[P.length - 1]; prPart(); prEll(e, 1.5, 1.8, R.gold); }
    // the far arm and its stick
    thdStick(G.handL, p.wb, R, p.ch, true); castArm(G.sL, G.elL, G.handL, R.skinF, R.skinF, 1.9);
    { const a = thdMix(G.elL, G.handL, 0.45), b = thdMix(G.elL, G.handL, 0.85); prPart(); prCap(a, b, 1.9, 1.8, R.wrap); }
    // wide trousers gathered at the ankle, bare feet
    for (const [L, W] of [[G.back, R.nightF], [G.front, R.night]]) { prPart(); prCap(L.H, L.K, 3.1, 3.3, W); prPart(); prCap(L.K, thdMix(L.K, L.F, 0.78), 3.2, 2.4, W); prPart(); prCap(thdMix(L.K, L.F, 0.8), L.F, 1.3, 1.2, R.skin); prPart(); prCap(L.F, thdOff(L.F, 2.6, 0.4), 1.1, 0.9, R.skin); prDot(thdMix(L.K, L.F, 0.8), R.gold.l); }
    castTorso(THD, G, THD.torso, ch);
    prPart(); prArtRot(THD.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    // the near arm: bare, a gold band above the elbow, wraps to the wrist
    thdStick(G.hand, p.wa, R, p.ch, false); castArm(G.sR, G.elR, G.hand, R.skin, R.skin, 2.1);
    { const a = thdMix(G.elR, G.hand, 0.4), b = thdMix(G.elR, G.hand, 0.85); prPart(); prCap(a, b, 2, 1.9, R.wrap); prDot(thdMix(a, b, 0.5), R.wrap.d); const g = thdMix(G.sR, G.elR, 0.55); prPart(); prNoRim(); prCap(thdOff(g, -1.8, 0), thdOff(g, 1.8, 0), 0.8, 0.8, R.gold); }
    sprKeep(st, true, o.tint, '#fff0c8');
  },
};
if (typeof smoothArt === 'function') smoothArt(ART.drummer, {});
