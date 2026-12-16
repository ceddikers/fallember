'use strict';
// THE MASTER, the young half (the rules; the effects and sounds are in master-young-fx.js) (docs/plan/53-the-masters-test.md, section 0, "The Old War"). The teacher's half, his rule
// "Again." and the choice of half are in master-moves.js; his body (and its ages, sword and sheath) in master.js.
//
// At half health he stops, and the fight goes back into his past: the yard drains to old brown, he walks toward the party
// and is younger with each step, his wooden sword splits, he takes a real one out of the ground, and the yard is gone: the
// pass under the wound, long ago (mtBack). From then on the party fights the young him, who was deadly.
//
// HIS RULE, Relentless. Block one of his blows badly and he goes again at once: a quick cut at that fighter before anyone
// else can act (once a move). Block a whole move clean and his next turn comes a little later. He says nothing.
// His one tell: a glint runs along the blade just before every cut. Two blows at one fighter are never closer than 0.42 s.
//
// MOVES (built from a sword-drawing art's four parts: the draw that cuts, the finishing cut, the flick, the sheath)
//   myGone    The Click          (2026-12-16) he walks up to one of them and stops; the sheath clicks and the cut opens.
//                                The cut opens on them when the sword clicks home: block on the click.
//   myLine    One Line           once along the line at walking pace, a small cut at each of them on one even beat.
//   mySpear   Thrown Sword       one of the swords standing in the ground ripped out and thrown through two of them; then he
//                                comes in after it and draws on the first.
//   mySwords  Swords in the Ground   from sword to sword, each ripped out and thrown at one of them.
//   mySteps   Ten Steps          eight cuts at one of them, walking them back across the stage. Block all eight and he is
//                                thrown off balance (his next turn comes later).
//   myPoint   The Point          one slow thrust from where he stands, stopping short of them; the air off the point hits.
//   myArrows  Under the Arrows   the volley from the far side comes down on all of them; he runs in under it and cuts one.
//   myFollow  (Relentless)       the quick cut after a bad block.
//   myFive    The Five at the Pass   (40%) the ones who held the pass with him, one in front of each fighter, all at once.
//   myPass    The Pass           (30%, the end) the horde comes down the mountain; one cut across the whole pass and
//                                through each of them in turn. Then the memory ends.

