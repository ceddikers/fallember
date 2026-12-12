'use strict';
// THE COLLECTOR WITH THE METEOR HAMMER: his poses (plan 45, 3.2; step 17). He hardly moves his feet; the weight pulls the rest
// of him about. The channels: js/foes/collector.js. Which move uses which: collector-moves.js.
{
  const A = (n, o) => cqPoseAdd(n, Object.assign({ w: 2, wh: 1, wa: 90, gp: 0, rl: 21, lf: 1, ff: 12, fb: -10, drop: 1, rHx: -5, rHy: -30 }, o));
  // the rope run out to where the weight is lying
  A('idleHo', { ff: 13, fb: -11, drop: 3, lean: -2, tip: 4, lHx: 21, lHy: -37, rHx: 8, rHy: -33 });
  // hauling it back
  A('yGrip', { ff: 18, fb: -11, drop: 6, lean: 7, tip: 12, lHx: 25, lHy: -34, rHx: 16, rHy: -32, face: 4 });
  A('yGrip2', { ff: 19, fb: -12, drop: 7, lean: 8, tip: 4, lHx: 26, lHy: -36, rHx: 17, rHy: -34, face: 5 });
  A('yTaut', { ff: 22, fb: -10, drop: 9, lean: -7, tip: 0, lHx: 23, lHy: -38, rHx: 13, rHy: -36, face: 1, sho: 2 });
  A('yPull', { ff: 25, fb: -8, drop: 11, lean: -16, tip: -6, tw: -0.2, lHx: 1, lHy: -40, rHx: -13, rHy: -36, face: 1, cfl: 0.6 });
  A('yPullF', { ff: 25, fb: -8, drop: 12, lean: -18, tip: -10, tw: -0.3, lHx: -1, lHy: -43, rHx: -15, rHy: -38, face: 1, cfl: 0.8 });
  A('chCatch', { ff: 16, fb: -10, drop: 1, lean: -4, tip: -8, lHx: 17, lHy: -62, eL: -1, rHx: -4, rHy: -36, face: 4 });
  A('chCatch2', { drop: 4, lean: 2, tip: 8, lHx: 23, lHy: -41, face: 4 });
  // ---- Long Reach
  A('chUp', { lHx: 10, lHy: -69, eL: -1, tip: -8, sho: 1, face: 4 });
  A('chSpin', { ff: 14, fb: -12, drop: 2, lHx: 5, lHy: -71, eL: -1, tip: -4, sho: 2, rHx: -8, rHy: -34 });
  A('chSpin2', { ff: 16, fb: -14, drop: 5, lean: -2, lHx: 3, lHy: -71, eL: -1, tip: 0, sho: 3, face: 4, cfl: 0.7, rHx: -9, rHy: -35 });
  A('chThrow0', { ff: 17, fb: -15, drop: 8, lean: -9, lHx: -6, lHy: -69, eL: -1, tip: -2, tw: 0.2, sho: 3, face: 1, cfl: 0.8, rHx: -2, rHy: -38 });
  A('chThrow', { ff: 25, fb: -15, drop: 5, lean: 14, lHx: 27, lHy: -56, tip: 8, tw: 0.8, face: 1, cfl: 0.9, rHx: -12, rHy: -38 });
  A('chThrowF', { ff: 25, fb: -15, drop: 7, lean: 17, lHx: 28, lHy: -45, tip: 14, tw: 0.8, cfl: 0.6, rHx: -13, rHy: -34, fby: 2 });
  A('chHold', { ff: 24, fb: -10, drop: 8, lean: -7, lHx: 24, lHy: -40, rHx: 13, rHy: -37, tip: 0, tw: 0.2, face: 1, sho: 2 });
  A('chHoldB', { ff: 24, fb: -9, drop: 11, lean: -13, lHx: 21, lHy: -38, rHx: 10, rHy: -35, tip: -4, tw: 0, sho: 2, face: 4 });
  A('chLet', { ff: 17, fb: -10, drop: 5, lean: -3, lHx: 21, lHy: -37, rHx: 9, rHy: -33, tip: 4 });
  // ---- Wrap
  const W = (n, o) => A(n, Object.assign({ adv: 1 }, o));
  W('chLow', { ff: 16, fb: -13, drop: 7, lean: 4, lHx: 21, lHy: -38, tip: 8, face: 4 });
  W('chLow2', { ff: 18, fb: -15, drop: 10, lean: 2, lHx: 17, lHy: -35, tip: 4, face: 4, tw: -0.1, cfl: 0.5 });
  W('chSling', { ff: 25, fb: -15, drop: 9, lean: 15, lHx: 27, lHy: -37, tip: 6, tw: 0.8, face: 1, cfl: 0.8 });
  W('chSlingF', { ff: 25, fb: -14, drop: 5, lean: 13, lHx: 27, lHy: -52, tip: 4, tw: 0.8, cfl: 0.5, fby: 2 });
  W('chGrip', { ff: 23, fb: -12, drop: 7, lean: 9, lHx: 26, lHy: -45, rHx: 18, rHy: -42, tip: 6, tw: 0.4, face: 5 });
  W('chHaul0', { ff: 24, fb: -11, drop: 10, lean: 8, lHx: 27, lHy: -41, rHx: 19, rHy: -39, tip: 8, tw: 0.4, face: 1, sho: 2 });
  W('chElbow0', { ff: 21, fb: -13, drop: 7, lean: -12, lHx: 1, lHy: -38, rHx: -14, rHy: -37, tip: 0, tw: -0.5, face: 1, cfl: 0.8 });
  W('chElbow', { ff: 26, fb: -17, drop: 7, lean: 15, lHx: 18, lHy: -33, rHx: -4, rHy: -43, eR: -1, tip: 6, tw: 1, face: 1, cfl: 1 });
  W('chElbowF', { ff: 26, fb: -17, drop: 9, lean: 18, lHx: 17, lHy: -31, rHx: -3, rHy: -42, eR: -1, tip: 12, tw: 1, cfl: 0.5 });
  W('chTurn', { ff: 20, fb: -13, drop: 3, lean: 4, lHx: 22, lHy: -50, rHx: 13, rHy: -46, tip: 2, tw: 0.5, face: 4 });
  W('chWind2', { ff: 21, fb: -12, drop: 2, lean: 9, lHx: 26, lHy: -59, rHx: 17, rHy: -55, tip: 4, tw: 0.7, face: 5, sho: 3 });
  W('chYankO', { ff: 26, fb: -8, drop: 12, lean: -16, lHx: 0, lHy: -33, rHx: -15, rHy: -31, tip: -6, tw: -0.5, face: 1, cfl: 1 });
  W('chYankF', { ff: 26, fb: -7, drop: 13, lean: -19, lHx: -4, lHy: -34, rHx: -18, rHy: -33, tip: -12, tw: -0.6, cfl: 0.7 });
  // ---- Skipping Stone: the arm comes down with each bounce and goes up with it
  A('chSkA', { ff: 14, fb: -12, drop: 2, lean: -1, lHx: 7, lHy: -70, eL: -1, tip: -2, sho: 2, face: 4, cfl: 0.4 });
  A('chSkHigh', { ff: 16, fb: -14, drop: 0, lean: -9, lHx: -5, lHy: -70, eL: -1, tip: -10, sho: 3, ffy: 5, cfl: 0.7, face: 1 });
  A('chSkDown', { ff: 25, fb: -14, drop: 11, lean: 16, lHx: 27, lHy: -38, tip: 14, tw: 0.8, face: 1, cfl: 0.8 });
  A('chSkUp', { ff: 22, fb: -11, drop: 1, lean: -4, lHx: 15, lHy: -69, eL: -1, tip: -12, tw: 0.4, sho: 3 });
  A('chSkDown2', { ff: 24, fb: -15, drop: 13, lean: 13, lHx: 22, lHy: -29, rHx: 12, rHy: -29, tip: 16, tw: 0.4, face: 1, cfl: 0.5 });
  A('chSkUp2', { ff: 23, fb: -12, drop: 1, lean: 5, lHx: 26, lHy: -64, eL: -1, rHx: 14, rHy: -56, tip: -4, tw: 0.7, sho: 2 });
  A('chSkDown3', { ff: 27, fb: -15, drop: 15, lean: 20, lHx: 28, lHy: -35, rHx: -14, rHy: -42, tip: 20, tw: 1, face: 1, cfl: 1 });
  A('chSkUp3', { ff: 19, fb: -9, drop: -2, lean: -10, lHx: 5, lHy: -71, eL: -1, rHx: -10, rHy: -33, tip: -16, tw: 0.2, sho: 3, fby: 4, cfl: 0.4 });
  // ---- Every Knot: wound on him (k.., k..2), and shot off him (k..S, k..F). Ne neck, El elbow, Ba back, Kn knee, He heel
  const K = (n, o) => A(n, Object.assign({ rHx: -4, rHy: -35 }, o));
  K('chSide', { ff: 14, fb: -12, drop: 2, lHx: 25, lHy: -52, tip: 2, face: 4 });
  K('chSide2', { ff: 15, fb: -12, drop: 0, lean: -2, lHx: 22, lHy: -60, eL: -1, tip: -6, sho: 2, cfl: 0.4 });
  K('kNe', { ff: 14, fb: -13, drop: 3, lean: 5, lHx: 15, lHy: -63, eL: -1, tip: 18, sho: -1, face: 4 });
  K('kNe2', { ff: 15, fb: -14, drop: 5, lean: -8, lHx: 11, lHy: -65, eL: -1, tip: -16, sho: 2, face: 3 });
  K('kNeS', { ff: 23, fb: -15, drop: 8, lean: 17, lHx: 21, lHy: -52, tip: 30, tw: 0.6, face: 1, cfl: 0.8 });
  K('kNeF', { ff: 23, fb: -14, drop: 5, lean: 14, lHx: 23, lHy: -49, tip: 16, tw: 0.6, face: 5 });
  K('kEl', { ff: 14, fb: -12, drop: 2, lean: 1, lHx: 9, lHy: -60, eL: 1, tip: 4, face: 4 });
  K('kEl2', { ff: 15, fb: -14, drop: 5, lean: -10, lHx: 5, lHy: -58, eL: 1, tip: 0, tw: -0.4, face: 4, sho: 2 });
  K('kElS', { ff: 25, fb: -16, drop: 6, lean: 16, lHx: 8, lHy: -52, eL: 1, tip: 8, tw: 0.2, face: 1, cfl: 0.9 });
  K('kElF', { ff: 25, fb: -15, drop: 5, lean: 13, lHx: 21, lHy: -56, eL: 1, tip: 6, tw: 0.5, cfl: 0.4 });
  K('kBa', { ff: 12, fb: -14, drop: 4, lean: 7, lHx: 17, lHy: -47, rHx: -16, rHy: -37, tip: 8, tw: -0.5, face: 4 });
  K('kBa2', { ff: 11, fb: -16, drop: 8, lean: 10, lHx: 11, lHy: -42, rHx: -19, rHy: -39, tip: 14, tw: -1, face: 4 });
  K('kBaS', { ff: 24, fb: -13, drop: 5, lean: -2, lHx: 27, lHy: -48, rHx: 14, rHy: -40, tip: -6, tw: 1, face: 1, cfl: 1 });
  K('kBaF', { ff: 24, fb: -12, drop: 4, lean: 3, lHx: 27, lHy: -55, rHx: 11, rHy: -42, tip: -2, tw: 1, cfl: 0.5 });
  K('kKn', { ff: 15, fb: -8, ffy: 19, drop: 1, lean: -2, lHx: 22, lHy: -52, tip: 12, face: 4 });
  K('kKn2', { ff: 14, fb: -7, ffy: 25, drop: 3, lean: -9, lHx: 19, lHy: -56, tip: 6, face: 4, sho: 2 });
  K('kKnS', { ff: 30, fb: -7, ffy: 19, drop: 2, lean: -15, lHx: 11, lHy: -55, rHx: -15, rHy: -38, tip: -2, tw: 0.5, face: 1, cfl: 0.8 });
  K('kKnF', { ff: 26, fb: -10, ffy: 4, drop: 4, lean: 3, lHx: 20, lHy: -50, tip: 6, tw: 0.4 });
  K('kHe', { ff: 8, fb: -19, fby: 14, drop: 2, lean: 8, lHx: 21, lHy: -50, tip: 10, face: 4 });
  K('kHe2', { ff: 7, fb: -24, fby: 22, drop: 5, lean: 9, lHx: 23, lHy: -45, tip: 12, face: 4, tw: 0.3 });
  K('kHeS', { ff: 4, fb: 23, fby: 24, drop: 1, lean: -10, lHx: 8, lHy: -56, rHx: -17, rHy: -40, tip: -8, tw: -0.4, face: 1, cfl: 1 });
  K('kHeF', { ff: 8, fb: 19, fby: 5, drop: 4, lean: -4, lHx: 18, lHy: -52, tip: 2, tw: 0 });
  A('chLook', { ff: 12, fb: -10, drop: 0, lean: 0, lHx: 17, lHy: -38, rHx: 4, rHy: -36, tip: -4, face: 2 });
  A('chTwo', { ff: 18, fb: -11, drop: 5, lean: 7, lHx: 25, lHy: -43, rHx: 16, rHy: -41, tip: 8, face: 4 });
  A('chTwo2', { ff: 23, fb: -13, drop: 10, lean: 15, lHx: 27, lHy: -40, rHx: 19, rHy: -38, tip: 8, tw: 0.5, face: 5, sho: 1 });
  A('chPull', { ff: 27, fb: -8, drop: 14, lean: -18, lHx: -4, lHy: -36, rHx: -18, rHy: -34, tip: -10, tw: -0.5, face: 1, cfl: 1, sho: 2 });
  A('chPullF', { ff: 27, fb: -7, drop: 15, lean: -21, lHx: -6, lHy: -38, rHx: -19, rHy: -36, tip: -16, tw: -0.6, face: 1, cfl: 0.5, sho: 2 });
  // ---- taken up off the road
  A('chPickT', { ff: 14, fb: -10, drop: 4, lean: 6, rl: 44, lHx: 26, lHy: -49, tip: 8, face: 4 });
  A('chPickF', { ff: 13, fb: -9, drop: 0, lean: -3, rl: 16, lHx: 23, lHy: -58, eL: -1, tip: -4 });
}
