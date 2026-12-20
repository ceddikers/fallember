'use strict';
// THE BEAD COUNTER's body (moves: beadcounter-moves.js; effects: beadcounter-fx.js). The look picked 2026-12-19 (B, the Ring of Beads:
// tools/stair-people.js, docs/look/foes/area3act1/4-bead-counter.png). A woman in white on her knees, head and torso in pixel letters; the string is
// drawn bead by bead round her, the lit ones first, so the count can be read off it.
//
// Pose channels over cast.js's (x+ toward the party):
//   rx ry ra rb rt  the ring of beads: its middle, how wide, how high, its tilt      ro  0 it goes round her, 1 it all stands in front
//   rn  how much of it is there (the string is out of her hands: 0)                  cf  light filling the middle of it
// and worked out as she goes (state()): rph (how far it has turned), lit (how many are lit), sw (the robe's swing)

const BDCK = clbPerson({ cloth: ['#3c3450', '#6c6484', '#a49cb8', '#d8d0e4'], red: ['#3c0c1c', '#7c1c34', '#c03c50', '#f48c90'], skin: CLB_DSKIN, dims: { hip: 10, sh: 11.8, headUp: 28, arm: 10 }, pal: { k: '#08070c', K: '#1c1a28', L: '#3c3850', G: '#dca83c' }, ramps: { bead: ['#240e0a', '#5c2818', '#9c5030', '#e8a878'], lit: ['#e08020', '#ffb840', '#ffe890', '#fffce8'] } });
BDCK.head = clbHead(['..........cCCCCc........', '........cCdDDDDdCc......', '.......cCdDDDDDDDdC.....', '......cCdDDDDDDDDDdC....', '......cCdDDDDDDRRRRRr...', '.....cCdDDDkkKKLLKKk....', '.....cCdDDkKKSSSSSSK....', '.....cCdDDkKsSSSRSSS....', '.....cCdDCkKsaaSSSSaa...', '.....cCdDCkKsSSSSSTSS...', '.....cCdDCkksSSSSSTSs...', '.....cCddDCksSSSRRRS....', '.....cCdDDCCasSSSSs.....', '......cCdDDCCasSSa......', '......cCddDDDCsSs.......', '.......cCdddDDCC........']);
// (her eyes open: only for Reckoning Up)
BDCK.headShut = BDCK.head.map((r, i) => (i === 11 ? '.....cCdDCkKsewSSSeww...' : r));
BDCK.torso = clbTorso(CLB_TM, { 0: '....1223333221..', 8: '..aABBBBBBBBAa..', 9: '..aAAAAAAAAAAa..' });

