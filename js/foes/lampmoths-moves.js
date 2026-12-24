'use strict';
// THE LAMP MOTHS (area 5 act 3, plan 77 number 18): their moves, their rule, their mind (data and engine only). Drawn in lampmoths.js, effects in lampmoths-fx.js. Names start with lmo.
//
// Seven of them, as big as cloaks, and a bit of light they got from somewhere. Stood on each other's shoulders they make a very convincing person with a lantern.
//
// THE RULE: WHOEVER'S IN THE LIGHT (js/foes/beam-moves.js). They go to it. u.lmoTo is the id of whoever had the lit turn last, -1 for nobody.
//  - If that's one of you, all seven go for that one next (Settle, 5). Out of the light it's only two of them.
//  - If it's a friend of theirs, they go for the friend.
//  - If it's them, they spend their next turn going round and round and into each other.
//  - With the Horn Blower: wherever his horn was pointing, that's where they all go, straight away (u.lmoBlow, from js/foes/hornblower-moves.js).
//
//   lmoSettle  Settle           all seven, one by one, on whoever had the light (5). Nobody had it: 2
//   lmoDust    Dust             a wall of wings, a beat or two, and it comes at all of you. Blind for a turn unless it's blocked clean
//   lmoDark    Eclipse          they cover the lens. Then three pairs of eyes, coming down (3, wild)
//   lmoCloak   The Cloak        a person with a lantern comes over to see you, and opens their cloak (1)
//   lmoBlown   Blown Off Course (with the Horn Blower)
//   lmoRound   Round and Round  they had the light themselves (bare)
//   lmoMob     Wrong One         a friend had it (bare)
const LMO_N = 7, LMO_MOB = 0.09, LMO_PUSH = 0.4, lmoIs = u => !!u && u.kind === 'lampmoths';
const LMO_BT = { lmoSettle: [[0.42, 0.42, 0.34, 0.86], [0.34, 0.64, 0.34, 0.7], [0.66, 0.34, 0.34, 0.54], [0.3, 0.3, 0.9, 0.46]], lmoTwo: [0.5, 0.84, 0.34, 0.66], lmoDust: [[0.46, 0.46], [0.36, 0.36, 0.36], [0.62], [0.56, 0.32]], lmoDark: [[0.5, 0.56], [0.34, 0.9], [0.84, 0.36], [0.62, 0.42]], lmoCloak: [1, 0, 2, 1], lmoBlown: [[0.42, 0.44], [0.36, 0.7], [0.66, 0.38]] };
// who they're going to, if there's anybody to go to
const lmoWho = (F, u) => (u.lmoTo == null || u.lmoTo < 0 ? null : F.units.find(q => q.id === u.lmoTo && !q.down && !q.off) || null);
function lmoEnds(F, a, end) { a.move = Object.assign({}, a.move, { end }); se5Due(F, a.t0 + 0.02, () => { a.endT = a.t0 + end; }); }
function lmoSettlePlan(F, a) {
  const u = a.actor, w = lmoWho(F, u), lit = !!w && w.side === 'hero', g = lit ? w : sfkOne(a), L = []; let t = lit ? 1.96 : 1.42; if (lit) { a.want = g; a.target = g; }
  if (lit) { const G = jgBeat(F, a, LMO_BT.lmoSettle); for (let i = 0; i < 5; i++) { L.push({ T: t, m: i < 4 ? [i] : [4, 5, 6] }); t += G[i] || 0; } } else { L.push({ T: t, m: [0] }, { T: t + jgBeat(F, a, LMO_BT.lmoTwo), m: [1] }); }
  const n = L.length, e = L[n - 1].T, M = L.flatMap(q => q.m), S = { st: { to: g.id, L, lit, go: 0.42, orb: lit ? 1.3 : 0.98, back: e + 0.42, end: e + 1.16 }, T: e, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.6, dur: 0.3 } }; S.hide = M.map((m, i) => ({ s: m, a: S.st.go + 0.06 * i, b: S.st.end + 0.03 * i }));
  sfkSet(F, a, [[0.2, 'gz', 0.14], [0.42, 'gzO', 0.12], [e, 'gz', 0.3]], L.map((q, i) => sfkB(a, q.T, g, lit ? { wt: i === n - 1 ? 8 : 4, str: i === n - 1 ? 0.44 : 0.24, big: i === n - 1, lmo: i === n - 1 ? 'shut' : 'land', ranged: true } : { wt: i ? 8 : 6, str: i ? 0.66 : 0.46, big: i > 0, lmo: 'land', ranged: true })), S);
  a.move = Object.assign({}, a.move, { tail: [[1.1, 'gz', 0], [1.4, 'idle', 0.24]], end: 1.44 });
}
function lmoDustPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, LMO_BT.lmoDust), H = F.living('hero'), K = [[0.2, 'gz', 0.14], [0.62, 'wl', 0.36]], bt = []; let t = 0.86; for (const g of G) { K.push([t - 0.12, 'wlA', 0.16, 'out'], [t, 'wlB', 0.07, 'in'], [t + 0.12, 'wl', 0.1]); bt.push(t); t += g; }
  t += 0.2; K.push([t - 0.1, 'wlC', 0.24, 'out'], [t, 'wlD', 0.07, 'in'], [t + 0.24, 'wlD', 0]); const fly = 0.42, T = t + fly;
  sfkSet(F, a, K, H.map(h => sfkB(a, T, h, { wt: 11, str: 0.8, big: true, crash: true, lmo: 'dust', ranged: true, inflict: { id: 'blind', n: 1 } })), { bt, t1: t, T, P: [[0.24, u.x, 0], [0.62, u.x - 14, 0], [t - 0.1, u.x + 2, 0], [t, u.x - 26, 0, 'in']], fl: [[0, 1]], home: { at: 0.5, dur: 0.6 } }); a.move = Object.assign({}, a.move, { tail: [[0.1, 'wl', 0.2], [0.4, 'wl', 0], [0.9, 'idle', 0.46]], end: 1.1 });
}
function lmoDarkPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, LMO_BT.lmoDark), who = towWild(F, a, 3), T = [2.62]; for (const g of G) T.push(T[T.length - 1] + g); const e = T[2], S = { dk: { go: 0.5, up: 1.24, off: 1.3, eye: 1.7, L: T.map((x, i) => ({ T: x, m: i, to: who[i].id })), back: e + 0.4, end: e + 1.2 }, T: e, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.6, dur: 0.3 } };
  S.hide = []; for (let i = 0; i < LMO_N; i++) S.hide.push({ s: i, a: 0.5 + 0.06 * i, b: S.dk.end + 0.04 * i }); sfkSet(F, a, [[0.24, 'gzO', 0.2], [0.5, 'gz', 0.14], [e, 'gz', 0]], T.map((x, i) => sfkB(a, x, who[i], { wt: i === 2 ? 8 : 6, str: i === 2 ? 0.7 : 0.52, big: i === 2, lmo: 'eyes', ranged: true })), S);
  a.move = Object.assign({}, a.move, { tail: [[1.3, 'gz', 0], [1.6, 'idle', 0.24]], end: 1.66 }); se5Due(F, a.t0 + S.dk.off, () => { if (!u.down && typeof bmOff === 'function') bmOff(F, bmRound(F)); });
}
function lmoCloakPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, LMO_BT.lmoCloak), X = g.x + 40, gy = sfkGy(a, g, 2), t0 = 0.96 + Math.max(0.7, (u.x - X - 26) / 165), K = [[0.2, 'gz', 0.14], [0.34, 'gzO', 0.1], [0.86, 'ck', 0.4], [t0, 'ck', 0]], P = [[0.8, u.x, 0], [t0, X + 26, gy, 'walk']]; let t = t0 + 0.2;
  for (let i = 0; i < n; i++) { K.push([t + 0.14, 'ckP', 0.14, 'out'], [t + 0.28, 'ck', 0.12]); P.push([t + 0.2, X + 24 - 4 * i, gy]); t += 0.36 - 0.06 * i; } const T = t + 0.56; K.push([T - 0.3, 'op', 0.22, 'out'], [T - 0.08, 'opB', 0.2], [T, 'cl', 0.075, 'in'], [T + 0.16, 'clB', 0.08], [T + 0.42, 'clB', 0]); P.push([T - 0.3, X + 24, gy], [T - 0.08, X + 27, gy], [T, X, gy, 'in'], [T + 0.4, X, gy], [T + 1.0, u.x, 0, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.08, big: true, lmo: 'cloak', reach: 40 })], { P, fl: [[0, 1]], T, t0, n, home: { at: 9, dur: 1 }, past: true }); a.move = Object.assign({}, a.move, { tail: [[0.42, 'clB', 0], [0.52, 'bu', 0.08, 'out'], [0.9, 'bu', 0], [1.24, 'idle', 0.3]], end: 1.3 });
}
// the horn's gone off, and away they go, all of them, over and over
function lmoBlownPlan(F, a) {
  const u = a.actor, H = (u.lmoBlow || []).map(id => F.units.find(q => q.id === id && !q.down && !q.off)).filter(Boolean), W = H.length ? H : [sfkOne(a)], G = jgBeat(F, a, LMO_BT.lmoBlown), who = W.length > 1 ? towWild(F, a, 3, foeWild(W.slice(), 3, F.rng)) : [W[0], W[0], W[0]], T = [1.0]; for (const g of G) T.push(T[T.length - 1] + g); const e = T[2], S = { bl: { go: 0.12, L: T.map((x, i) => ({ T: x, m: i, to: who[i].id })), back: e + 0.7, end: e + 1.4 }, T: e, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.6, dur: 0.3 }, hide: [] };
  a.want = who[0]; for (let i = 0; i < LMO_N; i++) S.hide.push({ s: i, a: 0.12 + 0.03 * i, b: S.bl.end + 0.05 * i }); sfkSet(F, a, [[0.1, 'gzO', 0.08], [0.3, 'gz', 0.1], [e, 'gz', 0]], T.map((x, i) => sfkB(a, x, who[i], { wt: i === 2 ? 7 : 5, str: i === 2 ? 0.46 : 0.34, big: i === 2, lmo: 'land', ranged: true })), S); a.move = Object.assign({}, a.move, { tail: [[1.5, 'gz', 0], [1.9, 'idle', 0.3]], end: 1.94 });
}
// it was theirs. Now they've each got a light in front of them and somebody in the way of it
function lmoRoundPlan(F, a) {
  const u = a.actor, B = [1.36, 1.78, 2.06]; a.sf = { rd: { B, down: 2.06, up: 2.9 }, P: [[0, u.x, 0], [1.3, u.x - 6, 0], [2.1, u.x + 4, 0], [2.9, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 1 }, hide: [{ s: 4, a: 1.36, b: 3.04 }, { s: 1, a: 1.78, b: 3.16 }, { s: 5, a: 2.06, b: 3.24 }] }; jgLead(a, [[0.2, 'gz', 0.14], [1.2, 'rnd', 0.9, 'in'], [2.06, 'rnd', 0], [2.2, 'bu', 0.1, 'out'], [2.6, 'gz', 0.3], [3.2, 'idle', 0.3]]); lmoEnds(F, a, 3.5);
}
function lmoMobPlan(F, a) {
  const u = a.actor, m = lmoWho(F, u) || u, L = [1.5, 1.72, 1.94, 2.16, 2.38], e = 2.7, S = { mb: { to: m.id, L, go: 0.42, orb: 1.3, e, back: 2.8, end: 3.5 }, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 9, dur: 1 }, hide: [] }; for (let i = 0; i < LMO_N; i++) S.hide.push({ s: i, a: 0.42 + 0.05 * i, b: 3.5 + 0.04 * i }); a.sf = S; jgLead(a, [[0.2, 'gz', 0.14], [0.42, 'gzO', 0.12], [2.8, 'gz', 0.2], [3.6, 'idle', 0.3]]); lmoEnds(F, a, 3.9);
  se5Due(F, a.t0 + e, () => { if (u.down || m.down || m === u) return; const d = Math.min(m.hp - 1, Math.max(1, Math.round(m.hpMax * LMO_MOB))); if (d > 0) { fightHurt(F, m, d); F.stats.dealt += d; } m.next += (100 / m.spd) * LMO_PUSH; fightEmit(F, 'lmoMobbed', { unit: m, by: u, dmg: Math.max(0, d) }); });
}
const lmoM = (name, prep, o) => Object.assign({ name, who: 'lampmoths', ranged: true, delay: 1, camTall: 112, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  lmoSettle: lmoM('Settle', lmoSettlePlan, {}), lmoDust: lmoM('Dust', lmoDustPlan, { spread: 'row', mix: true, all: true, delay: 1.1 }), lmoDark: lmoM('Eclipse', lmoDarkPlan, { spread: 'row', mix: true, wild: true }), lmoCloak: lmoM('The Cloak', lmoCloakPlan, { walks: true, noHop: () => true }),
  lmoBlown: lmoM('Blown Off Course', lmoBlownPlan, { spread: 'row', mix: true, wild: true, delay: 0.5 }), lmoRound: lmoM('Round and Round', lmoRoundPlan, { bare: true, blows: [], end: 3.5, delay: 0.9 }), lmoMob: lmoM('Wrong One', lmoMobPlan, { bare: true, blows: [], end: 3.9, delay: 0.9 }),
});
KITS.lampmoths = { name: 'Lamp Moths', art: 'lampmoths', hp: 1480, stats: { str: 74, mag: 30, def: 14, res: 20, spd: 35, eva: 0 }, stagger: 36, weak: ['fire'], resist: ['wind'], pickY: 60, moves: ['lmoSettle', 'lmoDust', 'lmoDark', 'lmoCloak', 'lmoBlown', 'lmoRound', 'lmoMob'],
  // the light's moved on from somebody: they saw that
  bmAfter: (F, e, who) => { e.lmoTo = who.id; fightEmit(F, 'lmoGo', { unit: e, to: who }); },
  ai: (F, u) => { const m = u.mem, w = lmoWho(F, u); if (u.lmoBlow && u.lmoBlow.length) return sfkSay(u, 'lmoBlown'); if (w) return sfkSay(u, w === u ? 'lmoRound' : w.side === 'hero' ? 'lmoSettle' : 'lmoMob'); if (!m.n) return sfkSay(u, 'lmoCloak');
    const on = typeof bmOn === 'function' && bmOn(F) && !(F.bm.dark > 0); return sfkPick(F, u, [['lmoSettle', 0.7], ['lmoDust', sfkAgo(u, 'lmoDust') > 2 ? 1 : 0], ['lmoDark', on && sfkAgo(u, 'lmoDark') > 2 ? 1 : 0], ['lmoCloak', 1.1]]); } };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (lmoIs(u)) { u.lmoTo = -1; u.lmoBlow = null; } return F; };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, u = a && a.actor, r = en0.apply(this, arguments); if (a && lmoIs(u)) { u.lmoTo = -1; u.lmoBlow = null; } return r; };
}
{ const load = () => {
  sfkFights('lampmoths', 'The Lamp Moths', { low: 0.3, x: 474 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['lampmoths' + e]) FIGHTS['lampmoths' + e].field = 'towerstair'; if (FIGHTS.lampmothsAct) FIGHTS.lampmothsLit = Object.assign({}, FIGHTS.lampmothsAct, { bmAt: 1 });
  SFK_STAT.push((F, u, add) => { if (lmoIs(u)) add('lmoLamp'); for (const e of F.units) if (lmoIs(e) && !e.down && e.lmoTo === u.id && !u.down) add('lmoMark'); });
  sfkGloss([
    { id: 'lmoLamp', name: 'After the Light', icon: 'lmoLamp', short: 'Their next move goes at whoever had a turn in the light last. It does not matter which side they are on.', full: 'When a turn in the light is over, all seven moths go for whoever had it. If it was one of you, that fighter takes 5 hits. If it was another enemy, the moths hurt that enemy and push its turn back. If the moths had the light themselves, they waste their next turn flying into each other. If nobody had it, only 2 moths attack.' },
    { id: 'lmoMark', name: 'Moths Coming', icon: 'lmoMark', short: 'This one had the light last. All seven moths go for them next.', full: 'The Lamp Moths go for whoever had a turn in the light last. One moth is already flying over their head. The other six follow on the moths\' next turn.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
