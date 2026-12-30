'use strict';
// THE MAGISTRATE (docs/plan/56-three-more-secret-bosses.md, section 4, step 15): his laws, the Sentence, his plain moves and his mind.
// His body, entrance and fall: magistrate.js. The hung tablet, chains, trails and sounds: magistrate-fx.js. Everything of his starts with mj.
//
// HIS RULE. A round is from one of his turns to the next. As each of his turns starts he strikes the floor and a law goes up over the stage
// (F.mjLaws: [{ id, t0 }], one at first, more from half health: magistrate2-moves.js). It binds both sides until his next turn.
//   the party   May break it. The action works, and then comes THE SENTENCE at once, on whoever broke it (F.mjDue), outside the turn order.
//               Blocked CLEAN the tablet cracks and that law is struck from his book for the fight (F.mjStruck). Not blocked, they are Held:
//               their next turn is lost (they can still block).
//   him         Never breaks one. Stopped from doing what he wanted, he sighs and does something else.
//   mend   No Mending            no heals, no healing items                    / no Recess
//   plain  Plain Arms            no skills that cost Focus                     / plain swings of the maul only
//   stay   Stay Where You Stand  no swaps                                      / he stays at his place: tablets and chain only
//   wait   Wait Your Turn        nothing that moves a turn (pushes, Haste)     / the same
//   voice  One Voice             only one of them may attack                   / he may only hit one of them
//   twice  Not Twice             nobody does what they did last turn           / the same
//   eye    An Eye for an Eye     whoever deals damage takes a tenth of it      / the same. Nobody can break it
//   small  Let the Small Speak   turns go from the least health to the most    / he goes last. Nobody can break it
//
//   mjLaw       the law goes up (the start of his turn; if he was sat down he gets up first, if he was stopped he sighs)
//   mjSentence  The Sentence     his chain brings the one who broke it to him, and the maul comes down (2.6). It ends a recess
//   mjOrder     Order            he walks up, lifts the maul over his head, holds it there, and brings it down on one fighter (3.37)
//   mjCross     Cross-Examine    he walks up and swings three times without hurry: low, high, the butt of the handle (2.57, 3.42, 4.67)
//   mjCharges   Read the Charges he stays put. His tablets swing down on their chains, one through each of them, in any order (2.1, +0.85 each)
//   mjDock      The Dock         his chain takes hold of one of them and pulls them to the front (1.5). His next attack goes to them, 50% harder
//   mjRecess    Recess           he sits down on his tablets and reads. Attacked three times before his next turn, the book goes flying and he
//                                takes double until he has picked it up; left alone, he heals and his stagger bar empties

const MJ_LAWS = {
  mend: { name: 'No Mending', say: 'Nobody may heal this round. Not even him', short: 'No heals and no healing items.', full: 'Heals and healing items are against the law this round. He cannot sit down to rest either.', him: ['mjOrder', 'mjCross', 'mjCharges', 'mjDock'] },
  plain: { name: 'Plain Arms', say: 'Nobody may use a skill that costs Focus', short: 'No skills that cost Focus.', full: 'Skills that cost Focus are against the law this round. The basic attack, ultimates and songs are fine. He may only use plain swings of his maul.', him: ['mjOrder', 'mjCross'] },
  stay: { name: 'Stay Where You Stand', say: 'Nobody may swap. He stays put too', short: 'No swaps.', full: 'Swapping is against the law this round. He sentences whoever comes in. He cannot walk up to anyone either.', him: ['mjCharges', 'mjDock', 'mjRecess'] },
  wait: { name: 'Wait Your Turn', say: 'Nobody may push a turn back or use Haste', short: 'No moves that push turns back or give Haste.', full: 'Moves that push turns back or give Haste are against the law this round, for him too.', him: null },
  voice: { name: 'One Voice', say: 'Only one fighter may attack this round', short: 'Only one fighter may attack this round.', full: 'Only the first fighter to attack may attack this round. The others can still heal, brace or use items. He may only hit one fighter.', him: ['mjOrder', 'mjCross', 'mjDock', 'mjRecess'] },
  twice: { name: 'Not Twice', say: 'Nobody may use the same move they used last turn', short: 'Nobody may use the move they used last turn.', full: 'Using the same move as on that fighter\'s last turn is against the law this round. Braces and items do not count. He cannot repeat a move either.', him: null },
  eye: { name: 'An Eye for an Eye', say: 'Whoever deals damage takes a tenth of it back', short: 'Whoever deals damage takes a tenth of it back.', full: 'After each attack, the attacker takes a tenth of the damage they dealt. So does he. It cannot knock anyone out, and nobody can break this law.', him: null },
  small: { name: 'Let the Small Speak', say: 'Turns go from the lowest HP to the highest. He goes last', short: 'Turns go from the lowest HP to the highest. He goes last.', full: 'This round the fighter with the lowest HP goes first, then the next lowest. He goes after the whole party. Nobody can break this law.', him: null },
};
const MJ_LAW_IDS = Object.keys(MJ_LAWS);
const MJ_DOCK_K = 1.5, MJ_OPEN_K = 2, MJ_REST = { hits: 3, heal: 0.06 }, MJ_EYE = 0.1, MJ_MOVES = ['mjOrder', 'mjCross', 'mjCharges', 'mjDock', 'mjRecess'];
const mjIs = u => !!u && u.kind === 'magistrate', mjOf = F => (F && F.units.find(u => mjIs(u) && !u.down)) || null;
const mjHas = (F, id) => !!F && !!F.mjLaws && F.mjLaws.some(L => L.id === id), mjUpNow = F => (F && F.mjLaws ? F.mjLaws.map(L => L.id) : []);

// ---------------------------------------------------------------- what is against the law
const mjMends = m => !!m && (m.blows || []).some(b => b.heal || b.healParty || b.raise || b.mend || (b.grant && b.grant.id === 'regen'));
const mjMendsItem = id => { const I = typeof POUCH !== 'undefined' && POUCH[id]; return !!I && !!(I.heal || I.raise); };
const mjShifts = m => !!m && (!!m.whistle || (m.blows || []).some(b => b.push || b.pushAll || b.haste || b.quicken || (b.grant && b.grant.id === 'haste')));
const mjAttack = m => !!m && !m.ally && (m.blows || []).some(b => !b.beat);
// would u doing this be against the law up now? q: { id, m } a move, { item }, or { swap }. The law's id, or ''
function mjAgainst(F, u, q) { if (!F || !F.mjLaws || !F.mjLaws.length || !u || u.side !== 'hero' || !mjOf(F)) return ''; for (const L of F.mjLaws) { const r = mjBreaks(F, u, q, L.id); if (r) return r; } return ''; }
function mjBreaks(F, u, q, L) {
  if (q.swap) return L === 'stay' ? L : '';
  if (q.item) return L === 'mend' && mjMendsItem(q.item) ? L : '';
  const m = q.m; if (!m || !(m.blows || []).length) return '';
  if (L === 'mend') return mjMends(m) ? L : '';
  if (L === 'plain') return m.cost > 0 && !m.ult ? L : '';
  if (L === 'wait') return mjShifts(m) ? L : '';
  if (L === 'voice') return mjAttack(m) && F.mjVoice != null && F.mjVoice !== u.id ? L : '';
  if (L === 'twice') return u.mem.mjLast && u.mem.mjLast === q.id ? L : '';
  return '';
}

