'use strict';
// THE SWEEPER's body, her broom and the heap (moves: sweeper-moves.js; effects: sweeper-fx.js). The look picked 2026-12-19 (A, the Stair Granny:
// tools/stair-elites.js, docs/look/foes/area3act1/6-sweeper.png): bent double under a broom twice her height. Head and torso in pixel letters, the
// shawl, the apron and the broom, twig by twig, in code.
//
// Pose channels over cast.js's (x+ toward the party):
//   wa   the broom: where its head points (degrees from her near hand: 0 at the party, 90 down)
//   but bl how much of the stick is behind her hand, and how far it is to the twigs      lg  where the far hand holds it (along the stick)
//   bn   the twigs bent over (they drag behind a sweep)      bf  the twigs on fire      wt  wet
//   pn   the dustpan in her far hand, off the stick          go gait  trotting          fl  facing the party

const SWPK = clbPerson({ cloth: ['#1a1018', '#3c2838', '#604458', '#8c6a80'], red: ['#4a0c10', '#94202c', '#d83c40', '#ff9088'], skin: ['#4a2c1e', '#9c6c50', '#c89870', '#e4bc90'], dims: { hip: 12, sh: 11, thigh: 5.4, shin: 5.6, headUp: 25, arm: 10, step: 7, lift: 4, bob: 1.2, handsStill: true }, pal: { J: '#78747c', W: '#b8b4bc', y: '#ffd870', Y: '#fff4c0', k: '#100a0c' },
  ramps: { apron: ['#4a4448', '#847c7c', '#b4aca4', '#e0d8cc'], shawl: ['#14282c', '#24505a', '#3c8088', '#84c0c0'], twig: ['#2c1a0c', '#6c4820', '#a87c3c', '#e0bc78'], twigF: ['#1c1008', '#48300f', '#74542a', '#a88450'], twigH: ['#4a3010', '#946830', '#d0a458', '#ffe8a8'], wet: ['#10202c', '#28485c', '#4c7c94', '#a8dcec'], tin: ['#1c2028', '#4a5260', '#8c96a8', '#dce4f0'] } });
SWPK.head = clbHead(['........rRRRRRr.........', '......rRRQQRRRRRr.......', '.....rRQQRRQQRRRRr......', '....rRRQRRRRRRQQRRr.....', '....rRQRRrrrrrrrrrr.....', '...rRRRRrWWJWWWJWW......', '...rRQRrWWJsSSSSSSS.....', '...rRRRrWJsaaaSSaaa.....', '...rRRRrWkkyYykkyYyk....', '...rRRRrJsSyyySSyyyS....', '....rRRrssSSSSSTTSSSS...', '....rRRrsSSsSSSTTTTSs...', '....rRRRrsSSaaaaasss....', '.....rRRRrsSSSSSSs......', '......rQRRrrsSSSs.......', '.....rQRrRRRrrr.........']);
// (shouting)
SWPK.headShut = SWPK.head.map((r, i) => (i === 15 ? '....rRRRrsSSakkkass.....' : i === 16 ? '.....rRRRrsSakkka.......' : r));
SWPK.torso = clbTorso(CLB_TM, { 12: '...12333333221..', 13: '..1223333333221.', 14: '.12233333333321.', 15: '.12233333333321.' });

