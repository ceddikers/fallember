'use strict';
// THE LONG SPEAR (area 6 act 2, common; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Its rules and moves: data and engine only, this runs in Node. Names of its own start with lgs.
//
// He has never taken a step. The spear goes as far as it needs to: the hit's where the point is, not where he is.
//
// THE RULE: IT'S STILL OUT THERE (u.lgsOut). After a move of his the whole length of it's lying on the beach until his next turn. The first hit on him while it's out does LGS_WEAK as much, and it comes rattling back.
//
//   lgsOne     Straight    one line. How long he holds it is never the same: the gold rings run just before it goes            1, heavy
//   lgsPast    Past You    along the side of your head, on by, round, and back at you from behind                              2
//   lgsUnder   Under       down into the sand by his own feet, and up between yours                                            2, wild
//   lgsThread  Thread      in and out down the row, like a needle                                                              3, one after another
//   lgsFar     AS FAR AS IT NEEDS TO   on his second or third turn. All the way round, and in from behind; and then all of it pulls tight  3, wild, and 1 on everybody
const LGS_WEAK = 1.5, LGS_LOW = 0.6, lgsIs = u => !!u && u.kind === 'longspear';
const LGS_BT = {
  // how long it's held
  lgsOne: [0.5, 0.9, 1.5],
  // how long it's held, and how long it takes to come round
  lgsPast: [[0.46, 0.76], [0.86, 1.02], [0.46, 1.34], [1.06, 0.66]],
  // from when it's in the sand, and from one to the other
  lgsUnder: [[0.6, 0.92], [1.0, 0.64], [0.78, 1.26]],
  // how long it's held, and what's between them
  lgsThread: [[0.5, 0.5, 0.5], [0.94, 0.4, 0.78], [0.66, 0.74, 0.4]],
  // between the three, from the last of them till his wrists turn, and from there till it's tight
  lgsFar: [[0.62, 0.84, 1.0, 1.12], [0.9, 0.56, 1.16, 0.94], [0.56, 0.56, 0.96, 1.34]],
};
const lgsB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 12, big: true, ranged: true }, def));
// what comes after the last hit is hung on the last hit
function lgsAfter(a, end) { if (!a.blows.length || !a.sf) return; const T = Math.max(...a.blows.map(b => b.L)) - a.t0, L = a.move.lead || [], A = L.filter(k => k[0] > T + 0.005).map(k => [k[0] - T, ...k.slice(1)]), z = L[L.length - 1]; if (z) a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= T + 0.005), tail: A.length ? A : [[0.3, z[1], 0]], end: end || a.move.end }); }
// if it's still out there it's pulled in before anything else. re: it's back in his hands
function lgsStart(F, a) { const u = a.actor, was = !!u.lgsOut, re = was ? 0.46 : 0.08; u.lgsOut = false; if (was) fightEmit(F, 'lgsBack', { unit: u, own: true }); return { was, re, K: was ? [[0.12, 'pl', 0.12], [re - 0.04, 'pl', 0]] : [] }; }
const lgsSf = (a, o) => Object.assign({ P: [[0, a.actor.x, 0]], fl: [[0, 1]], home: { at: 0.05, dur: 0.01 } }, o);
// STRAIGHT
function lgsOnePlan(F, a) {
  const g = sfkOne(a), w = jgBeat(F, a, LGS_BT.lgsOne), { was, re, K } = lgsStart(F, a), up = re + 0.36, T = up + w + 0.1;
  sfkSet(F, a, K.concat([[up, 'wS', 0.34], [T - 0.1, 'wS', 0], [T - 0.005, 'tS', 0.095, 'in'], [T + 0.34, 'tS', 0], [T + 0.8, 'ot', 0.42]]), [lgsB(a, T, g, { str: 1.72, wt: 18, lgs: 'one' })], lgsSf(a, { m: 'one', was, re, up, to: { x: g.x + 1, y: g.y - 23 }, W: [g], T: [T] })); lgsAfter(a, 1.05);
}
// PAST YOU. It cuts as it goes by. yk: he drags it round
function lgsPastPlan(F, a) {
  const g = sfkOne(a), B = jgBeat(F, a, LGS_BT.lgsPast), { was, re, K } = lgsStart(F, a), up = re + 0.36, T0 = up + B[0] + 0.1, T1 = T0 + B[1];
  sfkSet(F, a, K.concat([[up, 'wH', 0.34], [T0 - 0.1, 'wH', 0], [T0 - 0.005, 'tS', 0.095, 'in'], [T0 + 0.1, 'tS', 0], [T0 + 0.34, 'po', 0.22], [T1 - 0.2, 'po', 0], [T1 - 0.02, 'yk', 0.17, 'in'], [T1 + 0.36, 'yk', 0], [T1 + 0.84, 'ot', 0.44]]), [lgsB(a, T0, g, { str: 0.8, wt: 10, lgs: 'past' }), lgsB(a, T1, g, { str: 1.02, wt: 15, lgs: 'back' })], lgsSf(a, { m: 'past', was, re, up, to: { x: g.x + 2, y: g.y - 25 }, W: [g, g], T: [T0, T1] })); lgsAfter(a, 1.1);
}
// UNDER. dn: it's in the sand
function lgsUnderPlan(F, a) {
  const B = jgBeat(F, a, LGS_BT.lgsUnder), W = jgWho(F, a, 2), { was, re, K } = lgsStart(F, a), dn = re + 0.5, T0 = dn + B[0], T1 = T0 + B[1];
  sfkSet(F, a, K.concat([[re + 0.36, 'uW', 0.32], [dn, 'uT', 0.1, 'in'], [dn + 0.24, 'uP', 0.18], [T0 - 0.18, 'uP', 0], [T0 - 0.09, 'uQ', 0.09], [T0 - 0.005, 'uT', 0.08, 'in'], [T0 + 0.12, 'uT', 0], [T0 + 0.32, 'uP', 0.2], [T1 - 0.18, 'uP', 0], [T1 - 0.09, 'uQ', 0.09], [T1 - 0.005, 'uT', 0.08, 'in'], [T1 + 0.4, 'uT', 0], [T1 + 0.84, 'ou', 0.4]]), [lgsB(a, T0, W[0], { str: 0.86, wt: 13, lgs: 'under' }), lgsB(a, T1, W[1], { str: 0.92, wt: 14, lgs: 'under' })], lgsSf(a, { m: 'under', was, re, dn, W, T: [T0, T1] })); lgsAfter(a, 1.1);
}
// THREAD. It goes through them in the order they're standing. With one of you it's round you, and again
function lgsThreadPlan(F, a) {
  const B = jgBeat(F, a, LGS_BT.lgsThread), H = sfkRow(F).H.slice().sort((p, q) => p.y - q.y); if (F.rng() < 0.5) H.reverse(); const W = H.length > 2 ? H.slice(0, 3) : H.length > 1 ? [H[0], H[1], H[0]] : [H[0], H[0], H[0]], { was, re, K } = lgsStart(F, a), up = re + 0.42, T0 = up + B[0] + 0.1, T1 = T0 + B[1], T2 = T1 + B[2];
  sfkSet(F, a, K.concat([[up, 'wS', 0.4], [T0 - 0.1, 'wS', 0], [T0 - 0.005, 'tS', 0.095, 'in'], [T1 - 0.14, 'fR', 0.24], [T1 - 0.01, 'fL', 0.12, 'in'], [T2 - 0.14, 'fL', 0], [T2 - 0.01, 'fR', 0.12, 'in'], [T2 + 0.36, 'fR', 0], [T2 + 0.84, 'ot', 0.44]]), [T0, T1, T2].map((t, i) => lgsB(a, t, W[i], { str: [0.62, 0.62, 0.72][i], wt: 10 + i, lgs: 'thread' })), lgsSf(a, { m: 'thread', was, re, up, to: { x: W[0].x + 1, y: W[0].y - 23 }, W, T: [T0, T1, T2] })); lgsAfter(a, 1.1);
}
// AS FAR AS IT NEEDS TO. go: he lets it go. fl: you're going with it. fe: you're back, and so is it. T: from behind, from above, from below. wr: his wrists turn. TF: tight
function lgsFarPlan(F, a) {
  const B = jgBeat(F, a, LGS_BT.lgsFar), W = jgWho(F, a, 3), R = sfkRow(F), { was, re, K } = lgsStart(F, a), go = re + 1.08, fl = go + 0.86, fe = fl + 2.4, T0 = fe + 0.94, T1 = T0 + B[0], T2 = T1 + B[1], wr = T2 + B[2], TF = wr + B[3], out = TF + 1.7;
  for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((x, j) => j && W.indexOf(x) !== j); if (i >= 0) W[i] = h; }          // (nobody's left out)
  const D = (str, wt, i) => ({ str, wt, lgs: 'far', lgsI: i });
  sfkSet(F, a, K.concat([[re + 0.44, 'bA', 0.42], [go - 0.12, 'bB', 0.46], [go, 'bC', 0.11, 'in'], [go + 0.12, 'bC', 0], [go + 0.5, 'bP', 0.34], [fe + 0.2, 'bP', 0], [T0 - 0.02, 'fL', 0.3], [T1 - 0.02, 'wA', 0.26], [T2 - 0.02, 'fL', 0.26], [Math.max(T2 + 0.3, wr - 0.3), 'fL', 0], [wr - 0.02, 'wA', 0.28], [wr + 0.22, 'wr', 0.24], [TF - 0.12, 'wr', 0], [TF - 0.005, 'wP', 0.11, 'in'], [TF + 0.62, 'wP', 0], [TF + 1.1, 'pl', 0.4], [out - 0.1, 'ot', 0.4]]), [T0, T1, T2].map((t, i) => lgsB(a, t, W[i], D([0.5, 0.52, 0.56][i], 12 + i, i))).concat(rfeAll(F, a, TF, D(1, 24, 3))),
    lgsSf(a, { m: 'far', fin: true, was, re, go, flA: fl, flE: fe, W, T: [T0, T1, T2], TF, wr, out, H0: R.H.slice().sort((p, q) => p.y - q.y), R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } }));
  for (const b of a.blows) b.sfkFor = null; lgsAfter(a, out - TF + 0.3);
}
const lgsM = (name, plan, o) => Object.assign({ name, who: 'longspear', ranged: true, delay: 1, camTall: 118, prep: plan, lead: [], blows: [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], tail: [], end: 1.6, carryAll: true }, o), LGS_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  lgsOne: lgsM('Straight', lgsOnePlan), lgsPast: lgsM('Past You', lgsPastPlan), lgsUnder: lgsM('Under', lgsUnderPlan, LGS_ROW), lgsThread: lgsM('Thread', lgsThreadPlan, LGS_ROW),
  lgsFar: lgsM('AS FAR AS IT NEEDS TO', lgsFarPlan, Object.assign({ delay: 1.2, end: 2.6 }, LGS_ROW)),
});
KITS.longspear = { name: 'The Long Spear', art: 'longspear', hp: 1800, stats: { str: 74, mag: 30, def: 26, res: 16, spd: 36, eva: 0 }, stagger: 46, weak: ['fire'], resist: ['wind'], pickY: 58, moves: ['lgsOne', 'lgsPast', 'lgsUnder', 'lgsThread', 'lgsFar'],
  ai: (F, u) => { const m = u.mem, H = F.living('hero').length; if (!m.lgsA && (u.hp <= u.hpMax * LGS_LOW || m.n > 1 || (m.n === 1 && F.rng() < 0.85))) { m.lgsA = 1; return sfkSay(u, 'lgsFar'); } return sfkPick(F, u, [['lgsOne', m.n ? 1 : 2], ['lgsPast', 1.1], ['lgsUnder', 1], ['lgsThread', H > 1 ? 1.1 : 0.7], ['lgsFar', m.lgsA && sfkAgo(u, 'lgsFar') > 4 ? 1 : 0]]); } };