// ---------------------------------------------------------------- his poses at the pass (master.js channels; yg 3, a steel sword)
// (the balance tools load the rules without his body: no poses there)
if (typeof MASTER_POSES !== 'undefined') {
  const P = MASTER_POSES, Y = o => mtrP(Object.assign({ yg: 3, sw: 2, sh: 0, adv: 0 }, o)), at = (k, adv, o) => Object.assign({}, P[k], { adv }, o || {});
  // the hand on the hilt at his hip (the sword in its sheath)
  const HILT = { rEf: 3, rEs: 4.4, rEu: 15.2, rHf: 8, rHs: 0.4, rHu: 19.2, lEf: 2.6, lEs: -4.6, lEu: 15.6, lHf: 6.4, lHs: -1, lHu: 18.6, sh: 1, pa: -2.6 };
  Object.assign(P, {
    yHome: Y(Object.assign({}, HILT, { ff: 2, fb: -2 })),
    // the crouch before a draw: low, side on, the weight forward
    yCrouch: Y(Object.assign({}, HILT, { dip: 2, drop: 3, ff: 7, fb: -6, look: 1 })),
    // the draw, already a cut: the arm right out, the blade level past them
    yDrawn: Y({ rEf: 7, rEs: 2.2, rEu: 19.6, rHf: 12.4, rHs: 0.6, rHu: 20.6, lEf: 1, lEs: -4.6, lEu: 15, lHf: -2.6, lHs: -4, lHu: 13.6, pa: 0.12, look: 1, dip: 2, drop: 2, ff: 10, fb: -8 }),
    // the flick that shakes the blade clean: out and down to the side
    yFlick: Y({ rEf: 6, rEs: 3, rEu: 18, rHf: 10, rHs: 3.4, rHu: 16, lEf: 1, lEs: -4.6, lEu: 15, lHf: -2.6, lHs: -4, lHu: 13.6, pa: -0.8, look: 1, dip: 1, drop: 1, ff: 8, fb: -6 }),
    // the sword home: standing tall, the hand on the hilt
    ySheathe: Y(Object.assign({}, HILT, { dip: -1, look: 1, ff: 3, fb: -3 })),
    // two hands, over the head; and down through
    yRaise: Object.assign({}, P.raise, { yg: 3, sw: 2, sh: 0 }),
    yCut: Object.assign({}, P.cut, { yg: 3, sw: 2, sh: 0 }),
    yReady: Object.assign({}, P.ready, { yg: 3, sw: 2, sh: 0 }),
    // one hand: a high forehand cut, and a low backhand
    ySlashA: Y({ rEf: 6, rEs: 3, rEu: 21, rHf: 11, rHs: 1.6, rHu: 24, lEf: 0, lEs: -4.6, lEu: 15.4, lHf: -2, lHs: -4.6, lHu: 14, pa: 0.9, look: 1, dip: 1, drop: 1, ff: 9, fb: -6 }),
    ySlashB: Y({ rEf: 6, rEs: 0, rEu: 17, rHf: 11, rHs: -2, rHu: 15, lEf: 0, lEs: -4.6, lEu: 15.4, lHf: -2, lHs: -4.6, lHu: 14, pa: -0.55, look: 0, dip: 2, drop: 2, ff: 10, fb: -6 }),
    ySlashLoad: Y({ rEf: 1, rEs: 5, rEu: 19, rHf: -1.6, rHs: 5, rHu: 22, lEf: 2, lEs: -4.6, lEu: 16, lHf: 4, lHs: -2, lHu: 18, pa: 2.3, look: 1, dip: 1, drop: 1, ff: 5, fb: -5 }),
    // the spear: bent to pull it from the mud; drawn back; thrown
    yStoop: Y(Object.assign({}, HILT, { rEf: 4, rEs: 4, rEu: 13, rHf: 8, rHs: 3, rHu: 10, dip: 3, drop: 4, look: 1, ff: 6, fb: -4 })),
    yThrowBack: Y(Object.assign({}, HILT, { rEf: -1.4, rEs: 5.4, rEu: 22, rHf: -4, rHs: 4.6, rHu: 26, lEf: 4, lEs: -4, lEu: 19, lHf: 8, lHs: -2, lHu: 22, look: 1, dip: -1, ff: 4, fb: -6 })),
    yThrow: Y(Object.assign({}, HILT, { rEf: 6, rEs: 2.4, rEu: 21, rHf: 12, rHs: 1, rHu: 22, lEf: -1, lEs: -4.6, lEu: 15, lHf: -3, lHs: -3, lHu: 13, look: 1, dip: 2, ff: 10, fb: -6, drop: 2 })),
    // the shield on his left arm; the bash
    yShield: Y(Object.assign({}, HILT, { lEf: 4, lEs: -3, lEu: 17, lHf: 8, lHs: -1.6, lHu: 19, look: 1, dip: 1, drop: 1, ff: 5, fb: -5 })),
    yBash: Y(Object.assign({}, HILT, { lEf: 8, lEs: -2, lEu: 18, lHf: 13, lHs: -1, lHu: 20, look: 1, dip: 3, drop: 2, ff: 13, fb: -7 })),
    // the scene: the old man looking at the wooden sword held up before his face
    yLook: mtrP({ adv: 0, rEf: 3, rEs: 4, rEu: 18, rHf: 6, rHs: 1, rHu: 22, lEf: 2.4, lEs: -4.6, lEu: 16.4, lHf: 5.4, lHs: 0.2, lHu: 21, pa: 1.45, look: 2, dip: 0 }),
    // the halves of the wooden sword gone, the hand open; reaching down beside him; the steel one pulled up out of the ground
    yOpen: Y({ rEf: 3, rEs: 5, rEu: 15, rHf: 4, rHs: 6, rHu: 13, lEf: 1, lEs: -5, lEu: 15, lHf: 1, lHs: -5.4, lHu: 12.6, sw: 1, dip: 0, look: 0 }),
    yReach: Y({ rEf: 1, rEs: 6, rEu: 12, rHf: -1, rHs: 8, rHu: 8, lEf: 1, lEs: -5, lEu: 15, lHf: 1, lHs: -5.4, lHu: 12.6, sw: 1, dip: 3, drop: 4, look: 0, ff: 2, fb: -4 }),
    yUp: Y({ rEf: 2, rEs: 5, rEu: 18, rHf: 3, rHs: 5.4, rHu: 23, lEf: 1, lEs: -5, lEu: 15, lHf: 1, lHs: -5.4, lHu: 12.6, pa: 1.5, dip: -1, look: 0 }),
  });
  // his ages on the way back: three steps toward them, each younger (yg 1, 2, 3)
  // (2026-12-16: longer steps, so the older him he leaves standing at each one is seen beside him)
  Object.assign(P, { ySt1: Object.assign({}, P.stepA, { yg: 1, adv: 0.15 }), ySt2: Object.assign({}, P.stepB, { yg: 2, adv: 0.3 }), ySt3: Object.assign({}, P.stepA, { yg: 3, adv: 0.45 }),
    ySt3b: Object.assign({}, P.lower, { yg: 3, adv: 0.45 }), yOpen3: Object.assign({}, P.yOpen, { adv: 0.45 }), yReach3: Object.assign({}, P.yReach, { adv: 0.45 }),
    yUp3: Object.assign({}, P.yUp, { adv: 0.45 }), yHome3: Object.assign({}, P.yHome, { adv: 0.45 }),
    yGrip3: Object.assign({}, P.yReach, { rHu: 15, rEu: 16, rHs: 8, dip: 1, drop: 1, adv: 0.45 }),
    // (2026-12-16) the draw's flick down to his side, and the cuts in the air, where he stands
    yFlick3: Object.assign({}, P.yFlick, { adv: 0.45 }), ySlashA3: Object.assign({}, P.ySlashA, { adv: 0.45 }), ySlashB3: Object.assign({}, P.ySlashB, { adv: 0.45 }),
    yLoad3: Object.assign({}, P.ySlashLoad, { adv: 0.45 }),          // (2026-12-16: the hand on a sword's hilt, standing in the ground)
    yLook0: Object.assign({}, P.yLook, { adv: 0 }) });
  // (2026-12-16) the small wind-up for his one-hand cut: a little of the way from his guard to the full load
  P.ySlashLoadS = mtMix(P.yHome, P.ySlashLoad, 0.4);
  for (const k of ['ySlashLoadS', 'yDrawn', 'yFlick', 'ySheathe', 'yRaise', 'yCut', 'yReady', 'ySlashA', 'ySlashB', 'ySlashLoad', 'yThrow', 'yBash', 'yShield', 'yCrouch', 'yHome']) P[k + 'F'] = at(k, 1);
  // Gone: past them (bk 1) and turned to face them (fl 0)
  for (const k of ['yDrawn', 'yFlick', 'ySheathe']) P[k + 'B'] = at(k, 1, { bk: 1, fl: 0 });
  for (const k of ['ySt1', 'ySt2', 'ySt3', 'ySt3b', 'yOpen3', 'yReach3', 'yUp3', 'yHome3']) P[k].adv = P[k].adv || 0.45;
}
// his walk at the pass: quick steps (yA35 and so on), the sword sheathed
function myWalk(t0, t1, a0, a1, n) {
  const K = [];
  for (let i = 1; i <= n; i++) {
    const adv = Math.round(100 * (a0 + (a1 - a0) * i / n)), id = (i & 1 ? 'yA' : 'yB') + adv, at = q => Math.round(100 * (t0 + (t1 - t0) * q / n)) / 100;
    if (typeof MASTER_POSES !== 'undefined' && !MASTER_POSES[id]) MASTER_POSES[id] = Object.assign({}, MASTER_POSES[i & 1 ? 'stepA' : 'stepB'], { yg: 3, sw: 2, sh: 1, adv: adv / 100,
      rEf: 3, rEs: 4.4, rEu: 15.2, rHf: 8, rHs: 0.4, rHu: 19.2, pa: -2.6 });
    K.push([at(i), id, Math.round(100 * (at(i) - at(i - 1))) / 100, 'out']);          // (each step timed from the last one's rounded time)
  }
  return K;
}
// (2026-12-16, the user: "long, slow and calculated movements") he walks in to them and walks home, never runs
const MY_HOME = t => [...myWalk(t, t + 1.4, 1, 0.08, 4), [t + 1.6, 'yHome', 0.2, 'out']], MY_IN = (t0, t1) => myWalk(t0, t1, 0, 0.9, 5);
// a dash: no steps, a blur (ghosts are on for him), dust kicked up (master-young fx)
const MY_DASH = (t, pose) => [[t, pose, 0.12, 'in']];

