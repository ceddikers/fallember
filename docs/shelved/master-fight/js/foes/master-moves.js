'use strict';
// THE MASTER's moves (docs/plan/53-the-masters-test.md, section 4). His body: js/foes/master.js (his town model). His effects,
// sounds and words over the fighters: js/foes/master-fx.js.
//
// HIS RULE, "Again." A fighter who blocks one of his blows badly (a miss, the wrong key, or no press at all) gets that blow again
// on his next turn, the same blow at the same fighter. Blocked clean the second time: "Better.", and a little Focus. Missed again:
// it lands harder, and he lets it go. A blow blocked "good" is let go. From half health "Again." comes back without the pause.
//
// MOVES
//   mtTap      Tap             (2026-12-16) he walks up and touches one of them with the tip of the wooden sword. They go flying.
//   mtSweep    Mind Your Feet  down the line at a stroll, a lazy swing at ankle height at each of them, one even beat.
//   mtBehind   Behind You      walks up and on round behind one of them; one tap on the back of the head.
//   mtTired    Who's tired?    he points the sword at whoever has been out the longest, then jabs. For two turns he goes after them;
//                              swap them out and he lets it go with a nod.
//   mtFlick    Pick it up      the point under the guard and flicked up: blocked badly, the weapon goes out of their hands (Weak, two turns).
//   mtForm     The First Form  once, at 30% (plan 53 §4): slowly, to each of them in turn, one long wind-up and one cut. Then he stops.
// Five Students (the set piece at 60%, plan 53 §4 #6): built 2026-12-15, below.
//
// THE YOUNG HIM (from half health; plan 53 section 0, "The Old War"): the fight goes back into his past, and the party fights
// him at the pass, long ago, with a real sword. The scene (mtBack), his rule Relentless and his moves: master-young-moves.js.
// (Until 2026-12-16 his second form was a huge muscled fighter, "roshi"; the user replaced it with this.)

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
// (2026-12-16, the user: "long, slow and calculated movements ... the impact of each seemingly weak swing should shock the
// player") He walks in and back at an unhurried pace, and his wind-ups are small (raiseS, lowBackS: a little of the way
// from his guard to the full ones). The weight is in what the blow does when it lands (master-young fx, the shock).
const MT_IN = t => mtWalk(0.36, t, 0, 1, 6), MT_HOME = t => [...mtWalk(t, t + 1.6, 1, 0.08, 6), [t + 1.84, 'lean', 0.24, 'out']];
function mtMix(a, b, k, o) { const r = Object.assign({}, b); for (const key in b) if (typeof b[key] === 'number' && typeof a[key] === 'number' && !/^(yg|sw|sh|bk|fl|adv)$/.test(key)) r[key] = a[key] + (b[key] - a[key]) * k; return Object.assign(r, o || {}); }
if (typeof MASTER_POSES !== 'undefined') { const P = MASTER_POSES;
  P.raiseS = mtMix(P.ready, P.raise, 0.4); P.lowBackS = mtMix(P.ready, P.lowBack, 0.45);
  P.raiseSF = Object.assign({}, P.raiseS, { adv: 1 }); P.lowBackSF = Object.assign({}, P.lowBackS, { adv: 1 });
  // (2026-12-16, the rebuilt teacher) the tap at one of them, in front; and behind them, turned to face their back (bk, fl 0)
  P.tapF = Object.assign({}, P.tap, { adv: 1 }); P.tapBackF = Object.assign({}, P.tapBack, { adv: 1 });
  for (const k of ['ready', 'tap', 'tapBack', 'stepA', 'stepB']) P[k + 'B'] = Object.assign({}, P[k], { adv: 1, bk: 1, fl: 0 }); }
