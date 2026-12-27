'use strict';
// THE EMBER SMITH AND THE LONG SWORD (docs/plan/87-arena-stone-fire-sky.md 2.3, Fire's third round): moves, rule and mind (data and engine only). The place: js/fields-arena-hall.js. Him and the sword: ar-smith.js, what they do: ar-smith-fx.js, the second half and the big move: ar-smith-up.js, tells and sounds: ar-smith-hooks.js. Names start with smi.
//
// You're standing on a sword as long as a bridge, and he's still making it.
//
// THE RULE: TAP, TAP, STRIKE. The taps are always SMI_TAP: 0.8 and 0.4 s before the strike, and the strike is what jumps up under one of you.
//  - his first turn goes to the empty end of the sword, so you can hear it once;
//  - block a strike of The Work clean (block, not dodge) and the shock goes back and leaves a notch in the sword where you were standing (u.smiN, three at most);
//  - at half he picks the sword up. Before every swing the point knocks on the floor twice, 0.8 and 0.4 s before the first hit. Where there's a notch, The Length of It goes right past you, once for each notch;
//  - his big move breaks the sword at every notch there is: each of them takes a sixth off the last blow;
//  - Down the Edge, and the two attacks he has left after the big move: every hit clean and he's open.
//
//   smiFirst  Counting In        tap, tap, strike, three times, on the end where nobody stands
//   smiWork   The Work           the same, under three of you
//   smiQuench Quench             three troughs of water over the hot end. SMI_STEAM later the steam is with you
//   smiTurn   Turn It Over       a bar under the edge: heave, heave, and over goes the whole sword
//   smiSparks Long Sparks        a grindstone on a chain. SMI_FLY after it bites, the spark is with you
//   smiRivet  Rivets             four red rivets, one after another
//   smiLift   the half · smiLong The Length of It · smiNail Like a Nail · smiFlat The Flat · smiEdge Down the Edge
//   smiTop    his big move · smiBoth Hammer and Sword · smiLeft What's Left of It
//
// a.sf.sm says what the pictures need to know: { id, T each hit, who, tap [when each tap or knock lands], n how many notches }
const SMI_X = 476, SMI_TAP = [0.8, 0.4], SMI_STEAM = 0.55, SMI_FLY = 0.3, SMI_MOST = 3;
const SMI_BT = {
  smiWork: [[1.5, 2.7, 3.9], [1.5, 2.7, 4.3], [1.5, 3.1, 4.3], [1.9, 3.1, 4.3]], smiQuench: [[1.3, 1.9, 2.4], [1.3, 2.2, 2.7], [1.7, 2.3, 2.8]], smiTurn: [1.9, 2.3, 2.7], smiSparks: [[1.2, 1.7, 2.5], [1.2, 2.0, 2.5], [1.6, 2.1, 2.9]], smiRivet: [[1.1, 1.55, 2.0, 2.7], [1.1, 1.55, 2.3, 2.75], [1.5, 1.95, 2.4, 3.1]],
  smiLong: [[1.9, 2.4, 2.9], [1.9, 2.4, 3.3], [2.3, 2.8, 3.3]], smiNail: [2.2, 2.6, 3.0], smiFlat: [2.0, 2.4, 2.8], smiEdge: [[1.5, 2.3], [1.5, 2.7], [1.9, 2.7]], smiBoth: [[1.5, 2.1, 2.8], [1.5, 2.1, 3.15], [1.9, 2.5, 3.2]], smiLeft: [[1.5, 2.7, 3.9], [1.5, 3.1, 4.3], [1.9, 3.1, 4.3], [1.5, 2.7, 4.3]],
};
// his first turn: the strikes, where they land, and when he's done
const SMI_ONE = { T: [1.6, 2.8, 4.0], x: [128, 62, 96], end: 4.9 };
// HE PICKS IT UP. down he gets hold of the handle, tight the chains, up it leaves the river, off you jump, wall the blade goes by right in front of you (and it's the floor after that), land you're down, back it's on his shoulder and the chimney goes, end
const SMI_LIFT = { down: 0.75, tight: 1.25, up: 1.7, off: 2.35, wall: 2.95, land: 3.3, back: 4.25, end: 6.1 };
// THE TOP OFF THE MOUNTAIN. in the sword goes into the river, dark the river's out, pull it comes up white, cut, slide the roof goes, T the hits, jump he's off up through the hole, down he's coming back, end
const SMI_TOP = { step: 0.3, in: 1.15, dark: 4.2, pull: 4.75, cut: 5.9, slide: 6.85, T: [7.2, 7.8, 8.3, 9.1, 11.4], jump: 9.45, down: 10.75, end: 4.2 };
const smiIs = u => !!u && u.kind === 'arSmith', smiOf = F => F && F.units.find(smiIs);
// how hard each blow is. At the level this is meant for, 1 takes about 86% of the weakest of you (tools/arena-dmg.js each=1). One that's missed never kills from full health, two do
const SMI_STR = { work: 0.85, quench: 0.85, turn: 0.97, sparks: 0.85, rivet: 0.67, long: 0.85, nail: 0.97, flat: 0.97, edge: 0.85, both: 0.85, left: 0.85, slab: 0.62, top: 0.98 };
// the place at the bridge somebody's standing at has a notch that hasn't been used yet
const smiNotchAt = (u, h) => (u.smiN || []).find(n => !n.used && Math.abs(n.at - h.x) < 24);
const smiSet = (F, a, L, sm, o) => { L = L.filter(Boolean); sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, sm: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), n: (a.actor.smiN || []).length }, sm) }, o)); };
const smiTaps = T => T.flatMap(t => SMI_TAP.map(d => t - d));
const smiThree = (F, a, id, str, o) => { const T = jgBeat(F, a, SMI_BT[id]), W = jgWho(F, a, 3); return [T, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ wt: 10, str, big: true, ranged: true, sm: i }, o)))]; };
function smiWorkPlan(F, a) { const [T, L] = smiThree(F, a, 'smiWork', SMI_STR.work, { smS: true }); smiSet(F, a, L, { id: 'work', tap: smiTaps(T) }); }
function smiQuenchPlan(F, a) { const [T, L] = smiThree(F, a, 'smiQuench', SMI_STR.quench, { el: 'water' }); smiSet(F, a, L, { id: 'quench', go: T.map(t => t - SMI_STEAM) }); }
function smiTurnPlan(F, a) { const T = jgBeat(F, a, SMI_BT.smiTurn); smiSet(F, a, rfeAll(F, a, T, { wt: 16, str: SMI_STR.turn, big: true, crash: true, sm: 0 }), { id: 'turn', tap: smiTaps([T]) }); }
function smiSparksPlan(F, a) { const [T, L] = smiThree(F, a, 'smiSparks', SMI_STR.sparks, { el: 'fire' }); smiSet(F, a, L, { id: 'sparks', go: T.map(t => t - SMI_FLY) }); }
function smiRivetPlan(F, a) { const T = jgBeat(F, a, SMI_BT.smiRivet), g = sfkOne(a); smiSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 6, str: SMI_STR.rivet, ranged: true, sm: i })), { id: 'rivet', go: T.map(t => t - SMI_FLY) }); }
// near to far. Whoever has a notch where they stand gets missed, and the notch is used up. If that's everybody, the sword goes all the way into the wall and a piece of that comes down on the last one
function smiLongPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, SMI_BT.smiLong), row = arFrom(F, true), L = [], by = []; row.forEach((h, i) => { const t = T[Math.min(i, 2)], n = smiNotchAt(u, h); if (n) { n.used = true; by.push({ t, x: h.x, u: h, n }); } else L.push(sfkB(a, t, h, { wt: 11, str: SMI_STR.long, big: true, ranged: true, sm: i })); });
  const last = T[Math.min(row.length, 3) - 1]; if (!L.length) L.push(sfkB(a, last + 0.6, row[row.length - 1], { wt: 12, str: SMI_STR.long, big: true, ranged: true, sm: 3 })); smiSet(F, a, L, { id: 'long', tap: smiTaps([T[0]]), by, last, wall: !L.some(b => b.def.sm < 3), row: row.map((h, i) => ({ t: T[Math.min(i, 2)], x: h.x, u: h })) });
}
function smiNailPlan(F, a) { const T = jgBeat(F, a, SMI_BT.smiNail); smiSet(F, a, [sfkB(a, T, sfkOne(a), { wt: 18, str: SMI_STR.nail, big: true, ranged: true, sm: 0 })], { id: 'nail', tap: smiTaps([T]) }); }
function smiFlatPlan(F, a) { const T = jgBeat(F, a, SMI_BT.smiFlat); smiSet(F, a, rfeAll(F, a, T, { wt: 16, str: SMI_STR.flat, big: true, crash: true, sm: 0 }), { id: 'flat', tap: smiTaps([T]) }); }
function smiEdgePlan(F, a) { const T = jgBeat(F, a, SMI_BT.smiEdge), g = sfkOne(a); smiSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 12, str: SMI_STR.edge, big: true, ranged: true, sm: i })), { id: 'edge', tap: smiTaps(T) }); }
function smiBothPlan(F, a) { const T = jgBeat(F, a, SMI_BT.smiBoth), g = sfkOne(a); smiSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 9, str: SMI_STR.both, big: i === 2, ranged: true, sm: i })), { id: 'both', tap: smiTaps([T[0]]) }); }
function smiLeftPlan(F, a) { const [T, L] = smiThree(F, a, 'smiLeft', SMI_STR.left); smiSet(F, a, L, { id: 'left', tap: smiTaps(T) }); }
function smiTopPlan(F, a) {
  const T = SMI_TOP.T, W = jgWho(F, a, 4), n = (a.actor.smiN || []).length; smiSet(F, a, [0, 1, 2, 3].map(i => sfkB(a, T[i], W[i], { wt: 9, str: SMI_STR.slab, ranged: true, sm: i })).concat(rfeAll(F, a, T[4], { wt: 20, str: SMI_STR.top * (1 - n / 6), big: true, crash: true, sm: 4, smZ: true })), { id: 'top' });
}
const smiBare = (name, end, id, sm) => ({ name, who: 'arSmith', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, sm: Object.assign({ id, T: [], who: [], n: (a.actor.smiN || []).length }, sm) }; }, lead: [], blows: [], tail: [], end });
const smiM = (name, plan, o) => Object.assign({ name, who: 'arSmith', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.5 }, o);
// the sword's gone (after the big move): n 2 the place with no roof
const smiPlace = (F, u, n, quick) => { u.smiAt = n; fightEmit(F, 'smiPlace', { unit: u, n, quick: !!quick }); };
function smiLast(F, u, quick) { if (u.smiEnd) return; u.smiEnd = true; if (quick) smiPlace(F, u, 2, true); }
function smiNext(F, u) {
  const m = u.mem; if (!u.arHalf) {
    if (!m.smiMet) { m.smiMet = true; return sfkSay(u, 'smiFirst'); } if (!m.smiGo) { m.smiGo = true; return sfkSay(u, 'smiWork'); }
    return sfkPick(F, u, [['smiWork', (u.smiN || []).length < SMI_MOST ? 5 : 3], ['smiQuench', 2.4], ['smiTurn', sfkAgo(u, 'smiTurn') > 1 ? 2.4 : 0], ['smiSparks', 2.4], ['smiRivet', 2]]);
  }
  if (u.smiEnd) return sfkPick(F, u, [['smiBoth', 3], ['smiLeft', 3]]);
  if (!m.smiGo2) { m.smiGo2 = true; return sfkSay(u, 'smiLong'); } return sfkPick(F, u, [['smiLong', ['smiNail', 'smiFlat', 'smiEdge'].some(q => sfkAgo(u, q) > 90) ? 0.7 : 3.2], ['smiNail', 2.4], ['smiFlat', sfkAgo(u, 'smiFlat') > 1 ? 2.6 : 0], ['smiEdge', 3]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      smiFirst: smiBare('Counting In', SMI_ONE.end, 'first', { at: SMI_ONE.T, tap: smiTaps(SMI_ONE.T) }), smiLift: smiBare('HE PICKS IT UP', SMI_LIFT.end, 'lift'),
      smiWork: smiM('The Work', smiWorkPlan, RFE_ROW), smiQuench: smiM('Quench', smiQuenchPlan, Object.assign({}, RFE_ROW, { end: 1.6 })), smiTurn: smiM('Turn It Over', smiTurnPlan, Object.assign({}, RFE_ROW, { end: 1.8 })), smiSparks: smiM('Long Sparks', smiSparksPlan, RFE_ROW), smiRivet: smiM('Rivets', smiRivetPlan),
      smiLong: smiM('The Length of It', smiLongPlan, Object.assign({}, RFE_ROW, { wild: false, end: 1.9 })), smiNail: smiM('Like a Nail', smiNailPlan, { end: 1.9 }), smiFlat: smiM('The Flat', smiFlatPlan, Object.assign({}, RFE_ROW, { end: 1.8 })), smiEdge: smiM('Down the Edge', smiEdgePlan, { end: 2.0 }),
      smiTop: smiM('THE TOP OFF THE MOUNTAIN', smiTopPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: SMI_TOP.end })), smiBoth: smiM('Hammer and Sword', smiBothPlan, { end: 1.6 }), smiLeft: smiM("What's Left of It", smiLeftPlan, Object.assign({}, RFE_ROW, { end: 1.6 })),
    });
    arEnemy('arSmith', {
      name: 'The Ember Smith', hp: 60000, str: 120, spd: 34, def: 24, res: 18, stagger: 110, weak: ['frost'], resist: ['fire'], x: SMI_X, y: 0, row: true, half: 'smiLift', big: 'smiTop', ai: smiNext,
      moves: ['smiWork', 'smiQuench', 'smiTurn', 'smiSparks', 'smiRivet', 'smiLong', 'smiNail', 'smiFlat', 'smiEdge', 'smiTop', 'smiBoth', 'smiLeft'], late: ['smiLong', 'smiNail', 'smiFlat', 'smiEdge', 'smiTop', 'smiBoth', 'smiLeft'],
      say: 'Tap, tap, STRIKE. Press on the third one, never on the taps.',
      set: (F, u, id) => { u.mem.smiMet = u.mem.smiGo = true; if (id === 'smiBoth' || id === 'smiLeft') smiLast(F, u, true); }, setHalf: (F, u, quick) => { if (quick) smiPlace(F, u, 1, true); },
      start: (F, u, a) => { u.smiTie = null; if (a.id === 'smiLift') { u.smiAt = 1; } },
      // (the third clean block is as good as the first: the notch goes where you were standing, the second one there a bit to the side of it)
      hit: (F, u, a, b) => {
        if (!b.def.smS || !arBlock(b)) return; const L = u.smiN || (u.smiN = []), h = b.struckU || b.tgt; if (!h || L.length >= SMI_MOST) return; const same = L.filter(n => Math.abs(n.at - h.x) < 24).length; L.push({ at: h.x, x: h.x + [0, -18, 18][same], used: false }); fightEmit(F, 'smiNotch', { unit: u, n: L.length, x: L[L.length - 1].x, by: h });
      },
      end: (F, u, a, r) => { if (a.id === 'smiTop') { smiLast(F, u); u.smiAt = 2; } if (!r.all) return; if (a.id === 'smiEdge' && arOpen(F, u, 'stuck')) u.smiTie = 'stuck'; if ((a.id === 'smiBoth' || a.id === 'smiLeft') && arOpen(F, u, 'piece')) u.smiTie = 'piece'; },
      stat: (F, u, add) => { const n = (u.smiN || []).length; if (n && !u.smiEnd) add('smiNotch', n); },
    });
    arFights('arSmith', 'arhall');
    sfkGloss([{ id: 'smiNotch', name: 'Notches', icon: 'smiNotch', short: 'Notches in his sword. It misses whoever stands where one is.', full: 'Block a strike of The Work clean (a dodge doesn\'t count) and it leaves a notch in the sword where you stood, three at most. Once he swings the sword, each notch makes it miss you there once. And the sword breaks at every one of them in his big move, which makes the last blow a sixth weaker each time.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