// ---------------------------------------------------------------- it's still out there
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (lgsIs(u)) u.lgsOut = false; return F; };
  const ea0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = ea0.apply(this, arguments); if (a && lgsIs(a.actor) && !a.actor.down && !a.actor.broken && a.sf && a.sf.m) { a.actor.lgsOut = true; fightEmit(F, 'lgsOut', { unit: a.actor }); } return r; };
  const h0 = fightHurt; fightHurt = function (F, u, d) { const o = lgsIs(u) && u.lgsOut && d > 0 && F.act && F.act.actor && F.act.actor.side === 'hero', r = h0.apply(this, arguments); if (o) { u.lgsOut = false; fightEmit(F, 'lgsBack', { unit: u }); } return r; };
}
{ const load = () => {
  RFE_KINDS.add('longspear'); sfkFights('longspear', 'The Long Spear', { low: 0.5, enemies: [{ kind: 'longspear', x: 498, y: FIGHT_Y }] }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['longspear' + e]) FIGHTS['longspear' + e] = Object.assign({}, FIGHTS['longspear' + e], { field: 'lastbeach' });
  SFK_DMG.push((F, u) => (lgsIs(u) && u.lgsOut ? LGS_WEAK : 1)); SFK_STAT.push((F, u, add) => { if (lgsIs(u) && u.lgsOut) add('lgsOut'); });
  SFK_AUTO.push((F, u, id, m, t) => (lgsIs(t) && t.lgsOut ? 3 : 0));
  sfkGloss([{ id: 'lgsOut', name: 'Spear Still Out', icon: 'lgsOut', short: 'The next hit does half again as much.', full: 'The spear is still stretched out across the beach. The first hit on the guard does half again as much, and then he pulls it back.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