Object.assign(MOVES, {
  mtBasics: {
    name: 'Basics', who: 'master', reach: 30, delay: 1.0, aimAt: mtAim, plan: mtAgainPlan,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(2.0), [2.06, 'readyF', 0.06, 'out']],
    blows: [
      mtB(2.7, [[-0.32, 'raiseSF', 0.3, 'out'], [-0.04, 'raiseSF', 0.04], [0, 'cut', 0.08, 'in'], [0.16, 'cut', 0.12, 'out']], { wt: 7, str: 0.8, cut: 'high' }),
      mtB(3.4, [[-0.3, 'lowBackSF', 0.26, 'out'], [-0.04, 'lowBackSF', 0.04], [0, 'lowCut', 0.08, 'in'], [0.14, 'lowCut', 0.12, 'out']], { wt: 6, str: 0.7, cut: 'low', wind: -0.02 }),
      mtB(4.2, [[-0.4, 'raiseSF', 0.36, 'out'], [-0.06, 'raiseSF', 0.06], [0, 'cut', 0.08, 'in'], [0.2, 'cut', 0.16, 'out']], { wt: 9, str: 1.1, cut: 'high', wind: -0.02 }),
    ],
    tail: [[0.5, 'readyF', 0.4, 'out'], ...MT_HOME(0.6)], end: 2.44,
  },
  mtFoot: {
    name: 'Footwork', who: 'master', reach: 24, delay: 0.9, spread: 'row', mix: true, walks: true, plan: mtFootPlan, tapAt: 2.45, tapGap: 0.75,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(2.0), [2.06, 'tapBack', 0.06, 'out']],
    blows: [mtB(2.45, [[-0.2, 'tapBack', 0.18, 'out'], [0, 'tap', 0.06, 'in'], [0.12, 'tap', 0.1, 'out'], [0.26, 'stepAF', 0.14, 'out'], [0.42, 'stepBF', 0.16, 'out']], { wt: 4, str: 0.45, cut: 'tap', wind: -0.02, sfx: 'mtTap' })],
    tail: [[0.4, 'readyF', 0.3, 'out'], ...MT_HOME(0.5)], end: 2.34,
  },
  // (2026-12-16, the user: "yeah rebuild entirely") The teacher's kit, rebuilt: he barely moves, and it lands like a wall.
  // Tap: he walks up and touches one of them with the tip of the wooden sword. That's all. They go flying.
  mtTap: {
    name: 'Tap', who: 'master', reach: 30, delay: 1.0, aimAt: mtAim, plan: mtAgainPlan,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(2.0), [2.06, 'readyF', 0.06, 'out']],
    blows: [mtB(2.7, [[-0.34, 'tapBackF', 0.28, 'out'], [-0.04, 'tapBackF', 0.04], [0, 'tapF', 0.04, 'in'], [0.18, 'tapF', 0.14, 'out']], { wt: 7, str: 1.6, cut: 'tap', wind: -0.02, sfx: 'mtTap' })],
    tail: [[0.5, 'readyF', 0.4, 'out'], ...MT_HOME(0.6)], end: 2.44,
  },
  // Mind Your Feet: down the line at a stroll, a lazy swing at ankle height at each of them, all on one even beat
  mtSweep: {
    name: 'Mind Your Feet', who: 'master', reach: 24, delay: 0.9, spread: 'row', mix: true, walks: true, plan: mtFootPlan, tapAt: 2.6, tapGap: 0.8,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(2.0)],
    blows: [mtB(2.6, [[-0.3, 'lowBackSF', 0.26, 'out'], [-0.04, 'lowBackSF', 0.04], [0, 'lowCut', 0.04, 'in'], [0.16, 'lowCut', 0.12, 'out']], { wt: 6, str: 1.05, cut: 'low', wind: -0.02 })],
    tail: [[0.4, 'readyF', 0.3, 'out'], ...MT_HOME(0.5)], end: 2.34,
  },
  // Behind You: he walks up to one of them and on past, round behind them, unhurried; one tap on the back of the head
  mtBehind: {
    name: 'Behind You', who: 'master', reach: 30, delay: 1.0, aimAt: mtAim, plan: mtAgainPlan, banner: true,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(2.0), [2.4, 'stepAB', 0.4, 'out'], [2.8, 'stepBB', 0.4, 'out'], [3.0, 'readyB', 0.2, 'out']],
    blows: [mtB(3.7, [[-0.4, 'tapBackB', 0.3, 'out'], [-0.06, 'tapBackB', 0.06], [0, 'tapB', 0.05, 'in'], [0.18, 'tapB', 0.14, 'out']], { wt: 7, str: 1.7, cut: 'tap', wind: -0.02, sfx: 'mtTap' })],
    tail: [[0.4, 'readyB', 0.3, 'out'], ...MT_HOME(0.6)], end: 2.44,
  },
  mtTired: {
    name: 'Who\'s tired?', who: 'master', reach: 34, delay: 1.0, banner: true,
    aimAt: (F, u) => mtAim(F, u) || mtLongest(F, u),
    // (he stands and points first, from where he is; then he walks over, still pointing, and jabs)
    lead: [[0.3, 'ready', 0.28, 'out'], [0.7, 'point', 0.34, 'out'], [1.5, 'point', 0.2], ...mtWalk(1.5, 3.0, 0, 1, 6), [3.08, 'pointF', 0.08, 'out']],
    blows: [mtB(3.5, [[-0.22, 'pointF', 0.18], [0, 'jab', 0.07, 'in'], [0.16, 'jab', 0.14, 'out']], { wt: 8, str: 1.0, cut: 'jab', wind: -0.02, sfx: 'mtJab' })],
    tail: [[0.4, 'readyF', 0.3, 'out'], ...MT_HOME(0.5)], end: 2.34,
  },
  mtFlick: {
    name: 'Pick it up', who: 'master', reach: 28, delay: 1.0, aimAt: mtAim, plan: mtAgainPlan,
    lead: [[0.3, 'ready', 0.3, 'out'], ...MT_IN(2.0), [2.24, 'flickBack', 0.24, 'out']],
    blows: [mtB(2.64, [[-0.16, 'flickBack', 0.12], [0, 'flick', 0.06, 'in'], [0.2, 'flick', 0.16, 'out']], { wt: 6, str: 0.7, cut: 'flick', wind: -0.02, sfx: 'mtFlick', flick: true, inflict: { id: 'weak', n: 2 } })],
    tail: [[0.5, 'readyF', 0.34, 'out'], ...MT_HOME(0.6)], end: 2.44,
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
    name: 'The First Form', who: 'master', reach: 30, delay: 1.6, spread: 'row', mix: true, walks: true, banner: true, signature: true, plan: mtFormPlan, cutAt: 4.6, cutGap: 2.0, form: true,
    lead: [[0.5, 'lean', 0.4], [1.2, 'ready', 0.6, 'out'], ...mtWalk(1.2, 2.9, 0, 1, 6)],
    blows: [mtB(4.6, [[-1.0, 'formUp', 0.7, 'out'], [-0.06, 'formUp', 0.06], [0, 'formDown', 0.09, 'in'], [0.4, 'formDown', 0.3, 'out'], [0.8, 'readyF', 0.3, 'out'], [1.05, 'stepAF', 0.2, 'out'], [1.3, 'stepBF', 0.2, 'out']], { wt: 11, str: 1.5, cut: 'form', wind: -0.02, sfx: 'mtForm', big: true })],
    tail: [[0.6, 'formDown', 0.3], [1.4, 'lowerF', 0.7, 'out'], [2.2, 'lowerF', 0.4], ...mtWalk(2.2, 3.4, 1, 0.08, 7), [3.7, 'lower', 0.3, 'out']], end: 3.7,
  },
});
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
const MT_ODDS = { mtTap: 2.4, mtSweep: 1.5, mtBehind: 1.3, mtTired: 1.1, mtFlick: 1.2 };          // (2026-12-16: Basics and Footwork out)
function mtAi(F, u) {
  const M = u.mem; mtCount(F, u);
  // half health: back into the past, before anything else (even if one blow took him further); after it, the young him
  if (!M.backed && u.hp <= u.hpMax * 0.5) { M.backed = true; M.owe = null; M.hunt = null; M.again = null; M.last = 'mtBack'; return 'mtBack'; }
  if (M.young) return myAi(F, u);
  if (!M.fived && u.hp <= u.hpMax * 0.6) { M.fived = true; M.owe = null; M.hunt = null; M.last = 'mtFive'; return 'mtFive'; }
  const B = 'mtTap', ODDS = MT_ODDS;
  if (M.owe && F.living('hero').some(h => h.id === M.owe.tgt)) { const o = M.owe; M.aimNow = o.tgt; M.again = o; M.owe = null; M.last = o.id; return o.id; }
  M.owe = null; M.again = null;
  if (M.hunt) {
    const h = F.living('hero').find(q => q.id === M.hunt.tgt);
    if (!h) { fightEmit(F, 'mtNod', { unit: u }); M.hunt = null; }
    else if (M.hunt.n-- > 0) { M.aimNow = h.id; M.last = B; return B; }
    else M.hunt = null;
  }
  const L = Object.keys(ODDS).filter(id => id !== M.last && !(/^mtSweep$/.test(id) && F.living('hero').length < 2));
  let r = F.rng() * L.reduce((n, id) => n + ODDS[id], 0);
  M.last = L.find(id => (r -= ODDS[id]) < 0) || L[0];
  return M.last;
}