// ---------------------------------------------------------------- poses
// mjAim: the same pose with the hands set on the handle so the middle of the maul's head is at x y (in front of him, up from the floor).
// turns: whole turns added to the angle, so a swing that goes on round never unwinds
function mjAim(o, x, y, turns = 0) { const hx = o.rHx + (o.lean || 0) * 0.6, hy = o.rHy + (o.drop || 0), dx = hx - x, dy = hy - y; return Object.assign({}, o, { mh: 1, gp: Math.hypot(dx, dy), ma: Math.atan2(dy, dx) / (Math.PI / 180) + 360 * turns }); }
if (typeof mjPoseAdd === 'function') {
  const A = (n, o) => mjPoseAdd(n, o), M = { mh: 1, gn: 1, two: 1, adv: 1 };
  // the maul up in front of him and over onto his shoulder, walking with it there
  A('oUp', Object.assign({}, M, { adv: 0, ff: 8, fb: -8, drop: 1, lean: 0, tip: -6, rEx: 4, rEy: -26, rHx: 14, rHy: -34, lEx: 13, lEy: -30, ma: -190, gp: 24 }));
  const sh = { ff: 8, fb: -7, drop: 0, lean: 3, tip: 4, rEx: 4, rEy: -26, rHx: 11, rHy: -31, lEx: 10, lEy: -24, lHx: 8, lHy: -22, ma: -322, gp: 27, mh: 1, gn: 1, two: 0 };
  A('oSh', Object.assign({}, sh, { adv: 0.06 })); A('oWalk', Object.assign({}, sh, { adv: 0.94, lean: 5 })); A('oStop', Object.assign({}, sh, { adv: 1, lean: 1, tip: 0, ff: 10, fb: -8, drop: 2 }));
  // ORDER: over his head in both hands, up on his toes, held; the head of it in the fighter; on down into the floor
  A('oLift', Object.assign({}, M, { ff: 9, fb: -10, drop: 1, lean: -3, tip: -10, rEx: 2, rEy: -36, rHx: 10, rHy: -44, lEx: 13, lEy: -36, ma: -286, gp: 26 }));
  A('oHang', Object.assign({}, M, { ff: 10, fb: -10, drop: -3, lean: -5, tip: -14, rEx: 2, rEy: -39, rHx: 9, rHy: -48, lEx: 13, lEy: -39, ma: -294, gp: 27 }));
  A('oHang2', Object.assign({}, M, { ff: 10, fb: -10, drop: -4, lean: -6, tip: -16, rEx: 2, rEy: -40, rHx: 8, rHy: -49, lEx: 13, lEy: -40, ma: -300, gp: 27 }));
  A('oHit', mjAim(Object.assign({}, M, { ff: 15, fb: -11, drop: 4, lean: 7, tip: 12, rEx: 2, rEy: -24, rHx: 11, rHy: -31, lEx: 12, lEy: -24 }), 34, -24));
  A('oDown', mjAim(Object.assign({}, M, { ff: 16, fb: -12, drop: 8, lean: 9, tip: 18, rEx: 2, rEy: -20, rHx: 10, rHy: -27, lEx: 12, lEy: -20, face: 1 }), 36, -6));
  A('oHold', mjAim(Object.assign({}, M, { ff: 16, fb: -12, drop: 7, lean: 8, tip: 12, rEx: 2, rEy: -20, rHx: 10, rHy: -27, lEx: 12, lEy: -20 }), 36, -6));
  A('oFree', mjAim(Object.assign({}, M, { ff: 10, fb: -8, drop: 3, lean: -1, tip: -2, rEx: 2, rEy: -24, rHx: 10, rHy: -33, lEx: 12, lEy: -27 }), 30, -26));
  // going home: round, the maul on his shoulder, and stood on its head again
  A('hTurn', Object.assign({}, sh, { adv: 1, lean: 0, tip: -4 })); A('hTurnB', Object.assign({}, sh, { adv: 1, lean: 0, tip: -4, fl: 0 })); A('hGo', Object.assign({}, sh, { adv: 0.04, lean: 4, fl: 0 }));
  A('hBack', Object.assign({}, sh, { adv: 0, lean: 1, tip: 0, fl: 0 })); A('hFace', Object.assign({}, sh, { adv: 0, lean: 1, tip: 0 }));
  A('hSet', Object.assign({}, M, { adv: 0, ff: 8, fb: -7, drop: 2, lean: 4, tip: 8, rEx: 4, rEy: -25, rHx: 14, rHy: -33, lEx: 13, lEy: -27, ma: -112, gp: 29 }));
  // CROSS-EXAMINE: low from behind him and up, over his head and across at their head, and the other end of the handle
  A('xBack', mjAim(Object.assign({}, M, { ff: 10, fb: -10, drop: 5, lean: -2, tip: 4, rEx: -6, rEy: -25, rHx: 2, rHy: -27, lEx: 6, lEy: -24 }), -18, -11, -1));
  A('xUnder', mjAim(Object.assign({}, M, { ff: 12, fb: -10, drop: 6, lean: 3, tip: 10, rEx: 0, rEy: -22, rHx: 7, rHy: -26, lEx: 10, lEy: -22 }), 12, -5, -1));
  A('xLow', mjAim(Object.assign({}, M, { ff: 14, fb: -10, drop: 4, lean: 5, tip: 8, rEx: 3, rEy: -24, rHx: 12, rHy: -28, lEx: 13, lEy: -24 }), 32, -16, -1));
  A('xLowT', mjAim(Object.assign({}, M, { ff: 14, fb: -9, drop: 0, lean: 1, tip: -4, rEx: 4, rEy: -32, rHx: 14, rHy: -41, lEx: 14, lEy: -33 }), 26, -64, -2));
  A('xOver', Object.assign({}, M, { ff: 12, fb: -11, drop: 0, lean: -4, tip: -10, rEx: 2, rEy: -37, rHx: 9, rHy: -46, lEx: 13, lEy: -38, ma: -648, gp: 26 }));
  A('xOver2', Object.assign({}, MJ_POSES.xOver, { ff: 13, fb: -12, drop: -2, lean: -7, tip: -15, rHx: 7, rHy: -48, lEy: -40, ma: -656 }));          // (the last lean back before it comes)
  A('xHigh', mjAim(Object.assign({}, M, { ff: 15, fb: -11, drop: 2, lean: 5, tip: 6, rEx: 3, rEy: -30, rHx: 13, rHy: -37, lEx: 14, lEy: -30 }), 34, -36, -2));
  A('xHighT', mjAim(Object.assign({}, M, { ff: 15, fb: -11, drop: 5, lean: 6, tip: 10, rEx: 1, rEy: -24, rHx: 9, rHy: -28, lEx: 11, lEy: -22 }), 24, -10, -1));
  A('xBut0', Object.assign({}, M, { ff: 9, fb: -12, drop: 4, lean: -4, tip: -2, rEx: -9, rEy: -27, rHx: -3, rHy: -31, lEx: 5, lEy: -25, ma: -362, gp: 27 }));
  A('xBut1', Object.assign({}, M, { ff: 9, fb: -13, drop: 5, lean: -6, tip: -2, rEx: -10, rEy: -27, rHx: -5, rHy: -31, lEx: 4, lEy: -25, ma: -361, gp: 27 }));
  A('xButt', Object.assign({}, M, { ff: 17, fb: -13, drop: 4, lean: 9, tip: 4, rEx: 2, rEy: -28, rHx: 11, rHy: -31, lEx: 13, lEy: -25, ma: -358, gp: 28 }));
  A('xButT', Object.assign({}, M, { ff: 15, fb: -12, drop: 4, lean: 5, tip: 4, rEx: -1, rEy: -27, rHx: 7, rHy: -31, lEx: 11, lEy: -25, ma: -352, gp: 28 }));
  // THE LAW: the maul lifted straight up in both hands and stood down hard; a look up at it; the sigh
  A('lLift', { ff: 7, fb: -6, drop: -2, lean: 0, tip: -12, rEx: 4, rEy: -29, rHx: 12, rHy: -40, lEx: 13, lEy: -31, lHx: 13, lHy: -42, two: 1, my: -24, gp: 24, face: 4 });
  A('lDown', { ff: 8, fb: -7, drop: 3, lean: 4, tip: 12, rEx: 4, rEy: -24, rHx: 12, rHy: -33, lEx: 13, lEy: -25, lHx: 13, lHy: -35, two: 1, my: -5 });
  A('lLook', Object.assign({}, MJ_POSES.idle, { tip: -14, lean: -1, face: 4 }));
  A('lSigh0', Object.assign({}, MJ_POSES.idle, { tip: -12, lean: -2, drop: -2, face: 3 })); A('lSigh', Object.assign({}, MJ_POSES.idle, { tip: 18, lean: 4, drop: 4, face: 3 })); A('lShake', Object.assign({}, MJ_POSES.idle, { tip: 8, lean: 3, drop: 3, face: 2 }));
  // READ THE CHARGES: the far hand up, calling them off his back, and brought down for each
  const c = { ff: 8, fb: -7, lean: 0, tip: -4, rEx: 3, rEy: -26, rHx: 12, rHy: -34, two: 0, lt: 1 };
  A('cUp', Object.assign({}, c, { lEx: 14, lEy: -36, lHx: 18, lHy: -52, tip: -12, face: 4, lean: -2 })); A('cCall', Object.assign({}, c, { lEx: 15, lEy: -36, lHx: 22, lHy: -49, fg: 1 }));
  A('cDrop', Object.assign({}, c, { ff: 10, drop: 1, lEx: 16, lEy: -30, lHx: 26, lHy: -32, fg: 1, lean: 3, tip: 8 }));
  // THE DOCK and THE SENTENCE: the far arm drawn back with the chain in it, thrown out, and hauled in
  A('dWind', Object.assign({}, c, { lt: 0, ff: 9, fb: -10, drop: 2, lean: -3, tip: 2, lEx: 0, lEy: -32, lHx: -8, lHy: -37 })); A('dWind2', Object.assign({}, MJ_POSES.dWind, { lean: -5, lHx: -11, lHy: -38 }));
  A('dThrow', Object.assign({}, c, { lt: 0, ff: 14, fb: -10, drop: 3, lean: 7, tip: 6, lEx: 15, lEy: -32, lHx: 26, lHy: -34 }));
  A('dHaul', Object.assign({}, c, { lt: 0, ff: 15, fb: -13, drop: 5, lean: -7, tip: -6, lEx: 3, lEy: -26, lHx: 7, lHy: -30 })); A('dHold', Object.assign({}, c, { lt: 0, ff: 9, fb: -8, drop: 1, lean: -1, lEx: 9, lEy: -24, lHx: 13, lHy: -26 }));
  A('sPoint', Object.assign({}, c, { lt: 0, drop: -1, lEx: 15, lEy: -34, lHx: 26, lHy: -40, fg: 1, lean: 1, tip: 0 }));
  const s = { adv: 0, lt: 1 };
  A('sPull', Object.assign({}, MJ_POSES.dHaul, { lean: -5, rEx: 3, rEy: -28, rHx: 12, rHy: -37, mh: 1, ma: -205, gp: 25, lt: 1 }));
  A('sLift', Object.assign({}, MJ_POSES.oLift, s, { two: 0.2, lEx: 12, lEy: -27, lHx: 12, lHy: -30 })); A('sHang', Object.assign({}, MJ_POSES.oHang2, s)); A('sHit', Object.assign({}, MJ_POSES.oHit, s, { ff: 16 })); A('sDown', Object.assign({}, MJ_POSES.oDown, s, { face: 0 })); A('sHold', Object.assign({}, MJ_POSES.oHold, s)); A('sFree', Object.assign({}, MJ_POSES.oFree, s, { lt: 0 }));
  // RECESS: the tablets let down behind him one by one, down onto them, the book out; and what he looks like without it
  const T0 = Object.assign({}, MJ_POSES.idle, { two: 0, lEx: 2, lEy: -28, lHx: -4, lHy: -24, tip: -6, lean: -2, face: 2, gp: 27 });
  A('rA', Object.assign({}, T0, { t1: 1 })); A('rB', Object.assign({}, T0, { t1: 1, t2: 1 })); A('rC', Object.assign({}, T0, { t1: 1, t2: 1, t3: 1 }));
  A('mjRecess', Object.assign({}, MJ_POSES.aRead));
  A('mjNoBook', Object.assign({}, MJ_POSES.aRead, { bo: 0, gn: 0, lEx: 10, lEy: -23, lHx: 18, lHy: -26, lean: 5, tip: 6, face: 1 }));
  A('rPick', Object.assign({}, MJ_POSES.aRead, { bo: 0, gn: 0, drop: 9, lean: 13, tip: 26, lEx: 16, lEy: -14, lHx: 26, lHy: -7, face: 2 })); A('rGot', Object.assign({}, MJ_POSES.rPick, { bo: 1 })); A('rDust', Object.assign({}, MJ_POSES.aRead, { bo: 1, tip: 4, face: 2, lean: 2 }));
  A('uUp1', Object.assign({}, MJ_POSES.aUp, { t1: 1, t2: 1, t3: 1 })); A('uUp2', Object.assign({}, MJ_POSES.aStand, { t1: 1, t2: 1, t3: 0 })); A('uUp3', Object.assign({}, MJ_POSES.aStand, { t1: 1, t2: 0, t3: 0, drop: 1, lean: 1 })); A('uUp4', Object.assign({}, MJ_POSES.aStand, { t1: 0, t2: 0, t3: 0 }));
}

