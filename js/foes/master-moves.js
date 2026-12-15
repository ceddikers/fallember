'use strict';
// THE MASTER's moves (docs/plan/53-the-masters-test.md, section 4). His body: js/foes/master.js (his town model). His effects,
// sounds and words over the fighters: js/foes/master-fx.js.
//
// HIS RULE, "Again." A fighter who blocks one of his blows badly (a miss, the wrong key, or no press at all) gets that blow again
// on his next turn, the same blow at the same fighter. Blocked clean the second time: "Better.", and a little Focus. Missed again:
// it lands harder, and he lets it go. A blow blocked "good" is let go. From half health "Again." comes back without the pause.
//
// MOVES
//   mtBasics   Basics          high, low, high at one fighter: the plainest cuts there are, done perfectly. Three blows.
//   mtFoot     Footwork        he steps along the line without seeming to hurry and taps each of them on the way, in any order.
//   mtTired    Who's tired?    he points the sword at whoever has been out the longest, then jabs. For two turns he goes after them;
//                              swap them out and he lets it go with a nod.
//   mtFlick    Pick it up      the point under the guard and flicked up: blocked badly, the weapon goes out of their hands (Weak, two turns).
//   mtForm     The First Form  once, at 30% (plan 53 §4): slowly, to each of them in turn, one long wind-up and one cut. Then he stops.
// Five Students (the set piece at 60%, plan 53 §4 #6): built 2026-12-15, below.
//
// HIS SECOND FORM (from half health; the user: "i want him to go roshi on them in his second form"). He sets the sword in the
// boards and stops holding back: the old man swells into a huge, muscled fighter (body: master-big.js) and fights with his hands.
// "Again." brings a blow back at full speed from here on. At 30% he is spent: he shrinks back to himself and does The First
// Form with the sword, as before.
//   mtBulk     Full Strength   the change. No blows: a breath, steam, and he is twice the size.
//   (2026-12-15, the user: "i think he could be way cooler, just change the moves overall to be more cool". The first set,
//   jabs, slaps, a shove and a flex, became these.)
//   mbBasics   Hundred Fists   a dash in, four fists as fast as he can throw them, then an uppercut from the floor.
//   mbFoot     Earth Splitter  he jumps out of sight and comes down on the first of them; the floor splits down the line.
//   mbTired    Who's tired?    he points at whoever has been out the longest, then charges them shoulder first, out past them.
//   mbAir      Air Fist        from where he stands, two punches at the air that carry across the yard, maybe at two of them.
//   mbSpin     Whirlwind       he spins across the yard with his arms out, hitting each of them in turn, then wobbles home dizzy.
//   mbShout    Big Shout       he breathes in until his chest swells, then shouts, and the shout knocks into all of them.
//   mbBlink    Too Slow        he is suddenly behind one of them: a chop to the neck, then in front, a palm to the chest.
//   mbRock     Catch!          he stamps, a slab of the floor jumps into his hands, and he throws it at one of them.

const MT_BAD = g => !g || g === 'miss' || g === 'wrong';
const mtB = (at, keys, o) => Object.assign({ at, input: 'guard', wt: 7, str: 0.9, wind: -0.02, body: true, sfx: 'mtWood', keys }, o);          // (2026-12-16: impact sounds land on contact: wind about 0, not the wind-up)
// the one he means: the fighter "Again." or Who's tired? holds him to, if they are still out
function mtAim(F, u) {
  const M = u.mem, id = M.aimNow; M.aimNow = null; if (id == null) return null;
  return F.living('hero').find(h => h.id === id) || null;
}

// "Again.": a blow owed, done again. Before half health it comes slower (the same blow, more time to see it); it lands harder if
// it isn't blocked this time either (plan 53 §3: "miss it twice and it lands full strength"), and then he lets it go.
const MT_SLOW = 1.22, MT_FULL = 1.35;
function mtAgainPlan(F, a) {
  const u = a.actor, M = u.mem; for (const b of a.blows) b.tgt = b.tgt || a.target; if (!M.again) return;
  const slow = u.hp > u.hpMax * 0.5 ? MT_SLOW : 1;
  for (const b of a.blows) { b.L = a.t0 + (b.L - a.t0) * slow; b.def = Object.assign({}, b.def, { str: b.def.str * MT_FULL, again: true }); }
  a.again = true;
}

