'use strict';
// SABLE, AND SABLE (docs/plan/87-arena-stone-fire-sky.md 1.4, round 4 of Stone; Sable's shadow double, planned in December and never built): moves, rule and mind (data and engine only). The two of them: ar-sable.js, effects: ar-sable-fx.js, tells and sounds: ar-sable-hooks.js. The place: js/fields-arena-clock.js. Names start with ck.
//
// There's one target. The other one is what you see under her feet: her reflection in the glass, only that it has black hair and a white coat, and holds its swords the other way round. It walks off by itself.
//
// THE RULE: EVERY CUT COMES TWICE. One from her, and CK_GAP seconds later one from the other, always from the opposite side.
//  - every cut of an attack clean, and they run into each other where you were standing. Both on their knees: open;
//  - her six orbs are gone (it's what the other one is made of), so spells work on her here;
//  - her second half (u.ckOver): the clock turns over and runs backward. The white one's on top now and cuts first. Walk Past and Night Pin get a third cut from both of them at once, and Quarter Past is replaced by the short hand itself;
//  - her big move: twelve strokes of a bell, one a second. They cut on seven of them, and on the twelfth they go through everybody.
//
//   ckWalk    Walk Past         they glide by, one from the right and one from the left
//   ckMoons   Two Moons         two halves of a clock shut with you in it, and then both swords go through
//   ckFall    Fall Up           you fall into the sky: cut on the way up, cut on the way down, and the ground
//   ckPin     Night Pin         a sword through your shadow, and another. Nobody can swap you out (u.ckStay)
//   ckQuarter Quarter Past      the long hand comes round through all of you, and the short one behind it
//   ckWeight  Weight            one of the clock's own weights comes down on one of you, and another on somebody else
//   ckHour    The Hour Hand     (second half) the short hand, thrown from one to the other and back through you
//   ckOver    the clock turns over · ckMidnight her big move
//
// a.sf.ck says what the pictures need to know: { id, T each hit in seconds, who, ... }. Its clock is the attack's own (jgClock)
const CK_GAP = 0.55, CK_X = 470;
const CK_BT = {
  ckWalk: [1.4, 1.75, 2.0], ckMoons: [[1.6, 3.0], [1.6, 3.35], [1.95, 3.35]], ckFall: [[1.7, 3.0], [2.05, 3.35]], ckPin: [1.3, 1.65, 1.9],
  ckQuarter: [[1.5, 2.6, 3.7], [1.5, 2.95, 4.05], [1.85, 2.95, 4.4]], ckWeight: [1.8, 2.15, 2.4], ckHour: [[1.6, 2.7], [1.6, 3.05], [1.95, 3.05]],
};
// what happens when in its three scenes. OVER: stop the works stop, look the other one looks up, turn over it goes, down the feet are on it again, take he has the short hand out, end
const CK_OVER = { stop: 0.7, look: 1.3, turn: 2.2, down: 3.2, pull: 4.1, out: 4.7, end: 5.8 };
// MIDNIGHT: push the short hand's back in, apart they're on opposite sides, bell the first stroke, cuts the strokes they cut on (2 is six seconds in), all the last
const CK_MID = { push: 1.1, in: 1.7, lights: 2.0, apart: 4.4, bell: 5.0, on: [2, 3, 5, 6, 8, 9, 11], all: 16.0, len: 16 }, ckStroke = n => CK_MID.bell + (n - 1);
const ckIs = u => !!u && u.kind === 'arSable', ckBoss = F => F && F.units.find(ckIs);
const ckSet = (F, a, L, ck, o) => { sfkSet(F, a, [[0.4, 'home', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, ck: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), over: !!a.actor.ckOver }, ck) }, o)); };
const ckTwice = T => [T, T + CK_GAP];
// the first attack of the fight is shown to thin air first: once from her, once from the other one
function ckWalkPlan(F, a) {
  const u = a.actor, g = sfkOne(a), show = !u.mem.ckSeen, T0 = jgBeat(F, a, CK_BT.ckWalk) + (show ? 1.7 : 0), L = ckTwice(T0).map((t, i) => sfkB(a, t, g, { wt: 9, str: 1.08, ranged: true, ck: i })); u.mem.ckSeen = true;
  if (u.ckOver) L.push(sfkB(a, T0 + CK_GAP + 0.85, g, { wt: 14, str: 1.2, big: true, ranged: true, ck: 2 })); ckSet(F, a, L, { id: 'walk', show: show ? 0.55 : null });
}
function ckMoonsPlan(F, a) { const g = sfkOne(a), [T, Z] = jgBeat(F, a, CK_BT.ckMoons); ckSet(F, a, ckTwice(T).map((t, i) => sfkB(a, t, g, { wt: 9, str: 0.92, ranged: true, ck: i })).concat([sfkB(a, Z, g, { wt: 15, str: 1.24, big: true, ranged: true, ck: 2 })]), { id: 'moons' }); }
function ckFallPlan(F, a) { const g = sfkOne(a), [T, Z] = jgBeat(F, a, CK_BT.ckFall); ckSet(F, a, ckTwice(T).map((t, i) => sfkB(a, t, g, { wt: 9, str: 1, ranged: true, ck: i })).concat([sfkB(a, Z, g, { wt: 13, str: 1.02, ranged: true, ck: 2 })]), { id: 'fall' }); }
function ckPinPlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = jgBeat(F, a, CK_BT.ckPin), L = ckTwice(T).map((t, i) => sfkB(a, t, g, { wt: 8, str: 1.08, ranged: true, ck: i })); u.ckStay = g;
  if (u.ckOver) L.push(sfkB(a, T + CK_GAP + 0.85, g, { wt: 13, str: 1.2, big: true, ranged: true, ck: 2 })); ckSet(F, a, L, { id: 'pin' });
}
// round the clock from the right: the hand gets to whoever's nearest to twelve minutes to first
function ckQuarterPlan(F, a) { const T = jgBeat(F, a, CK_BT.ckQuarter), W = arFrom(F, true), L = []; T.forEach((t, i) => { const h = W[Math.min(i, W.length - 1)]; for (const j of [0, 1]) L.push(sfkB(a, t + j * CK_GAP, h, { wt: 9, str: 0.9, ranged: true, ck: j, ckN: i })); }); ckSet(F, a, L, { id: 'quarter', beat: T }); }
function ckWeightPlan(F, a) { const T = jgBeat(F, a, CK_BT.ckWeight), W = jgWho(F, a, 2); if (W[1] === W[0]) { const o = arLine(F).filter(h => h !== W[0]); if (o.length) W[1] = o[Math.floor(F.rng() * o.length)]; } ckSet(F, a, ckTwice(T).map((t, i) => sfkB(a, t, W[i], { wt: 14, str: 1.2, big: true, ranged: true, ck: i })), { id: 'weight' }); }
function ckHourPlan(F, a) { const T = jgBeat(F, a, CK_BT.ckHour), W = jgWho(F, a, 2), L = []; T.forEach((t, i) => { for (const j of [0, 1]) L.push(sfkB(a, t + j * CK_GAP, W[i], { wt: 12, str: 1.02, big: true, ranged: true, ck: j, ckN: i })); }); ckSet(F, a, L, { id: 'hour', beat: T }); }
function ckMidnightPlan(F, a) {
  const W = jgWho(F, a, CK_MID.on.length); ckSet(F, a, CK_MID.on.map((n, i) => sfkB(a, ckStroke(n), W[i], { wt: 10, str: 0.84, ranged: true, ck: i & 1, ckN: n })).concat(rfeAll(F, a, CK_MID.all, { wt: 18, str: 1.3, big: true, ckZ: true })), { id: 'midnight' });
}
const ckBare = (name, end, id) => ({ name, who: 'arSable', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, ck: { id, T: [], who: [], over: !!a.actor.ckOver } }; }, lead: [], blows: [], tail: [], end });
const ckM = (name, plan, o) => Object.assign({ name, who: 'arSable', ranged: true, delay: 0.9, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
// what each of them can be followed by: never the same one twice, and one of the two that go for more than one of you at least every third turn
function ckNext(F, u) {
  const m = u.mem, L = [['ckWalk', 3], ['ckMoons', 3], ['ckFall', 2.6], ['ckPin', (F.bench || []).some(b => !b.down) ? 2.6 : 2], [u.ckOver ? 'ckHour' : 'ckQuarter', 2.8], ['ckWeight', 2.4]].filter(([id]) => id !== m.ckLast && id !== m.ckBefore), wide = ['ckQuarter', 'ckHour', 'ckWeight'];
  if ((m.ckOne || 0) >= 2) L.splice(0, L.length, ...L.filter(([id]) => wide.includes(id))); const id = !m.ckSeen ? 'ckWalk' : u.ckOver && !m.ckNew ? 'ckHour' : sfkPick(F, u, L); if (u.ckOver) m.ckNew = true; m.ckBefore = m.ckLast; m.ckLast = id; m.ckOne = wide.includes(id) ? 0 : (m.ckOne || 0) + 1; return sfkSay(u, id);
}
{
  const load = () => {
    Object.assign(MOVES, {
      ckWalk: ckM('Walk Past', ckWalkPlan), ckMoons: ckM('Two Moons', ckMoonsPlan, { end: 1.5 }), ckFall: ckM('Fall Up', ckFallPlan), ckPin: ckM('Night Pin', ckPinPlan, { end: 1.2 }), ckQuarter: ckM('Quarter Past', ckQuarterPlan, Object.assign({}, RFE_ROW, { wild: false, end: 1.3 })), ckWeight: ckM('Weight', ckWeightPlan, Object.assign({}, RFE_ROW, { end: 1.4 })), ckHour: ckM('The Hour Hand', ckHourPlan, Object.assign({}, RFE_ROW, { end: 1.5 })),
      ckOver: ckBare('THE OTHER ONE GOES FIRST', CK_OVER.end, 'over'), ckMidnight: ckM('MIDNIGHT', ckMidnightPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: 3.4 })),
    });
    arEnemy('arSable', {
      name: 'Sable, and Sable', hp: 46000, str: 62, spd: 36, def: 14, res: 12, stagger: 90, x: CK_X, row: true, moves: ['ckWalk', 'ckMoons', 'ckFall', 'ckPin', 'ckQuarter', 'ckWeight', 'ckHour', 'ckMidnight'], late: ['ckHour', 'ckMidnight'], half: 'ckOver', big: 'ckMidnight', ai: ckNext,
      say: "Every cut comes twice, and the second one's from the other side. Get all of them clean and they run into each other.",
      setHalf: (F, u) => { u.ckOver = true; }, start: (F, u, a) => { if (a.id !== 'ckPin') u.ckStay = null; }, end: (F, u, a, r) => { if (r.all && r.n > 1) arOpen(F, u, 'pair'); },
      stat: (F, u, add) => { if (u.ckOver && !u.down) add('ckBack'); }, kit: { immune: ['slow'], arCard: 'low' },
    });
    // whoever's shadow has a sword in it stays where they are until she moves again
    const sw0 = fightSwap; fightSwap = function (F, out, inn) { const u = ckBoss(F); if (u && !u.down && u.ckStay && out === u.ckStay) { if (F.phase === 'menu') fightEmit(F, 'ckHeld', { unit: out }); return false; } return sw0.apply(this, arguments); };
    SFK_STAT.push((F, u, add) => { if (u.side !== 'hero') return; const b = ckBoss(F); if (b && !b.down && b.ckStay === u) add('ckHeld'); });
    sfkGloss([{ id: 'ckHeld', name: 'Pinned Shadow', icon: 'ckHeld', short: "There's a sword through their shadow. They can't be swapped out until Sable's next turn.", full: "There's a sword through their shadow. They can't be swapped out until Sable's next turn." },
      { id: 'ckBack', name: 'Running Backward', icon: 'ckBack', short: 'The clock runs backward. The one in white cuts first now, and Sable is the second.', full: 'The clock runs backward. The one in white cuts first now, and Sable is the second.' }]);
    arFights('arSable', 'arclock');
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