// ---------------------------------------------------------------- the moves
const MJ_GO = [[0.36, 'oUp', 0.34], [0.64, 'oSh', 0.28], [2.04, 'oWalk', 1.4, 'lin'], [2.18, 'oStop', 0.16, 'out']];          // (the maul onto his shoulder, and over to them)
const mjHome = T => [[T, 'hTurn', 0.42], [T + 0.02, 'hTurnB', 0.02, 'lin'], [T + 1.34, 'hGo', 1.32, 'lin'], [T + 1.44, 'hBack', 0.1], [T + 1.46, 'hFace', 0.02, 'lin'], [T + 1.8, 'hSet', 0.34, 'in'], [T + 2.08, 'idle', 0.28]];
const MJ_LAW_AT = 0.72, MJ_LAW_LEN = 1.75, MJ_SENT = { throw: 1.18, catch: 1.3, in: 1.95, hit: 2.6 };
const MJ_LEAD = {
  law: s => [[s + 0.46, 'lLift', 0.42], [s + 0.58, 'lLift', 0], [s + MJ_LAW_AT, 'lDown', 0.14, 'in'], [s + 0.92, 'lDown', 0], [s + 1.2, 'lLook', 0.28], [s + 1.5, 'lLook', 0], [s + MJ_LAW_LEN, 'idle', 0.26]],
  sigh: s => [[s + 0.3, 'lSigh0', 0.3], [s + 0.42, 'lSigh0', 0], [s + 0.8, 'lSigh', 0.36, 'out'], [s + 1.05, 'lShake', 0.2], [s + 1.3, 'idle', 0.26]],
  rise: (s, from) => [[s, from, 0], [s + 0.12, 'aShut', 0.1, 'in'], [s + 0.4, 'aAway', 0.26], [s + 0.52, 'aGrip', 0.12], [s + 0.92, 'uUp1', 0.4], [s + 1.14, 'uUp2', 0.22], [s + 1.36, 'uUp3', 0.22], [s + 1.58, 'uUp4', 0.22], [s + 1.75, 'idle', 0.18]],
  riseSat: s => [[s, 'mjObj', 0], [s + 0.3, 'jGrip', 0.28], [s + 0.72, 'uUp1', 0.4], [s + 0.94, 'uUp2', 0.22], [s + 1.16, 'uUp3', 0.22], [s + 1.38, 'uUp4', 0.22], [s + 1.55, 'idle', 0.18]],
  pick: s => [[s, 'mjNoBook', 0], [s + 0.36, 'rPick', 0.34], [s + 0.42, 'rPick', 0], [s + 0.44, 'rGot', 0.02, 'lin'], [s + 0.82, 'rDust', 0.36], [s + 0.95, 'rDust', 0]],
};
// on his feet again, with his book: the keys of it, and how long it takes (a.mjPick, a.mjUp: when, for the sounds and the book on the floor)
function mjGetUp(a, out, sat) { const K = []; let s = 0; if (sat) { a.mjUp = 0; a.mjSatUp = true; a.actor.stance = null; return { K: MJ_LEAD.riseSat(0), s: 1.55 }; } if (out) { K.push(...MJ_LEAD.pick(0)); a.mjPick = 0.44; s = 0.95; } K.push(...MJ_LEAD.rise(s, out ? 'rDust' : 'mjRecess')); a.mjUp = s; a.actor.stance = null; return { K, s: s + 1.75 }; }
// what the start of his turn is made of: getting up (and fetching the book), the strike on the floor, and the sigh if the law is in his own way
function mjLawPrep(F, a) {
  const u = a.actor, N = u.mem.mjNew, K = []; let s = 0; if (!N) return;
  if (N.up) { const R = mjGetUp(a, N.out, N.sat); K.push(...R.K); s = R.s; }
  a.mjAdd = N.add; a.mjKeep = N.keep; const n = N.add.length, W = N.add.map(id => MJ_LAWS[id]);
  if (n || F.mjLaws.some(L => !N.keep.includes(L.id))) { a.mjAt = s + MJ_LAW_AT; K.push(...MJ_LEAD.law(s)); s += MJ_LAW_LEN; } else a.mjAt = s + 0.1; if (N.sigh) { a.mjSigh = s; K.push(...MJ_LEAD.sigh(s)); s += 1.3; }
  a.then = N.then; a.move = Object.assign({}, a.move, { name: n > 1 ? (n > 2 ? 'Three' : 'Two') + ' New Laws' : n ? W[0].name : 'No New Law', hint: n > 1 ? W.map(L => L.name).join(', ') : n ? W[0].say : 'The party\'s law stops him', lead: K, end: s }); u.stance = null; u.mem.mjNew = null; a.free = a.hasted = true;
}
// a law broken while he sits: the recess is over, and he gets up for it
function mjSentPlan(F, a) {
  const at = mjBeat(F, a), h = at - 0.58, d = at - MJ_SENT.hit; a.mjS = 0; a.blows[0].L += d;
  if (d > 0) a.move = Object.assign({}, a.move, { lead: a.move.lead.slice(0, -2).concat([[h, 'sLift', 0], [h + 0.28, 'sHang', 0.28], [at - 0.16, 'sHang', 0]]) });
  const R = a.actor.mem.mjRest, sat = a.actor.mem.mjSat; if (!R && !sat) return;
  const G = mjGetUp(a, R && R.out, sat); a.actor.mem.mjRest = null; a.actor.mem.mjSat = false; a.mjS = G.s; a.move = Object.assign({}, a.move, { lead: G.K.concat(a.move.lead.map(k => [k[0] + G.s, ...k.slice(1)])) }); for (const b of a.blows) b.L += G.s;
}
// (2026-12-20, the user: "bring up the difficulty by having various timings on attacks") every move of his has a few rhythms,
// drawn as it starts, never the same one twice running. What changes is how long he HOLDS. The last bit of the wind-up,
// the part that says "now", always takes the same time (MJ_TELL), so it is read off his body and never guessed
const MJ_TELL = 0.49;
const MJ_BEATS = {
  mjOrder: [3.07, 3.37, 4.15],                                   // when it lands
  mjSentence: [2.6, 3.1, 3.6],
  mjDock: [1.2, 1.6, 2.15],
  mjCross: [[0.85, 1.25], [1.3, 0.72], [0.66, 1.5], [1.15, 1]],  // the wait before the second swing, and before the third
  mjCharges: [[0.55, 1.25], [1.25, 0.55], [0.85, 0.6], [0.6, 0.95]],          // between the tablets
};
function mjBeat(F, a) {
  const m = a.actor.mem, S = m.mjBt || (m.mjBt = {}), L = MJ_BEATS[a.id], n = L.length, w = S[a.id];
  let i = F.mjBeat != null ? F.mjBeat % n : w == null ? Math.floor(F.rng() * n) : Math.floor(F.rng() * (n - 1)); if (F.mjBeat == null && w != null && i >= w) i++;
  S[a.id] = i; return L[i];
}
const mjKeysOf = (a, i, keys) => { const b = a.blows[i]; b.def = Object.assign({}, b.def, { keys }); };
// the keys written above, in the poses the animation pass made heavier for this move (js/anim63.js), and the time each press opens
function mjRetimed(F, a) {
  const m = MOVES[a.id], N = {}, base = n => (typeof P63 !== 'undefined' && P63.names.get(n)) || n, re = K => K.map(k => [k[0], N[k[1]] || k[1], ...k.slice(2)]);
  for (const k of [...m.lead, ...m.blows.flatMap(b => b.keys)]) if (base(k[1]) !== k[1]) N[base(k[1])] = k[1];
  a.move = Object.assign({}, a.move, { lead: re(a.move.lead) });
  a.blows.forEach((b, i) => { b.def = Object.assign({}, b.def, { keys: re(b.def.keys) }); b.open = Math.max(b.L - Math.max(OPEN_MIN, F.win.good + 0.08), i ? a.blows[i - 1].L + 0.02 : a.t0); });
}
function mjOrderPlan(F, a) {
  const at = mjBeat(F, a), h = at - MJ_TELL, K = [...MJ_GO, [2.58, 'oLift', 0.38]];
  if (h > 2.8) K.push([2.88, 'oHang', 0.3]);
  if (h > 3.4) K.push([3.16, 'oLift', 0.26], [3.48, 'oHang', 0.3]);          // (the long one: it sinks a little and goes up again)
  if (h > 2.88) K.push([h, 'oHang', 0]);
  K.push([h + 0.32, 'oHang2', 0.32]); a.move = Object.assign({}, a.move, { lead: K }); a.blows[0].L = a.t0 + at; mjRetimed(F, a);
}
function mjCrossPlan(F, a) {
  const [g1, g2] = mjBeat(F, a), A = a.blows[0].L; if (a.blows.length < 3) return; a.blows[1].L = A + g1; a.blows[2].L = A + g1 + g2;
  const k1 = g1 - 0.15, k2 = g2 - 0.12;
  mjKeysOf(a, 0, [[-0.08, 'xUnder', 0.12, 'in'], [0, 'xLow', 0.08, 'lin'], [0.24, 'xLowT', 0.24, 'out'], ...(k1 > 0.75 ? [[0.52, 'xOver', 0.26], [k1 - 0.28, 'xOver', 0]] : []), [k1, 'xOver2', k1 > 0.75 ? 0.28 : k1 - 0.24]]);
  mjKeysOf(a, 1, [[0, 'xHigh', 0.15, 'in'], [0.16, 'xHighT', 0.14, 'out'], ...(k2 > 0.8 ? [[0.5, 'xBut0', 0.32], [k2 - 0.3, 'xBut0', 0]] : []), [k2, 'xBut1', k2 > 0.8 ? 0.3 : k2 - 0.16]]); mjRetimed(F, a);
}
function mjDockPlan(F, a) {
  const at = mjBeat(F, a), h = at - 0.19; a.blows[0].L = a.t0 + at;
  a.move = Object.assign({}, a.move, { lead: [[0.5, 'dWind', 0.46], [h - 0.36, 'dWind', 0], [h, 'dWind2', 0.36]] }); mjRetimed(F, a);
}
// with only some of them standing, only as many tablets leave the frame
function mjChargesPlan(F, a) {
  const n = Math.min(a.blows.length, new Set(a.blows.map(b => b.tgt)).size), G = mjBeat(F, a); a.blows = a.blows.slice(0, n); let L = a.t0 + 2.1;
  a.blows.forEach((b, i) => { b.i = i; b.L = L; const g = G[i] || 9; L += g;
    mjKeysOf(a, i, [[-0.22, 'cCall', i && G[i - 1] < 0.7 ? 0.16 : 0.28], [0, 'cDrop', 0.2, 'in'], [0.14, 'cDrop', 0], ...(g < 0.7 ? [] : [[0.4, 'cCall', 0.26]])]); });
}
const mjDocked = F => (F.mjDock && !F.mjDock.down && F.units.includes(F.mjDock) ? F.mjDock : null);
Object.assign(MOVES, {
  mjLaw: { name: 'The Law', who: 'magistrate', hint: 'He makes a rule for this round', ranged: true, bare: true, delay: 1, blows: [], prep: mjLawPrep, lead: MJ_LEAD.law(0), tail: [], end: MJ_LAW_LEN },
  mjSentence: {
    name: 'The Sentence', who: 'magistrate', ranged: true, delay: 1, plan: mjSentPlan,
    lead: [[0.36, 'sPoint', 0.34], [0.86, 'sPoint', 0], [1.06, 'dWind', 0.2], [MJ_SENT.throw, 'dThrow', 0.12, 'in'], [MJ_SENT.catch + 0.02, 'dThrow', 0], [1.62, 'sPull', 0.3, 'out'], [2.02, 'sLift', 0.4], [2.3, 'sHang', 0.28], [2.44, 'sHang', 0]],
    blows: [{ at: MJ_SENT.hit, input: 'guard', wt: 14, str: 0.54, big: true, mj: 'sentence', keys: [[0, 'sHit', 0.15, 'in'], [0.08, 'sDown', 0.08, 'in'], [0.45, 'sHold', 0.2]] }],
    tail: [[0.6, 'sHold', 0], [1.0, 'sFree', 0.36], [1.35, 'hSet', 0.34, 'in'], [1.65, 'idle', 0.3]], end: 1.7,
  },
  mjOrder: {
    name: 'Order', who: 'magistrate', reach: 34, delay: 1.1, mjWalk: true, prep: mjOrderPlan, aimAt: mjDocked,
    lead: [...MJ_GO, [2.58, 'oLift', 0.38], [2.88, 'oHang', 0.3], [3.2, 'oHang2', 0.32]],
    blows: [{ at: 3.37, input: 'guard', wt: 12, str: 0.9, big: true, mj: 'order', keys: [[0, 'oHit', 0.16, 'in'], [0.08, 'oDown', 0.08, 'in'], [0.4, 'oHold', 0.16]] }],
    tail: [[0.5, 'oHold', 0], [0.78, 'oFree', 0.28], ...mjHome(1.14)], end: 3.24,
  },
  mjCross: {
    name: 'Cross-Examine', who: 'magistrate', reach: 33, delay: 1.1, mjWalk: true, prep: mjCrossPlan, aimAt: mjDocked,
    lead: [...MJ_GO, [2.34, 'xBack', 0.2]],
    blows: [{ at: 2.57, input: 'guard', wt: 6, str: 0.66, mj: 'low', keys: [[-0.08, 'xUnder', 0.12, 'in'], [0, 'xLow', 0.08, 'lin'], [0.24, 'xLowT', 0.24, 'out'], [0.52, 'xOver', 0.26]] },
      { at: 3.42, input: 'guard', wt: 7, str: 0.7, mj: 'high', keys: [[0, 'xHigh', 0.15, 'in'], [0.16, 'xHighT', 0.14, 'out'], [0.6, 'xBut0', 0.42], [1.02, 'xBut1', 0.4]] },
      { at: 4.67, input: 'guard', wt: 8, str: 0.8, mj: 'butt', body: true, keys: [[0, 'xButt', 0.12, 'in'], [0.22, 'xButT', 0.18, 'out']] }],
    tail: [[0.4, 'xButT', 0], ...mjHome(0.78)], end: 2.88,
  },
  mjCharges: {
    name: 'Read the Charges', who: 'magistrate', ranged: true, delay: 1.1, spread: 'row', mix: true, plan: mjChargesPlan, aimAt: mjDocked,
    lead: [[0.4, 'cUp', 0.38], [1.0, 'cUp', 0], [1.3, 'cCall', 0.3]],
    blows: [0, 1, 2].map(i => ({ at: 2.1 + i * 0.85, input: 'guard', wt: 7, str: 0.82, mj: 'slab', keys: [[-0.22, 'cCall', 0.28], [0, 'cDrop', 0.2, 'in'], [0.14, 'cDrop', 0], [0.4, 'cCall', 0.26]] })),
    tail: [[0.5, 'cCall', 0.1], [0.9, 'cUp', 0.34], [1.35, 'cUp', 0], [1.75, 'idle', 0.36]], end: 1.8,
  },
  mjDock: {
    name: 'The Dock', who: 'magistrate', ranged: true, delay: 0.85, prep: mjDockPlan, aimAt: F => (F.mjBreaker && !F.mjBreaker.down && F.units.includes(F.mjBreaker) ? F.mjBreaker : null),
    lead: [[0.5, 'dWind', 0.46], [1.3, 'dWind2', 0.8]],
    blows: [{ at: 1.5, input: 'guard', wt: 5, str: 0.7, mj: 'dock', keys: [[-0.05, 'dThrow', 0.14, 'in'], [0.06, 'dThrow', 0]] }],
    tail: [[0.34, 'dHaul', 0.26, 'out'], [0.6, 'dHaul', 0], [0.95, 'dHold', 0.32], [1.3, 'idle', 0.34]], end: 1.35,
  },
  mjRecess: {
    name: 'Recess', who: 'magistrate', hint: 'Attack him three times before his next turn', ranged: true, bare: true, blows: [], delay: 1, stance: 'mjRecess',
    lead: [[0.3, 'rA', 0.28], [0.55, 'rB', 0.25], [0.8, 'rC', 0.25], [0.9, 'rC', 0], [1.35, 'aGrip', 0.42], [1.6, 'aAway', 0.22], [1.95, 'mjRecess', 0.34], [2.1, 'mjRecess', 0]], tail: [], end: 2.1,
  },
});