// Footwork: a tap for each of them standing, the one he picked first, the rest in any order, 0.62 s apart
function mtFootPlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.tapAt + i * a.move.tapGap, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  a.multi = row.length > 1; a.target = row[0];
}
// Five Students: one of him in front of each of them, each in his own stance, all cutting at once (a fifth of a second
// apart, so each press can be seen); the one in front of the hero is not him (master-fx.js mtSister)
function mtFivePlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.fiveAt + i * 0.2, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }, i ? { def: Object.assign({}, D.def, { keys: [] }) } : {}));
  a.multi = row.length > 1; a.target = row[0];
}
// The First Form: one cut for each of them, slow and far apart, walking from one to the next
function mtFormPlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.cutAt + i * a.move.cutGap, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  a.multi = row.length > 1; a.target = row[0];
}

// His walk: n steps, one foot then the other, from a0 to a1 of the way to the one he goes for, between t0 and t1. Each step
// eases out (the foot comes down and he settles on it), so it is a walk and not a glide. The poses are made here (wA35 and so on).
function mtWalk(t0, t1, a0, a1, n) {
  const K = [];
  for (let i = 1; i <= n; i++) {
    const adv = Math.round(100 * (a0 + (a1 - a0) * i / n)), id = (i & 1 ? 'wA' : 'wB') + adv;
    if (typeof MASTER_POSES !== 'undefined' && !MASTER_POSES[id]) MASTER_POSES[id] = Object.assign({}, MASTER_POSES[i & 1 ? 'stepA' : 'stepB'], { adv: adv / 100 });
    K.push([Math.round(100 * (t0 + (t1 - t0) * i / n)) / 100, id, (t1 - t0) / n, 'out']);
  }
  return K;
}
const MT_IN = t => mtWalk(0.36, t, 0, 1, 6), MT_HOME = t => [...mtWalk(t, t + 1.0, 1, 0.08, 6), [t + 1.24, 'lean', 0.24, 'out']];
// the same walk in his second form: fewer, heavier steps (bA35 and so on)
function mbWalk(t0, t1, a0, a1, n) {
  const K = [];
  for (let i = 1; i <= n; i++) {
    const adv = Math.round(100 * (a0 + (a1 - a0) * i / n)), id = (i & 1 ? 'bA' : 'bB') + adv;
    if (typeof MASTER_POSES !== 'undefined' && !MASTER_POSES[id]) MASTER_POSES[id] = Object.assign({}, MASTER_POSES[i & 1 ? 'bStepA' : 'bStepB'], { adv: adv / 100 });
    K.push([Math.round(100 * (t0 + (t1 - t0) * i / n)) / 100, id, (t1 - t0) / n, 'out']);
  }
  return K;
}
const MB_IN = t => mbWalk(0.36, t, 0, 1, 4), MB_HOME = t => [...mbWalk(t, t + 0.9, 1, 0.08, 4), [t + 1.14, 'bHips', 0.24, 'out']];
// Earth Splitter: the first blow is his fists on the first of them; then the split in the floor reaches each of the others
function mbQuakePlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.landAt + i * 0.26, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }, i ? { def: Object.assign({}, D.def, { keys: [], body: false, cut: 'quake', str: 0.7 }) } : {}));
  a.multi = row.length > 1; a.target = row[0];
}
// Air Fist: the second shot at someone else when there is anyone else (or "Again." holds it to one)
// Whirlwind: one blow for each of them down the row as he spins through, spinAt and spinGap apart, all with the spin's keys
function mbSpinPlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a), m = a.move;
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + m.spinAt + i * m.spinGap, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  a.multi = row.length > 1; a.target = row[0];
}
// Big Shout: the shout reaches the nearest first, a tenth of a second further for each one after
function mbShoutPlan(F, a) {
  const D = a.blows[0], me = a.actor, row = F.living('hero').slice().sort((p, q) => Math.abs(p.x - me.x) - Math.abs(q.x - me.x) || p.id - q.id);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.shoutAt + i * 0.1, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }, i ? { def: Object.assign({}, D.def, { keys: [] }) } : {}));
  a.multi = row.length > 1; a.target = row[0];
}
// the spin's drawings from t0 to t1 every 0.08 s, his place going from a0 to a1 (0 at home, 1 at them), starting on drawing s
function mbSpin(t0, t1, a0, a1, s = 0) {
  const K = [], n = Math.max(1, Math.round((t1 - t0) / 0.08));
  for (let i = 0; i <= n; i++) K.push([Math.round(100 * (t0 + (t1 - t0) * i / n)) / 100, 'bSpin' + 'ABCD'[(s + i) % 4] + Math.round(10 * (a0 + (a1 - a0) * i / n)) * 10, 0.08]);
  return K;
}
function mbAirPlan(F, a) {
  mtAgainPlan(F, a); if (a.again) return;
  const L = F.living('hero').filter(h => h !== a.target);
  if (L.length) a.blows[1].tgt = L[Math.floor(F.rng() * L.length)];
}
// Flex: one blow for each of them, from where he stands, rolling down the line 0.24 s apart; only the first moves him
function mbFlexPlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.flexAt + i * 0.24, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }, i ? { def: Object.assign({}, D.def, { keys: [] }) } : {}));
  a.multi = row.length > 1; a.target = row[0];
}

