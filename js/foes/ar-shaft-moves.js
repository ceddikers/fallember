'use strict';
// THE THING IN THE SHAFT (docs/plan/87-arena-stone-fire-sky.md 1.3, round 3 of Stone; the Thing on the Roof made into something four times the size): moves, rule and mind (data and engine only). Body: ar-shaft.js, effects: ar-shaft-fx.js, tells and sounds: ar-shaft-hooks.js. Names start with sh.
//
// You're on a small iron lift halfway up a shaft with no bottom, and something with far too many arms is holding on to it.
//
// THE RULE: IT HITS YOU AS A LAMP GETS TO YOU. Four rows of lamps come down the wall, one over each of you and one over the empty end of the floor, all at the same speed (SH_V). The row says who, and the lamp getting to the striped rail (level with your head) says when.
//  - up on the cable swords only reach its hands. Block a whole attack clean and it loses its grip with one pair of them (u.shGrip 3, 2, 1). At nothing it drops onto the lift: everybody can reach it, and it's open;
//  - the very first lamp comes down the empty row, so nobody gets hit by that one;
//  - its second half (u.shFall) is on the way down: it's torn the lamps off the wall, and they come at you with the hand behind them. Same speed, same rail;
//  - after its big move (u.shLow) you're all at the bottom, on foot. Two lamps, nothing to hold on to, and one attack blocked clean puts it on its side.
//
//   shHand    Hand Over Hand      down the cable headfirst, one arm for each lamp
//   shDrip    Drip                right over you with its ribs open. Poison if it gets through
//   shUnder   Under the Floor     claws up through the bars
//   shRibs    Ribs                they go round one of you and shut twice
//   shPast    Falls Past          past the lift, catches it from below, and the whole floor jumps
//   shAll     All Its Hands       (second half) six
//   shEach    One Each            (the bottom) a lamp for one of you, the other for somebody else
//   shRun     It Runs             (the bottom) at one of you, both lamps out in front
//   shTear, shUlt: it pulls the cable apart, and the bottom
//
// a.sf.sh says what the pictures need to know: { id, T, who, lane, none }. Its clock is the attack's own (jgClock)
const SH_V = 122, SH_X = 488, SH_GRIP = 3, SH_NONE = 166, SH_PRE = 0.9;          // (SH_PRE: the lamps come into sight this long before it moves. The times in SH_BT count from when it does)
const SH_BT = {
  shHand: [[1.3, 1.9, 2.7], [1.3, 2.2, 2.7], [1.6, 2.1, 2.9]], shDrip: [[1.2, 1.9, 2.4], [1.2, 1.7, 2.5], [1.5, 2.0, 2.7]], shUnder: [[1.5, 2.0, 2.8], [1.5, 2.3, 2.8], [1.8, 2.3, 3.1]], shRibs: [[1.6, 2.2], [1.6, 2.55], [1.95, 2.55]], shPast: [2.0, 2.35],
  shAll: [[1.2, 1.7, 2.3, 2.8, 3.5, 4.0], [1.2, 1.8, 2.3, 3.0, 3.5, 4.1], [1.5, 2.0, 2.5, 3.2, 3.7, 4.3]], shEach: [[1.4, 2.0], [1.4, 2.35]], shRun: [[1.5, 1.95], [1.5, 2.25], [1.85, 2.3]],
};
// when things happen in its two scenes. tear: every hand on the cable, snap: it goes, grab: four lamps off the wall, on: it has hold of the side of the lift again
const SH_TEAR = { on: 0.7, pull: 1.0, snap: 1.95, grab: [2.75, 3.05, 3.4, 3.7], hold: 4.4, end: 5.1 }, SH_ULT = { T: [5.3, 5.9, 6.4, 7.2, 8.7, 9.2, 9.8, 11.6], see: 0.5, wrap: 7.9 };
const shOf = F => F && F.units.find(u => u.kind === 'arShaft');
const shSet = (F, a, L, sh, o) => sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, sh: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), lane: L.map(b => b.tgt.x + 16) }, sh) }, o));
const shAny = (F, a, T0, id, def, sh) => { const T = T0.map(t => t + SH_PRE), W = jgWho(F, a, T.length); shSet(F, a, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ wt: 8, ranged: true }, typeof def === 'function' ? def(i) : def))), Object.assign({ id }, sh)); };
// the first one of the fight has one lamp more in front of it, down the empty row
function shHandPlan(F, a) { const u = a.actor, one = !u.mem.shSeen, B = jgBeat(F, a, SH_BT.shHand), T = one ? B.map(t => t + 0.7) : B; u.mem.shSeen = true; shAny(F, a, T, 'hand', { str: 1.13 }, { none: one ? B[0] + SH_PRE : null }); }
const shDripPlan = (F, a) => shAny(F, a, jgBeat(F, a, SH_BT.shDrip), 'drip', { str: 1.04, el: 'dark', inflict: { id: 'poison', n: 2 } }), shUnderPlan = (F, a) => shAny(F, a, jgBeat(F, a, SH_BT.shUnder), 'under', { str: 1.13 }), shAllPlan = (F, a) => shAny(F, a, jgBeat(F, a, SH_BT.shAll), 'all', i => ({ str: i === 5 ? 1.18 : 0.91 }));
function shRibsPlan(F, a) { const g = sfkOne(a), T = jgBeat(F, a, SH_BT.shRibs).map(t => t + (a.actor.shLow ? 0 : SH_PRE)); shSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 10, str: i ? 1.28 : 1.16, big: !!i, ranged: true })), { id: 'ribs' }); }
function shPastPlan(F, a) { const T = jgBeat(F, a, SH_BT.shPast) + SH_PRE; shSet(F, a, rfeAll(F, a, T, { wt: 13, str: 1.35 }), { id: 'past', grab: SH_PRE + 0.86 }); }
function shEachPlan(F, a) { const T = jgBeat(F, a, SH_BT.shEach), g = sfkOne(a), O = arLine(F).filter(h => h !== g), h = O.length ? O[Math.floor(F.rng() * O.length)] : null, W = h ? [g, h] : [g]; shSet(F, a, W.map((q, i) => sfkB(a, T[i], q, { wt: 10, str: 1.26, big: true, ranged: true })), { id: 'each' }); }
function shRunPlan(F, a) { const g = sfkOne(a), T = jgBeat(F, a, SH_BT.shRun); shSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 11, str: i ? 1.16 : 1.22, big: true, ranged: true })), { id: 'run' }); }
function shUltPlan(F, a) {
  const T = SH_ULT.T, W = jgWho(F, a, 4), Q = arLine(F), E = Q.length >= 3 ? [Q[0], Q[2], Q[1]] : Q.length === 2 ? [Q[0], Q[1]] : [Q[0]];
  shSet(F, a, W.map((h, i) => sfkB(a, T[i], h, { wt: 8, str: 0.86, ranged: true, shU: i })).concat(E.map((h, i) => sfkB(a, T[4 + i], h, { wt: 10, str: 1, big: true, ranged: true, shU: 4 + i }))).concat(rfeAll(F, a, T[7], { wt: 18, str: 1.38, shZ: true })), { id: 'ult' });
}
const shM = (name, plan, o) => Object.assign({ name, who: 'arShaft', ranged: true, delay: 0.95, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.25 }, o);
// ---------------------------------------------------------------- where it is
// on the way down (shFall), at the bottom (shLow): told to the pictures, once each
function shFalls(F, u) { if (u.shFall || u.shLow) return; u.shFall = true; u.shGrip = SH_GRIP; u.arHigh = !u.arOpen; fightEmit(F, 'shFall', { unit: u }); }
function shLands(F, u, quick) { if (u.shLow) return; u.shFall = false; u.shLow = true; u.arHigh = false; fightEmit(F, 'shLow', { unit: u, quick: !!quick }); }
{
  const load = () => {
    Object.assign(MOVES, {
      shTear: { name: 'IT PULLS THE CABLE APART', who: 'arShaft', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, sh: { id: 'tear' } }; }, lead: [], blows: [], tail: [], end: SH_TEAR.end },
      shHand: shM('Hand Over Hand', shHandPlan, RFE_ROW), shDrip: shM('Drip', shDripPlan, RFE_ROW), shUnder: shM('Under the Floor', shUnderPlan, Object.assign({}, RFE_ROW, { end: 1.45 })), shRibs: shM('Ribs', shRibsPlan), shPast: shM('Falls Past', shPastPlan, { spread: 'row', end: 1.6 }),
      shAll: shM('All Its Hands', shAllPlan, RFE_ROW), shEach: shM('One Each', shEachPlan, RFE_ROW), shRun: shM('It Runs', shRunPlan, { end: 1.4 }), shUlt: shM('THE BOTTOM', shUltPlan, Object.assign({}, RFE_ROW, { delay: 1.1, end: 3.2 })),
    });
    const UP = [['shHand', 3], ['shDrip', 3], ['shUnder', 3], ['shRibs', 2.6], ['shPast', 2.4]], DOWN = [['shAll', 3.6], ['shDrip', 2.2], ['shUnder', 2.6], ['shRibs', 2.2], ['shPast', 2.4]], LOW = [['shRibs', 2.4], ['shEach', 3], ['shRun', 3]];
    arEnemy('arShaft', {
      name: 'The Thing in the Shaft', hp: 32000, str: 58, spd: 34, def: 13, res: 13, stagger: 90, weak: ['storm', 'light'], resist: ['earth', 'dark'], x: SH_X, y: 0, row: true, half: 'shTear', big: 'shUlt', late: ['shAll', 'shEach', 'shRun'],
      moves: ['shHand', 'shDrip', 'shUnder', 'shRibs', 'shPast', 'shAll', 'shUlt', 'shEach', 'shRun'], drill: ['shHand', 'shDrip', 'shUnder', 'shRibs', 'shPast', 'shAll', 'shUlt', 'shEach', 'shRun'],
      say: 'Each hit lands as a lamp comes down. Watch the lamps, and block when one is level with the striped rail.',
      ai: (F, u) => { const m = u.mem; if (!m.shSeen && !u.shFall && !u.shLow) return sfkSay(u, 'shHand'); return sfkPick(F, u, u.shLow ? LOW : u.shFall ? DOWN : UP); },
      set: (F, u, id) => { if (id === 'shEach' || id === 'shRun') shLands(F, u, true); }, setHalf: (F, u, quick) => { if (quick) shFalls(F, u); },
      start: (F, u, a) => { if (u.shGrip == null) u.shGrip = SH_GRIP; if (!u.shLow) { if (u.shGrip <= 0) u.shGrip = SH_GRIP; u.arHigh = true; } if (a.id === 'shTear') se5Due(F, a.t0 + SH_TEAR.snap, () => shFalls(F, u)); if (a.id === 'shUlt') se5Due(F, a.t0 + SH_ULT.T[7] + 0.03, () => shLands(F, u)); },
      end: (F, u, a, r) => {
        if (a.id === 'shUlt') { if (a.blows.filter(b => b.def.shZ).every(arClean)) arOpen(F, u, 'under'); return; } if (!r.all) return; if (u.shLow) { arOpen(F, u, 'side'); return; }
        const n = Math.max(0, (u.shGrip ?? SH_GRIP) - 1); if (!n && !arCan(u)) return; u.shGrip = n; fightEmit(F, 'shSlip', { unit: u, n }); if (!n) { u.arHigh = false; arOpen(F, u, 'drop'); }
      },
      stat: (F, u, add) => { if (!u.shLow && !u.arOpen) add('shGrip', u.shGrip ?? SH_GRIP); },
      auto: (F, u, id, m) => (m && m.ult && u.arHigh && !u.arOpen && (u.shGrip ?? 3) < 2 ? -5 : 0),
    });
    KITS.arShaft.arCard = 'low'; arFights('arShaft', 'arshaft');
    sfkGloss([{ id: 'shGrip', name: 'Grip', icon: 'shGrip', short: 'How many pairs of hands it is still holding on with.', full: 'How many pairs of hands it is still holding on with. Blocking or dodging a whole attack clean makes one pair slip. With none left it drops, every fighter can reach it, and it is Open.' }]);
    // up there from the start, before anybody has had a turn
    const ms0 = makeFight; makeFight = function () { const F = ms0.apply(this, arguments), u = shOf(F); if (u && !u.shLow) { u.shGrip = SH_GRIP; u.arHigh = true; } return F; };
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