const SWP_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 5, fb: -4, lean: 7, tip: 8, drop: 0, rHx: 12, rHy: -20, lHx: 13, lHy: -27, wa: -81, but: 20, bl: 34, lg: 9, bn: 0, bf: 0, wt: 0, pn: 0, go: 0, gait: 0, sw: 0, shut: 0 });
const SWP_POSES = (function () {
  const b = (o, from = SWP_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  P.swSet = b({ drop: 2, lean: 10, wa: -120, rHx: 8, rHy: -20, ff: 7, fb: -6 });
  P.swTrot = b({ adv: 1, go: 1, lean: 12, wa: -148, rHx: 6, rHy: -21, but: 16, bl: 26 });
  P.swPlant = b({ adv: 1, drop: 1, lean: 8, wa: -84, rHx: 13, rHy: -20, tip: 2 });
  P.swHome = b({ go: 1, fl: 0, lean: 10, wa: -140, rHx: 7, rHy: -21, but: 16, bl: 26 });
  // ---- Tidy Up. The broom a long way back, right through along the boards; reached out in front again, and everything pulled back past her
  P.tdBack = b({ adv: 1, drop: 2, lean: 2, tip: 2, ff: 9, fb: -8, rHx: -4, rHy: -22, wa: 150, but: 14, bl: 22, lg: -9, bn: -3 });
  P.tdSweep = b({ adv: 1, drop: 4, lean: 14, tip: 4, ff: 13, fb: -11, rHx: 17, rHy: -18, wa: 30, but: 18, bl: 22, lg: -10, bn: 8 });
  P.tdThru = b({ drop: 3, lean: 13, rHx: 19, rHy: -25, wa: -16, bn: -4, fby: 2 }, P.tdSweep);
  P.tdPull = b({ adv: 1, drop: 3, lean: 15, ff: 12, fb: -9, rHx: 18, rHy: -19, wa: 32, but: 16, bl: 24, lg: -9 });
  P.tdHeap = b({ adv: 1, drop: 4, lean: -3, tip: -4, ff: 11, fb: -10, rHx: -6, rHy: -19, wa: 152, but: 16, bl: 22, lg: -10, bn: -8 });
  P.tdHeapF = b({ lean: -5, rHx: -8, rHy: -26, wa: 196, bn: 5, ffy: 3 }, P.tdHeap);
  // ---- Swat. Up on her toes with it right over, flat down; down by her heel, and up under
  P.stUp = b({ adv: 1, drop: -2, lean: -2, tip: -10, ff: 7, fb: -5, rHx: 4, rHy: -39, wa: -122, but: 14, bl: 26, lg: -8, bn: -4, shut: 1 });
  P.stDown = b({ adv: 1, drop: 4, lean: 15, tip: 10, ff: 12, fb: -10, rHx: 18, rHy: -22, wa: 24, but: 16, bl: 24, lg: -9, bn: -7, shut: 1 });
  P.stDownF = b({ drop: 5, rHy: -19, wa: 33, bn: 5, shut: 0 }, P.stDown);
  P.stLow = b({ adv: 1, drop: 6, lean: 8, ff: 10, fb: -10, rHx: 4, rHy: -14, wa: 78, but: 18, bl: 14, lg: -10 });
  P.stChin = b({ adv: 1, drop: -2, lean: 3, tip: -12, ff: 10, fb: -7, rHx: 16, rHy: -30, wa: -38, but: 18, bl: 22, lg: -10, bn: 8, shut: 1 });
  P.stChinF = b({ drop: -3, rHy: -35, wa: -64, bn: -3, fby: 4 }, P.stChin);
  // ---- Mind Your Feet. Bent right down, round one way and back the other
  P.ftBack = b({ adv: 1, drop: 4, lean: 10, ff: 9, fb: -9, rHx: -2, rHy: -15, wa: 158, but: 12, bl: 20, lg: -8, bn: -3 });
  P.ftSweep = b({ adv: 1, drop: 6, lean: 17, tip: 14, ff: 13, fb: -11, rHx: 18, rHy: -10, wa: 14, but: 14, bl: 20, lg: -9, bn: 8 });
  P.ftThru = b({ lean: 15, rHx: 20, rHy: -13, wa: -8, bn: 10 }, P.ftSweep);
  P.ftBackB = b({ drop: 3, lean: 10, rHx: 14, rHy: -24, wa: -32, bn: 0, tip: 4 }, P.ftSweep);
  P.ftSweepB = b({ drop: 6, lean: 12, rHx: 15, rHy: -11, wa: 26, bn: -8 }, P.ftSweep);
  P.ftThruB = b({ lean: 6, rHx: 5, rHy: -12, wa: 72, bl: 14, bn: -10 }, P.ftSweep);
  // ---- Dustpan. Round to the heap, a scoop, up over her shoulder; and all of it at you
  P.pnTurn = b({ fl: 0, drop: 2, lean: 10, pn: 1, wa: -96, rHx: 4, rHy: -21, lHx: 16, lHy: -20, lg: 40 });
  P.pnDip = b({ drop: 6, lean: 17, tip: 16, lHx: 25, lHy: -7, rHy: -16 }, P.pnTurn);
  P.pnBack = b({ fl: 1, drop: 1, lean: -5, tip: -6, ff: 8, fb: -7, pn: 1, lg: 40, wa: -98, rHx: 2, rHy: -21, lHx: -15, lHy: -30 });
  P.pnFling = b({ fl: 1, drop: 3, lean: 13, ff: 13, fb: -10, pn: 1, lg: 40, wa: -112, rHx: -2, rHy: -20, lHx: 24, lHy: -30, shut: 1 });
  P.pnFlingF = b({ lean: 14, lHx: 23, lHy: -36, fby: 3 }, P.pnFling);
  P.pnShake = b({ drop: 1, lean: 8, pn: 1, lg: 40, lHx: 18, lHy: -20, wa: -90, rHx: 8 });
  // ---- Out of My Way. Levelled like a lance, dug in, and off
  P.svSet = b({ drop: 3, lean: 4, ff: 9, fb: -10, rHx: 2, rHy: -20, wa: -4, but: 18, bl: 24, lg: 10 });
  P.svLow = b({ drop: 6, lean: 2, ff: 8, fb: -13, rHx: -5, rHy: -18, tip: 4, ffy: 3 }, P.svSet);
  P.svRun = b({ adv: 0.88, go: 1, drop: 4, lean: 17, rHx: 3, rHy: -20, shut: 1 }, P.svSet);
  P.svHit = b({ adv: 1, drop: 5, lean: 19, ff: 14, fb: -13, rHx: 14, rHy: -20, wa: -6, bn: 0, shut: 1 }, P.svSet);
  P.svPush = b({ adv: 1.1, go: 0.6, drop: 6, lean: 22, rHx: 15, rHy: -21, shut: 1 }, P.svHit);
  // ---- Handle End. The broom turned round on her arm: the stick comes first
  P.hnBack = b({ adv: 1, drop: 3, lean: 3, ff: 8, fb: -8, rHx: -2, rHy: -21, wa: 178, but: 30, bl: 18, lg: -10 });
  P.hnPoke = b({ adv: 1, drop: 4, lean: 14, ff: 13, fb: -10, rHx: 15, rHy: -22, wa: 176, but: 30, bl: 18, lg: -11 });
  P.hnPokeF = b({ rHx: 16 }, P.hnPoke);
  P.hnBackB = b({ rHx: -1, rHy: -20, wa: 198, drop: 4 }, P.hnBack);
  P.hnPokeB = b({ drop: 6, lean: 16, rHx: 14, rHy: -17, wa: 204 }, P.hnPoke);
  P.hnPokeBF = b({ rHx: 15 }, P.hnPokeB);
  P.hnUp = b({ adv: 1, drop: 0, lean: 0, tip: -8, ff: 8, fb: -7, rHx: 4, rHy: -34, wa: 88, but: 32, bl: 14, lg: -10, shut: 1 });
  P.hnUpB = b({ drop: -2, lean: -4, rHx: -2, rHy: -37, wa: 58, tip: -12, ffy: 4 }, P.hnUp);
  P.hnBonk = b({ adv: 1, drop: 5, lean: 16, tip: 10, ff: 14, fb: -11, rHx: 17, rHy: -25, wa: 186, but: 32, bl: 14, lg: -10, shut: 1 });
  P.hnBonkF = b({ drop: 6, rHy: -22, wa: 194, shut: 0, fby: 2 }, P.hnBonk);
  // ---- Mop. Straight down between two boards, a stir, up streaming, and across
  P.mpDip = b({ drop: 1, lean: 6, ff: 8, fb: -6, rHx: 12, rHy: -34, wa: 92, but: 22, bl: 18, lg: -9 });
  P.mpDown = b({ drop: 6, lean: 12, tip: 14, rHy: -22, wa: 90 }, P.mpDip);
  P.mpStir = b({ lean: 8, rHx: 9, wa: 80, wt: 0.6 }, P.mpDown);
  P.mpUp = b({ drop: -1, lean: -3, tip: -6, ff: 9, fb: -7, rHx: -2, rHy: -33, wa: 208, but: 16, bl: 24, lg: -9, wt: 1, bn: 4 });
  P.mpSlosh = b({ drop: 5, lean: 14, ff: 14, fb: -11, rHx: 18, rHy: -17, wa: 28, but: 18, bl: 22, lg: -10, wt: 1, bn: 8, shut: 1 });
  P.mpSloshF = b({ drop: 4, rHx: 20, rHy: -23, wa: -12, bn: -4, shut: 0, wt: 0.6, fby: 3 }, P.mpSlosh);
  // ---- Spring Clean. Sleeves up; round, round, and round
  P.spRoll = b({ drop: 3, lean: 4, ff: 9, fb: -9, rHx: -3, rHy: -21, wa: 172, but: 12, bl: 26, lg: -8, shut: 1 });
  P.spGo = b({ adv: 0.6, fl: 0, drop: 3, lean: 6, ff: 8, fb: -8, rHx: 17, rHy: -22, wa: 2, but: 14, bl: 26, lg: -9, bn: 7 });
  P.spFront = b({ adv: 1, fl: 1, drop: 3, lean: 5, ff: 9, fb: -9, rHx: 18, rHy: -23, wa: 0, but: 14, bl: 26, lg: -9, bn: 8, shut: 1 });
  P.spBack = b({ fl: 0, ff: 7, fb: -7, rHy: -21, wa: 6 }, P.spFront);
  P.spThru = b({ lean: 2, rHx: 8, rHy: -30, wa: -60, bn: -3, ffy: 3 }, P.spFront);
  P.spPuff = b({ adv: 1, drop: 4, lean: 14, tip: 18, ff: 10, fb: -8, rHx: 17, rHy: -18, wa: -84, shut: 1 });
  // ---- Bonfire. Round to the heap, the twigs pushed into it till they catch; up, a torch as tall as a door; and the heap hit clean across
  P.fiTurn = b({ fl: 0, drop: 1, lean: 8, ff: 8, fb: -7, rHx: 10, rHy: -26, wa: 20, but: 18, bl: 20, lg: -9 });
  P.fiPoke = b({ drop: 4, lean: 14, rHx: 18, rHy: -18, wa: 22, ff: 11, fb: -9 }, P.fiTurn);
  P.fiPokeB = b({ lean: 12, rHx: 16, wa: 17, bf: 0.5 }, P.fiPoke);
  P.fiUp = b({ fl: 0, drop: -3, lean: -2, tip: -14, ff: 7, fb: -6, rHx: 6, rHy: -41, wa: -88, but: 18, bl: 28, lg: -9, bf: 1, shut: 1 });
  P.fiWind = b({ fl: 0, drop: 2, lean: 14, tip: -2, ff: 12, fb: -9, rHx: 18, rHy: -27, wa: 8, but: 18, bl: 26, lg: -9, bf: 1 });
  P.fiHit = b({ fl: 1, drop: 5, lean: 13, ff: 15, fb: -12, rHx: 17, rHy: -22, wa: 12, but: 18, bl: 24, lg: -10, bf: 1, bn: 9, shut: 1 });
  P.fiHitF = b({ drop: 4, rHx: 18, rHy: -32, wa: -42, bn: -4, fby: 3 }, P.fiHit);
  P.fiWatch = b({ drop: 1, lean: 8, tip: -2, rHx: 13, rHy: -21, wa: -80, bf: 0.8, shut: 1 });
  P.fiWatchB = b({ lean: 10, tip: 4, rHx: 14, wa: -76 }, P.fiWatch);
  P.fiPuff = b({ drop: 0, lean: 5, tip: -8, rHx: 13, rHy: -15, wa: -80, bl: 22, but: 12, bf: 0.15 });
  // ---- aimed at, dazed, coming in, falling
  P.guard = b({ drop: 3, lean: 2, tip: 0, ff: 8, fb: -8, rHx: 15, rHy: -22, lg: 10, wa: -62, but: 18, bl: 24 });
  P.daze = b({ drop: 5, lean: 13, tip: 26, ff: 8, fb: -8, rHx: 15, rHy: -16, wa: -84 });
  P.arSweep = b({ go: 1, fl: 0, lean: 12, rHx: 14, rHy: -20, wa: 34, but: 16, bl: 22, lg: -9, bn: 5 });
  P.arSweepB = b({ rHx: 4, rHy: -19, wa: 84, bl: 14, bn: -5 }, P.arSweep);
  P.arSee = b({ lean: 4, tip: -10, rHx: 12, rHy: -20 });
  P.arShake = b({ drop: -1, lean: 8, tip: -6, ff: 7, rHx: 14, rHy: -32, wa: -60, but: 16, bl: 28, shut: 1 });
  P.flHit = b({ drop: 1, lean: -5, tip: -18, ff: 8, fb: -6, ffy: 3, rHx: 8, rHy: -28, wa: -110, shut: 1 });
  P.flLean = b({ drop: 4, lean: 12, tip: 16, rHx: 15, rHy: -19, wa: -82 });
  P.flSit = b({ drop: 8, lean: 9, tip: 34, ff: 13, fb: 6, rHx: 16, rHy: -11, wa: -50, but: 8 });
  return P;
})();

// her broom, from the hand along ang: the stick, the twigs in three rounds of red cord, every twig its own length
function swpBroom(h, ang, p, R) {
  const L = p.bl, u = clbStick(h, ang, -p.but, L, 1.4, R.wood), l = 30, w = 12, T = p.wt > 0.5 ? [R.wet, R.twigF, R.wet] : [R.twig, R.twigF, R.twigH];
  for (let i = 0; i < 26; i++) { const s = (hash2(i, 3, 7) - 0.5) * 2, n = l * (0.78 + 0.34 * hash2(i, 5, 7)) * (1 - Math.abs(s) * 0.16) * (p.bf > 0.1 && i % 3 === 0 ? 0.82 : 1); prPart(); if (i > 4) prNoRim(); prChain([u(L - 7, s * 1.6), u(L + l * 0.25, s * w * 0.55 + p.bn * 0.2), u(L - 2 + n, s * w + p.bn)], [1.3, 1.2, 0.5], i % 4 === 0 ? T[2] : i % 3 ? T[0] : T[1]); if (p.bf > 0.1) { const q = u(L - 2 + n, s * w + p.bn); if (hash2(i, 9, 2) < p.bf) { clbSpeck(q, CLB_G[3 + (i % 2)], 1, true); clbSpeck(u(L - 5 + n * 0.8, s * w * 0.9 + p.bn * 0.8), CLB_G[2], 0, true); } } }
  prPart(); prPoly([u(L - 8, -2.4), u(L + 5, -w * 0.5), u(L + 5, w * 0.5), u(L - 8, 2.4)], T[0], 0.8); for (const k of [-6, -2, 2.4]) { prPart(); prNoRim(); prCap(u(L + k, -2.2 - (k + 6) * 0.17), u(L + k, 2.2 + (k + 6) * 0.17), 1, 1, R.red); }
}
const swpRigOf = p => { const G = clbRig(SWPK, p), u = castAt(G.hand, p.wa); if (p.lg < 30) G.fitL(u(p.lg)); G.u = u; G.head = u(p.bl + 20, p.bn * 0.7); G.headA = u(p.bl + 2); G.butt = u(-p.but); return G; };
ART.sweeper = {
  rest: 'idle', facing: 'left', poses: SWP_POSES, mass: 0.8, stride: 14, stepSfx: 'swpStep', noSwing: true, hz: 60, hitY: 18, hitX: 4, front: 12, tall: 52, wide: 50, face: { x: 8, y: -26 },
  shoulder: () => ({ x: 0, y: -22 }),
  hurt: (h, p) => ({ lean: p.lean - 9, tip: p.tip - 16, drop: p.drop + 1, ffy: 2, rHy: p.rHy - 4, wa: p.wa - 14, shut: 1 }),
  // Standing by she leans on it and mutters, her head going from side to side; then she can't bear it, and sweeps the bit in front of her, twice, and leans again
  idle(p, t, id, c) {
    const v = c && c.swpV, M = clbMind(v, t, c, false), q = t + id * 1.7, K = CLB_STAND.concat(['but', 'bl', 'bn', 'lg']), still = (1 - M.aim) * (1 - M.dz), T = q % 7.5;
    p.drop += 0.5 + 0.5 * Math.sin(q * 2); p.lean += 0.6 * Math.sin(q * 1.1); p.tip += 4 * Math.sin(q * 1.6) * Math.sin(q * 0.5); p.wa += 1.4 * Math.sin(q * 1.1); if (T < 3 && Math.sin(q * 9) > 0.55) p.shut = 1;
    const s = castBump(T, 3.6, 6.4, 0.4, 0.4) * still; if (s > 0) { const w = Math.sin((T - 3.6) * 7.4); clbMixIn(p, { drop: 2, lean: 12, tip: 8, rHx: 12 + 5 * w, rHy: -20, wa: 58 - 24 * w, but: 16, bl: 20, lg: -9, bn: -5 * Math.cos((T - 3.6) * 7.4), ff: 7, fb: -6, lHx: p.lHx, lHy: p.lHy, wb: p.wb }, s, K); if (v) v.swpBrush = s > 0.9 ? Math.floor((T - 3.6) * 7.4 / Math.PI) : null; }
    clbMixIn(p, SWP_POSES.guard, M.aim, K); if (M.aim > 0.6) p.shut = 1; if (M.dz > 0) { clbMixIn(p, SWP_POSES.daze, M.dz, K); p.lean += 4 * Math.sin(t * 1.9) * M.dz; p.wa += 7 * Math.sin(t * 1.9 + 0.5) * M.dz; p.shut = 0; }
  },
  state(v, p, t, a) {
    if (a && a.id === 'swpSpring') { const k = 1 - Math.abs(2 * p.fl - 1), s = k * k * (3 - 2 * k); p.bl = lerp(p.bl, 6, s); p.but = lerp(p.but, 4, s); p.wa = lerp(p.wa, 74, s); p.rHx = lerp(p.rHx, 5, s); p.bn *= 1 - s; p.lean *= 1 - 0.7 * s; }          // (going round: the broom swings past the front of her)
    p.sw = clamp(View.dragOf(v, t) * 0.5, -5, 5) * (p.fl > 0.5 ? 1 : -1); const G = v.swpG = swpRigOf(p), w = clbWorld(v); v.swpTip = w(G.head); v.swpHand = w(G.hand); v.swpButt = w(G.butt); v.swpPanAt = w(G.handL); v.swpP = p; clbTrail(v, t, w(G.headA), w(G.u(p.bl + 27, p.bn)));
    if (v.swpBrush != null && v.swpBrush !== v.swpBrush0 && !a) { Fx.kind('swpPuff', { x: v.swpTip.x, y: v.u.y, r: 5, t0: t, life: 0.4, seed: v.swpBrush }); Sfx.play('swpBrush', 0, { k: 0.4 }); } v.swpBrush0 = v.swpBrush; v.swpBrush = null;
  },
  draw(p, st, o = {}) {
    const ch = castRamps(SWPK), R = SWPK.R, G = swpRigOf(p), broom = () => swpBroom(G.hand, p.wa, p, R), behind = G.hand.x < -1 && Math.cos(p.wa * D2R) < 0; prBegin(-90, -112, 90, 24);
    clbBody(SWPK, p, R, G, ch, { arm: 'shawl', armF: 'cloth', hand: 'skin', handF: 'skin', leg: 'cloth', legF: 'clothF', boot: 'wood', thick: 1.1,
      back() { if (behind) broom(); },
      mid() { const b = { x: 2 + G.lean * 0.4, y: G.hipY }, s = -p.sw; prPart(); prPoly([clbOff(b, -8, -5), clbOff(b, 7, -5), clbOff(b, 11 + s, 8.4), clbOff(b, -11 + s, 8.4)], R.cloth, 0.95); for (const k of [-6, -1, 4]) prLine(clbOff(b, k * 0.6, -2), clbOff(b, k * 1.4 + s, 8), R.cloth.d, true); prPart(); prPoly([clbOff(b, 1, -6), clbOff(b, 8, -5), clbOff(b, 11 + s, 6), clbOff(b, 3 + s, 7)], R.apron, 0.8); prLine(clbOff(b, 4, -3), clbOff(b, 6 + s, 6), R.apron.d, true);
        const q = { x: 1 + G.lean * 0.8, y: G.sR.y + 1 }; prPart(); prPoly([clbOff(q, -9, -2), clbOff(q, 6, -3), clbOff(q, 8, 4), clbOff(q, 3, 11), clbOff(q, -6, 9), clbOff(q, -11, 5)], R.shawl, 0.9); for (let k = -10; k < 7; k += 3) prLine(clbOff(q, k, 6 + (k > -6 ? 3 : 0)), clbOff(q, k - 0.6 + s * 0.4, 12), R.shawl.l); },
      held() { if (!behind) broom(); },
      front() { if (p.pn > 0.5) { const t = castAt(clbOff(G.handL, 4, -1), p.fl < 0.5 ? 10 : -16); prPart(); prPoly([t(-4, -5), t(-4, 5), t(13, 7), t(13, -7)], R.tin, 0.85); prLine(t(-3, -4), t(12, -6), R.tin.h, true); prLine(t(-3, 4), t(12, 6), R.tin.d, true); } } });
    sprKeep(st, true, o.tint, '#ffd8b0');
  },
};
smoothArt(ART.sweeper, { lag: { bn: 0.03 }, hold: { lean: 0.5, tip: 0.8 } });
ART.sweeper.glowOf = function (v, t, out) { const p = v.swpP; if (p && p.bf > 0.2 && v.swpTip) out.push({ x: v.swpTip.x, y: v.swpTip.y, r: 40 + 40 * p.bf, col: [255, 160, 70], a: 0.3 * p.bf }); };
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.sweeper = { slant: 0.05, line: '#2c1a0c', drop: '#4a0c10', fill: ['#fff4c0', '#ffd870', '#d83c40', '#94202c', '#4a0c10'] };
{ const ic0 = View.idleCtx; View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'sweeper') c.swpV = v; return c; }; }