Object.assign(MOVES, {
  mtBasics: {
    name: 'Basics', who: 'master', reach: 30, delay: 1.0, aimAt: mtAim, plan: mtAgainPlan,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(1.16), [1.3, 'readyF', 0.14, 'out']],
    blows: [
      mtB(1.7, [[-0.32, 'raise', 0.3, 'out'], [-0.04, 'raise', 0.04], [0, 'cut', 0.08, 'in'], [0.16, 'cut', 0.12, 'out']], { wt: 7, str: 0.8, cut: 'high' }),
      mtB(2.25, [[-0.26, 'lowBack', 0.22, 'out'], [-0.04, 'lowBack', 0.04], [0, 'lowCut', 0.08, 'in'], [0.14, 'lowCut', 0.12, 'out']], { wt: 6, str: 0.7, cut: 'low', wind: -0.02 }),
      mtB(2.92, [[-0.4, 'raise', 0.36, 'out'], [-0.06, 'raise', 0.06], [0, 'cut', 0.08, 'in'], [0.2, 'cut', 0.16, 'out']], { wt: 9, str: 1.1, cut: 'high', wind: -0.02 }),
    ],
    tail: [[0.4, 'readyF', 0.34, 'out'], ...MT_HOME(0.5)], end: 1.74,
  },
  mtFoot: {
    name: 'Footwork', who: 'master', reach: 24, delay: 0.9, spread: 'row', mix: true, walks: true, plan: mtFootPlan, tapAt: 1.55, tapGap: 0.62,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(1.16), [1.34, 'tapBack', 0.18, 'out']],
    blows: [mtB(1.55, [[-0.2, 'tapBack', 0.18, 'out'], [0, 'tap', 0.06, 'in'], [0.12, 'tap', 0.1, 'out'], [0.26, 'stepAF', 0.14, 'out'], [0.42, 'stepBF', 0.16, 'out']], { wt: 4, str: 0.45, cut: 'tap', wind: -0.02, sfx: 'mtTap' })],
    tail: [[0.4, 'readyF', 0.3, 'out'], ...MT_HOME(0.5)], end: 1.74,
  },
  mtTired: {
    name: 'Who\'s tired?', who: 'master', reach: 34, delay: 1.0, banner: true,
    aimAt: (F, u) => mtAim(F, u) || mtLongest(F, u),
    // (he stands and points first, from where he is; then he walks over, still pointing, and jabs)
    lead: [[0.3, 'ready', 0.28, 'out'], [0.7, 'point', 0.34, 'out'], [1.5, 'point', 0.2], ...mtWalk(1.5, 2.3, 0, 1, 6), [2.44, 'pointF', 0.14, 'out']],
    blows: [mtB(2.7, [[-0.22, 'pointF', 0.18], [0, 'jab', 0.07, 'in'], [0.16, 'jab', 0.14, 'out']], { wt: 8, str: 1.0, cut: 'jab', wind: -0.02, sfx: 'mtJab' })],
    tail: [[0.4, 'readyF', 0.3, 'out'], ...MT_HOME(0.5)], end: 1.74,
  },
  mtFlick: {
    name: 'Pick it up', who: 'master', reach: 28, delay: 1.0, aimAt: mtAim, plan: mtAgainPlan,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(1.16), [1.4, 'flickBack', 0.24, 'out'], [1.62, 'flickBack', 0.1]],
    blows: [mtB(1.8, [[-0.16, 'flickBack', 0.12], [0, 'flick', 0.06, 'in'], [0.2, 'flick', 0.16, 'out']], { wt: 6, str: 0.7, cut: 'flick', wind: -0.02, sfx: 'mtFlick', flick: true, inflict: { id: 'weak', n: 2 } })],
    tail: [[0.5, 'readyF', 0.34, 'out'], ...MT_HOME(0.6)], end: 1.84,
  },
  // Five Students (60%): he moves so fast there are five of him. He stays where he is, his sword low, and his copies stand
  // in front of each of them, each in a different school's stance, and cut together. The one in front of the hero is a
  // girl with a ponytail, and her cut is the colour of his ember. Nobody says anything.
  mtFive: {
    name: 'Five Students', who: 'master', ranged: true, stay: true, delay: 1.1, spread: 'row', banner: true, signature: true, plan: mtFivePlan, fiveAt: 2.9, appearAt: 1.5,
    lead: [[0.3, 'ready', 0.4, 'out'], [1.2, 'ready', 0.8], [1.5, 'lower', 0.14, 'in']],
    blows: [mtB(2.9, [[-0.3, 'lower', 0.2], [0, 'lower', 0.02]], { wt: 6, str: 0.95, cut: 'five', wind: -0.5, sfx: 'mtCut', body: false })],
    tail: [[0.9, 'lower', 0.5], [1.4, 'lean', 0.5, 'out']], end: 1.8,
  },
  mtForm: {
    name: 'The First Form', who: 'master', reach: 30, delay: 1.6, spread: 'row', mix: true, walks: true, banner: true, signature: true, plan: mtFormPlan, cutAt: 3.4, cutGap: 2.0, form: true,
    lead: [[0.5, 'lean', 0.4], [1.2, 'ready', 0.6, 'out'], ...mtWalk(1.2, 2.3, 0, 1, 6), [2.5, 'readyF', 0.2, 'out']],
    blows: [mtB(3.4, [[-1.0, 'formUp', 0.7, 'out'], [-0.06, 'formUp', 0.06], [0, 'formDown', 0.09, 'in'], [0.4, 'formDown', 0.3, 'out'], [0.8, 'readyF', 0.3, 'out'], [1.05, 'stepAF', 0.2, 'out'], [1.3, 'stepBF', 0.2, 'out']], { wt: 11, str: 1.5, cut: 'form', wind: -0.02, sfx: 'mtForm', big: true })],
    tail: [[0.6, 'formDown', 0.3], [1.4, 'lowerF', 0.7, 'out'], [2.2, 'lowerF', 0.4], ...mtWalk(2.2, 3.4, 1, 0.08, 7), [3.7, 'lower', 0.3, 'out']], end: 3.7,
  },
  // ---- the second form
  mtBulk: {
    name: 'Full Strength', who: 'master', ranged: true, stay: true, delay: 0.5, banner: true, signature: true, bulk: true, blows: [],
    lead: [[0.4, 'lower', 0.4, 'out'], [1.3, 'puffT', 0.8, 'out'], [1.9, 'puffT', 0.6], [1.96, 'bGrow', 0.06, 'out'], [2.6, 'bGrow', 0.6], [2.9, 'bFlex', 0.24, 'out'], [3.8, 'bFlex', 0.9], [4.2, 'bHips', 0.36, 'out']],
    tail: [], end: 4.4,
  },
  // Hundred Fists: a dash in low, four fists as fast as he can throw them, near, far, near, far, then up from the floor
  mbBasics: {
    name: 'Hundred Fists', who: 'master', reach: 30, delay: 0.9, aimAt: mtAim, plan: mtAgainPlan, big: true,
    lead: [[0.3, 'bGuard', 0.3, 'out'], [0.62, 'bDash', 0.3, 'out'], [0.98, 'bDashF', 0.36, 'in'], [1.12, 'bGuardF', 0.14, 'out']],
    blows: [0, 1, 2, 3].map(i => mtB(1.4 + i * 0.28, [[-0.06, 'bGuardF', 0.05], [0, i % 2 ? 'bCross' : 'bJabHit', 0.05, 'in'], [0.1, 'bGuardF', 0.1, 'out']], { wt: 4, str: 0.42, cut: 'fist', wind: -0.02, sfx: 'mbJab', rush: i })).concat([
      mtB(2.92, [[-0.42, 'bUpLoad', 0.06, 'out'], [-0.08, 'bUpLoad', 0.04], [0, 'bUpper', 0.07, 'in'], [0.16, 'bUpper', 0.12], [0.5, 'bGuardF', 0.3, 'out']], { wt: 10, str: 1.3, cut: 'upper', wind: -0.02, sfx: 'mbPunch' })]),
    tail: [[0.9, 'bGuardF', 0.3, 'out'], ...MB_HOME(1.0)], end: 2.2,
  },
  // Earth Splitter: he crouches, jumps clean out of sight, and comes down on the first of them with both fists; the floor
  // splits from there down the line and bursts up under each of them in turn
  mbFoot: {
    name: 'Earth Splitter', who: 'master', reach: 22, landOn: true, delay: 1.0, spread: 'row', banner: true, big: true, plan: mbQuakePlan, landAt: 2.6,
    lead: [[0.3, 'bHips', 0.3], [0.86, 'bCrouch', 0.46, 'out'], [1.1, 'bCrouch', 0.24], [1.34, 'bAirUp', 0.24, 'out'], [1.7, 'bAirTop', 0.36, 'out'], [2.1, 'bAirTop', 0.4]],
    blows: [mtB(2.6, [[-0.22, 'bDrop', 0.2, 'in'], [0, 'bSlam', 0.06, 'in'], [0.7, 'bSlam', 0.6], [1.1, 'bCrouchF', 0.4, 'out']], { wt: 8, str: 0.85, cut: 'slam', wind: -0.02, sfx: 'mbSlam' })],
    tail: [[1.2, 'bGuardF', 0.3, 'out'], ...MB_HOME(1.3)], end: 2.5,
  },
  // Who's tired?: he points them out, drops his shoulder, and comes across the yard like a falling wall, out past them
  mbTired: {
    name: 'Who\'s tired?', who: 'master', reach: 30, delay: 1.0, banner: true, big: true,
    aimAt: (F, u) => mtAim(F, u) || mtLongest(F, u),
    lead: [[0.3, 'bHips', 0.28], [0.7, 'bPoint', 0.3, 'out'], [1.5, 'bPoint', 0.2]],
    blows: [mtB(2.4, [[-0.6, 'bCharge', 0.3, 'out'], [-0.3, 'bCharge', 0.1], [0, 'bChargeF', 0.3, 'in'], [0.1, 'bChargeF', 0.1], [0.4, 'bSkidF', 0.3, 'out'], [0.8, 'bSkidF', 0.4]], { wt: 10, str: 1.5, cut: 'charge', wind: -0.02, sfx: 'mbPush' })],
    tail: [[0.9, 'bGuardF', 0.3, 'out'], ...MB_HOME(1.0)], end: 2.2,
  },
  // Air Fist: from where he stands, a punch at the air that sends the air across the yard; then the other hand, maybe at
  // someone else
  // Whirlwind: he wraps his arms round himself, then spins across the yard with both arms out and clotheslines each of them
  // in turn down the line; after, he wobbles, dizzy, all the way home
  mbSpin: {
    name: 'Whirlwind', who: 'master', reach: 16, delay: 0.9, spread: 'row', walks: true, banner: true, big: true, plan: mbSpinPlan, spinAt: 2.0, spinGap: 0.48,
    lead: [[0.3, 'bHips', 0.3], [0.8, 'bSpinLoad', 0.4, 'out'], [1.1, 'bSpinLoad', 0.3], ...mbSpin(1.2, 1.68, 0, 1)],
    blows: [mtB(2.0, mbSpin(-0.24, 0.16, 1, 1, 3), { wt: 5, str: 0.6, cut: 'spin', wind: -0.02, sfx: 'mbJab' })],
    tail: [...mbSpin(0.24, 1.04, 1, 0.1, 1), [1.2, 'bDizzyA', 0.16, 'out'], [1.45, 'bDizzyB', 0.25], [1.7, 'bDizzyA', 0.25], [1.95, 'bSag', 0.25], [2.3, 'bHips', 0.35, 'out']], end: 2.5,
  },
  // Big Shout: he breathes in until his chest is twice its size, then shouts, and the shout knocks into all of them
  mbShout: {
    name: 'Big Shout', who: 'master', ranged: true, stay: true, delay: 0.9, banner: true, big: true, plan: mbShoutPlan, shoutAt: 2.2,
    lead: [[0.3, 'bHips', 0.3], [1.0, 'bShoutIn', 0.7, 'out'], [1.9, 'bShoutIn', 0.9]],
    blows: [mtB(2.2, [[-0.1, 'bShout', 0.08, 'in'], [0, 'bShout', 0.02], [0.9, 'bShout', 0.9]], { wt: 6, str: 0.75, cut: 'shout', wind: -0.3, sfx: 'mbShout', body: false })],
    tail: [[0.9, 'bShout', 0.3], [1.3, 'bHips', 0.4, 'out']], end: 1.6,
  },
  // Too Slow: he is behind them before they see him go: a chop to the back of the neck; then in front again, a palm flat to
  // the chest; then home, all in a blur
  mbBlink: {
    name: 'Too Slow', who: 'master', reach: 18, delay: 0.9, aimAt: mtAim, banner: true, big: true, blinks: [1.3, 2.35, 3.35],
    lead: [[0.3, 'bGuard', 0.3, 'out'], [1.2, 'bGuard', 0.9], [1.38, 'bGuardB', 0.08, 'in']],
    blows: [
      mtB(1.95, [[-0.4, 'bChopUpB', 0.14, 'out'], [-0.1, 'bChopUpB', 0.04], [0, 'bChopB', 0.06, 'in'], [0.14, 'bChopB', 0.1], [0.3, 'bChopThruB', 0.16, 'out']], { wt: 6, str: 0.8, cut: 'chop', wind: -0.02, sfx: 'mbSlap' }),
      mtB(2.85, [[-0.42, 'bPalmLoadF', 0.08, 'in'], [-0.1, 'bPalmLoadF', 0.06], [0, 'bPalmF', 0.06, 'in'], [0.18, 'bPalmF', 0.14], [0.4, 'bGuardF', 0.1, 'out']], { wt: 8, str: 1.1, cut: 'palm', wind: -0.02, sfx: 'mbPush' }),
    ],
    tail: [[0.58, 'bGuardF', 0.08], [0.58, 'bGuard', 0.08, 'in'], [1.2, 'bHips', 0.4, 'out']], end: 1.5,
  },
  // Catch!: a stamp, and a slab of the floor jumps up into his hands; he staggers under it a moment, then throws it at one of
  // them, and it bursts into pieces on them
  mbRock: {
    name: 'Catch!', who: 'master', ranged: true, stay: true, delay: 0.9, aimAt: mtAim, banner: true, big: true, stampAt: 1.0, flyT: 0.3,
    lead: [[0.3, 'bHips', 0.3], [0.85, 'bStamp', 0.3, 'out'], [1.1, 'bStamp', 0.2], [1.45, 'bLift', 0.3, 'out'], [1.8, 'bLiftWob', 0.3], [2.1, 'bLift', 0.3], [2.4, 'bLiftWob', 0.3]],
    blows: [mtB(3.25, [[-0.62, 'bLiftBack', 0.26, 'out'], [-0.3, 'bLiftBack', 0.04], [-0.2, 'bThrow', 0.06, 'in'], [0, 'bThrow', 0.24]], { wt: 10, str: 1.45, cut: 'rock', wind: -0.02, sfx: 'mbSlam', body: false })],
    tail: [[0.6, 'bThrow', 0.4], [1.1, 'bHips', 0.5, 'out']], end: 1.4,
  },
  mbAir: {
    name: 'Air Fist', who: 'master', ranged: true, stay: true, delay: 0.9, banner: true, big: true, plan: mbAirPlan,
    lead: [[0.3, 'bHips', 0.3]],
    blows: [
      mtB(1.7, [[-0.85, 'bAirLoad', 0.4, 'out'], [-0.42, 'bAirLoad', 0.04], [-0.36, 'bAirPunch', 0.06, 'in'], [0, 'bAirPunch', 0.36]], { wt: 7, str: 0.9, cut: 'air', wind: -0.45, sfx: 'mbPunch', body: false }),
      mtB(2.8, [[-0.6, 'bAirLoad2', 0.3, 'out'], [-0.42, 'bAirLoad2', 0.04], [-0.36, 'bAirPunch2', 0.06, 'in'], [0, 'bAirPunch2', 0.36], [0.5, 'bAirPunch2', 0.3]], { wt: 7, str: 0.9, cut: 'air', wind: -0.45, sfx: 'mbPunch', body: false }),
    ],
    tail: [[0.6, 'bHips', 0.4, 'out']], end: 1.0,
  },
});
// The First Form from his second form: spent, he lets the breath out and shrinks back to himself first (steam, master-fx.js),
// then all of it as before, 1.7 s later
{
  const M0 = MOVES.mtForm, S = 1.7, sh = k => [k[0] + S, ...k.slice(1)];
  MOVES.mtFormBig = Object.assign({}, M0, { shrink: true, cutAt: M0.cutAt + S,
    lead: [[0.3, 'bHips', 0.3], [0.9, 'bSag', 0.5, 'out'], [1.4, 'bSag', 0.4], [1.46, 'puffT', 0.06, 'out'], [1.7, 'lean', 0.24, 'out'], ...M0.lead.map(sh)],
    blows: M0.blows.map(b => Object.assign({}, b, { at: b.at + S })) });
}

