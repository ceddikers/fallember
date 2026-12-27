'use strict';
// THE CLOUD EEL (docs/plan/87-arena-stone-fire-sky.md 3.2, Sky, round 2): moves, rule and mind (data and engine only). Body: ar-eel.js, effects and scenes: ar-eel-fx.js, its back and the second half: ar-eel-up.js, tells and shapes: ar-eel-hooks.js. Names start with ael.
//
// A mile of it, going through a sunset. First you're on a rock with it all round you, and then the rock breaks and you're standing on its back.
//
// THE RULE: WATCH THE LIGHT. It starts at one end and runs along inside the body, always at the same speed, and the blow lands when the light gets to you.
//  - where it's going to hit, the body bends in close to one of you;
//  - a hit you block clean breaks a piece of the light off, and that runs back the way it came and hits the eel (aelHome);
//  - all the hits of an attack clean: it goes stiff, and it's open.
//
//   aelFirst  All of It            its whole length goes by, and the light in it, and nobody's touched
//   aelLoops  Loops                a loop over somebody for every hit. The bigger the loop, the longer the light needs to get round it
//   aelHead   Head Down            round the rock and into one of you, when the light has caught up with its head
//   aelTight  Pulled Tight         three times round one of you
//   aelSails  Sails                the big fin comes over, and two of its ribs come down
//   aelBreak  THE ROCK BREAKS      the half
//   aelWire   Live Wire            under all of you, from the tail or from the head
//   aelBoth   Both Ends            two lights, and one of you's where they meet
//   aelCloud  Through the Cloud    three lights in the dark, and every one stops under somebody
//   aelRoll   Rolled Over          it turns over, and the light goes round underneath
//   aelShed   Shed                 the old skin rips off with one of you on it
//   aelMile   THE WHOLE LENGTH OF IT   its big move
//
// a.sf.ae says what the pictures need to know: { id, T (seconds), who, dir (1: the light comes from the tail, on our left, -1 from the head) }. Its clock is the attack's own (arS)
const AEL_X = 474, AEL_VM = 26, AEL_W = 104;          // (how fast the light is: along the body, in half-widths of it a second, and under your feet, in px)
const AEL_BT = {
  aelLoops: [[1.8, 2.4, 3.2], [1.8, 2.65, 3.25], [2.05, 2.65, 3.5]], aelHead: [2.2, 2.6, 3.0], aelTight: [[1.6, 2.1, 2.7], [1.6, 2.25, 2.8], [1.9, 2.4, 3.05]], aelSails: [[1.4, 2.0], [1.4, 2.35], [1.75, 2.3]],
  aelWire: [2.0, 2.4, 2.2], aelBoth: [2.4, 2.0, 2.8], aelCloud: [[1.5, 2.2, 2.7], [1.5, 2.05, 2.8], [1.85, 2.35, 3.1]], aelRoll: [2.1, 2.5], aelShed: [[1.4, 2.0], [1.7, 2.3], [1.4, 2.35]],
};
// the first thing it does: round: it goes under, up: it comes over, on: the light starts, off: it's past, end
const AEL_ONE = { under: 0.4, up: 1.0, on: 1.5, off: 3.6, end: 4.6 };
// THE ROCK BREAKS. wind: the loops close round the rock, crack: three times, brk: it goes, cloud: you're in the cloud, land: you're on its back, up: its head comes back up, look: and looks at you, end
const AEL_HALF = { wind: 0.4, tight: 1.3, crack: [1.55, 1.95, 2.3], brk: 2.65, cloud: 3.1, land: 3.9, up: 4.7, look: 5.4, end: 6.5 };
// THE WHOLE LENGTH OF IT. go: it swims off, wall: a cloud comes over all of you, in: there's nothing but cloud (and you're looking the other way), out: you're through it, and it's dead straight all the way to the sun. T: when the lights get to you (the first is the one who's furthest down it, aelMileT says when it gets to the other two). Counted from the last hit: back: into a cloud again, turn, bend: out of it, up: its head's back, end
const AEL_ULT = { go: 0.35, wall: 1.15, in: 1.68, out: 2.35, T: [5.6, 6.1, 6.6, 8.0, 8.7, 10.1, 10.6, 11.4, 13.8], back: 2.0, turn: 2.5, bend: 3.05, up: 2.7, end: 4.6 };
// where somebody stands on it then: u px from the sun, e across it, U where a light is when it gets to them. (The same numbers as AEL_MI in js/fields-arena-eel.js.) A light goes r * (U + c) px a second: a bit quicker the closer it is
const AEL_MU = { v: [440, 150], d: [-0.754, 0.657], n: [0.657, 0.754], k: 0.373, b: 0.1, c: 100, r: 0.219 };
const aelMileAt = (x, y = 288) => { const M = AEL_MU, a = x - M.v[0], b = y - M.v[1], u = a * M.d[0] + b * M.d[1], e = (a * M.n[0] + b * M.n[1]) / (M.k * u); return { u, e, U: u / (1 - M.b * (1 - e * e)) }; };
const aelMileT = (a, b) => Math.log((b + AEL_MU.c) / (a + AEL_MU.c)) / AEL_MU.r, aelMileGo = (U, q) => (U + AEL_MU.c) * Math.exp(AEL_MU.r * q) - AEL_MU.c;
const aelIs = u => !!u && u.kind === 'arEel', aelOf = F => F && F.units.find(aelIs);
const aelSet = (F, a, L, ae, o) => { L = L.filter(Boolean); sfkSet(F, a, [[0.4, 'guard', 0.3]], L, Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, ae: Object.assign({ T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), dir: 1, up: !!a.actor.aelUp }, ae) }, o)); };
// ---------------------------------------------------------------- on the rock
// (never the same one of you twice running, as long as there's somebody else)
const aelWho = (F, a, n) => { const W = jgWho(F, a, n), row = F.living('hero'); for (let i = 1; i < n; i++) if (W[i] === W[i - 1] && row.length > 1) { const o = row.filter(h => h !== W[i]); W[i] = o[Math.floor(F.rng() * o.length)]; } return W; };
function aelLoopsPlan(F, a) { const T = jgBeat(F, a, AEL_BT.aelLoops), W = aelWho(F, a, 3); aelSet(F, a, T.map((t, i) => sfkB(a, t, W[i], { wt: 9, str: 1, el: 'storm', ranged: true, aeL: i })), { id: 'loops' }); }
function aelHeadPlan(F, a) { const T = jgBeat(F, a, AEL_BT.aelHead); aelSet(F, a, [sfkB(a, T, sfkOne(a), { wt: 14, str: 1.22, big: true, ranged: true, aeL: 0 })], { id: 'head' }); }
function aelTightPlan(F, a) { const T = jgBeat(F, a, AEL_BT.aelTight), g = sfkOne(a); aelSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 9 + i, str: 1, big: i > 1, ranged: true, aeL: i })), { id: 'tight' }); }
function aelSailsPlan(F, a) {
  const T = jgBeat(F, a, AEL_BT.aelSails), W = jgWho(F, a, 2); if (W[1] === W[0]) { const o = arLine(F).filter(h => h !== W[0]); if (o.length) W[1] = o[Math.floor(F.rng() * o.length)]; } aelSet(F, a, (arLine(F).length > 1 ? T : T.slice(0, 1)).map((t, i) => sfkB(a, t, W[i], { wt: 11, str: 1, big: true, ranged: true, slow: 1, aeL: i })), { id: 'sails' });
}
// ---------------------------------------------------------------- on its back
// from the tail and from the head by turns
// (under all of you, one after the other: when it gets to somebody goes by where they stand, so it never speeds up or slows down)
const aelUnder = (F, a, t0, right, def) => { const L = arFrom(F, right); return L.map((h, i) => sfkB(a, t0 + Math.abs(h.x - L[0].x) / AEL_W, h, def(i))); };
function aelWirePlan(F, a) { const m = a.actor.mem, dir = m.aeDir = m.aeDir ? -m.aeDir : F.rng() < 0.5 ? 1 : -1, t0 = jgBeat(F, a, AEL_BT.aelWire); aelSet(F, a, aelUnder(F, a, t0, dir < 0, i => ({ wt: 9, str: 1, el: 'storm', ranged: true, aeL: i })), { id: 'wire', dir }); }
function aelBothPlan(F, a) { const T = jgBeat(F, a, AEL_BT.aelBoth); aelSet(F, a, [sfkB(a, T, sfkOne(a), { wt: 16, str: 1.22, big: true, el: 'storm', ranged: true, aeL: 0 })], { id: 'both' }); }
function aelCloudPlan(F, a) { const T = jgBeat(F, a, AEL_BT.aelCloud), W = aelWho(F, a, 3); aelSet(F, a, T.map((t, i) => sfkB(a, t, W[i], { wt: 9, str: 1, el: 'storm', ranged: true, aeL: i })), { id: 'cloud', dir: F.rng() < 0.5 ? 1 : -1 }); }
function aelRollPlan(F, a) { const T = jgBeat(F, a, AEL_BT.aelRoll); aelSet(F, a, rfeAll(F, a, T, { wt: 13, str: 1.22, big: true, el: 'storm', aeL: 0 }), { id: 'roll' }); }
function aelShedPlan(F, a) { const T = jgBeat(F, a, AEL_BT.aelShed), g = sfkOne(a); aelSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: 10 + i, str: 1, big: i > 0, el: 'storm', ranged: true, aeL: i })), { id: 'shed' }); }
// under all of you first, then two that stop under somebody, then three, and then all of it at once
function aelMilePlan(F, a) {
  const T = AEL_ULT.T, U = h => aelMileAt(h.x).U, B = arFrom(F, true), E = B.map((h, i) => sfkB(a, T[0] + aelMileT(U(B[0]), U(h)), h, { wt: 9, str: 0.8, el: 'storm', ranged: true, aeL: i })), W = aelWho(F, a, 5), L = E.concat(W.map((h, i) => sfkB(a, T[3 + i], h, { wt: 9, str: 0.8, el: 'storm', ranged: true, aeL: 3 + i }))); aelSet(F, a, L.concat(rfeAll(F, a, T[8], { wt: 18, str: 1.22, el: 'storm', aeZ: true })), { id: 'mile', dir: -1, n: E.length });
}
const aelBare = (name, end, id) => ({ name, who: 'arEel', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { a.sf = { P: [[0, a.actor.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, ae: { id, T: [], who: [], dir: 1, up: !!a.actor.aelUp } }; }, lead: [], blows: [], tail: [], end });
const aelM = (name, plan, o) => Object.assign({ name, who: 'arEel', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
// ---------------------------------------------------------------- a piece of the light that's been blocked: back the way it came, and the eel gets it
const AEL_HOME = 0.55;
function aelHome(F, u, a, b) {
  const h = b.tgt || a.target; if (!h || b.def.aeL == null) return; fightEmit(F, 'aelBack', { unit: u, i: b.def.aeL, at: b.L, d: AEL_HOME, from: h, id: a.id });
  se5Due(F, F.t + AEL_HOME, () => { if (u.down || F.over) return; const dmg = Math.max(1, Math.round(fightDamage(h, u, { str: 0.62, wt: 6 }, { kind: 'attack' }, 1, F.K))), hp0 = u.hp; fightHurt(F, u, dmg); F.stats.dealt += Math.max(0, hp0 - u.hp); fightEmit(F, 'aelHit', { unit: u, dmg, from: h }); arFell(F, u); });
}
{
  const load = () => {
    Object.assign(MOVES, {
      aelFirst: aelBare('All of It', AEL_ONE.end, 'first'), aelBreak: aelBare('THE ROCK BREAKS', AEL_HALF.end, 'break'),
      aelLoops: aelM('Loops', aelLoopsPlan, Object.assign({}, RFE_ROW, { end: 1.6 })), aelHead: aelM('Head Down', aelHeadPlan, { end: 1.8 }), aelTight: aelM('Pulled Tight', aelTightPlan, { end: 1.6 }), aelSails: aelM('Sails', aelSailsPlan, Object.assign({}, RFE_ROW, { end: 1.6 })),
      aelWire: aelM('Live Wire', aelWirePlan, { spread: 'row', end: 1.5 }), aelBoth: aelM('Both Ends', aelBothPlan, { end: 1.5 }), aelCloud: aelM('Through the Cloud', aelCloudPlan, Object.assign({}, RFE_ROW, { end: 1.8 })), aelRoll: aelM('Rolled Over', aelRollPlan, { spread: 'row', end: 1.7 }), aelShed: aelM('Shed', aelShedPlan, { end: 1.8 }),
      aelMile: aelM('THE WHOLE LENGTH OF IT', aelMilePlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: AEL_ULT.end, holdPc: true })),
    });
    const ROCK = u => [['aelLoops', 3], ['aelHead', 2.4], ['aelTight', 2.4], ['aelSails', 2.6]], BACK = u => [['aelWire', 2.8], ['aelBoth', 2.2], ['aelCloud', 2.8], ['aelRoll', sfkAgo(u, 'aelRoll') > 2 ? 2 : 0], ['aelShed', 2.4]];
    arEnemy('arEel', {
      name: 'The Cloud Eel', hp: 92000, str: 96, spd: 36, pace: [1, 1, 1.85, 2.8], def: 22, res: 26, stagger: 96, weak: ['frost'], resist: ['storm', 'water'], row: true, x: AEL_X, y: 0, half: 'aelBreak', big: 'aelMile', late: ['aelWire', 'aelBoth', 'aelCloud', 'aelRoll', 'aelShed', 'aelMile'],
      moves: ['aelLoops', 'aelHead', 'aelTight', 'aelSails', 'aelWire', 'aelBoth', 'aelCloud', 'aelRoll', 'aelShed', 'aelMile'], drill: ['aelLoops', 'aelHead', 'aelTight', 'aelSails', 'aelWire', 'aelBoth', 'aelCloud', 'aelRoll', 'aelShed', 'aelMile'],
      say: "Watch the light in its body. It hits when the light gets to you, not when it lights up. Block a whole attack clean and it goes stiff.",
      ai: (F, u) => { const m = u.mem; if (!m.aeMet) { m.aeMet = true; if (!u.arHalf) return sfkSay(u, 'aelFirst'); } if (u.arHalf && !m.aeUp) { m.aeUp = true; return sfkSay(u, 'aelWire'); } return sfkPick(F, u, (u.aelUp ? BACK : ROCK)(u)); },
      set: (F, u) => { u.mem.aeMet = true; }, setHalf: (F, u, quick) => { if (quick) { u.aelUp = true; fightEmit(F, 'aelPlace', { unit: u, up: true, quick: true }); } },
      hit: (F, u, a, b) => { if (arBlock(b)) aelHome(F, u, a, b); },
      end: (F, u, a, n) => { if (!/^ael/.test(a.id)) return; if (a.id === 'aelBreak') u.aelUp = true; if (u.broken) return; if (n.all) arOpen(F, u, 'stiff'); },
    });
    arFights('arEel', 'areel');
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