// ---------------------------------------------------------------- his mind
// The law that gets in the way of what the party did last round. Never the one just up, never one they have struck out
// what he may still do under all of these (free: a turn's own limits left out)
function mjMay(F, u, ids) {
  let can = MJ_MOVES.filter(id => ids.every(L => !MJ_LAWS[L].him || MJ_LAWS[L].him.includes(id))); if (ids.includes('twice')) can = can.filter(id => id !== u.mem.last);
  if ((u.mem.mjSince || 0) < 3) can = can.filter(id => id !== 'mjRecess'); if (mjDocked(F)) can = can.filter(id => id !== 'mjDock'); return can;
}
// n new laws, the worst for them first. keep: laws that stay up beside them. Never two that would leave him nothing to do
function mjPickLaws(F, u, n, keep = [], not = []) {
  const S = u.mem.mjSeen || {}, was = mjUpNow(F).concat(F.mjLaws && F.mjLaws.length ? [] : u.mem.mjWas || []), who = S.who ? S.who.size : 0, out = [];
  let L = MJ_LAW_IDS.filter(id => !was.includes(id) && !F.mjStruck.includes(id) && !not.includes(id)); if (!L.length && !keep.length) L = MJ_LAW_IDS.filter(id => !F.mjStruck.includes(id) && !not.includes(id));
  const v = { mend: 3 * (S.mend || 0), plain: 1.1 * (S.focus || 0), stay: (F.bench || []).some(b => !b.down) ? 0.3 + 2.6 * (S.swap || 0) : -9, wait: 2.2 * (S.shift || 0), voice: who > 1 ? 0.5 + 0.6 * who : 0, twice: 1.2 * (S.same || 0), eye: 0.8, small: 0.35 };
  if (F.living('hero').length < 2) v.voice = v.small = -9;
  const first = id => ((F.mjFirst || []).includes(id) && v[id] > -5 ? 9 : 0);          // (js/court.js: what the party cracked the last time they stood trial)
  const R = L.map(id => [id, v[id] + first(id) + 1.6 * F.rng()]).sort((a, b) => b[1] - a[1]);
  for (const [id] of R) if (out.length < n && mjMay(F, u, keep.concat(out, id)).length) out.push(id);
  if (F.mjFirst) F.mjFirst = F.mjFirst.filter(id => !out.includes(id)); return out;
}
// what he'd like to do (can: only out of these)
function mjWant(F, u, can) {
  const m = u.mem, H = F.living('hero').length, dock = mjDocked(F), tired = u.hp < u.hpMax * 0.85 || u.stag > u.stagMax * 0.4;
  const L = [['mjOrder', 1.2], ['mjCross', 1.1], ['mjCharges', H > 1 ? 1.3 : 0.2], ['mjDock', dock || H < 2 ? 0 : F.mjBreaker && !F.mjBreaker.down ? 2.4 : 0.9], ['mjRecess', (m.mjSince || 0) >= 3 && tired ? 1.6 : 0]]
    .map(([id, w]) => [id, id === m.last ? w * 0.35 : w]).filter(q => q[1] > 0 && (!can || can.includes(q[0])));
  if (!L.length) return can && can.length ? can[0] : 'mjOrder'; let r = F.rng() * L.reduce((s, q) => s + q[1], 0); for (const q of L) { r -= q[1]; if (r < 0) return q[0]; } return L[0][0];
}
// the laws of his next round: { add, keep }. One at a time here; magistrate2-moves.js makes it more, from half health
let mjPlan = (F, u) => ({ add: F.mjForce ? [].concat(F.mjForce) : mjPickLaws(F, u, 1), keep: [] });
function mjAi(F, u) {
  const m = u.mem, R = m.mjRest, P = mjPlan(F, u), up = P.keep.concat(P.add), can = mjMay(F, u, up);
  // left to read in peace: he is rested
  if (R && !R.out) { const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * MJ_REST.heal)); u.hp += n; u.stag = 0; if (n) fightEmit(F, 'heal', { unit: u, heal: n }); }
  if (P.ruling) { m.mjSeen = { who: new Set() }; m.mjSince = (m.mjSince || 0) + 1; return 'mjRuling'; }
  let id = F.mjTry && F.mjTry !== 'mjRuling' ? F.mjTry : mjWant(F, u, null); const sigh = F.mjTry ? false : !can.includes(id); if (sigh) id = mjWant(F, u, can);
  m.mjNew = { add: P.add, keep: P.keep, sigh: sigh || !up.length, up: !!R || !!m.mjSat, sat: !!m.mjSat, out: !!(R && R.out), then: null }; m.mjRest = null; m.mjSat = false; m.mjSeen = { who: new Set() }; m.mjSince = id === 'mjRecess' ? 0 : (m.mjSince || 0) + 1;
  m.last = id; return id;
}
KITS.magistrate = { pickY: 34, topBar: true, name: 'The Magistrate', art: 'magistrate', bossy: true, hp: 33600, stats: { str: 192, mag: 13, def: 18, res: 16, spd: 52, eva: 0 }, stagger: 60, weak: [], resist: [], immune: ['sleep', 'frozen', 'confused', 'doom'],
  moves: ['mjLaw'].concat(MJ_MOVES, 'mjSentence'), ai: mjAi,
  onLand(F, a, b, r) {
    const t = a.target, clean = r.g === 'clean' && b.key === 'act', stopped = r.g === 'clean' || (b.key === 'dodge' && r.inTime);
    if (b.def.mj === 'sentence') {
      if (clean) { const id = a.mjLaw; if (id) F.mjStruck.push(id); mjDown(F, L => L.id === id, true); fightEmit(F, 'mjCracked', { unit: t, law: id }); }
      else if (!r.inTime && !t.down) { t.skip = Math.max(1, +t.skip || 0); t.mjHeld = true; fightEmit(F, 'mjHeld', { unit: t }); }
    }
    if (b.def.mj === 'dock' && !stopped && !t.down) mjSetDock(F, t, a.actor);
  } };
{
  FIGHTS.magistrate = { name: 'The Magistrate', field: typeof FIELDS !== 'undefined' && FIELDS.hangcourt ? 'hangcourt' : 'tornedge', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'magistrate', x: 452, y: FIGHT_Y }] };
  // test fights: one law every time (mjLawMend and so on)
  for (const id of MJ_LAW_IDS) FIGHTS['mjLaw' + id[0].toUpperCase() + id.slice(1)] = Object.assign({}, FIGHTS.magistrate, { mjForce: id });
  if (typeof withParty === 'function') for (const id of Object.keys(FIGHTS).filter(k => k === 'magistrate' || /^mjLaw/.test(k))) FIGHTS[id + 'Act'] = withParty(FIGHTS[id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
}

// ---------------------------------------------------------------- the chain: whoever is in the dock stands in front, until his next attack or a swap
const MJ_DOCK_DX = 46;
// laws coming down off the stage (q: which): hauled up again, or cracked. F.mjOlds keeps them to be drawn
function mjDown(F, q, cracked) { const G = F.mjLaws.filter(q); F.mjLaws = F.mjLaws.filter(L => !G.includes(L)); F.mjOlds = (F.mjOlds || []).filter(o => F.t - o.t1 < 2.5).concat(G.map(L => Object.assign({}, L, { t1: F.t, cracked: !!cracked }))); return G; }
// laws going up, one after another
function mjPut(F, u, ids) { ids.forEach((id, i) => { F.mjLaws.push({ id, t0: F.t + i * 0.2 }); fightEmit(F, 'mjLaw', { unit: u, law: id, i, of: ids.length }); }); F.mjVoice = null; u.mem.mjWas = ids.slice(); }
const mjSlide = (F, u, x, len, wait = 0) => { F.mjSlides = (F.mjSlides || []).filter(q => q.u !== u); F.mjSlides.push({ u, x0: u.x, x1: x, t0: F.t + wait, len }); };
function mjFreeDock(F) { const t = F.mjDock; if (!t) return; F.mjDock = null; if (t.mjX0 != null) { mjSlide(F, t, t.mjX0, 0.5, 0.25); t.mjX0 = null; } }
function mjSetDock(F, t, u) { mjFreeDock(F); F.mjDock = t; t.mjX0 = t.x; mjSlide(F, t, t.x + (u.x > t.x ? 1 : -1) * MJ_DOCK_DX, 0.42, 0.06); fightEmit(F, 'mjDocked', { unit: t }); }

{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = mjOf(F); if (!u) return F;
    F.mjForce = def.mjForce || ''; F.mjStruck = []; F.mjLaws = []; F.mjWrits = []; F.mjCount = {}; u.mem.mjSeen = { who: new Set() }; mjAutoOn();
    const sw0 = F.swap;
    F.swap = (out, inn) => {
      const bad = mjAgainst(F, out, { swap: true }), docked = F.mjDock === out && out.mjX0 != null, x1 = out.x;
      if (docked) out.x = out.mjX0;          // (the newcomer takes their old place, not the one in front)
      if (!sw0(out, inn)) { out.x = x1; return false; }
      if (docked) { out.mjX0 = null; F.mjDock = null; F.mjSlides = (F.mjSlides || []).filter(q => q.u !== out); fightEmit(F, 'mjUndock', { unit: inn }); }
      const S = u.mem.mjSeen; if (S) S.swap = (S.swap || 0) + 1;
      if (bad && !u.down) { F.mjDue = { u: inn, law: bad }; F.mjCount[inn.id] = (F.mjCount[inn.id] || 0) + 1; if (F.phase === 'menu') { F.mjBack = F.turn; F.phase = 'gap'; F.gapT = F.t + SWAP_T; } }
      return true;
    };
    return F;
  };
  const up0 = fightUpdate;
  fightUpdate = function (F) {
    if (F.mjSlides && F.mjSlides.length) F.mjSlides = F.mjSlides.filter(q => { const k = clamp((F.t - q.t0) / q.len, 0, 1); if (k > 0) q.u.x = lerp(q.x0, q.x1, 1 - (1 - k) * (1 - k)); return k < 1; });
    const a = F.act;
    if (a && a.id === 'mjLaw' && a.mjAdd && !a.mjShown && F.t >= a.t0 + a.mjAt) { a.mjShown = true; mjDown(F, L => !a.mjKeep.includes(L.id)); mjPut(F, a.actor, a.mjAdd); }
    // the Sentence: the chain brings them to him, and they go back to their place after the blow (their real place, so numbers, marks and counters follow)
    if (a && a.id === 'mjSentence') { const g = a.target, s = F.t - a.t0 - (a.mjS || 0), L = a.blows[0].L;
      if (a.mjHome == null && s >= MJ_SENT.catch) { a.mjHome = g.mjX0 != null ? g.mjX0 : g.x; mjSlide(F, g, a.actor.x + (a.mjHome < a.actor.x ? -1 : 1) * 36, MJ_SENT.in - MJ_SENT.catch, 0.06); }
      if (a.mjHome != null && !a.mjBack && (F.t >= L + 0.5 || g.down && F.t >= L + 0.25)) { a.mjBack = true; mjSlide(F, g, a.mjHome, 0.5); g.mjX0 = null; } }
    return up0(F);
  };
  // his turn opens with the law, and the move he chose comes straight after it
  const fs0 = fightStart;
  fightStart = function (F, actor, id, target) {
    if (mjIs(actor) && actor.mem.mjNew && id !== 'mjLaw') { actor.mem.mjNew.then = { id, target }; const r = fs0(F, actor, 'mjLaw', target); F.act.endT = F.act.t0 + F.act.move.end; return r; }          // (the engine sets the end from the move as written; getting up and sighing make it longer)
    return fs0(F, actor, id, target);
  };
  const en0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, u = a.actor;
    if (mjIs(u) && a.id === 'mjLaw' && a.then) { F.lastAct = a; fightEmit(F, 'actEnd', { act: a }); const L = F.living('hero'), T = a.then; F.act = null; fightStart(F, u, T.id, L.includes(T.target) ? T.target : L[0]); return; }
    if (mjIs(u) && a.id === 'mjSentence' && a.mjHome != null && !a.mjBack) { a.mjBack = true; mjSlide(F, a.target, a.mjHome, 0.5); a.target.mjX0 = null; }
    en0(F); if (F.over) return;
    // (a swap's sentence came in the middle of someone's turn: they get it back)
    if (mjIs(u) && a.id === 'mjSentence' && F.mjBack) { F.mjRet = F.mjBack; F.mjBack = null; }
    // Let the Small Speak: from the least health to the most, and then him
    if (F.mjSort && mjIs(u)) { F.mjSort = false; const H = F.living('hero').slice().sort((p, q) => p.hp - q.hp || p.id - q.id); H.forEach((h, i) => { h.next = F.now + 0.001 * (i + 1); }); u.next = F.now + 0.001 * (H.length + 1); }
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const D = F.mjDue, u = (D || F.mjRet || F.mjBack) && mjOf(F); F.mjDue = null;
    if (D && u && !D.u.down && F.units.includes(D.u) && !u.broken && !u.skip && !fxHelpless(u)) {
      F.turn = u; F.mjBreaker = D.u; fightStart(F, u, 'mjSentence', D.u); const a = F.act; a.free = a.hasted = true; a.mjLaw = D.law; return;
    }
    const back = F.mjRet || F.mjBack; F.mjRet = F.mjBack = null; if (back && !back.down && F.units.includes(back)) { F.turn = back; F.phase = 'menu'; return; }
    return nt0(F);
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    const k = d && d.mj && d.mj !== 'dock' && to && to.mjX0 != null ? MJ_DOCK_K : mjIs(to) && to.mem && to.mem.mjRest && to.mem.mjRest.out ? MJ_OPEN_K : 1;
    return fd0(from, to, d, m, k === 1 ? mul : (mul == null ? 1 : mul) * k, K);
  };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    if (type === 'lost' && data.unit.mjHeld) { data.unit.mjHeld = false; data.why = 'held'; }
    if (type === 'actEnd' && data.act) { const u = mjOf(F); if (u) mjAfter(F, u, data.act); }
    return em0(F, type, data);
  };
  // dazed while he sits: the recess is over, and he is on his feet when he gets up
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) { const u = mjOf(F), was = u && u.broken, r = fr0(F, a, b); if (u && u.broken && !was) { u.mem.mjRest = null; u.stance = null; } return r; };
}
// what each finished action means to the court
function mjAfter(F, u, a) {
  const w = a.actor, m = a.move, S = u.mem.mjSeen;
  if (w.side === 'hero' && !w.down && (m.blows || []).length) {
    const item = a.item, bad = a.counter ? '' : mjAgainst(F, w, item ? { item } : { id: a.id, m });
    if (bad) { F.mjDue = { u: w, law: bad }; F.mjCount[w.id] = (F.mjCount[w.id] || 0) + 1; }
    if (S) { if (item ? mjMendsItem(item) : mjMends(m)) S.mend = (S.mend || 0) + 1; if (!item) { if (m.cost > 0 && !m.ult) S.focus = (S.focus || 0) + 1; if (mjShifts(m)) S.shift = (S.shift || 0) + 1; if (w.mem.mjLast === a.id) S.same = (S.same || 0) + 1; if (mjAttack(m)) S.who.add(w.id); } }
    if (!item) { if (mjAttack(m) && F.mjVoice == null) F.mjVoice = w.id; w.mem.mjLast = a.id; }
    // the recess: three attacks, and the book goes
    const R = u.mem.mjRest; if (R && !R.out && mjAttack(m) && a.blows.some(b => b.dmg > 0) && !u.broken) { R.n++; if (R.n >= MJ_REST.hits) { R.out = true; u.stance = 'mjNoBook'; fightEmit(F, 'mjBook', { unit: u, by: w }); } }
  }
  if (mjIs(w)) {
    { const g = F.mjGuards || (F.mjGuards = [0, 0]); for (const b of a.blows) if (b.grade) { g[1]++; if (b.grade === 'clean') g[0]++; } }
    if (a.id === 'mjRecess') w.mem.mjRest = { n: 0, out: false };
    else if (a.blows.some(b => b.def.mj !== 'dock' && (b.tgt || a.target) === F.mjDock)) mjFreeDock(F);
    if (mjHas(F, 'small') && a.id !== 'mjLaw' && a.id !== 'mjSentence') F.mjSort = true;
  }
  // An Eye for an Eye
  if (mjHas(F, 'eye') && !w.down && !m.ally) { const d = a.blows.reduce((n, b) => n + (b.dmg || 0), 0), n = Math.min(w.hp - 1, Math.round(d * MJ_EYE)); if (n > 0) { w.hp -= n; if (w.side === 'enemy') F.stats.dealt += n; else F.stats.taken += n; fightEmit(F, 'mjEye', { unit: w, dmg: n }); } }
}