// (2026-12-16, the user: "i want him to pick it up nonchalantly ... im imagining someone with long, slow and calculated
// movements that knows the battlefield") A sword pulled: he walks to it, four slow steps (1.3 s); reaches down for it
// without looking at it; draws it up in one easy pull; lets it hang at his side a moment; then the throw. Times from the
// release R (the fx keep the same numbers, MY_PULL).
const MY_PULL = { walk: 3.3, arr: 2.0, reach: 1.75, rip: 1.6, up: 1.2, hang: 0.95, fly: 0.24 };
const myPullKeys = R => [...myWalk(R - MY_PULL.walk, R - MY_PULL.arr, 0, 0, 4), [R - 1.85, 'yHome', 0.15, 'out'], [R - MY_PULL.reach, 'yReach', 0.07, 'out'], [R - MY_PULL.rip, 'yReach', 0.15],
  [R - MY_PULL.up, 'yUp', 0.4, 'out'], [R - MY_PULL.hang, 'yOpen', 0.25, 'out'], [R - 0.3, 'yOpen', 0.15], [R - 0.08, 'yThrowBack', 0.22, 'out'], [R - 0.03, 'yThrowBack', 0.05], [R, 'yThrow', 0.03, 'in']];
// and back to his place, at the same pace
const myWalkBack = t => [...myWalk(t, t + 1.6, 0, 0, 4), [t + 1.8, 'yHome', 0.2, 'out']];
const myB = (at, keys, o) => Object.assign({ at, input: 'guard', wt: 6, str: 0.9, wind: -0.02, body: true, sfx: 'myCut', keys }, o);
const MY_GAP = 0.42;          // (Sable's rule: two blows at one fighter never closer than this)

