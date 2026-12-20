'use strict';
// THE CHAIN WARDEN's body (moves: chainwarden-moves.js; effects: chainwarden-fx.js). The look picked 2026-12-19 (A, the Gatekeeper:
// tools/stair-people.js, docs/look/foes/area3act1/3-chain-warden.png). Head and torso in pixel letters, the limbs, the robe, the keys, the chain and
// the lock in code. The lock is in his hand until it's on somebody; from then on the chain runs across the stage (cwdLine, in the effects file).
//
// Pose channels over cast.js's (x+ toward the party):
//   la ll  the lock on the end of its chain: which way it hangs or swings from his near hand (90 straight down) and how far off
//   sl     how loose the chain across the stage is (0 tight .. 1 on the floor)      lp lk  it thrown up in a loop: how high, and where its top is
//   tw     the far hand on the chain by the near one      go gait  walking      fl  facing the party
// and worked out as he goes (state()): li (the lock is in his hand), sw (the robe's swing)

const CWDK = clbPerson({ cloth: ['#120c22', '#221a3e', '#382c62', '#54468a'], red: ['#4e3208', '#a0701c', '#dca83c', '#ffe69c'], skin: CLB_PALE, dims: { hip: 23, sh: 12, thigh: 10.6, shin: 11, headUp: 30, arm: 10.5, step: 11, lift: 4, bob: 1.4 }, pal: { i: '#ffc860', u: '#08060e' } });
CWDK.head = clbHead(['...........cCCc.........', '.........cCCddCCc.......', '.......cCCddDDddCCc.....', '......cCddDDDDdddCCR....', '.....cCddDDdddddCCCrR...', '.....cCdDDddCCcccuurR...', '....cCddDddCcuuuuuuuR...', '....cCddDdCcuuuuuuuur...', '....cCddddCuuiiuuuiir...', '....cCddddCuuuuuuuuur...', '....cCdddCCuuusSSSsu....', '....cCCddCCcuusSSSs.....', '.....cCddCCCuuusSSs.....', '.....cCCddCCcuuusr......', '......cCCdCCCcuur.......', '.......ccCCCCCc.........']);
CWDK.headShut = CWDK.head.map(r => r.replace(/i/g, 'u'));
CWDK.torso = clbTorso(CLB_TM, { 0: '...1223443321...', 1: '..122334RR3321..', 2: '..12334rRRr321..', 3: '.123344rRR43321.' });