// which body is drawn (master-big.js; the rules run without it in the test tools)
const mtArt = on => { if (typeof mtBigArt === 'function') mtBigArt(on); };
// who has been out longest: his turns they have stood through without being swapped out (counted in mtCount)
function mtLongest(F, u) {
  const S = u.mem.out || {}, L = F.living('hero'); if (!L.length) return null;
  return L.slice().sort((a, b) => (S[b.id] || 0) - (S[a.id] || 0) || a.id - b.id)[0];
}
function mtCount(F, u) {
  const S = u.mem.out = u.mem.out || {}, on = new Set(F.living('hero').map(h => h.id));
  for (const id in S) if (!on.has(+id)) delete S[id];
  for (const id of on) S[id] = (S[id] || 0) + 1;
}

// What he does. "Again." first: a blow owed comes back at the same fighter. Who's tired? holds him to one of them for two turns
// unless they're swapped out. At 30%, once, The First Form. Otherwise Basics most, then the others, never the same twice running.
const MT_ODDS = { mtBasics: 3, mtFoot: 1.6, mtTired: 1.1, mtFlick: 1.3 }, MB_ODDS = { mbBasics: 2.6, mbFoot: 1.4, mbTired: 1.1, mbAir: 1.5, mbSpin: 1.3, mbShout: 1.1, mbBlink: 1.3, mbRock: 1.1 };
function mtAi(F, u) {
  const M = u.mem; mtCount(F, u); mtArt(!!M.big);
  // half health: the change, before anything else (even if one blow took him past 30% as well)
  if (!M.bulked && u.hp <= u.hpMax * 0.5) { M.bulked = true; M.owe = null; M.hunt = null; M.last = 'mtBulk'; return 'mtBulk'; }
  if (!M.fived && !M.big && u.hp <= u.hpMax * 0.6 && u.hp > u.hpMax * 0.5) { M.fived = true; M.owe = null; M.hunt = null; M.last = 'mtFive'; return 'mtFive'; }
  if (!M.formed && u.hp <= (u.minHp || u.hpMax * 0.3)) { M.formed = true; M.owe = null; M.hunt = null; return M.big ? 'mtFormBig' : 'mtForm'; }
  const B = M.big ? 'mbBasics' : 'mtBasics', ODDS = M.big ? MB_ODDS : MT_ODDS;
  if (M.owe && F.living('hero').some(h => h.id === M.owe.tgt) && !!MOVES[M.owe.id].big === !!M.big) { const o = M.owe; M.aimNow = o.tgt; M.again = o; M.owe = null; M.last = o.id; return o.id; }
  M.owe = null; M.again = null;
  if (M.hunt) {
    const h = F.living('hero').find(q => q.id === M.hunt.tgt);
    if (!h) { fightEmit(F, 'mtNod', { unit: u }); M.hunt = null; }
    else if (M.hunt.n-- > 0) { M.aimNow = h.id; M.last = B; return B; }
    else M.hunt = null;
  }
  const L = Object.keys(ODDS).filter(id => id !== M.last && !(/^mtFoot$/.test(id) && F.living('hero').length < 2));
  let r = F.rng() * L.reduce((n, id) => n + ODDS[id], 0);
  M.last = L.find(id => (r -= ODDS[id]) < 0) || L[0];
  return M.last;
}