const BDC_N = 24, BDC_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 4, fb: -4, lean: 0, tip: 4, drop: 0, rHx: 8, rHy: -20, lHx: 10, lHy: -21, rx: 1, ry: -27, ra: 31, rb: 9, rt: -10, ro: 0, rn: 1, cf: 0, rph: 0, lit: 0, sw: 0, shut: 0 });
const BDC_POSES = (function () {
  const b = (o, from = BDC_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  // ---- Count. The string comes round to her hand; one bead is pinched and drawn back along it; and let go
  P.ctPick = b({ lean: 4, tip: 8, rHx: 21, rHy: -27, lHx: 18, lHy: -22, rx: 14, ry: -27, ra: 22, rb: 11, rt: -16 });
  P.ctDraw = b({ lean: -7, tip: -8, rHx: -9, rHy: -32, lHx: 20, lHy: -30, rx: 12, ry: -29, ra: 26, rb: 6, rt: -4 });
  P.ctLoose = b({ lean: 5, tip: 4, rHx: 22, rHy: -33, lHx: 13, lHy: -24, rx: 16, ry: -29, ra: 19, rb: 13, rt: -8 });
  P.ctLooseF = b({ lean: 3, rHx: 20, rHy: -37, ra: 25, rb: 8 }, P.ctLoose);
  // ---- Kneel. Up off her heels with both arms high, the ring up over her head; then all the way down
  P.knUp = b({ drop: -6, lean: -3, tip: -8, rHx: 4, rHy: -40, lHx: 10, lHy: -41, ry: -38, ra: 25, rt: 0 });
  P.knHigh = b({ drop: -9, lean: -6, tip: -16, rHx: -1, rHy: -45, lHx: 4, lHy: -46, ry: -54, ra: 20, rb: 7, rt: 6 });
  P.knSlap = b({ drop: 5, lean: 19, tip: 36, rHx: 25, rHy: -3, lHx: 29, lHy: -4, rx: 14, ry: -3, ra: 36, rb: 8, rt: 0 });
  P.knSlapF = b({ drop: 6, lean: 20, tip: 40, rx: 20, ra: 30, rb: 6 }, P.knSlap);
  P.knLift = b({ drop: 2, lean: 14, tip: 18, rHx: 20, rHy: -17, lHx: 25, lHy: -18, rx: 10, ry: -18, ra: 30, rb: 9, rt: -4 });
  P.knLow = b({ drop: 4, lean: 13, tip: 26, rHx: 18, rHy: -6, lHx: 22, lHy: -8, rx: 6, ry: -10, ra: 33, rb: 8 });
  // ---- Tell the Beads. The string drawn in to her; thrown out straight; and something pushed along it
  P.tlGather = b({ lean: -4, tip: 4, rHx: 2, rHy: -27, lHx: 11, lHy: -31, rx: 6, ry: -29, ra: 11, rb: 8, rt: 20, rn: 1 });
  P.tlCast = b({ lean: 9, tip: 4, rHx: 23, rHy: -25, lHx: -4, lHy: -16, rx: 22, ry: -31, ra: 4, rb: 4, rn: 0 });
  P.tlHold = b({ lean: 4, tip: 6, rHx: 20, rHy: -23, lHx: 8, lHy: -24, rn: 0, rx: 20, ry: -29, ra: 4, rb: 4 });
  P.tlPush = b({ lean: 7, rHx: 23, lHx: 19, lHy: -30, tip: 10 }, P.tlHold);
  P.tlWind = b({ lean: -5, rHx: 18, rHy: -23, lHx: -10, lHy: -30, tip: -8, drop: -2 }, P.tlHold);
  P.tlPushB = b({ lean: 12, rHx: 23, rHy: -23, lHx: 24, lHy: -27, tip: 8, drop: 1 }, P.tlHold);
  P.tlPushBF = b({ lean: 11, lHy: -24, tip: 12, drop: 2 }, P.tlPushB);
  // ---- Reckoning Up. A bow to it; up onto her feet, and the ring stands up in front of her; drawn back; and pushed
  P.rkBow = b({ drop: 3, lean: 9, tip: 26, rHx: 12, rHy: -14, lHx: 15, lHy: -15, ry: -12, ra: 33, rb: 8, rt: 0 });
  P.rkRise = b({ drop: -11, lean: 1, tip: -4, rHx: 16, rHy: -23, lHx: 18, lHy: -33, rx: 36, ry: -41, ra: 15, rb: 24, rt: 4, ro: 1, cf: 0.1, shut: 1 });
  P.rkHold = b({ drop: -12, lean: 3, rHx: 18, rHy: -25, lHx: 19, lHy: -36, rx: 40, ra: 15, rb: 27, cf: 0.6 }, P.rkRise);
  P.rkDraw = b({ drop: -10, lean: -8, tip: -8, rHx: 3, rHy: -22, lHx: 6, lHy: -33, rx: 26, ry: -40, ra: 12, rb: 29, cf: 1 }, P.rkRise);
  P.rkPush = b({ drop: -8, lean: 13, tip: 6, rHx: 25, rHy: -24, lHx: 26, lHy: -32, rx: 52, ry: -38, ra: 17, rb: 31, cf: 1 }, P.rkRise);
  P.rkPushF = b({ drop: -7, lean: 14, rHy: -21, lHy: -29, tip: 12, rx: 48, ra: 14, rb: 25, cf: 0 }, P.rkPush);
  // ---- aimed at, dazed, coming in, falling
  P.guard = b({ lean: -3, tip: 14, rHx: 11, rHy: -32, lHx: 14, lHy: -31, rx: 9, ry: -28, ra: 24, rb: 13, rt: -30 });
  P.daze = b({ drop: 3, lean: 7, tip: 28, rHx: 14, rHy: -8, lHx: 4, lHy: -8, rx: 4, ry: -2, ra: 33, rb: 6, rt: 0 });
  P.arBow = b({ drop: 4, lean: 18, tip: 34, rHx: 25, rHy: -4, lHx: 28, lHy: -5, rx: 8, ry: -22, ra: 30 });
  P.arUp = b({ drop: -3, lean: 1, tip: -2, rHx: 12, rHy: -33, lHx: 14, lHy: -32, ry: -30 });
  P.flHit = b({ drop: -2, lean: -9, tip: -16, rHx: 12, rHy: -38, lHx: -8, lHy: -30, rn: 0 });
  P.flSag = b({ drop: 2, lean: 4, tip: 20, rHx: 14, rHy: -10, lHx: 8, lHy: -10, rn: 0 });
  P.flDown = b({ drop: 7, lean: 21, tip: 48, rHx: 26, rHy: -2, lHx: 29, lHy: -3, rn: 0 });
  return P;
})();

const bdcRigOf = p => { const G = clbRig(BDCK, p); G.ring = { x: p.rx, y: p.ry }; return G; };
// where bead i is, and whether it's on her near side
const bdcBead = (p, i) => { const a = (i / BDC_N + p.rph) * TAU, s = Math.sin(a), q = castAt({ x: p.rx, y: p.ry }, p.rt)(Math.cos(a) * p.ra, s * p.rb); return { p: q, z: s, f: p.ro > 0.5 || s > 0, i }; };
function clbBeadDot(p, r, lit, R) { prPart(); if (lit) { prNoRim(); prEll(p, r, r, R.lit); prDot(clbOff(p, -r * 0.4, -r * 0.4), R.lit.h); } else { prEll(p, r, r, R.bead); prDot(clbOff(p, -r * 0.4, -r * 0.5), R.bead.h); prDot(p, R.bead.d); } }
ART.beadcounter = {
  rest: 'idle', facing: 'left', poses: BDC_POSES, mass: 0.9, noSwing: true, hz: 60, hitY: 22, hitX: 4, front: 12, tall: 58, wide: 60, face: { x: 2, y: -30 },
  shoulder: () => ({ x: 0, y: -22 }),
  hurt: (h, p) => ({ lean: p.lean - 6, tip: p.tip - 14, drop: p.drop + 1, rHy: p.rHy - 6, lHy: p.lHy - 7, rb: p.rb + 4, rt: p.rt + 14 }),
  // Standing by she tells them over: a bead at a time goes through her fingers, her head bobs with each, and the whole ring creeps round with it
  idle(p, t, id, c) {
    const v = c && c.bdcV, M = clbMind(v, t, c, false), q = t + id * 1.3, K = ['drop', 'lean', 'tip', 'rHx', 'rHy', 'lHx', 'lHy', 'rx', 'ry', 'ra', 'rb', 'rt'], still = (1 - M.aim) * (1 - M.dz);
    const k = (q * 0.8) % 1, pull = k < 0.35 ? smooth(k / 0.35) : 1 - smooth((k - 0.35) / 0.65); p.rHx += 3 * pull * still; p.rHy += 2.4 * pull * still; p.lHx -= 1.6 * pull * still; p.tip += 5 * pull * still;
    const bow = castBump(q % 11, 6, 9, 0.8, 0.9) * still; p.lean += 0.7 * Math.sin(q * 1.2) + 8 * bow; p.tip += 16 * bow; p.drop += 0.5 + 0.5 * Math.sin(q * 1.6) + bow; p.ry += 1.5 * Math.sin(q * 1.1) - 4 * bow; p.rt += 3 * Math.sin(q * 0.7); p.rb += 1.2 * Math.sin(q * 0.9);
    clbMixIn(p, BDC_POSES.guard, M.aim, K); if (M.dz > 0) { clbMixIn(p, BDC_POSES.daze, M.dz, K); p.lean += 3 * Math.sin(t * 1.8) * M.dz; p.tip += 5 * Math.sin(t * 1.8 - 0.6) * M.dz; }
  },
  state(v, p, t, a) {
    const S = v.bdcS || (v.bdcS = { t, ph: 0 }), dt = clamp(t - S.t, 0, 0.1); S.t = t; const mine = a && a.actor === v.u, spd = v.u.broken ? 0 : mine && a.id === 'bdcReckon' ? 0.3 + 1.5 * clamp((t - a.t0 - 0.6) / 1.4, 0, 1) : mine ? 0.3 : 0.06;
    S.ph = (S.ph + spd * dt) % 1; p.rph = Math.round(S.ph * 480) / 480; const n = v.u.beads || 0; p.lit = mine && a.bdcN != null && t < a.blows[0].L ? a.bdcN : n; if (mine && a.id === 'bdcReckon' && t > a.blows[0].L - 0.2) p.rn = clamp((t - a.blows[0].L - 0.45) / 0.7, 0, 1); p.sw = clamp(View.dragOf(v, t) * 0.4, -4, 4);
    const G = v.bdcG = bdcRigOf(p), w = clbWorld(v); v.bdcHand = w(G.hand); v.bdcHandL = w(G.handL); v.bdcRing = w(G.ring); v.bdcP = p; v.bdcL = bdcLine(v, t, mine ? a : null);
  },
  draw(p, st, o = {}) {
    const ch = castRamps(BDCK), R = BDCK.R, G = bdcRigOf(p), L = G.lean, y = G.hipY, s = p.sw || 0; prBegin(-74, -100, 92, 14);
    const B = p.rn > 0.05 ? Array.from({ length: Math.round(BDC_N * p.rn) }, (_, i) => bdcBead(p, i)) : [], one = b => clbBeadDot(b.p, p.ro > 0.5 ? 3.1 : b.f ? 3 : 2.2, b.i < Math.round(p.lit), R), up = clamp(-p.drop / 10, 0, 1);
    B.filter(b => !b.f).sort((a, b) => a.z - b.z).forEach(one);
    castArm(G.sL, G.elL, G.handL, R.clothF, R.skin, 2); prPart(); prCap(G.elL, clbMix(G.elL, G.handL, 0.85), 2.4, 3.4, R.clothF);
    // the robe: spread round her on the boards; when she gets up it hangs to them
    const W = [[-6, y - 2], [6, y - 2], [lerp(11, 8, up), lerp(-8, -12, up)], [lerp(19, 12, up), -5], [lerp(20, 13, up), 0.6], [lerp(-17, -13, up), 0.6], [lerp(-19, -13, up), -3], [lerp(-11, -8, up), lerp(-9, -12, up)]];
    prPart(); prPoly(W.map(([x, v], i) => ({ x: x + (i < 2 ? L * 0.3 : s), y: v })), R.cloth, 0.95);
    for (const [a, b, c] of [[-3, -13, 'd'], [0, -4, 'l'], [2, 5, 'd'], [4, 13, 'l'], [-5, -8, 'm']]) prLine({ x: a + L * 0.2, y: y + 1 }, { x: b * lerp(1, 0.75, up) + s, y: -1 }, R.cloth[c], true);
    for (let x = -18; x < 22; x++) prLine({ x, y: -0.5 }, { x, y: -0.5 }, R.red[x % 4 ? 'm' : 'l'], true);
    castTorso(BDCK, G, BDCK.torso, ch);
    prLine({ x: 1 + L * 0.5, y: G.sR.y + 8 }, { x: 6 + s, y: -2 }, R.red.l, true); prLine({ x: 2 + L * 0.5, y: G.sR.y + 8 }, { x: 7 + s, y: -2 }, R.red.m, true);
    prPart(); prArtRot(p.shut > 0.5 ? BDCK.headShut : BDCK.head, ch, G.headX - 4, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
    castArm(G.sR, G.elR, G.hand, R.cloth, R.skin, 2.2); prPart(); prCap(G.elR, clbMix(G.elR, G.hand, 0.85), 2.6, 3.8, R.cloth); prLine(G.elR, clbOff(G.hand, -1, 2), R.cloth.d, true);
    if (p.cf > 0.04 && p.ro > 0.5) { const u = castAt({ x: p.rx, y: p.ry }, p.rt), k = Math.min(1, p.cf) * (0.3 + 0.7 * p.lit / BDC_MAX), N = Math.round(420 * k); for (let i = 0; i < N; i++) { const a = hash2(i, 1, 2) * TAU + p.rph * 9, d = Math.sqrt(hash2(i, 2, 2)) * (0.35 + 0.5 * p.cf), q = u(Math.cos(a) * p.ra * d, Math.sin(a) * p.rb * d); clbSpeck(q, R.lit[d < 0.3 ? 'h' : d < 0.55 ? 'l' : d < 0.7 ? 'm' : 'd'], d < 0.3 ? 1 : 0); } }
    B.filter(b => b.f).sort((a, b) => a.z - b.z).forEach(one);
    sprKeep(st, true, o.tint, '#ffe0b0');
  },
};
smoothArt(ART.beadcounter, { lag: { rt: 0.04, ry: 0.03 }, hold: { lean: 0.4, tip: 0.8 } });
ART.beadcounter.glowOf = function (v, t, out) { const n = v.bdcP ? v.bdcP.lit : 0; if (v.u.down || !(v.alpha > 0) || !n || !v.bdcRing) return; out.push({ x: v.bdcRing.x, y: v.bdcRing.y, r: 30 + 4 * n, col: [255, 190, 90], a: 0.05 + 0.022 * n }); };
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.beadcounter = { slant: 0, line: '#240e0a', drop: '#3c0c1c', fill: ['#fffce8', '#ffe890', '#ffb840', '#c03c50', '#7c1c34'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'beadcounter') c.bdcV = v; return c; };
}