// ---------------------------------------------------------------- the heap: grey ash with the embers in it showing, more of it and brighter for every one
const SWPH = { pal: {}, ramps: { ash: ['#2a2630', '#4e4852', '#7a727c', '#b4aab0'] } }, SWPH_T = ['#1e1a22', '#332e38', '#4a444e', '#665e68', '#8c8288', '#b8aeb0'].map(PK);
ART.swpile = {
  rest: 'idle', facing: 'left', poses: { idle: { n: 0, q: 0, tm: 0 } }, mass: 0.5, ownFall: true, hz: 30, hitY: 12, hitX: 4, front: 6, wide: 34, tall: 26, face: { x: 0, y: -16 }, tagUp: 8, hurt: () => ({ q: 1 }), idle() {},
  state(v, p, t) {
    const u = v.u, S = v.swpS || (v.swpS = { n: 0, t, out: null }), dt = clamp(t - S.t, 0, 0.1); S.t = t; S.n += (u.hp - S.n) * clamp(dt * (u.hp > S.n ? 9 : 14), 0, 1);
    if (!u.down) { v.alpha = 1; v.fallT = null; S.seen = true; } else { v.alpha = S.seen && S.n > 0.15 ? 1 : 0; v.fallT = null; if (!v.alpha) S.seen = false; } p.n = S.n; p.tm = Math.floor(t * 12); const h = v.swpHitT != null ? t - v.swpHitT : 9; p.q = h < 0.3 ? Math.sin(h * 40) * 2 * (1 - h / 0.3) : 0; v.swpN = S.n;
  },
  draw(p, st, o = {}) {
    castRamps(SWPH); const n = p.n, w = 11 + 3 * n, h = 5 + 2.4 * n; prBegin(-40, -44, 40, 8);
    if (n > 0.05) { clbMass(clbFrame({ x: p.q, y: -h * 0.42 }, 0), [[0, 0, w, h * 0.62, h * 0.5], [-w * 0.25, -h * 0.34, w * 0.5, h * 0.46, h * 0.4], [w * 0.36, -h * 0.1, w * 0.42, h * 0.36, h * 0.3]], (x, y, l) => SWPH_T[clamp(Math.round(l * 4 + (hash2(x, y, 5) - 0.5) * 1.8), 0, 5)]);
      for (let i = 0; i < Math.min(5, Math.ceil(n)); i++) { const a = [[0, -0.8], [-0.5, -0.42], [0.46, -0.38], [-0.12, -0.3], [0.2, -0.62]][i], k = clamp(n - i, 0, 1), q = { x: a[0] * w + p.q, y: a[1] * h - 1 }; prPart(); prNoRim(); clbEmber(q, (2.2 + 0.5 * Math.sin(p.tm * 0.7 + i * 2)) * k, 1); }
      for (let i = 0; i < 4 * n; i++) { const x = (hash2(i, 1, 8) - 0.5) * 1.6 * w, y = -hash2(i, 2, 8) * h * 0.9 * (1 - Math.abs(x) / w); if (Math.sin(p.tm * 0.5 + i * 3) > 0) clbSpeck({ x: x + p.q, y }, CLB_G[1 + (i % 3)], 0, true); } }
    sprKeep(st, true, o.tint, '#ffb070');
  },
};
ART.swpile.glowOf = function (v, t, out) { const n = v.swpN || 0; if (n > 0.2 && v.alpha > 0) out.push({ x: v.x, y: v.y - 8, r: 22 + 9 * n, col: [255, 140, 60], a: 0.08 + 0.05 * n + 0.02 * Math.sin(t * 7) }); };
