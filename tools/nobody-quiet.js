'use strict';
// THE SECRET BOSS's last form, round three (plan 51). The user, 2026-12-14: "i think i wanna change the final form wings as they are a bit extra,
// can we find some other forms or ideas". The same body, hair, arm and blade as nobody-full.js; the great coat is gone, and each look has one quiet idea instead.
//  nqA · COAT ON THE SHOULDERS: sleeves empty, hanging still. Only its lining shines.
//  nqB · COAT OFF: he let it drop. The black has gone up his arm to the jaw, and the blade is part of the arm.
//  nqC · TWO TAILS: the coat is cut short; two long thin tails hang in the air behind him.
//  nqD · INSIDE OUT: the same coat, worn the other way round. The lining is pale.
//  nqE · THE SHADOW: hands in pockets, coat shut, nothing on him at all. The road under him is black, and the blade is coming up out of it.
// Needs nobody-full.js first.
NBW.ramps.white = ['#4a4860', '#8c8aa2', '#c6c4d4', '#f4f3fa']; NBW.ramps.whiteF = ['#3a384e', '#6c6a82', '#9c9ab0', '#d2d0e0']; castRamps(NBW);
// a thin run of the shine along P
function nqLine(P, w = 1, ph = 0) { for (let i = 0; i <= 160; i++) { const t = i / 160, q = snPt(P, t), H = NB_HUE[Math.floor(((t * 2.6 + ph) % 1) * 5.99)]; for (let k = 0; k < w; k++) rbSpeck({ x: q.x - k, y: q.y }, H[k ? 1 : 2], 0, true); } }
// the pool: black on the road, slow rings of shine in it. Drawn last, so it only fills what is empty
function nqPool(x, rx, ry, seed = 1) {
  for (let y = -ry; y <= ry; y++) for (let X = -rx; X <= rx; X++) {
    const a = Math.atan2(y / ry, X / rx), d = Math.hypot(X / rx, y / ry), e = 0.86 + 0.09 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 11 + seed * 2); if (d > e) continue;
    let c = d > e - 0.07 ? NB_INK2 : NB_INK;          // (three long curves of shine, each thickest in its middle)
    for (const [r, a0, a1, k] of [[0.74, 0.5, 2.5, 0], [0.5, 3.5, 5.3, 2], [0.36, 0.1, 1.5, 4]]) { const A = (a + TAU) % TAU; if (A < a0 || A > a1) continue; const u = (A - a0) / (a1 - a0), w = 0.07 * Math.sin(Math.PI * u), z = Math.abs(d - r - 0.05 * Math.sin(a * 3 + seed)); if (z < w + 0.02) c = NB_HUE[Math.floor(k + u * 3.9) % 6][z < w * 0.6 ? 2 : 1]; }
    rbSpeck({ x: x + X, y: y - 1 }, c, 0);
  }
}
const nqTail = (f, R, W = R.coat, WF = R.coatF) => {          // (the coat under the belt, hanging still)
  stCloth(f([[2, -2], [4, 8], [5, 18]]), f([[6, -2], [8, 8], [9.6, 17]]), WF, [[0.7, 0.7, 0, 1, 3, 0.8]], { pts: 1, deep: 0.12 });
  stCloth(f([[-6, -3], [-8, 8], [-11, 20]]), f([[-1, -2], [-1.6, 9], [-3, 21]]), W, [[0.85, 0.85, 0, 0.95, 3, 0.9], [0.4, 0.4, 0.2, 1, 2, 1.4]], { pts: 2, deep: 0.12 });
};
const nqHair = (o, R) => { for (const [a, b, d, l, w] of [[4, 3, 150, 27, 2.6], [2.4, 6, 138, 29, 2.8], [2, 9, 126, 27, 2.6], [3, 12, 112, 22, 2.2], [3, 5, 164, 20, 2]]) stLock(stBlow(o(a, b), d, l, -26, 14), w, R.hairA); };          // (it falls down his back, the ends lifting a little)
const nqFist = (h, R) => { prPart(); prEll(h, 2, 1.9, R.metal); prDot(h, R.metal.h); };
const NQ_STAND = { ff: 6, fb: -6, lean: 0, tip: 4 };

