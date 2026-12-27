'use strict';
// THE BLACK PEACOCK (docs/plan/88-arena-salt-glass-last.md 5.5, Glass, the last round): moves, rule and mind (data and engine only). Body: ar-peacock.js, its tail in the first half and what it does with it: ar-peacock-fx.js, the fan, the big move and after it: ar-peacock-up.js, tells and shapes: ar-peacock-hooks.js, portrait: ar-peacock-face.js. The place and the fan's three sheets: js/fields-arena-glass.js. Names start with pck.
//
// THE RULE: EVERY EYE THAT OPENS IS ONE HIT, AND IT LANDS 1.9 SECONDS LATER (PCK_SEE). Beak, foot, tail or beam, it's always the same wait. The eyes open in the order the hits come, with the same gaps between them, and each looks at whoever it's for.
//  - Block a hit clean and its eye shuts for good (a dodge is just as safe, but the eye stays open). Every PCK_TEN of them a whole part of the tail goes dead and drops off, and then it's open (arOpen).
//  - An eye that isn't lit blue never means anything. No blue eye ever opens without a hit.
//
//   pckFirst  Look            one eye, and the beak goes into the glass next to somebody. Nobody's hurt
//   pckBeak   Beak            its neck folds back, and goes
//   pckSpurs  Spurs           up in the air, one leg and then the other
//   pckTail   Long Tail       it turns its back, and the whole tail comes round over the glass
//   pckPlume  Two Feathers    two long feathers in the glass, with an eye on each
//   pckStare  Stare           four eyes, and all of them on the same one of you (after the big move it does this with the fan)
//   pckFan    THE FAN         the half
//   pckWhole  The Whole Fan   five eyes anywhere in it
//   pckBelow  From Below      the eyes in the reflection, and up through the floor. (Gone once the glass is broken)
//   pckEdges  From Both Edges the last one on the left, and the last one on the right
//   pckMid    The Middle One  the biggest of them, by itself. Once that's shut for good it's never seen again
//   pckEvery  EVERY EYE       its big move
//
// a.sf.st says what the pictures need to know: { id, Q: [{ at: when its eye opens, T: when it hits, who, e: which eye }], T, who }. Its clock is the attack's own (arS)
//   e in the first half: 0 .. 13, a place on the tail as it's dragged along (PCK_NEAR, PCK_HALFWAY, PCK_TIP) · 'f0' 'f1' the two feathers · in the second half 0 .. 99, an eye of the fan (pckFanAt in the field's file says where), 100 the middle one, and m: 1 its reflection
// u.pckN how many are shut for good · u.pckX { e: true } which · u.pckP the parts of the fan that are gone (0 left .. 9 right) · u.pckL how many of them it lost while it was still dragging its tail · u.pckUp the fan's up · u.pckSea the glass is broken
const PCK_SEE = 1.9, PCK_TEN = 14, PCK_X = 452, PCK_FAR = [398, 230];
const PCK_BT = {
  pckBeak: [2.2, 2.6, 2.35], pckSpurs: [[2.2, 2.7], [2.2, 3.05], [2.5, 2.95]], pckTail: [[2.2, 2.7, 3.5], [2.2, 3.05, 3.55], [2.45, 3.2, 3.7]], pckPlume: [[2.8, 3.7], [2.8, 3.35], [3.05, 3.75]], pckStare: [[2.3, 2.8, 3.25, 4.05], [2.3, 2.75, 3.55, 4.0], [2.3, 3.05, 3.5, 3.95]],
  pckWhole: [[2.3, 2.8, 3.5, 4.3, 4.8], [2.3, 3.1, 3.6, 4.1, 4.9], [2.3, 2.8, 3.3, 4.2, 4.7]], pckBelow: [[2.3, 2.9, 3.7], [2.3, 3.2, 3.7], [2.3, 2.8, 3.7]], pckEdges: [[2.4, 3.1], [2.4, 2.9], [2.4, 3.4]], pckMid: [2.4, 2.7, 2.2],
};
// the first thing it does: at: the eye opens, T: the beak's in the glass, out: and out of it again, end
const PCK_ONE = { at: 1.0, T: 2.9, out: 3.35, end: 4.5 };
// THE FAN. turn: its back to you, step: the first of four steps (each PCK_HALF.d long), dark: the light under the sea goes out, rain: the rattling, rise: the fan goes up, wide: all the way, blink: gray eyes, from the middle outward (not one of them lights), end
const PCK_HALF = { turn: 0.35, step: 0.95, d: 0.52, dark: 2.7, rain: 3.35, rise: 4.75, wide: 5.55, blink: 6.0, end: 8.0 };
// EVERY EYE. fold: the fan comes down, rows: each row goes up behind it as it walks across, T, shut: it starts to close, feather by feather, one: there's a single one left, last, crack: the glass goes (from the last hit on), up: it opens what it's still got, end (from the last hit)
const PCK_ULT = { fold: 0.3, rows: [1.15, 2.35, 3.55], T: [5.4, 5.95, 7.1, 7.9, 9.0, 9.5, 10.3], shut: 10.75, one: 12.2, last: 14.5, crack: 0.12, up: 2.7, end: 4.6 };
// which eyes of the fan can fire: the ones the turn order, its bar and your plates never cover. By how high up they are, and which ones are far enough down in the reflection. (js/fields-arena-glass.js makes the same hundred: lab test peacock/ids.js)
const PCK_ROWS = [[0, 1, 4, 5, 7, 8, 9, 11, 14, 18, 30, 36, 85, 86, 93, 94, 96, 98], [10, 12, 13, 15, 19, 20, 21, 32, 34, 35, 46, 47, 64, 75, 84, 87, 91, 92], [16, 17, 22, 31, 33, 41, 43, 49, 53]], PCK_TOPR = [84, 75, 87, 91, 64], PCK_LOW = [14, 30, 36, 85, 86, 94, 18, 93], PCK_DOWN = [30, 35, 36, 46, 47, 56, 64, 75, 84, 85, 86, 87, 91, 92, 93, 94], PCK_FL = [12, 17, 10, 16, 4, 0, 7, 1], PCK_FR = [91, 96, 92, 93, 98, 87];
const PCK_CAN = PCK_ROWS[0].concat(PCK_ROWS[1], PCK_ROWS[2]), PCK_MIDE = 100, PCK_GOES = [3, 8, 1, 6, 9, 4, 0, 7, 2, 5];
// places on the tail while it drags it: by its feet, half way, at the end of it
const PCK_NEAR = [0, 1, 2, 3, 4], PCK_HALFWAY = [5, 6, 7, 8, 9], PCK_TIP = [10, 11, 12, 13], PCK_TRAIN = 14;
const pckIs = u => !!u && u.kind === 'arPeacock', pckOf = F => F && F.units.find(pckIs), pckPart = e => (e < 100 ? Math.floor(e / 10) : -1);
const pckLeft = u => PCK_TEN - ((u.pckN || 0) % PCK_TEN);
// the ones out of L that can still open
const pckAlive = (u, L) => L.filter(e => !u.pckX[e] && !(u.pckUp && u.pckP.includes(pckPart(e))));
// n of them out of L, no two next to each other as long as that works. more: where to look if there aren't enough left
function pckTake(F, u, L, n, used = [], more) {
  const out = []; for (let i = 0; i < n; i++) {
    let Q = pckAlive(u, L).filter(e => !used.includes(e) && !out.includes(e)); if (!Q.length && more) Q = pckAlive(u, more).filter(e => !used.includes(e) && !out.includes(e)); if (!Q.length) Q = (more || L).filter(e => !used.includes(e) && !out.includes(e) && !(u.pckUp && u.pckP.includes(pckPart(e)))); if (!Q.length) Q = L.slice();
    const near = e => out.concat(used).some(o => typeof o === 'number' && Math.abs(o - e) < (u.pckUp ? 6 : 1)), R = Q.filter(e => !near(e)), B = R.length ? R : Q; out.push(B[Math.floor(F.rng() * B.length)]);
  } return out;
}
// one for each of W. A beam mustn't go through somebody who's standing behind the one it's for (and mustn't come from straight above), so it's one from where it doesn't, as long as there is one
const pckClear = (F, e, g) => { if (typeof pckFanAt !== 'function' || !g) return true; const E = pckFanAt(e), x = g.x - E.x, y = g.y - 21 - E.y, L = Math.hypot(x, y) || 1; if (Math.abs(x) < 0.75 * Math.abs(y)) return false; return !F.living('hero').some(h => { if (h === g || h.y > g.y - 4) return false; const f = clamp(((h.x - E.x) * x + (h.y - 20 - E.y) * y) / (L * L), 0, 1); return Math.hypot(E.x + x * f - h.x, E.y + y * f - h.y + 20) < 23; }); };
function pckPick(F, u, L, W, used = [], more = L) { const out = []; for (const g of W) { const no = used.concat(out), ok = M => pckAlive(u, M).filter(e => !no.includes(e) && pckClear(F, e, g)), A = ok(L), B = A.length ? A : ok(more); out.push(pckTake(F, u, B.length ? B : L, 1, no, more)[0]); } return out; }
// ---------------------------------------------------------------- the plans
const pckSet = (F, a, L, Q, st, o) => { L = L.filter(Boolean); const u = a.actor; sfkSet(F, a, [[0.4, 'idle', 0.3]], L, Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ Q, T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt), up: !!u.pckUp, sea: !!u.pckSea, off: 0 }, st) }, o)); if (u.pckUp ? st.id !== 'below' : (a.id === 'pckBeak' || a.id === 'pckSpurs') && L[0] && L[0].tgt && L[0].tgt.y < 260) a.move = Object.assign({}, a.move, { cardX: 256 }); };          // (cardX: where its name starts, see arCard further down)
const pckQ = (T, who, e, o) => Object.assign({ at: T - PCK_SEE, T, who, e }, o), pckHit = (a, q, i, o) => sfkB(a, q.T, q.who, Object.assign({ wt: 10, str: 1, ranged: true, pcI: i, pcE: q.e }, o)), PCK_BEAM = { el: 'light' };
// two different ones of you, as long as there are two
const pckTwo = (F, W, i, j) => { if (W[i] !== W[j]) return; const o = arLine(F).filter(h => h !== W[i]); if (o.length) W[j] = o[Math.floor(F.rng() * o.length)]; };
function pckBeakPlan(F, a) { const u = a.actor, T = jgBeat(F, a, PCK_BT.pckBeak), q = pckQ(T, sfkOne(a), pckTake(F, u, PCK_HALFWAY, 1, [], PCK_NEAR.concat(PCK_TIP))[0]); pckSet(F, a, [pckHit(a, q, 0, { wt: 14, str: 1.155, big: true })], [q], { id: 'beak' }); }
function pckSpursPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, PCK_BT.pckSpurs), g = sfkOne(a), A = pckAlive(u, PCK_NEAR.concat(PCK_HALFWAY, PCK_TIP)), P = A.filter(e => A.includes(e + 1)), e0 = P.length ? P[Math.floor(F.rng() * P.length)] : null, E = e0 != null ? [e0, e0 + 1] : pckTake(F, u, PCK_NEAR, 2, [], PCK_HALFWAY.concat(PCK_TIP));
  const Q = T.map((t, i) => pckQ(t, g, E[i])); pckSet(F, a, Q.map((q, i) => pckHit(a, q, i, { wt: 11 + i, str: 1, big: i > 0 })), Q, { id: 'spurs' });
}
// (it comes round from the front, so whoever's nearest to us gets it first)
function pckTailPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, PCK_BT.pckTail), E = []; for (const L of [PCK_NEAR, PCK_HALFWAY, PCK_TIP]) E.push(pckTake(F, u, L, 1, E, PCK_HALFWAY.concat(PCK_NEAR, PCK_TIP))[0]);
  const L = arLine(F).sort((p, q) => q.y - p.y).map((h, i) => sfkB(a, T[Math.min(i, T.length - 1)], h, { wt: 12, str: 1, big: i > 1, ranged: true, pcI: i, pcE: E[i] })), Q = L.map((b, i) => pckQ(b.L - a.t0, b.tgt, E[i])); pckSet(F, a, L, Q, { id: 'tail' });
}
function pckPlumePlan(F, a) { const u = a.actor, T = jgBeat(F, a, PCK_BT.pckPlume), W = jgWho(F, a, 2); pckTwo(F, W, 0, 1); const S = pckTake(F, u, PCK_TIP.concat(PCK_HALFWAY), 2, [], PCK_NEAR), Q = T.map((t, i) => pckQ(t, W[i], 'f' + i)); pckSet(F, a, Q.map((q, i) => pckHit(a, q, i, Object.assign({ wt: 10, str: 1, big: i > 0 }, PCK_BEAM))), Q, { id: 'plume', from: S }); }
function pckStarePlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, PCK_BT.pckStare), g = sfkOne(a), E = u.pckUp ? pckPick(F, u, PCK_CAN, [g, g, g, g]) : pckTake(F, u, PCK_TIP.concat(PCK_HALFWAY, PCK_NEAR), 4), Q = T.map((t, i) => pckQ(t, g, E[i])); pckSet(F, a, Q.map((q, i) => pckHit(a, q, i, Object.assign({ wt: 9, str: 0.79, big: i > 2 }, PCK_BEAM))), Q, { id: 'stare' });
}
// ---------------------------------------------------------------- once the fan's up it's all beams
// (the same one of you never gets two in a row less than half a second apart)
const pckWho = (F, a, T) => { const W = jgWho(F, a, T.length); for (let i = 1; i < T.length; i++) if (T[i] - T[i - 1] < 0.55) pckTwo(F, W, i - 1, i); return W; };
function pckWholePlan(F, a) { const u = a.actor, T = jgBeat(F, a, PCK_BT.pckWhole), W = pckWho(F, a, T), E = pckPick(F, u, PCK_CAN, W), Q = T.map((t, i) => pckQ(t, W[i], E[i])); pckSet(F, a, Q.map((q, i) => pckHit(a, q, i, Object.assign({ wt: 9, str: 0.79, big: i > 3 }, PCK_BEAM))), Q, { id: 'whole' }); }
function pckBelowPlan(F, a) { const u = a.actor, T = jgBeat(F, a, PCK_BT.pckBelow), W = pckWho(F, a, T), E = pckTake(F, u, PCK_DOWN, 3, [], PCK_CAN), Q = T.map((t, i) => pckQ(t, W[i], E[i], { m: 1 })); pckSet(F, a, Q.map((q, i) => pckHit(a, q, i, Object.assign({ wt: 10, str: 1, big: i > 1 }, PCK_BEAM))), Q, { id: 'below' }); }
function pckEdgesPlan(F, a) {
  const u = a.actor, T = jgBeat(F, a, PCK_BT.pckEdges), W = jgWho(F, a, 2), far = (L, all) => { const A = pckAlive(u, L); if (A.length) return A[Math.floor(F.rng() * Math.min(3, A.length))]; const B = pckAlive(u, all); return B.length ? B[0] : L[0]; }; pckTwo(F, W, 0, 1); const e0 = far(PCK_FL, PCK_CAN.slice().sort((p, q) => p - q)), e1 = far(PCK_FR, PCK_CAN.slice().sort((p, q) => q - p));
  const Q = T.map((t, i) => pckQ(t, W[i], i ? e1 : e0)); pckSet(F, a, Q.map((q, i) => pckHit(a, q, i, Object.assign({ wt: 13, str: 1, big: true }, PCK_BEAM))), Q, { id: 'edges' });
}
function pckMidPlan(F, a) { const T = jgBeat(F, a, PCK_BT.pckMid), q = pckQ(T, sfkOne(a), PCK_MIDE); pckSet(F, a, [pckHit(a, q, 0, Object.assign({ wt: 16, str: 1.155, big: true }, PCK_BEAM))], [q], { id: 'mid' }); }
// the bottom row, the middle row, the top row, and then the one that's left. (That one's in the reflection)
function pckEveryPlan(F, a) {
  const u = a.actor, U = PCK_ULT, W = jgWho(F, a, 7); for (const [i, j] of [[0, 1], [2, 3], [4, 5], [5, 6]]) pckTwo(F, W, i, j); const E = pckPick(F, u, PCK_LOW, W.slice(0, 2), [], PCK_ROWS[0]); [[PCK_ROWS[1], 2, 4], [PCK_ROWS[2], 4, 5], [PCK_TOPR, 5, 6], [PCK_ROWS[2], 6, 7]].forEach(([L, i, j]) => E.push(...pckPick(F, u, L, W.slice(i, j), E, PCK_CAN)));
  const Q = U.T.map((t, i) => pckQ(t, W[i], E[i])), n = u.pckP.length; pckSet(F, a, Q.map((q, i) => pckHit(a, q, i, Object.assign({ wt: 9, str: 0.75 }, PCK_BEAM))).concat(rfeAll(F, a, U.last, { wt: 18, str: 1.19 * (1 - 0.1 * Math.min(8, n)), big: true, el: 'light', pcZ: true, pcI: 7 })), Q.concat(pckQ(U.last, null, PCK_MIDE, { m: 1 })), { id: 'every', gone: n });
}
const pckBare = (name, end, id, Q) => ({ name, who: 'arPeacock', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, T: [], who: [], up: !!u.pckUp, Q: Q ? Q(F, u) : [] } }; }, lead: [], blows: [], tail: [], end });
const pckM = (name, plan, o) => Object.assign({ name, who: 'arPeacock', ranged: true, delay: 0.9, camTall: 270, holdPc: true, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
// ---------------------------------------------------------------- an eye shuts for good, and every ten of them
function pckShutEye(F, u, a, b) {
  const e = b.def.pcE; if (e == null || u.pckX[e]) return; let k = e; if (typeof e === 'string') { k = (a.sf.st.from || [])[+e[1]]; if (k == null || u.pckX[k]) k = 'x' + (u.pckN || 0); } u.pckX[k] = true; u.pckN = (u.pckN || 0) + 1; if (u.pckN % PCK_TEN === 0) u.pckOwe = true; fightEmit(F, 'pckShut', { unit: u, i: b.def.pcI, e, n: u.pckN, left: pckLeft(u), at: b.L });
}
// (it can only be opened again two turns later. If it lost ten that fast, the part hangs on till then)
function pckDrop(F, u) {
  if (!u.pckOwe || !arCan(u) || u.broken) return; u.pckOwe = false; let p;
  if (!u.pckUp) { u.pckL = (u.pckL || 0) + 1; p = PCK_GOES[u.pckP.length]; u.pckX = {}; } else { const n = q => Object.keys(u.pckX).filter(e => +e < 100 && pckPart(+e) === q).length, left = PCK_GOES.filter(q => !u.pckP.includes(q)); p = left.reduce((m, q) => (n(q) > n(m) ? q : m), left[0]); }
  u.pckP.push(p); fightEmit(F, 'pckDrop', { unit: u, p, k: u.pckP.length, up: !!u.pckUp }); arOpen(F, u, 'drop');
}
// the fan's up: what it lost on the way is missing from it, and the ones that were shut are somewhere it doesn't need them
function pckOpenUp(F, u, quick) {
  if (u.pckUp) return; const n = Math.min(9, Object.keys(u.pckX).length); u.pckUp = true; u.pckX = {}; const L = []; for (let e = 0; e < 100; e++) if (!PCK_CAN.includes(e) && !u.pckP.includes(pckPart(e))) L.push(e); for (let i = 0; i < n && L.length; i++) u.pckX[L.splice(Math.floor(F.rng() * L.length), 1)[0]] = true; [u.x, u.y] = [PCK_FAR[0], PCK_FAR[1]]; fightEmit(F, 'pckPlace', { unit: u, up: true, quick: !!quick });
}
// ---------------------------------------------------------------- its mind: one eye, then two, before it ever opens three
function pckNext(F, u) {
  const m = u.mem; if (!u.pckUp) { m.pcN = (m.pcN || 0) + 1; if (m.pcN === 1) return sfkSay(u, 'pckFirst'); if (m.pcN === 2) return sfkSay(u, 'pckSpurs'); return sfkPick(F, u, [['pckBeak', 2.1], ['pckSpurs', 2.6], ['pckTail', 2.8], ['pckPlume', 2.6], ['pckStare', 2.5]]); }
  if (!m.pcUp) { m.pcUp = true; return sfkSay(u, 'pckEdges'); } const mid = !u.pckX[PCK_MIDE]; return sfkPick(F, u, [['pckWhole', 3], ['pckBelow', u.pckSea ? 0 : 2.6], ['pckEdges', 2.6], ['pckMid', mid ? 2.2 : 0], ['pckStare', u.pckSea || !mid ? 2.2 : 0]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      pckFirst: pckBare('Look', PCK_ONE.end, 'first', () => [{ at: PCK_ONE.at, T: PCK_ONE.T, who: null, e: 6 }]), pckFan: pckBare('THE FAN', PCK_HALF.end, 'fan'),
      pckBeak: pckM('Beak', pckBeakPlan), pckSpurs: pckM('Spurs', pckSpursPlan, { end: 1.5 }), pckTail: pckM('Long Tail', pckTailPlan, { spread: 'row', end: 1.6 }), pckPlume: pckM('Two Feathers', pckPlumePlan, Object.assign({}, RFE_ROW, { end: 1.5 })), pckStare: pckM('Stare', pckStarePlan, { end: 1.5 }),
      pckWhole: pckM('The Whole Fan', pckWholePlan, RFE_ROW), pckBelow: pckM('From Below', pckBelowPlan, RFE_ROW), pckEdges: pckM('From Both Edges', pckEdgesPlan, RFE_ROW), pckMid: pckM('The Middle One', pckMidPlan), pckEvery: pckM('EVERY EYE', pckEveryPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: PCK_ULT.end, holdPc: true })),
    });
    const ALL = ['pckBeak', 'pckSpurs', 'pckTail', 'pckPlume', 'pckStare', 'pckWhole', 'pckBelow', 'pckEdges', 'pckMid', 'pckEvery'];
    arEnemy('arPeacock', {
      name: 'The Black Peacock', hp: 128000, str: 159, spd: 62, pace: [1, 1, 1.85, 2.8], def: 24, res: 24, stagger: 100, weak: ['fire'], resist: ['frost', 'light'], x: PCK_X, half: 'pckFan', big: 'pckEvery', bigAt: 0.2, late: ['pckWhole', 'pckBelow', 'pckEdges', 'pckMid', 'pckEvery'],
      moves: ALL, drill: ALL, say: 'Every blue eye that opens is one hit, and the hit always comes the same time after the eye opens. Block one clean and that eye never opens again. Shut ' + PCK_TEN + ' of them and part of its tail drops off.',
      ai: pckNext, set: (F, u) => { u.mem.pcN = 2; u.mem.pcUp = true; }, setHalf: (F, u, quick) => { if (quick) pckOpenUp(F, u, true); },
      start: (F, u) => { if (!u.pckX) { u.pckX = {}; u.pckP = []; } },
      hit: (F, u, a, b) => { if (arBlock(b)) pckShutEye(F, u, a, b); },
      end: (F, u, a) => { if (!/^pck/.test(a.id)) return; if (a.id === 'pckFan') pckOpenUp(F, u); if (a.id === 'pckEvery') { u.pckSea = true; fightEmit(F, 'pckPlace', { unit: u, up: true, sea: true }); } pckDrop(F, u); },
      stat: (F, u, add) => add('pckEyes', pckLeft(u)),
    });
    // an attack's name stands where nothing's going on: over the middle in the first half, and right of Simon's feet once there are eyes up there (From Below has its eyes there, so its name's on the left)
    const back = a => (a.id === 'pckBeak' || a.id === 'pckSpurs') && a.blows && a.blows[0] && a.blows[0].tgt && a.blows[0].tgt.y < 260, now = () => { const F = typeof View !== 'undefined' && View.F, a = F && F.act; return a && a.actor && pckIs(a.actor) ? a : null; };
    Object.defineProperty(KITS.arPeacock, 'arCard', { configurable: true, enumerable: false, get() { const a = now(); return a && !a.actor.pckUp && a.id !== 'pckFan' && !back(a) ? undefined : 'low'; } });
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments), u = pckOf(F); if (u) { u.pckX = {}; u.pckP = []; u.pckN = 0; } return F; };
    arFights('arPeacock', 'arglass');
    sfkGloss([{ id: 'pckEyes', name: 'Eyes to Go', icon: 'pckEyes', short: 'Shut this many more of its eyes and part of its tail drops off.', full: 'Every blue eye that opens on its tail is one hit. Block that hit clean and the eye shuts for good. A dodge keeps you safe, but the eye stays open. Each time you have shut ' + PCK_TEN + ' of them, part of its tail drops off, and it takes 50% more damage from everything until its next turn.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