const CWD_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 6, fb: -6, lean: 1, tip: 0, drop: 0, rHx: 15, rHy: -34, lHx: 7, lHy: -21, la: 90, ll: 21, sl: 0.45, lp: 0, lk: 0.5, tw: 0, go: 0, gait: 0, li: 1, sw: 0, shut: 0 });
const CWD_POSES = (function () {
  const b = (o, from = CWD_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  P.hold = b({ lean: -2, tip: 2, ff: 9, fb: -7, drop: 2, rHx: 15, rHy: -29, lHx: 6, lHy: -25, sl: 0.4 });
  // ---- Lock On. The lock lifted off its hang, round over his head and round again, and let go
  P.lkSet = b({ drop: 3, lean: 4, ff: 9, fb: -8, rHx: 10, rHy: -30, la: 110, ll: 18, lHx: 12, lHy: -26, tw: 0.5 });
  P.lkUp = b({ drop: 1, lean: -2, ff: 10, fb: -9, rHx: 1, rHy: -55, la: -70, ll: 24, lHx: 14, lHy: -32, tip: -4 });
  P.lkRound = b({ lean: 1, rHx: 4, rHy: -56, la: -430, ll: 30 }, P.lkUp);
  P.lkRoundB = b({ lean: -5, drop: 3, rHx: -5, rHy: -52, la: -770, ll: 30, ffy: 4, ff: 12 }, P.lkUp);
  P.lkThrow = b({ drop: 4, lean: 10, ff: 18, fb: -13, rHx: 23, rHy: -39, la: -724, ll: 26, lHx: -9, lHy: -24, tip: 4, sl: 0.1 });
  P.lkThru = b({ drop: 6, lean: 12, rHx: 23, rHy: -31, fby: 3, sl: 0.2 }, P.lkThrow);
  P.lkWatch = b({ drop: 3, lean: 4, ff: 12, fb: -9, rHx: 16, rHy: -28, la: -630, lHx: 8, lHy: -25, sl: 0.5, tip: 4 });
  // ---- Yank. Hand over hand until it's nearly straight; a tug; further out along it, and then he sits back on it with all of him
  P.yaTake = b({ drop: 3, lean: 2, ff: 10, fb: -8, rHx: 13, rHy: -29, lHx: 19, lHy: -30, sl: 0.25 });
  P.yaReach = b({ drop: 5, lean: 9, ff: 13, fb: -9, rHx: 20, rHy: -29, lHx: 24, lHy: -31, sl: 0.12, tip: 4 });
  P.yaTug = b({ drop: 4, lean: -4, ff: 14, fb: -9, rHx: 8, rHy: -28, lHx: 14, lHy: -30, sl: 0 });
  P.yaTugF = b({ lean: -2, rHx: 10, sl: 0.12 }, P.yaTug);
  P.yaReachB = b({ drop: 4, lean: 12, ff: 15, fb: -8, rHx: 22, rHy: -31, lHx: 27, lHy: -34, sl: 0.22, tip: 2 });
  P.yaSink = b({ drop: 8, lean: 6, ff: 17, fb: -8, rHx: 18, rHy: -29, lHx: 23, lHy: -32, sl: 0.06, tip: 8 });
  P.yaHaul = b({ drop: 9, lean: -15, ff: 20, fb: -8, rHx: -2, rHy: -29, lHx: 5, lHy: -32, sl: 0, tip: -16, ffy: 3 });
  P.yaHaulF = b({ drop: 11, lean: -17, rHx: -5, rHy: -27, lHx: 1, lHy: -30, fb: -13, ffy: 0 }, P.yaHaul);
  P.yaEase = b({ drop: 4, lean: -2, ff: 12, fb: -9, rHx: 12, rHy: -28, lHx: 8, lHy: -26, sl: 0.35 });
  // ---- Slack and Snap. His hands come down and the chain with them; a flick of the wrist; loose again, his arm a long way up; and down
  P.slLoose = b({ drop: 4, lean: 8, ff: 11, fb: -8, rHx: 17, rHy: -19, lHx: 8, lHy: -20, sl: 1, tip: 10 });
  P.slDip = b({ drop: 7, lean: 10, rHx: 19, rHy: -13, lHx: 6, lHy: -18 }, P.slLoose);
  P.slFlick = b({ drop: 3, lean: 2, ff: 12, fb: -10, rHx: 18, rHy: -38, lHx: 4, lHy: -22, sl: 0.9 });
  P.slFlickF = b({ drop: 5, lean: 5, rHx: 20, rHy: -27, sl: 0.8 }, P.slFlick);
  P.slHigh = b({ drop: 0, lean: -7, ff: 12, fb: -10, rHx: -4, rHy: -55, lHx: 13, lHy: -32, sl: 0.9, tip: -8, ffy: 5 });
  P.slCrack = b({ drop: 8, lean: 13, ff: 19, fb: -13, rHx: 24, rHy: -24, lHx: -7, lHy: -22, sl: 0, tip: 8 });
  P.slCrackF = b({ drop: 9, rHy: -20, fby: 3, sl: 0.08 }, P.slCrack);
  // ---- Rail Slam. A turn of it round each fist, down into his knees, up with everything; and down
  P.raWrap = b({ drop: 3, lean: 2, ff: 9, fb: -9, rHx: 13, rHy: -26, lHx: 15, lHy: -33, sl: 0.5 });
  P.raSink = b({ drop: 11, lean: 12, ff: 13, fb: -12, rHx: 14, rHy: -17, lHx: 17, lHy: -18, sl: 0.9, tip: 12 });
  P.raUp = b({ drop: -1, lean: -4, ff: 9, fb: -9, rHx: 3, rHy: -57, lHx: 8, lHy: -57, sl: 0.1, lp: 0.85, lk: 0.42, tip: -12 });
  P.raTop = b({ drop: -2, lean: -9, rHx: -5, rHy: -56, lHx: 0, lHy: -57, lp: 1.06, lk: 0.5, ffy: 4 }, P.raUp);
  P.raDown = b({ drop: 12, lean: 15, ff: 18, fb: -13, rHx: 19, rHy: -16, lHx: 23, lHy: -18, sl: 0.5, lp: 0.12, lk: 0.95, tip: 12 });
  P.raDownF = b({ drop: 13, rHy: -13, lHy: -15, lp: 0, sl: 0.7 }, P.raDown);
  // ---- Lock and Drop. Up to you with it trailing; round low; on round, over his head; and down
  P.drSet = b({ drop: 5, lean: 7, ff: 9, fb: -9, rHx: 6, rHy: -24, la: 118, ll: 18, lHx: 12, lHy: -24 });
  P.drWalk = b({ adv: 1, go: 1, drop: 2, lean: 6, rHx: -2, rHy: -27, la: 128, ll: 17, lHx: 12, lHy: -25 });
  P.drBack = b({ adv: 1, drop: 7, lean: -3, ff: 10, fb: -12, rHx: -13, rHy: -30, la: 158, ll: 24, lHx: 14, lHy: -30 });
  P.drLow = b({ adv: 1, drop: 7, lean: 9, ff: 17, fb: -13, rHx: 19, rHy: -27, la: 34, ll: 25, lHx: -8, lHy: -23 });
  P.drLowF = b({ drop: 5, lean: 6, rHx: 17, rHy: -36, la: -28 }, P.drLow);
  P.drRise = b({ adv: 1, drop: 2, lean: -1, ff: 13, fb: -11, rHx: 3, rHy: -54, la: -105, ll: 25, lHx: 10, lHy: -30, tip: -4 });
  P.drTop = b({ drop: -1, lean: -8, rHx: -5, rHy: -55, la: -152, ll: 24, lHx: 1, lHy: -54, tw: 0.8, ffy: 5, tip: -8 }, P.drRise);
  P.drOver = b({ adv: 1, drop: 11, lean: 15, ff: 19, fb: -14, rHx: 20, rHy: -27, la: 32, ll: 25, lHx: 16, lHy: -27, tw: 0.8, tip: 12 });
  P.drOverF = b({ drop: 12, rHy: -23, la: 38, fby: 3 }, P.drOver);
  P.drPick = b({ adv: 1, drop: 4, lean: 3, ff: 11, fb: -9, rHx: 12, rHy: -31, la: 90, ll: 21, lHx: 9, lHy: -24 });
  P.cwdHome = b({ go: 1, fl: 0, drop: 1, lean: 5, rHx: 9, rHy: -33, lHx: 8, lHy: -24, ll: 19 });
  // ---- aimed at, dazed, coming in, falling
  P.guard = b({ drop: 3, lean: -2, rHx: 13, rHy: -42, lHx: 15, lHy: -35, ll: 19, ff: 8, fb: -8 });
  P.daze = b({ drop: 9, lean: 8, tip: 20, ff: 11, fb: -11, rHx: 14, rHy: -19, ll: 12, la: 90, lHx: 10, lHy: -18, sl: 1 });
  P.arWalk = b({ go: 1, drop: 1, lean: 5, rHx: 4, rHy: -30, la: 132, ll: 20, lHx: 10, lHy: -24 });
  P.arStop = b({ drop: 2, lean: 2, rHx: 12, rHy: -36, la: 78, ll: 21, lHx: 8, lHy: -23 });
  P.arLift = b({ drop: 0, lean: 3, rHx: 20, rHy: -50, la: 90, ll: 19, lHx: 8, lHy: -23, tip: -4 });
  P.flHit = b({ drop: 2, lean: -10, tip: -16, ff: 11, fb: -8, ffy: 4, rHx: 12, rHy: -46, la: 60, lHx: 12, lHy: -40, shut: 1 });
  P.flKnee = b({ drop: 13, lean: 5, tip: 14, ff: 15, fb: -13, rHx: 17, rHy: -15, la: 90, ll: 8, lHx: 13, lHy: -18, shut: 1 });
  P.flBow = b({ drop: 15, lean: 14, tip: 34, rHx: 20, rHy: -9, ll: 5, lHx: 17, lHy: -10, ff: 16, fb: -15 }, P.flKnee);
  return P;
})();

const cwdRigOf = p => { const G = clbRig(CWDK, p); if (p.tw > 0) G.fitL(clbMix(G.handL, clbOff(G.hand, 2, 4), clamp(p.tw, 0, 1))); const u = castAt(G.hand, p.la); G.lock = u(p.ll); if (G.lock.y > -11) G.lock.y = -11; G.lockEnd = u(p.ll + 13); return G; };
ART.chainwarden = {
  rest: 'idle', facing: 'left', poses: CWD_POSES, mass: 1.3, stride: 22, stepSfx: 'cwdStep', noSwing: true, hz: 60, hitY: 30, hitX: 4, front: 14, tall: 72, wide: 52, face: { x: 2, y: -46 },
  shoulder: () => ({ x: 0, y: -36 }),
  hurt: (h, p) => ({ lean: p.lean - 7, tip: p.tip - 12, drop: p.drop + 2, ffy: 2, rHy: p.rHy - 4, lHy: p.lHy - 6, lHx: p.lHx - 3 }),
  // Standing by: the lock turns slowly on its chain, his breath lifts his shoulders, and now and then he holds it up and looks in its keyhole.
  // With somebody in it he stands back on his heels with both hands on the chain and takes in the slack, hand over hand
  idle(p, t, id, c) {
    const v = c && c.cwdV, M = clbMind(v, t, c, v && v.u.cwdOn), q = t + id * 1.7, br = Math.sin(q * 1.7), still = (1 - M.aim) * (1 - M.dz) * (1 - M.want), K = CLB_STAND.concat(['la', 'll', 'sl', 'tw']);
    p.drop += 0.6 + 0.6 * br; p.lean += 0.5 * Math.sin(q * 0.9); p.la += 5 * Math.sin(q * 1.5); p.rHy += 0.7 * br; p.tip += 1.5 * Math.sin(q * 0.8);
    const T = q % 9, look = castBump(T, 4.2, 7, 0.45, 0.45) * still; if (look > 0) { p.rHx = lerp(p.rHx, 17, look); p.rHy = lerp(p.rHy, -52, look); p.ll = lerp(p.ll, 17, look); p.tip += 9 * look; p.lean += 2 * look; p.la += 7 * Math.sin(T * 4) * look; p.lHx = lerp(p.lHx, 14, look); p.lHy = lerp(p.lHy, -32, look); }
    if (M.want > 0) { clbMixIn(p, CWD_POSES.hold, M.want, K); const k = (q * 0.55) % 1, h = k < 0.5 ? smooth(k * 2) : 1 - smooth(k * 2 - 1); p.rHx += 5 * h * M.want; p.lHx += 10 * (1 - h) * M.want; p.lHy -= 3 * (1 - h) * M.want; p.lean += (1.5 * h - 1) * M.want; p.sl += 0.14 * Math.sin(q * 3.4) * M.want; }
    clbMixIn(p, CWD_POSES.guard, M.aim, v && v.u.cwdOn ? ['drop', 'lean', 'ff', 'fb'] : K);
    if (M.dz > 0) { clbMixIn(p, CWD_POSES.daze, M.dz, K); p.lean += 4 * Math.sin(t * 1.8) * M.dz; p.tip += 4 * Math.sin(t * 1.8 - 0.6) * M.dz; }
  },
  state(v, p, t, a) {
    const dg = View.dragOf(v, t) * (p.fl > 0.5 ? 1 : -1); p.sw = clamp(dg * 0.7, -8, 8); const G = v.cwdG = cwdRigOf(p), w = clbWorld(v);
    v.cwdHand = w(G.hand); v.cwdSl = p.sl; v.cwdLp = p.lp; v.cwdLk = p.lk; v.cwdL = cwdLine(v, t, a && a.actor === v.u ? a : null); p.li = v.cwdL ? 0 : 1; clbTrail(v, t, w(G.lock), w(G.lockEnd));
  },
  draw(p, st, o = {}) {
    const ch = castRamps(CWDK), R = CWDK.R, G = cwdRigOf(p); prBegin(-74, -124 - Math.round(p.air || 0), 74, 16);
    const lock = () => { if (p.li < 0.5) return; clbChain([G.hand, clbMix(G.hand, G.lock, 0.5), castAt(G.hand, p.la)(Math.max(1, p.ll - 9))], R.chain, 1.1); clbLock(G.lock, 1.75, R.chain, p.la - 90, R.gold); };
    const behind = G.hand.x < -6 || (Math.cos(p.la * D2R) < -0.4 && G.hand.y < -40);
    clbBody(CWDK, p, R, G, ch, { arm: 'cloth', armF: 'clothF', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'iron', skirt: 'cloth', sleeve: 1, swing: -p.sw,
      back() { if (behind) lock(); },
      mid() {          // chain over his shoulder and across his chest, the gold line down his robe, and a ring of keys
        const a = clbOff(G.sR, 0, -2), b = { x: 6 + G.lean * 0.3, y: G.hipY - 1 }; clbChain(clbHang(a, b, 3, 10), R.chain); clbChain(clbHang(clbOff(a, 3, -1), clbOff(b, 3, -4), 3, 10), R.chain);
        for (const s of [-1, 1]) prLine({ x: s * 3 + 1, y: G.hipY + 4 }, { x: s * 5 + 2 - p.sw, y: -4 }, R.red.m, true);
        const k = { x: -5 + G.lean * 0.2, y: G.hipY + 2 }; prPart(); prNoRim(); for (let i = 0; i < 12; i++) prDot(clbOff(k, Math.cos(i * 0.52) * 2.4, Math.sin(i * 0.52) * 2.4), R.gold.l); for (const d of [60, 90, 118]) { const u = castAt(clbOff(k, 0, 2), d + p.sw * 3.5); prLine(u(0), u(6), R.gold.m); prLine(u(5), u(5, 1.6), R.gold.l); } },
      held() { if (!behind) lock(); },
      front() { if (p.li < 0.5) clbChain([clbOff(G.hand, 0, 1), clbMix(G.hand, G.handL, 0.5), clbOff(G.handL, -1, 2), clbOff(G.handL, -4, 12)], R.chain); } });
    sprKeep(st, true, o.tint, '#b8a8ff');
  },
};
smoothArt(ART.chainwarden, { lag: { ll: 0.03 }, hold: { lean: 0.6, tip: 0.8 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.chainwarden = { slant: 0, line: '#120c22', drop: '#221a3e', fill: ['#fff6d8', '#ffe69c', '#dca83c', '#a0701c', '#4e3208'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'chainwarden') c.cwdV = v; return c; };
}