nbFull('nqA', 'Coat on the shoulders', { ...NQ_STAND, rHx: -10, rHy: -23, elR: [-3.4, 8], lHx: 5, lHy: -27, elL: [4.6, 7.4], wa: 146 }, (p, R, G, ch, f, o) => {
  // the far half, behind everything: its lining toward us
  nbSilk(f([[-6, -14], [-13, 2], [-17, 14], [-19, 25]]), f([[6, -14], [7, 2], [6, 14], [5, 24]]), { n: 4, ph: 0.8, pts: 4, deep: 0.08 }); nqHair(o, R); nbBoots(G, R);
  stCloth(f([[-6, -3], [-7, 8], [-8, 13]]), f([[5, -3], [6, 8], [7, 12]]), R.coatF, [[0.5, 0.5, 0.1, 1, 0, 1], [0.8, 0.8, 0, 1, 2, 0.8]], { pts: 2, deep: 0.1 });
  owTorso(NBW, G, NBW.torso, ch, 16); nbSleeve(G.sL, G.elL, G.handL, R.coatF, 2.2);
  nbBlade(G.hand, p.wa, 58, 2.6, R, { up: -1, butt: 10, cloth: [[100, 15, 14, 1.3]] }); nbArmX(G.sR, G.elR, G.hand, R, 0.2); nqFist(G.hand, R);
  // the coat's own shoulders, and the near half hanging off them with its sleeve empty
  stCloth(f([[-7, -15], [-14, -2], [-18, 12], [-21, 25]]), f([[-3, -15.6], [-7.6, -2], [-10, 12], [-11, 25]]), R.coat, [[0.25, 0.25, 0, 1, 2, 1.4], [0.62, 0.62, 0.05, 1, 0, 1.2], [0.86, 0.86, 0, 1, 3, 0.8]], { pts: 2, deep: 0.1 });
  nqLine(f([[-3, -14], [-7.4, -2], [-9.8, 12], [-10.8, 24]]), 1, 0.2);
  stCloth(f([[3, -15.6], [8, -4], [10, 9], [11, 23]]), f([[7, -14], [12, -3], [15, 9], [17, 22]]), R.coatF, [[0.5, 0.5, 0, 1, 0, 1], [0.86, 0.86, 0, 1, 3, 0.8]], { pts: 1, deep: 0.1 });
  nqLine(f([[3, -14], [8, -4], [10, 9], [11, 22]]), 1, 0.7);
  nbHeadX(G, R, ch, p, o);
});

nbFull('nqB', 'Coat off', { ...NQ_STAND, rHx: -12, rHy: -21, elR: [-5, 7.6], lHx: 5, lHy: -27, elL: [4.6, 7.4], wa: 128 }, (p, R, G, ch, f, o) => {
  nqHair(o, R); nbSleeve(G.sL, G.elL, G.handL, R.skin, 1.9); nbBoots(G, R);
  // all that is left of it: one length of cloth from the belt
  stCloth(f([[-6, -3], [-10, 8], [-15, 19]]), f([[-2, -2], [-4, 9], [-8, 21]]), R.coat, [[0.8, 0.8, 0, 0.95, 3, 0.9], [0.4, 0.4, 0.2, 1, 2, 1.2]], { pts: 2, deep: 0.16 });
  owTorso(NBW, G, NBW.torso.slice(0, 13), ch, 16);
  // no join between his arm and the blade: it runs down out of the sleeve of black
  const q = castAt(G.hand, p.wa), L = 46; nbArmX(G.sR, G.elR, G.hand, R, 0.2); prPart(); prPoly([q(-4, -1.6), q(4, -2.2), q(L * 0.55, -2.6), q(L, 0.6), q(L * 0.6, 2), q(3, 2.2), q(-4, 1.6)], R.metal, 0.25); nbOil(0.75, 0.4); prLine(q(0, -2), q(L * 0.55, -2.4), R.mask.h, true); prLine(q(L * 0.55, -2.4), q(L - 1, 0.2), R.mask.h, true);
  nbHeadX(G, R, ch, p, o);
  // where it has got to: up the neck and over the jaw
  for (const [P, w] of [[[[3, 19], [4.4, 15.6], [4, 12], [5.4, 8.6]], 0.1], [[[7, 18.6], [8, 15.6], [9.6, 13.6]], 0.6]]) nqLine(P.map(a => o(...a)), 1, w);
});