KITS.master = Object.assign(KITS.master || {}, {
  name: 'The Master', art: 'master', bossy: true,
  // (plan 53 step 8: strength 77 wins about half at 70% timing, area 2's end level + 1; node tools/area2bal.js 100 master)
  hp: 30000, stats: { str: 77, mag: 30, def: 26, res: 26, spd: 34, eva: 0 }, stagger: 70,
  // he never falls: his health stops at 30%, The Pass comes next, and once it is done the fight is won (engine: yields, holds)
  yields: 0.3, holds: true,
  weak: [], resist: [], moves: ['mtTap', 'mtSweep', 'mtBehind', 'mtTired', 'mtFlick', 'mtFive', 'mtBack', 'myGone', 'myLine', 'myPoint', 'mySpear', 'mySwords', 'mySteps', 'myArrows', 'myFollow', 'myFive', 'myPass'], ai: mtAi,
  actEnd(F, u, a) {
    const M = u.mem;
    if (/Tired$/.test(a.id) && a.target && !a.target.down) M.hunt = { tgt: a.target.id, n: 2 };
    if (a.move.back) { M.young = true; M.again = null; M.owe = null; M.hunt = null; return; }
    if (a.move.form) { M.formDone = true; fightEmit(F, 'mtDone', { unit: u }); return; }
    if (M.young) { myActEnd(F, u, a); return; }
    M.again = null;
  },
  // the drill, as each blow lands: the first badly blocked one is owed (AGAIN.), unless it was the one owed already, which
  // he lets go; the last blow of a repeat, all of them clean on that fighter: BETTER., and a little Focus
  onLand(F, a, b, o) {
    if (a.move.back) return;          // (2026-12-16: the cut at the end of Going back)
    if (a.actor.mem.young) return myOnLand(F, a, b, o);
    if (a.move.form || !a.blows.length) return;
    const u = a.actor, M = u.mem, T = b.tgt || a.target; if (!T) return;
    const rep = M.again && M.again.tgt === T.id;
    if (MT_BAD(o.g) && !rep && !M.owe && !T.down) {
      M.owe = { id: !a.multi && !/Tired$/.test(a.id) ? a.id : 'mtTap', tgt: T.id };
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