// ---------------------------------------------------------------- icons, notes, the auto-battle
const mjIcon = id => 'mjLaw_' + id;
if (typeof GLOSSARY !== 'undefined') {
  const add = g => { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; };
  for (const id of MJ_LAW_IDS) add({ id: mjIcon(id), name: 'Law: ' + MJ_LAWS[id].name, icon: mjIcon(id), short: MJ_LAWS[id].short, full: MJ_LAWS[id].full });
  add({ id: 'mjHeld', name: 'Held', icon: 'mjHeld', short: 'Loses their next turn. They can still block.', full: 'The Magistrate\'s Sentence got through. This fighter loses their next turn. They can still block.' });
  add({ id: 'mjDock', name: 'In the Dock', icon: 'mjDock', short: 'His next attack goes to them and hits 50% harder. Swap them out to break the chain.', full: 'The Magistrate has a chain around this fighter. His next attack goes to them and hits 50% harder, and then the chain lets go. Swapping them out breaks it.' });
  add({ id: 'mjRest', name: 'Recess', icon: 'mjRest', short: 'Attack him this many more times before his next turn. If not, he heals and his stagger bar empties.', full: 'The Magistrate is sitting down to read. Attack him three times before his next turn and the book goes flying: he takes double damage until he picks it up. If not, he heals and his stagger bar empties.' });
  add({ id: 'mjOut', name: 'Lost His Book', icon: 'mjOut', short: 'Takes double damage until his next turn, when he picks it up.', full: 'His book was knocked out of his hands. He takes double damage until his next turn, when he picks it up.' });
}
// what breaking a law is worth losing: most of the blow, and the turn that goes with a miss
// (a clean block costs nothing and cracks the law for good, so how well they have blocked him so far counts. law: which one)
const MJ_AI = { clean: 1, dock: 1, held: 1, hold: 1, crack: { mend: 0.6, plain: 0.6, voice: 0.6, twice: 0.3, wait: 0.2, stay: 0.2 } };
function mjCost(F, e, u, law) {
  const hit = fightDamage(e, u, MOVES.mjSentence.blows[0], MOVES.mjSentence, 1, F.K), one = typeof autoBasic === 'function' ? autoBasic(F, u, e) : 100; if (hit >= u.hp) return 1e5;
  const bad = hit * 0.9 + 0.4 * one; if (!MJ_AI.clean) return bad;
  const g = F.mjGuards || [0, 0], p = (g[0] + 2) / (g[1] + 5); return (1 - p) * (hit * 0.9 + one) - p * one * (MJ_AI.crack[law] || 0);
}
if (typeof clbStatuses === 'function') {
  const s0 = clbStatuses; clbStatuses = function (F, u, add) {
    s0(F, u, add); if (u.down) return; if (u.mjHeld) add('mjHeld'); if (F.mjDock === u) add('mjDock');
    if (mjIs(u)) { for (const L of F.mjLaws || []) add(mjIcon(L.id)); const R = u.mem.mjRest; if (R) add(R.out ? 'mjOut' : 'mjRest', R.out ? 0 : MJ_REST.hits - R.n); }
  };
  // (what the Sentence costs goes against any choice that would bring it on)
  const a0 = clbAuto; clbAuto = function (F, u, id, m, t) {
    const v = a0(F, u, id, m, t), e = mjOf(F); if (!e) return v; const R = e.mem.mjRest;
    return v + (R && !R.out && t === e ? autoDamage(F, u, m, t).dmg * 0.5 : 0) - (mjAgainst(F, u, { id, m }) ? mjCost(F, e, u, mjAgainst(F, u, { id, m })) : 0)
      - (MJ_AI.hold && R && !R.out && m.ult && !m.ally && R.n < MJ_REST.hits - 1 ? autoDamage(F, u, m, t).dmg * 0.6 : 0);          // (the book isn't out of his hands yet: an ultimate is worth twice as much once it is)
  };
}
// (and the same for bottles and swaps. js/auto.js can load after this file, so this is done when his first fight is made)
let mjAutoDone = false;
function mjAutoOn() {
  if (mjAutoDone || typeof autoOptions !== 'function') return; mjAutoDone = true;
  const ao0 = autoOptions; autoOptions = function (F) { const O = ao0(F), e = mjOf(F); if (e && mjHas(F, 'mend')) { for (const o of O) if (o.cmd === 'item' && mjMendsItem(o.item)) o.v -= mjCost(F, e, F.turn, 'mend'); O.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0)); } return O; };
  const as0 = autoSwap; autoSwap = Object.assign(function (F) {
    if (!mjOf(F)) return as0(F); if (mjHas(F, 'stay')) return false;
    // whoever is in the dock, or has lost their next turn, goes to the bench: the chain breaks, and somebody who can act comes in
    const q = (MJ_AI.dock && mjDocked(F)) || (MJ_AI.held && F.living('hero').find(h => h.mjHeld)), fit = q && q.kind !== 'hero' && !q.off && typeof fightSwap === 'function' ? (F.bench || []).filter(b => !b.down && !b.mjHeld && b.hp > b.hpMax * 0.5).sort((a, b) => b.hp / b.hpMax - a.hp / a.hpMax)[0] : null;
    return fit ? F.swap(q, fit) : as0(F);
  }, as0);
}
function mjIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.mjHeld) return;
  const pal = { s: '#544f4a', S: '#b8afa2', g: '#dcbe72', G: '#f0dca0', d: '#8a6420', i: '#59606e', I: '#c8d0d8', r: '#e8503a', p: '#e2d6ba', b: '#7a5634' }, put = (id, rows) => { STATUS_ART[id] = { pal, rows }; };
  put(mjIcon('mend'), ['r..g..r', '.r.g.r.', '..rgr..', 'gggrggg', '..rgr..', '.r.g.r.', 'r..g..r']); put(mjIcon('plain'), ['G.....G', 'gG...Gg', '.gG.Gg.', '..gGg..', '.dgGgd.', 'dg...gd', 'd.....d']);
  put(mjIcon('stay'), ['..gg.g.', '..gg.g.', '..gg.g.', '.ggg.gg', '.gg..gg', '.......', 'rrrrrrr']); put(mjIcon('wait'), ['ggggggg', '.gGGGg.', '..gGg..', '...g...', '..d.d..', '.dgGgd.', 'ggggggg']);
  put(mjIcon('voice'), ['...g...', '..gGg..', '...g...', '.ggggg.', '.gGGGg.', '.gGGGg.', '.......']); put(mjIcon('twice'), ['gg..gg.', 'gg..gg.', '....gg.', 'gg.gg..', 'gg.gg..', '.......', 'rrrrrrr']);
  put(mjIcon('eye'), ['.......', '..ggg..', '.gIIIg.', 'gIIrIIg', '.gIIIg.', '..ggg..', '.......']); put(mjIcon('small'), ['......g', '......g', '...g..g', '...g..g', 'G..g..g', 'G..g..g', 'G..g..g']);
  put('mjHeld', ['.II.II.', 'I..I..I', 'i.iIi.i', 'i..i..i', '.ii.ii.', '.......', 'rrrrrrr']); put('mjDock', ['II.....', 'I.II...', '.iI.I..', '..I.II.', '...iI.I', '....I.I', '.....II']);
  put('mjRest', ['.......', '.pp.pp.', 'pppbppp', 'pdpbpdp', 'pppbppp', 'bbbbbbb', '.......']); put('mjOut', ['r.pp...', '.pppr..', 'pdpp...', '.ppbb..', '..bb..r', 'r......', '...r...']);
}
mjIcons(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', mjIcons);