// ---------------------------------------------------------------- plans
// Through the Line: a cut for each of them going down the line, then for each again coming back, in any order each way
// Going back (2026-12-16): behind the one furthest from him, so behind all of them; the cuts open front to back
function myBackPlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a); if (!row.length) return;
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.blows[0].at + i * 0.07, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null },
    i ? { def: Object.assign({}, D.def, { keys: [] }) } : {}));
  a.multi = row.length > 1; a.target = row[row.length - 1];
}
// no key can stop the cut at the end of Going back: it lands as a hit, light as it is
if (typeof fightAutoGrade === 'function' && !fightAutoGrade.my) {
  const g0 = fightAutoGrade;
  fightAutoGrade = function (a, b) { return a.move && a.move.back && a.actor && a.actor.kind === 'master' ? 'miss' : g0(a, b); };
  fightAutoGrade.my = true;
}
function myLinePlan(F, a) {          // (2026-12-16: once along the line, in order, one even beat; a lone fighter is cut twice)
  const D = a.blows[0], go = foeRow(F, F.living('hero'), a), row = go.length > 1 ? go : go.concat(go), gap = a.move.cutGap;
  let L = a.t0 + a.move.cutAt; const last = {};
  a.blows = row.map((h, i) => { if (last[h.id] != null && L - last[h.id] < MY_GAP) L = last[h.id] + MY_GAP; last[h.id] = L; const b = Object.assign({}, D, { i, L, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null },
    { def: Object.assign({}, D.def, { keys: i % 2 ? MY_STEP_B : MY_STEP_A }) }); L += gap; return b; });
  a.multi = row.length > 1; a.target = row[0];
}
// Spear: through the first and the one behind them (if there is one), then he comes in and draws on the first
function mySpearPlan(F, a) {
  const L0 = F.living('hero'), first = a.target || L0[0], next = L0.filter(h => h !== first).sort((p, q) => Math.abs(p.y - first.y) - Math.abs(q.y - first.y))[0];
  const [B0, B1] = a.blows;
  B0.tgt = first;
  if (next) B1.tgt = next; else a.blows = [B0];
  a.multi = !!next; a.target = first;
}
// Shield: the one he hits is knocked into the next one along
// Under the Arrows: an arrow for each of them, one after another (each shown on the floor 0.9 s ahead), then he cuts one
function myArrowsPlan(F, a) {
  const D = a.blows[0], E = a.blows[1], row = foeRow(F, F.living('hero'), a), m = a.move;
  const pick = row[Math.floor(F.rng() * row.length)];
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + m.arrowAt + i * m.arrowGap, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  const lastOn = a.blows.find(b => b.tgt === pick).L;
  a.blows.push(Object.assign({}, E, { i: a.blows.length, L: Math.max(a.t0 + E.at, lastOn + MY_GAP), tgt: pick, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  a.multi = true; a.target = pick; a.cutOn = pick;
}
// The Five at the Pass: one of them in front of each fighter, a fifth of a second apart
function myFivePlan(F, a) {
  const D = a.blows[0], row = foeRow(F, F.living('hero'), a);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.fiveAt + i * 0.22, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  a.multi = row.length > 1; a.target = row[0];
}
// The Pass: the cut reaches each of them in turn, the nearest to him last (it runs from the horde's side down the line)
function myPassPlan(F, a) {
  const D = a.blows[0], row = F.living('hero').slice().sort((p, q) => q.x - p.x || p.id - q.id);
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.cutAt + i * 0.45, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  a.multi = row.length > 1; a.target = row[0];
}
// Swords in the Ground: two throws, each at a different one of them where there are two (2026-12-16: slow, 3.7 s apart)
function mySwordsPlan(F, a) {
  const D = a.blows[0]; let row = foeRow(F, F.living('hero'), a).slice(0, 2); if (row.length === 1) row = [row[0], row[0]];
  a.blows = row.map((h, i) => Object.assign({}, D, { i, L: a.t0 + a.move.first + i * a.move.gap, tgt: h, grade: null, pressT: null, d: null, dmg: 0, holdT: null }));
  a.multi = new Set(row).size > 1; a.target = row[0];
}
// Ten Steps: eight cuts, the gaps closing from 0.6 s to 0.42 s, forehand and backhand by turns
function myStepsPlan(F, a) {
  const D = a.blows[0], T = a.target; let L = a.t0 + a.move.cutAt;
  a.blows = [];
  for (let i = 0; i < 8; i++) { a.blows.push(Object.assign({}, D, { i, L, tgt: T, grade: null, pressT: null, d: null, dmg: 0, holdT: null }, { def: Object.assign({}, D.def, { keys: i % 2 ? MY_SLASH_B : MY_SLASH_A, str: i === 7 ? 0.75 : D.def.str }) }));
    L += Math.max(MY_GAP, 0.6 - i * 0.03); }
}
const MY_SLASH_A = [[-0.22, 'ySlashLoadSF', 0.14, 'out'], [-0.06, 'ySlashLoadSF', 0.04], [0, 'ySlashAF', 0.06, 'in'], [0.12, 'ySlashAF', 0.1, 'out']];
const MY_SLASH_B = [[-0.2, 'ySlashAF', 0.1, 'out'], [-0.06, 'ySlashAF', 0.04], [0, 'ySlashBF', 0.06, 'in'], [0.12, 'ySlashBF', 0.1, 'out']];
// One Line: two steps on toward the next of them (he is walking, the cut comes as he arrives), then the cut
const MY_STEP_A = [...myWalk(-0.7, -0.38, 1, 1, 2), ...MY_SLASH_A], MY_STEP_B = [...myWalk(-0.7, -0.38, 1, 1, 2), [-0.24, 'ySlashAF', 0.14, 'out'], [-0.06, 'ySlashAF', 0.04], [0, 'ySlashBF', 0.06, 'in'], [0.12, 'ySlashBF', 0.1, 'out']];

Object.assign(MOVES, {
  // Going back: the scene. No blows. (Times are from the move's start; the effects, words and camera are keyed to them in
  // master-young fx below, MY_BACK.)
  mtBack: {
    name: 'Going Back', who: 'master', reach: 70, stay: true, delay: 0.3,          // (2026-12-16: not ranged, so his steps (adv) carry him toward them)
    banner: true, signature: true, back: true, blows: [],
    lead: [[0.4, 'lean', 0.3], [1.2, 'yLook0', 0.6, 'out'], [3.6, 'yLook0', 2.4],
      [4.1, 'ySt1', 0.4, 'out'], [5.0, 'ySt2', 0.4, 'out'], [5.9, 'ySt3', 0.4, 'out'], [6.3, 'ySt3b', 0.3, 'out'],
      // (2026-12-16, the user: "the sword pick up looks awkward ... each frame given its own care") the wooden halves drop;
      // a still beat; the hand comes to the hilt and closes; one pull (8.45); he holds it while the yard tears away
      [6.62, 'yOpen3', 0.06, 'in'], [7.45, 'yOpen3', 0.83], [8.0, 'yGrip3', 0.55, 'out'], [8.4, 'yGrip3', 0.4],
      // (2026-12-16, the user: "the sword draw animation could be better") straight up out of the ground, a beat with it
      // high, then one stroke down to his side that flicks the dirt off it; he stays like that while the yard goes
      [8.5, 'yUp3', 0.1, 'in'], [8.64, 'yUp3', 0.14], [8.78, 'yFlick3', 0.14, 'in'], [10.2, 'yFlick3', 1.42],
      // then he shows them ("slicing the air ... to show how much faster and deadlier he is"): six cuts at the air
      // in front of him in six tenths of a second; they hang there, and open all at once on the flick (11.15)
      [10.36, 'yLoad3', 0.16, 'out'], ...[0, 1, 2, 3, 4, 5].map(i => [10.46 + i * 0.1, i % 2 ? 'ySlashB3' : 'ySlashA3', 0.06, 'in']),
      [11.15, 'yFlick3', 0.12, 'in'], [11.58, 'yFlick3', 0.43],
      // gone: he is behind them, the cut already made (11.62)
      [11.62, 'yDrawnB', 0.03, 'in']],
    // the cut that was made as he went through them opens on all of them at once as the sword clicks home. No key can
    // stop it; it is light (str), it is there to be seen
    blows: [myB(12.3, [[-0.6, 'yDrawnB', 0.02], [-0.14, 'ySheatheB', 0.12, 'out'], [0, 'ySheatheB', 0.02]], { input: 'auto', wt: 5, str: 0.2, cut: 'yBack', body: false, sfx: 'myCut' })],
    plan: myBackPlan, spread: 'row',
    tail: [[0.6, 'ySheatheB', 0.6], [0.64, 'yHome3', 0.03, 'in'], [1.3, 'yHome3', 0.66]], end: 1.45,          // (2026-12-16: longer, for his last line)
  },
  // (2026-12-16, the user: "as a young person im imagining a skilled swordsman who makes no mistakes ... rebuild entirely")
  // The Click: he walks up to one of them, hand on his sword, and stops. A blink of steel (passAt) you could miss. Then the
  // sheath clicks home and the cut that was already made opens. Block on the click.
  myGone: {
    name: 'The Click', who: 'master', reach: 26, delay: 0.85, aimAt: (F, u) => mtAim(F, u), banner: true, young: true, passAt: 2.9,
    lead: [[0.3, 'yHome', 0.3], ...MY_IN(0.4, 2.0), [2.25, 'yHomeF', 0.2, 'out']],
    blows: [myB(3.6, [[-0.72, 'yHomeF', 0.02], [-0.7, 'yDrawnF', 0.02, 'in'], [-0.62, 'yDrawnF', 0.02], [-0.54, 'ySheatheF', 0.08, 'out'], [0, 'ySheatheF', 0.02]], { wt: 8, str: 1.2, cut: 'yOpen', body: false, sfx: 'myClick', late: true })],
    tail: [[0.4, 'ySheatheF', 0.4], ...MY_HOME(0.5)], end: 2.3,
  },
  // One Line: he walks the party's line once, at walking pace, a small cut as he comes to each of them, all on one even beat
  myLine: {
    name: 'One Line', who: 'master', reach: 22, delay: 0.95, spread: 'row', mix: true, walks: true, banner: true, young: true, plan: myLinePlan, cutAt: 2.6, cutGap: 0.8,
    lead: [[0.3, 'yHome', 0.3], ...MY_IN(0.4, 1.9)],
    blows: [myB(2.6, MY_STEP_A, { wt: 5, str: 0.7, cut: 'ySlash' })],
    tail: [[0.3, 'yFlickF', 0.16, 'out'], [0.5, 'ySheatheF', 0.12, 'out'], ...MY_HOME(0.62)], end: 2.42,
  },
  // (2026-12-16) the spear became one of the swords standing in the ground of the pass: he runs to it, rips it out, holds it
  // up a moment and throws it. Where it comes down it sticks in the ground again (master-young fx, the field's swords)
  mySpear: {
    name: 'Thrown Sword', who: 'master', reach: 26, ranged: true, stay: true, delay: 0.95, aimAt: (F, u) => mtAim(F, u), banner: true, young: true, plan: mySpearPlan, flyT: 0.24,
    pulls: true, relAt: 3.7,          // (the release; his walk, the pull and the walk back are keyed to it: MY_PULL)
    lead: [[0.3, 'yHome', 0.3], ...myPullKeys(3.7)],
    blows: [
      myB(3.94, [[0, 'yThrow', 0.02]], { wt: 6, str: 1.15, cut: 'ySpear', body: false, sfx: 'mySpearHit' }),
      myB(4.36, [[0, 'yThrow', 0.02]], { wt: 6, str: 1.0, cut: 'ySpear', body: false, sfx: 'mySpearHit' }),
    ],
    tail: myWalkBack(0.4), end: 2.2,
  },
  mySteps: {
    name: 'Ten Steps', who: 'master', reach: 22, delay: 1.0, aimAt: (F, u) => mtAim(F, u), banner: true, young: true, plan: myStepsPlan, cutAt: 2.3, steps: true,
    lead: [[0.3, 'yHome', 0.3], ...MY_IN(0.4, 1.9)],
    blows: [myB(2.3, MY_SLASH_A, { wt: 4, str: 0.42, cut: 'ySlash' })],
    tail: [[0.3, 'yFlickF', 0.16, 'out'], [0.5, 'ySheatheF', 0.12, 'out'], ...MY_HOME(0.6)], end: 2.4,
  },
  // The Point: from where he stands, one slow thrust that stops a hand short of one of them; the air off the point hits them
  myPoint: {
    name: 'The Point', who: 'master', ranged: true, stay: true, delay: 0.95, aimAt: (F, u) => mtAim(F, u), banner: true, young: true,
    lead: [[0.3, 'yHome', 0.3], [1.2, 'yCrouch', 0.6, 'out'], [1.5, 'yCrouch', 0.3]],
    blows: [myB(2.6, [[0, 'yDrawn', 0.9, 'out']], { wt: 8, str: 1.05, cut: 'yPoint', body: false, sfx: 'myPointS' })],
    tail: [[0.6, 'yDrawn', 0.6], [1.0, 'ySheathe', 0.4, 'out'], [1.4, 'yHome', 0.3, 'out']], end: 1.6,
  },
  myArrows: {
    name: 'Under the Arrows', who: 'master', reach: 22, delay: 1.0, spread: 'row', banner: true, young: true, plan: myArrowsPlan, arrowAt: 2.0, arrowGap: 0.5, signalAt: 0.5,
    lead: [[0.3, 'yUp', 0.3, 'out'], [1.2, 'yUp', 0.9], [1.5, 'yCrouch', 0.24, 'out']],
    blows: [
      myB(2.0, [[0, 'yCrouch', 0.02]], { wt: 5, str: 0.6, cut: 'yArrow', body: false, sfx: 'myArrow', wind: -0.02 }),
      myB(3.8, [...myWalk(-1.6, -0.4, 0, 0.9, 4), [-0.2, 'yCrouchF', 0.2, 'out'], [-0.06, 'yCrouchF', 0.06], [0, 'yDrawnF', 0.06, 'in'], [0.18, 'yDrawnF', 0.14, 'out']], { wt: 8, str: 0.95, cut: 'yDraw' }),
    ],
    tail: [[0.3, 'yFlickF', 0.16, 'out'], [0.5, 'ySheatheF', 0.16, 'out'], ...MY_HOME(0.6)], end: 2.4,
  },
  // (2026-12-16) from sword to sword in the ground: each one ripped out and thrown at one of them, a sword each (two at one
  // left standing alone), then back. The blows are the throws landing; master-young fx moves him (View.posHook)
  mySwords: {
    name: 'Swords in the Ground', who: 'master', ranged: true, stay: true, delay: 0.9, spread: 'row', banner: true, young: true, plan: mySwordsPlan, pulls: true, many: true, first: 3.94, gap: 3.7,
    lead: [[0.3, 'yHome', 0.3]],
    blows: [myB(3.94, [...myPullKeys(-0.24), [0, 'yThrow', 0.02]], { wt: 6, str: 1.0, cut: 'ySword', body: false, sfx: 'mySpearHit' })],
    tail: myWalkBack(0.3), end: 2.1,
  },
  myFollow: {
    name: 'Relentless', who: 'master', reach: 22, delay: 0.5, aimAt: (F, u) => mtAim(F, u), young: true, follow: true,
    lead: [[0.2, 'yHome', 0.2], ...MY_IN(0.3, 1.3), [1.42, 'yCrouchF', 0.12, 'out']],
    blows: [myB(1.7, [[-0.18, 'ySlashLoadF', 0.1, 'out'], [-0.06, 'ySlashLoadF', 0.04], [0, 'ySlashAF', 0.06, 'in'], [0.12, 'ySlashAF', 0.1, 'out']], { wt: 5, str: 0.6, cut: 'ySlash' })],
    tail: [[0.22, 'ySheatheF', 0.12, 'out'], ...MY_HOME(0.36)], end: 2.16,
  },
  myFive: {
    name: 'The Five at the Pass', who: 'master', ranged: true, stay: true, delay: 1.1, spread: 'row', banner: true, signature: true, young: true, plan: myFivePlan, fiveAt: 2.8, appearAt: 1.2,
    lead: [[0.3, 'yHome', 0.3], [1.0, 'yCrouch', 0.4, 'out'], [2.4, 'yCrouch', 1.4]],
    blows: [myB(2.8, [[0, 'yCrouch', 0.02]], { wt: 6, str: 0.95, cut: 'yFive', body: false, sfx: 'myCut', wind: -0.02 })],
    tail: [[0.8, 'yCrouch', 0.6], [1.3, 'yHome', 0.4, 'out']], end: 1.6,
  },
  myPass: {
    name: 'The Pass', who: 'master', reach: 30, delay: 1.6, spread: 'row', banner: true, signature: true, young: true, plan: myPassPlan, cutAt: 5.4, form: true, pass: true,
    lead: [[0.4, 'yHome', 0.3], [1.6, 'yCrouch', 1.0, 'out'], [4.9, 'yCrouch', 3.2], [5.0, 'yDrawnF', 0.1, 'in']],
    blows: [myB(5.4, [[0, 'yDrawnF', 0.02]], { wt: 11, str: 1.35, cut: 'yPass', body: false, sfx: 'myPassHit', big: true })],
    tail: [[0.9, 'yDrawnF', 0.8], [1.5, 'yFlickF', 0.3, 'out'], [2.3, 'ySheatheF', 0.4, 'out'], [3.2, 'ySheatheF', 0.9], [3.6, 'yHome', 0.3, 'in'], [4.6, 'lean', 0.9, 'out']], end: 5.0,
  },
});
// Gone: the cut is made as he goes past (passAt); it opens when the sword clicks home (the blow). He comes back at once.

// ---------------------------------------------------------------- what the young him does (master-moves.js mtAi asks)
const MY_ODDS = { myGone: 1.3, myLine: 1.2, myPoint: 1.1, mySpear: 1.0, mySwords: 1.0, mySteps: 1.0, myArrows: 1.0 };
function myAi(F, u) {
  const M = u.mem;
  if (M.follow != null) { const h = F.living('hero').find(q => q.id === M.follow); M.follow = null; if (h) { M.aimNow = h.id; return 'myFollow'; } }
  if (!M.fived && u.hp <= u.hpMax * 0.4) {          // (even if one blow took him past 30%: the five come first, The Pass after)
    M.fived = true; M.last = 'myFive'; return 'myFive'; }
  if (!M.formed && u.hp <= (u.minHp || u.hpMax * 0.3)) { M.formed = true; return 'myPass'; }
  const L = Object.keys(MY_ODDS).filter(id => id !== M.last && !(id === 'myLine' && F.living('hero').length < 2));
  let r = F.rng() * L.reduce((n, id) => n + MY_ODDS[id], 0);
  M.last = L.find(id => (r -= MY_ODDS[id]) < 0) || L[0];
  // the swords in the ground are first used by his third move at the latest
  M.youngN = (M.youngN || 0) + 1;
  if (!M.pulled && M.youngN >= 3 && M.last !== 'mySpear' && M.last !== 'mySwords') M.last = F.rng() < 0.5 ? 'mySpear' : 'mySwords';
  if (M.last === 'mySpear' || M.last === 'mySwords') M.pulled = true;
  return M.last;
}
// Relentless, as each blow lands: a bad block and he goes again at once, at them (once a move; not after the follow-up)
function myOnLand(F, a, b, o) {
  const u = a.actor, M = u.mem, T = b.tgt || a.target; if (!T || a.move.form || a.move.follow) return;
  if (MT_BAD(o.g) && !a.relent && !T.down) { a.relent = true; a.hourglass = true; M.follow = T.id; fightEmit(F, 'myRelent', { unit: u, tgt: T }); }
}
// a whole move blocked clean: he has to reset, and his next turn comes later. Ten Steps all clean: he is thrown off balance.
function myActEnd(F, u, a) {
  if (!a.blows.length || a.move.form) return;
  const clean = a.blows.every(b => b.grade === 'clean');
  if (clean && !a.relent) { const n = fightPush(F, u, a.move.steps ? 0.6 : 0.25, 'reset'); fightEmit(F, 'myReset', { unit: u, big: !!a.move.steps, n: n.n }); }
}
// (plan 53 step 8, 2026-12-16) his blows at the pass a little lighter: about half won at 70% timing (node tools/area2bal.js 100 master)
const MY_STR = 0.92;
for (const id in MOVES) if (MOVES[id].young) for (const b of MOVES[id].blows) b.str = Math.round(b.str * MY_STR * 1000) / 1000;
