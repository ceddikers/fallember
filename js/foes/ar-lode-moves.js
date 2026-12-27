'use strict';
// LODE, WITH HALF A SWORD (Glass, round 3): moves, rule and mind (data and engine only). Body: ar-lode.js, what he does in the first half: ar-lode-fx.js, the whole sword, the big move and after it: ar-lode-up.js, tells, shapes and sounds: ar-lode-hooks.js, portrait: ar-lode-face.js. The place: js/fields-arena-iron.js. Names start with ldh.
//
// THE RULE: THE OTHER HALF OF HIS SWORD IS ALWAYS STUCK IN THE FLOOR SOMEWHERE BEHIND YOU, and where it's stuck tells you how long it takes to come back once his hand's open: near LDH_T[1], the middle LDH_T[2], far LDH_T[3].
//  - Block it clean and it ends up one step farther away. Knock it away from the far spot and it goes over the edge and he's open (arOpen). It climbs back up to the far spot. If it gets through, it ends up one step nearer. A dodge or a good block leaves it where it was.
//  - Only a hit by the half counts, and only the last one of an attack (that's the one that sends it off).
//  - Every attack of his has the same idea in it: how far something is tells you when it hits.
//
//   ldhBack     Come Back            he opens his hand
//   ldhDoor     Closing Door         him from the front, it from behind, then two swings
//   ldhSwing    Swing It Round       round him on a rope nobody can see, near to far. The first time round it's too close
//   ldhFilings  Filings              spikes under your feet, one patch after another
//   ldhPush     Push                 out through one of you, and back
//   ldhHalf     WHOLE AGAIN          the half
//   ldhWhole    Whole Sword          the dust climbs the blade. When it's at the tip he swings
//   ldhRide     Rides It             past you three times, every turn wider than the last
//   ldhApart    Comes Apart          his half hits, the other one goes wide and comes in from behind
//   ldhLoose    Everything Loose     the old blades, the near ones first
//   ldhAll      ALL THE IRON THERE IS  the big move
//
// a.sf.st says what the pictures need to know: { id, T: when they hit, who, p: which part of the fight, from: where the half was stuck as it started, open: when his hand opens, .. }. Its clock is the attack's own (arS)
// u.ldP: 0 two halves, 1 the whole sword, 2 two halves again, with the big ones standing in the floor · u.ldSpot: 1 near, 2 the middle, 3 far
const LDH_T = [0, 1.2, 1.6, 2.0], LDH_X = 452, LDH_SPOT = [null, [180, 230], [114, 224], [48, 228]];
const LDH_BT = {
  ldhDoor: [[0.55, 0.5], [0.5, 0.75], [0.7, 0.5]], ldhSwing: [[1.7, 2.2, 2.7], [1.7, 2.2, 3.0], [1.7, 2.5, 3.0]], ldhFilings: [[1.2, 1.65, 2.1, 2.55], [1.2, 1.65, 2.4, 2.85], [1.2, 1.95, 2.4, 2.85]], ldhPush: [2, 3],
  ldhWhole: [1.8, 2.3, 2.05], ldhRide: [[1.3, 2.1, 2.9], [1.3, 2.1, 3.3], [1.3, 2.5, 3.3]], ldhApart: [2.3, 2.7], ldhLoose: [[1.3, 1.8, 2.25, 2.95, 3.4], [1.3, 1.75, 2.45, 2.9, 3.6], [1.3, 2.0, 2.45, 2.9, 3.4]],
  ldhAll: [[5.4, 6.0, 6.5, 7.6, 8.1, 8.9, 9.4], [5.4, 5.9, 6.8, 7.3, 7.8, 8.9, 9.4], [5.4, 6.3, 6.8, 7.3, 8.2, 8.7, 9.4]],
};
// PUSH: it hangs in front of his hand from LDH_HANG on, it goes through you at LDH_OUT, and LDH_TURN is when he turns his hand back round (from there the rule's own time)
const LDH_HANG = 0.55, LDH_OUT = 1.0, LDH_TURN = 1.3;
// WHOLE SWORD: the dust starts up the blade at LDH_CLIMB and it's at the tip LDH_TIP before he hits
const LDH_CLIMB = 0.55, LDH_TIP = 0.4;
// WHOLE AGAIN. call: both hands open, come: it leaves the floor, slam: the bell, turn: the pull turns into a push (everything loose jumps up, and hangs there), eye: the feather, end
const LDH_HALF = { call: 0.5, come: 1.1, slam: 2.35, turn: 3.2, eye: 3.9, end: 6.2 };
// ALL THE IRON THERE IS. plant: his sword's in the glass, call: both hands open, far: how long each thing takes from its glint to one of you, grow: the sword gets taller from here on, top: you can't see its tip any more, lean: it starts to, shade: its shadow's over all of you, last: it's down, end: from the last hit on
const LDH_ULT = { plant: 1.3, call: 2.2, far: 2.0, grow: 9.9, top: 11.7, lean: 12.3, shade: 13.95, last: 14.6, end: 4.6 };
const ldhIs = u => !!u && u.kind === 'arLode', ldhOf = F => F && F.units.find(ldhIs);
// how hard: one for the whole turn, each of two or three, each of a quick row, the small ones of the big move, its last
const LDH_STR = { one: 1.35, few: 1.12, row: 0.91, up: 0.87, last: 1.42 };
// ---------------------------------------------------------------- the plans
const ldhSet = (F, a, L, st) => { L = L.filter(Boolean); const u = a.actor; sfkSet(F, a, [[0.4, 'idle', 0.3]], L, { P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), p: u.ldP || 0, from: u.ldSpot || 3, open: 0 }, st) }); };
const ldhB = (a, T, who, i, o) => sfkB(a, T, who, Object.assign({ wt: 11, str: LDH_STR.few, ranged: true, ldI: i }, o));
// (ldE: the hit by the half that says where it ends up)
function ldhBackPlan(F, a) { const g = sfkOne(a), k = a.actor.ldSpot || 3; ldhSet(F, a, [ldhB(a, LDH_T[k], g, 0, { wt: 15, str: LDH_STR.one, big: true, ldE: true })], { id: 'back', g }); }
function ldhDoorPlan(F, a) { const d = jgBeat(F, a, LDH_BT.ldhDoor), t = LDH_T[a.actor.ldSpot || 3], W = jgWho(F, a, 3); ldhSet(F, a, [ldhB(a, t, W[0], 0, { wt: 13, big: true, ldE: true }), ldhB(a, t + d[0], W[1], 1), ldhB(a, t + d[0] + d[1], W[2], 2, { big: true })], { id: 'door' }); }
function ldhSwingPlan(F, a) { const T = jgBeat(F, a, LDH_BT.ldhSwing); ldhSet(F, a, arEach(F, a, T, true, i => ({ wt: 12, str: LDH_STR.few, ranged: true, ldI: i })), { id: 'swing', B: T, near: 1.2 }); const L = a.blows; if (L.length) { const e = L.reduce((p, q) => (q.L > p.L ? q : p)); e.def.ldE = true; e.def.big = true; } }
function ldhFilingsPlan(F, a) { const T = jgBeat(F, a, LDH_BT.ldhFilings), W = jgWho(F, a, 4); ldhSet(F, a, T.map((t, i) => ldhB(a, t, W[i], i, { wt: 8, str: LDH_STR.row, big: i > 2, el: 'earth' })), { id: 'filings' }); }
function ldhPushPlan(F, a) { const to = jgBeat(F, a, LDH_BT.ldhPush), g = sfkOne(a); ldhSet(F, a, [ldhB(a, LDH_OUT, g, 0), ldhB(a, LDH_TURN + LDH_T[to], g, 1, { big: true, ldE: true })], { id: 'push', g, to, open: LDH_TURN }); }
function ldhWholePlan(F, a) { const T = jgBeat(F, a, LDH_BT.ldhWhole), g = sfkOne(a); ldhSet(F, a, [ldhB(a, T, g, 0, { wt: 18, str: LDH_STR.one, big: true })], { id: 'whole', g, tip: T - LDH_TIP }); }
function ldhRidePlan(F, a) { const T = jgBeat(F, a, LDH_BT.ldhRide), W = jgWho(F, a, 3); ldhSet(F, a, T.map((t, i) => ldhB(a, t, W[i], i, { wt: 13, big: i > 1 })), { id: 'ride' }); }
function ldhApartPlan(F, a) { const t = jgBeat(F, a, LDH_BT.ldhApart), W = jgWho(F, a, 2); if (W[0] === W[1]) { const o = F.living('hero').find(h => h !== W[0]); if (o) W[1] = o; } ldhSet(F, a, [ldhB(a, 1.5, W[0], 0, { wt: 14 }), ldhB(a, t, W[1], 1, { wt: 13, big: true, ldE: true })], { id: 'apart', wide: t > 2.5 }); }
function ldhLoosePlan(F, a) { const T = jgBeat(F, a, LDH_BT.ldhLoose), W = jgWho(F, a, 5); ldhSet(F, a, T.map((t, i) => ldhB(a, t, W[i], i, { wt: 8, str: LDH_STR.row, big: i > 3 })), { id: 'loose' }); }
function ldhAllPlan(F, a) { const T = jgBeat(F, a, LDH_BT.ldhAll), W = jgWho(F, a, 7), U = LDH_ULT; ldhSet(F, a, T.map((t, i) => ldhB(a, t, W[i], i, { wt: 9, str: LDH_STR.up })).concat(rfeAll(F, a, U.last, { wt: 18, str: LDH_STR.last, ldZ: true })), { id: 'all' }); }
const ldhM = (name, plan, o) => Object.assign({ name, who: 'arLode', ranged: true, delay: 0.9, camTall: 270, holdPc: true, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.6 }, o);
const ldhBare = (name, end, id) => ({ name, who: 'arLode', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, T: [], who: [], p: u.ldP || 0, from: u.ldSpot || 3 } }; }, lead: [], blows: [], tail: [], end });
// ---------------------------------------------------------------- where it ends up. to: 1 .. 3, or 4 over the edge (and from there back up to 3)
function ldhGoes(F, u, a, b) {
  const M = a.sf.st, how = arBlock(b) ? 'block' : arThrough(b) ? 'through' : 'by', from = M.id === 'push' ? M.to : M.p === 1 ? 3 : u.ldSpot || 3, can = arCan(u) && !u.broken; let to = from; if (how === 'block') to = from < 3 ? from + 1 : can ? 4 : 3; else if (how === 'through') to = Math.max(1, from - 1); if (M.p === 1) to = how === 'block' && can ? 4 : 0;          // (0: it goes back to him)
  M.end = { how, from, to, at: b.L - a.t0 }; if (to === 4) u.ldOver = true; if (M.p !== 1) u.ldSpot = to === 4 ? 3 : to; fightEmit(F, 'ldhGo', { unit: u, how, from, to, at: b.L, id: a.id, tgt: b.struckU || b.tgt });
}
function ldhPlace(F, u, p, quick) { if ((u.ldP || 0) === p) return; u.ldP = p; if (p === 2) u.ldSpot = 3; fightEmit(F, 'ldhPlace', { unit: u, p, quick: !!quick }); }
// ---------------------------------------------------------------- his mind: the rule first, by itself, from the far spot
function ldhNext(F, u) {
  const m = u.mem, p = u.ldP || 0;
  if (!p) { m.ldN = (m.ldN || 0) + 1; if (m.ldN === 1) return sfkSay(u, 'ldhBack'); if (m.ldN === 2) return sfkSay(u, 'ldhDoor'); return sfkPick(F, u, [['ldhBack', 3], ['ldhDoor', 2.6], ['ldhSwing', 2.3], ['ldhFilings', 2.2], ['ldhPush', 2.5]]); }
  if (p === 1) { if (!m.ldUp) { m.ldUp = true; return sfkSay(u, 'ldhWhole'); } return sfkPick(F, u, [['ldhWhole', 2.4], ['ldhRide', 2.8], ['ldhApart', 2.8], ['ldhLoose', 2.2]]); }
  return sfkPick(F, u, [['ldhBack', 2.6], ['ldhDoor', 2.4], ['ldhSwing', 2.2], ['ldhPush', 2.2], ['ldhFilings', 1.8], ['ldhApart', 2.6]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      ldhBack: ldhM('Come Back', ldhBackPlan), ldhDoor: ldhM('Closing Door', ldhDoorPlan, RFE_ROW), ldhSwing: ldhM('Swing It Round', ldhSwingPlan, { spread: 'row', end: 1.7 }), ldhFilings: ldhM('Filings', ldhFilingsPlan, Object.assign({}, RFE_ROW, { end: 1.3 })), ldhPush: ldhM('Push', ldhPushPlan, { end: 1.8 }),
      ldhHalf: ldhBare('WHOLE AGAIN', LDH_HALF.end, 'half'), ldhWhole: ldhM('Whole Sword', ldhWholePlan, { end: 1.8 }), ldhRide: ldhM('Rides It', ldhRidePlan, Object.assign({}, RFE_ROW, { end: 1.8 })), ldhApart: ldhM('Comes Apart', ldhApartPlan, Object.assign({}, RFE_ROW, { end: 1.8 })), ldhLoose: ldhM('Everything Loose', ldhLoosePlan, Object.assign({}, RFE_ROW, { end: 1.5 })),
      ldhAll: ldhM('ALL THE IRON THERE IS', ldhAllPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: LDH_ULT.end })),
    });
    const ALL = ['ldhBack', 'ldhDoor', 'ldhSwing', 'ldhFilings', 'ldhPush', 'ldhWhole', 'ldhRide', 'ldhApart', 'ldhLoose', 'ldhAll'];
    for (const k of [...ALL, 'ldhHalf']) MOVES[k].cardX = 252;          // (its name stands right of Simon's feet: on the left it covered him, and he's the one who gets hit there)
    arEnemy('arLode', {
      name: 'Lode, With Half a Sword', hp: 95000, str: 132, spd: 40, def: 28, res: 20, stagger: 92, weak: ['fire'], resist: ['storm', 'earth'], x: LDH_X, half: 'ldhHalf', big: 'ldhAll', bigAt: 0.2, late: ['ldhWhole', 'ldhRide', 'ldhApart', 'ldhLoose', 'ldhAll'],
      moves: ALL, drill: ALL, say: 'The other half of his sword is stuck in the floor behind you. When he opens his hand it comes back: 1.2 seconds from the near spot, 1.6 from the middle, 2 from the far one. Block it clean and it ends up one step farther away.',
      ai: ldhNext, set: (F, u) => { u.mem.ldN = 2; u.mem.ldUp = true; }, setHalf: (F, u, quick) => { if (quick) ldhPlace(F, u, 1, true); },
      start: (F, u, a) => { u.ldOver = false; if (a && a.id !== 'ldhBack') u.ldSeen = true; },
      hit: (F, u, a, b) => {
        if (b.def.ldE && a.sf && a.sf.st) ldhGoes(F, u, a, b);
        // (nobody left standing before the big one's down: it doesn't fall, and it's over)
        if (a.id === 'ldhAll' && !b.def.ldZ && !F.living('hero').length) se5Due(F, F.t + 0.05, () => { if (F.act === a && a.endT != null) a.endT = Math.min(a.endT, F.t + 1.3); });
      },
      end: (F, u, a, r) => { if (!/^ldh/.test(a.id)) return; u.ldSeen = true; if (a.id === 'ldhHalf') ldhPlace(F, u, 1); if (a.id === 'ldhAll' && a.blows.some(b => b.def.ldZ && b.grade)) ldhPlace(F, u, 2); if (a.id === 'ldhRide' && r.n > 1 && r.all) u.ldOver = true; if (u.ldOver) { u.ldOver = false; if (!u.broken) arOpen(F, u, 'edge'); } },
      stat: (F, u, add) => { if ((u.ldP || 0) === 1) add('ldhOne'); else if (u.ldSeen) add('ldhStuck', u.ldSpot || 3); },
      auto: (F, u, id, m, t) => { const f = u ? Math.max(0, t.hp - arFloor(F, t)) / t.hpMax : 1; return m && m.ult && f < 0.05 ? -30 : 0; },
      kit: { pickY: 44, bossy: true },
    });
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = ldhOf(F); if (u) { u.ldP = 0; u.ldSpot = 3; u.ldSeen = false; } return F; };
    KITS.arLode.arCard = 'low';
    arFights('arLode', 'ariron');
    sfkGloss([
      { id: 'ldhStuck', name: 'The Other Half', icon: 'ldhStuck', short: 'How many steps away it\'s stuck. 1 step: 1.2 seconds to come back. 2 steps: 1.6. 3 steps: 2.', full: 'The other half of his sword is stuck in the floor behind you. The number is how many steps away it is. Once his hand is open it takes 1.2 seconds from 1 step away, 1.6 from 2 and 2 from 3. Block it clean and it ends up one step farther away. Knock it over the edge and he\'s open. If it gets through, it ends up one step nearer.' },
      { id: 'ldhOne', name: 'One Sword', icon: 'ldhOne', short: 'Both halves are together. How far away it is still tells you when it hits.', full: 'He\'s got both halves, and they\'re one sword again. How far away it is still tells you when it hits. When it comes apart, block the half that comes from behind clean and he\'s open. Block all three passes clean when he rides it and he\'s open too.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
