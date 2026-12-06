'use strict';
// (v0.27.0) Victory: each party member's own motion into a pose, played when a fight is won and on the Party
// screen as someone joins (the user: "create a victory motion into pose for each character ... they can do it
// and then they're the ones in that area"). Keys as in a move: [seconds, pose, ease-in time, ease]. The last
// pose is held. The end poses are added to each art's table here.

(function addVictoryPoses() {
  // the hero: the blade swept low and up over his head, then brought down to lie back over his shoulder,
  // standing tall and turned to us
  const H = GCH.poses;
  H.vic = Object.assign({}, H.idle, { face: 1, crouch: 3, leanF: -0.04, twist: 0.15, hRf: 8, hRs: 8, hRu: 72, hLf: -4, hLs: -12, hLu: 42, bYaw: -1.1, bPitch: 2.5 });
  // the mage: the book thrown up, caught and hugged, her free hand up beside her face
  const M = MAGE_POSES;
  M.vic = Object.assign({}, M.idle, { lEx: 9, lEy: -22, lHx: 12, lHy: -31, tip: -4, glow: 1, palm: 1, drop: 0, lean: -1 });
  M.vicCatch = Object.assign({}, M.idle, { drop: 2, tip: 3, glow: 0.8 });
  // the duelist: a flourish, the salute, then the point flicked down to the floor and his free hand on his hip
  DUEL_POSES.vic = castPose({ ff: 3, fb: -3, tip: -4, lean: -1, rEx: 3, rEy: -16, rHx: 7, rHy: -14, wa: 68, lEx: -7, lEy: -16, lHx: -4, lHy: -12, wb: 120 });
  // (v0.29.1, from the user's reference sheet) a skater's finish: up on the front foot, the back foot crossed behind on
  // its toe, the dagger hand flung high, the rapier low and out, chin up
  DUEL_POSES.vicSk = castPose({ ff: 1, fb: -4, fby: 2, drop: -1, lean: -2, tip: -10, rEx: 6, rEy: -17, rHx: 11, rHy: -13, wa: 38, lEx: -2, lEy: -30, lHx: -3, lHy: -37, wb: -80 });
  // the archer: an arrow drawn and loosed at the sky, then the bow down along her leg, a hand on her hip
  ARCH_POSES.vic = castPose(Object.assign({}, ARCH_POSES.idle, { tip: -4, rEx: -8, rEy: -16, rHx: -4, rHy: -11 }));
  // the healer: one toll of the bell, the lantern lifted high, then held close with her free hand at her heart
  HEAL_POSES.vic = castPose(healHold(9, -17, -90, { ff: 3, fb: -3, tip: -5, lEx: 4, lEy: -17, lHx: 5, lHy: -19, glow: 0.8 }));
})();

const VICTORY = {
  hero: { from: 'ready', keys: [[0.32, 'gatherB', 0.32, 'out'], [0.5, 'cutB', 0.18, 'in'], [0.68, 'followB', 0.18, 'out'], [1.05, 'vic', 0.3, 'in']] },
  mage: { from: 'ready', keys: [[0.25, 'hop', 0.25, 'out'], [0.6, 'stormUp', 0.35, 'out'], [1.0, 'vicCatch', 0.3, 'in'], [1.45, 'vic', 0.4, 'out']] },
  // (v0.29.1) the salute, a pirouette, the blade whirled overhead, and the skater's finish
  duelist: { from: 'ready', keys: [[0.3, 'salute', 0.3, 'out'], [0.62, 'salute', 0.3], [0.7, 'spA', 0.08], [0.77, 'spB', 0.02], [0.84, 'spA', 0.02], [0.91, 'spB', 0.02], [0.98, 'spA', 0.02], [1.12, 'flour', 0.12, 'out'], [1.26, 'flourB', 0.1], [1.4, 'flour', 0.1], [1.85, 'vicSk', 0.3, 'out']] },
  archer: { from: 'ready', keys: [[0.3, 'drawUp', 0.3, 'out'], [0.55, 'fullUp', 0.25], [0.9, 'fullUp', 0.35], [0.95, 'looseUp', 0.05, 'in'], [1.25, 'looseUpF', 0.3, 'out'], [1.75, 'vic', 0.5, 'out']] },
  healer: { from: 'ready', keys: [[0.3, 'tollUp', 0.3, 'out'], [0.45, 'toll', 0.15, 'in'], [0.75, 'tollF', 0.3, 'out'], [1.1, 'raiseUp', 0.35], [1.45, 'raise', 0.35, 'out'], [2.0, 'vic', 0.55, 'out']] },
};
// how long until each is in its pose
const vicLength = kind => { const V = VICTORY[kind]; return V ? V.keys[V.keys.length - 1][0] : 0; };

// The pose t seconds into the victory of a fighter of this kind (null if it has none)
function vicPose(kind, t) {
  const V = VICTORY[kind]; if (!V) return null;
  const P = ART[kind === 'hero' ? 'heroGC' : kind].poses;
  return Object.assign({}, poseAt(V.keys.map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] })), P, V.from, Math.max(0, t)));
}

// A party member's sprite at a moment of their victory, outside a fight (the Party screen). S keeps the
// member's own rig and frame between calls.
function vicSprite(S, kind, t) {
  const A = ART[kind === 'hero' ? 'heroGC' : kind], p = vicPose(kind, t);
  S.v = S.v || { x: 0, y: 0, lift: 0, art: A, u: { id: 0 } }; S.st = S.st || {};
  // a breath once they are in their pose
  if (t > vicLength(kind) + 0.4 && 'drop' in p) p.drop += Math.floor((t + kind.length) * 10) % 26 < 13 ? 0 : 1;
  if (A.live) {
    const live = A.live(S.v, p, t, true);
    if (live.key + Looks.key('hero') !== S.key) { S.key = live.key + Looks.key('hero'); GC.hunterFrame(S.st, live.J, heroSwordPal(), live.f, { rim: '#ffd6a8' }); }
  } else {
    const key = Object.values(p).map(n => Math.round(n * 4)).join() + Looks.key(kind);
    if (key !== S.key) { S.key = key; A.draw(p, S.st, {}); }
  }
  return S.st;
}