KITS.master = Object.assign(KITS.master || {}, {
  name: 'The Master', art: 'master', bossy: true,
  // (stand-in numbers until the balance step: area 2's end, about level 14)
  hp: 30000, stats: { str: 62, mag: 30, def: 26, res: 26, spd: 34, eva: 0 }, stagger: 70,
  // he never falls: his health stops at 30%, The First Form comes next, and once it is done the fight is won (engine: yields, holds)
  yields: 0.3, holds: true,
  weak: [], resist: [], moves: ['mtBasics', 'mtFoot', 'mtTired', 'mtFlick', 'mtFive', 'mtForm', 'mtBulk', 'mbBasics', 'mbFoot', 'mbTired', 'mbAir', 'mbSpin', 'mbShout', 'mbBlink', 'mbRock', 'mtFormBig'], ai: mtAi,
  actEnd(F, u, a) {
    const M = u.mem;
    if (/Tired$/.test(a.id) && a.target && !a.target.down) M.hunt = { tgt: a.target.id, n: 2 };
    if (a.move.bulk) { M.big = true; mtArt(true); }
    if (a.move.shrink) { M.big = false; mtArt(false); }
    if (a.move.form) { M.formDone = true; fightEmit(F, 'mtDone', { unit: u }); return; }
    M.again = null;
  },
  // the drill, as each blow lands: the first badly blocked one is owed (AGAIN.), unless it was the one owed already, which
  // he lets go; the last blow of a repeat, all of them clean on that fighter: BETTER., and a little Focus
  onLand(F, a, b, o) {
    if (a.move.form || !a.blows.length) return;
    const u = a.actor, M = u.mem, T = b.tgt || a.target; if (!T) return;
    const rep = M.again && M.again.tgt === T.id;
    if (MT_BAD(o.g) && !rep && !M.owe && !T.down) {
      M.owe = { id: !a.multi && !/Tired$/.test(a.id) ? a.id : M.big ? 'mbBasics' : 'mtBasics', tgt: T.id };
      fightEmit(F, 'mtSay', { unit: u, tgt: T, say: 'AGAIN.' });
    }
    const mine = a.blows.filter(q => (q.tgt || a.target) === T);
    if (rep && mine[mine.length - 1] === b && mine.every(q => q === b ? o.g === 'clean' : q.grade === 'clean')) { fightGain(T, 1); fightEmit(F, 'mtSay', { unit: u, tgt: T, say: 'BETTER.' }); }
  },
});
FIGHTS.master = { name: 'The Master', field: 'yard', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'master', x: 452, y: FIGHT_Y }] };
FIGHTS.masterAct = withParty(FIGHTS.master, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- the party's auto-battle (plan 53 step 6; js/auto.js)
// Who's tired?: whoever he is after goes to the bench if someone fit can take their place (he nods and lets it go). The hero
// never leaves the stage, so for him, and for anyone with no one fit to come on, Brace is worth more while he hunts them.
// "Again.": the one he owes a blow to is the one he hits next, so Brace is worth more to them as well when it could drop them.
// The bot that plays the presses (js/engine.js botStep) blocks a repeat with more care: it knows the blow is coming
// (MT_AGAIN_CARE of what's left of its skill), as a player who has heard "Again." does.
// Pick it up has no choice to teach: for now it gives Weak for two turns (plan 53 step 3).
const MT_AGAIN_CARE = 0.5;
function mtAutoOn() {          // (tools that load auto.js after this file call it themselves)
  if (typeof autoSwap !== 'function' || autoSwap.mt) return;
  const boss = F => F.units.find(q => q.side === 'enemy' && !q.down && q.kind === 'master');
  const sw0 = autoSwap;
  autoSwap = function (F) {
    const u = boss(F), H = u && u.mem.hunt, h = H && F.units.find(q => q.id === H.tgt);
    if (h && !h.down && h.kind !== 'hero' && !h.off && F.units.includes(h) && typeof fightSwap === 'function') {
      const fit = (F.bench || []).filter(b => !b.down && b.hp > b.hpMax * 0.5).sort((a, b) => b.hp / b.hpMax - a.hp / a.hpMax);
      if (fit.length) return F.swap(h, fit[0]);
    }
    return sw0(F);
  };
  Object.assign(autoSwap, sw0); autoSwap.mt = true;
  const ao = autoOptions;
  autoOptions = function (F) {
    const out = ao(F), me = F.turn, u = boss(F); if (!u || !me) return out;
    const M = u.mem, aimed = (M.hunt && M.hunt.tgt === me.id) || (M.owe && M.owe.tgt === me.id);
    const b = out.find(o => o.cmd === 'brace'); if (!aimed || !b || typeof autoHit !== 'function') return out;
    const hit = autoHit(F, u, me) * (M.hunt && M.hunt.tgt === me.id ? 1.4 : 1);
    if (hit * 1.1 >= me.hp) { b.v = Math.max(b.v, (out[0] ? Math.max(...out.map(o => o.v)) : 0) + 1); out.sort((x, y) => y.v - x.v); }
    return out;
  };
}
if (typeof botStep === 'function' && !botStep.mt) {
  const bs0 = botStep;
  botStep = function (B) {
    const F = B.F, a = F.act, u = a && a.actor;
    if (!(F.phase === 'act' && u && u.kind === 'master' && u.mem && u.mem.again)) return bs0(B);
    const sk = B.o.skill || 0; B.o.skill = sk + (1 - sk) * MT_AGAIN_CARE;
    try { return bs0(B); } finally { B.o.skill = sk; }
  };
  botStep.mt = true;
}
mtAutoOn();