nbFull('nqC', 'Two tails', { ...NQ_STAND, rHx: -12, rHy: -23, elR: [-5, 7.4], lHx: 5, lHy: -27, elL: [4.6, 7.4], wa: 152 }, (p, R, G, ch, f, o) => {
  for (const [a, d, l, b, w, ph] of [[[-3, -13], 158, 92, 34, 2.8, 0.2], [[-5, -11], 142, 78, 46, 2.5, 2.4]]) { const P = stBlow(f([a])[0], d, l, b, 16), Z = P.map((z, i) => { const n = P[Math.min(P.length - 1, i + 1)], y0 = P[Math.max(0, i - 1)], t = Math.atan2(n.y - y0.y, n.x - y0.x), h = w * (0.55 + 0.45 * i / 7); return [{ x: z.x - Math.sin(t) * h, y: Math.min(-1, z.y + Math.cos(t) * h) }, { x: z.x + Math.sin(t) * h, y: Math.min(-1, z.y - Math.cos(t) * h) }]; }); stCloth(Z.map(z => z[0]), Z.map(z => z[1]), R.coat, [[0.75, 0.75, 0, 1, 2, 1]], { pts: 2, deep: 0.1 }); nqLine(Z.map(z => z[1]), 1, ph * 0.3); }
  nqHair(o, R); nbCoatArm(G.sL, G.elL, G.handL, R.coatF, R); nbBoots(G, R);
  stCloth(f([[-6, -3], [-7.6, 3], [-9, 8]]), f([[5, -3], [6.6, 3], [8, 7]]), R.coat, [[0.3, 0.3, 0, 1, 2, 1.4], [0.64, 0.64, 0, 1, 0, 1], [0.9, 0.9, 0, 1, 3, 0.8]], { pts: 3, deep: 0.16 });
  owTorso(NBW, G, NBW.torso, ch, 16); nbBlade(G.hand, p.wa, 60, 2.6, R, { up: -1, butt: 10, cloth: [[96, 15, 14, 1.3]] }); nbArmX(G.sR, G.elR, G.hand, R, 0.2); nqFist(G.hand, R); nbHeadX(G, R, ch, p, o);
});

const NQ_WHITE = Object.assign({}, NBW, { pal: Object.assign({}, NBW.pal, { c: '#6c6a82', C: '#8c8aa2', d: '#c6c4d4', D: '#f4f3fa' }) });
(() => { const k = 'nqD', pose = { ...NQ_STAND, rHx: -12, rHy: -23, elR: [-5, 7.4], lHx: 5, lHy: -27, elL: [4.6, 7.4], wa: 152 };
  NQ_WHITE.ramps = Object.assign({}, NBW.ramps, { coat: NBW.ramps.white, coatF: NBW.ramps.whiteF }); delete NQ_WHITE.R; delete NQ_WHITE.ch; castRamps(NQ_WHITE);
  owLook(k, 'Inside out', NQ_WHITE, { idle: pose, act: pose }, { tall: 60, hitY: 28, hitX: 6, front: 6, face: { x: 1, y: -46 } }, (p, R, G, ch) => {
    G.elR = rbOff(G.sR, ...pose.elR); G.elL = rbOff(G.sL, ...pose.elL); const f = stF(0, G.hipY), o = (a, b) => rbOnHead(G, p.tip, a, b);
    nqHair(o, R); nbCoatArm(G.sL, G.elL, G.handL, R.coatF, R); nbBoots(G, R); 
    stCloth(f([[1.6, -2], [4, 8], [6, 21]]), f([[6.4, -3], [10, 8], [14, 20]]), R.coatF, [[0.7, 0.7, 0, 1, 3, 0.8], [0.35, 0.35, 0.1, 1, 0, 1]], { pts: 1, deep: 0.1 });
    stCloth(f([[-7, -4], [-11, 8], [-17, 22]]), f([[-0.6, -2], [-1.4, 9], [-3.4, 23]]), R.coat, [[0.8, 0.8, 0, 0.95, 3, 1], [0.56, 0.56, 0.1, 1, 0, 1.2], [0.28, 0.28, 0.1, 1, 2, 1.6]], { pts: 2, deep: 0.1 }); nqLine(f([[-0.8, -1], [-1.6, 9], [-3.6, 21]]), 1, 0.1); nqLine(f([[2, -1], [4.2, 8], [6.2, 20]]), 1, 0.5);
    owTorso(NQ_WHITE, G, NBW.torso, ch, 16); nbBlade(G.hand, p.wa, 60, 2.6, R, { up: -1, butt: 10, cloth: [[96, 15, 14, 1.3]] }); nbArmX(G.sR, G.elR, G.hand, R, 0.2); nqFist(G.hand, R); nbHeadX(G, R, ch, p, o);
  }); })();

nbFull('nqE', 'The shadow', { ...NQ_STAND, rHx: -6, rHy: -25, elR: [-4.6, 7], lHx: 6, lHy: -26, elL: [4.2, 7.4], wa: 90 }, (p, R, G, ch, f, o) => {
  nqHair(o, R); nbCoatArm(G.sL, G.elL, G.handL, R.coatF, R); nbBoots(G, R); nqTail(f, R); owTorso(NBW, G, NBW.torso, ch, 16);
  nbSleeve(G.sR, G.elR, G.hand, R.coat, 2.4); prPart(); prNoRim(); prLine(rbOff(G.hand, -2, 1), rbOff(G.hand, 2, 2), R.coat.h); nbHeadX(G, R, ch, p, o);
  // the blade, grip first, half out of the road
  const H = { x: 24, y: -30 }; nbBlade(H, 84, 32, 3.2, R, { butt: 11, cloth: [[150, 15, -30, 1.4]] });
  nqPool(2, 46, 10, 2);
});
