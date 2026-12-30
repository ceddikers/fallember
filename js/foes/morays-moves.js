'use strict';
// THE MORAYS (area 5 act 3, docs/plan/82 section 4 number 7, 2026-12-25): their moves, their rule, their mind (data and engine only). Drawn in morays.js, effects in morays-fx.js. Names start with mry.
//
// Real ones, as thick as a leg, brown and gold, in the holes in the rock.
//
// THE RULE: HOLES (the Puffins' rule, in its own copy: puffins-moves.js). There's a hole in the rock in front of each of you, and one moray down there: water runs out of the one it's in (u.mryH, that fighter's id).
//  - Attack when it's in front of you: your hits do more, and that one's out of their next attack (u.mryKO, up to 2).
//  - Attack when it isn't, and another one has you by the leg.
//  - In the light you can see them all: any attack made there gets one (js/foes/beam-moves.js).
//  - It moves on every time one of you has had a turn. Strike comes out of the hole the water's running from.
//
//   mryStrike  Strike        the one in front of you comes up, draws back, and has you (1)
//   mryChange  Change Holes  out of one hole, through you, and down another (3, wild)
//   mryAll     All of Them   one up out of every hole, and all of them have a go (4, wild)
// (the hole of whoever stands furthest back is a bit further out, or it's right behind the next one's head)
const MRY_IN = 1.35, MRY_NIP = 0.05, MRY_HX = 42, MRY_OUT = 2, mryIs = u => !!u && u.kind === 'morays', mryDx = h => (h.y < FIGHT_Y - 20 ? MRY_HX + 21 : MRY_HX), mryHole = h => ({ x: h.x + mryDx(h), y: h.y + 4 }), MRY_ROW = { spread: 'row', mix: true, wild: true };
const MRY_BT = { mryStrike: [0.7, 1.1, 1.5], mryChange: [[1.2, 1.7, 2.3], [1.2, 1.9, 2.4], [1.2, 1.66, 2.5]], mryAll: [[0.8, 1.3, 1.8, 2.6], [0.8, 1.3, 2.1, 2.6], [0.8, 1.55, 2.02, 2.7]] };
if (typeof BM_KINDS !== 'undefined') BM_KINDS.add('morays');
function mryStrikePlan(F, a) {
  const u = a.actor, g = sfkOne(a), T = 0.78 + jgBeat(F, a, MRY_BT.mryStrike), S = { eel: [{ to: g.id, up: T - 1.0, hit: [T], dn: T + 0.5 }], T, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.6, dur: 0.3 } };
  sfkSet(F, a, [[0.2, 'lk', 0.14], [0.36, 'ga', 0.12], [T - 0.3, 'ga', 0], [T, 'lk', 0.1]], [sfkB(a, T, g, { wt: 11, str: 1.3, big: true, mry: 'jab' })], S); a.move = Object.assign({}, a.move, { tail: [[0.6, 'lk', 0], [0.9, 'idle', 0.24]], end: 1.1 });
}
function mryChangePlan(F, a) {
  const u = a.actor, n = Math.max(1, 3 - (u.mryKO || 0)), G = jgBeat(F, a, MRY_BT.mryChange), who = towWild(F, a, n), T = G.slice(0, n).map(x => x + 0.5), e = T[n - 1], f0 = F.rng() < 0.5 ? 0 : 1;
  // even ones go away from the rock, odd ones come back toward it (from behind you)
  const S = { go: T.map((t, i) => { const h = who[i], A = mryHole(h), B = { x: h.x - 40, y: h.y + 4 }, back = (i + f0) % 2 === 1 && i > 0; return { T: t, to: h.id, A: back ? B : A, B: back ? A : B }; }), T: e, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.6, dur: 0.3 } };
  sfkSet(F, a, [[0.2, 'lk', 0.12], [0.44, 'ga', 0.14], [0.62, 'dn', 0.1, 'in'], [e, 'dn', 0]], T.map((t, i) => sfkB(a, t, who[i], { wt: i === n - 1 ? 9 : 7, str: i === n - 1 ? 0.84 : 0.64, big: i === n - 1, mry: 'arc' })), S); a.move = Object.assign({}, a.move, { tail: [[0.6, 'dn', 0], [0.86, 'lk', 0.24, 'out'], [1.2, 'idle', 0.24]], end: 1.3 });
}
function mryAllPlan(F, a) {
  const u = a.actor, n = Math.max(1, 4 - (u.mryKO || 0)), G = jgBeat(F, a, MRY_BT.mryAll), who = towWild(F, a, n), T = G.slice(4 - n).map(x => x - G[4 - n] + 0.8 + 0.86), e = T[n - 1], H = F.living('hero');
  const S = { eel: H.map((h, i) => ({ to: h.id, up: 0.5 + 0.09 * i, hit: T.filter((t, j) => who[j] === h), big: who[n - 1] === h ? e : null, dn: e + 0.42 + 0.08 * i })), T: e, all: true, P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.6, dur: 0.3 } };
  sfkSet(F, a, [[0.2, 'lk', 0.12], [0.4, 'ga', 0.14], [0.52, 'up', 0.1, 'out'], [e - 0.3, 'up', 0], [e - 0.08, 'ga', 0.18], [e, 'lk', 0.07, 'in']], T.map((t, i) => sfkB(a, t, who[i], { wt: i === n - 1 ? 9 : 6, str: i === n - 1 ? 0.8 : 0.46, big: i === n - 1, mry: 'jab' })), S); a.move = Object.assign({}, a.move, { tail: [[0.7, 'lk', 0], [1.0, 'idle', 0.24]], end: 1.2 });
}
const mryM = (name, prep, o) => Object.assign({ name, who: 'morays', ranged: true, delay: 1, camTall: 92, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, { mryStrike: mryM('Strike', mryStrikePlan, { aimAt: (F, u) => F.units.find(h => h.id === u.mryH && h.side === 'hero' && !h.down && !h.off) || null }), mryChange: mryM('Change Holes', mryChangePlan, MRY_ROW), mryAll: mryM('All of Them', mryAllPlan, Object.assign({ delay: 1.1 }, MRY_ROW)) });
KITS.morays = { name: 'The Morays', art: 'morays', hp: 1580, stats: { str: 74, mag: 18, def: 18, res: 18, spd: 40, eva: 0 }, stagger: 36, weak: ['storm'], resist: ['frost'], pickY: 46, moves: ['mryStrike', 'mryChange', 'mryAll'],
  ai: (F, u) => { const m = u.mem; if (!m.n) return sfkSay(u, 'mryStrike'); return sfkPick(F, u, [['mryStrike', 1.1], ['mryChange', 1.1], ['mryAll', 1]]); } };
// the water moves to another hole. Half the time that's in front of whoever's next (then you can use it), and half the time it isn't
function mryGo(F, u) { const H = F.living('hero'); if (!H.length) return; const w = u.mryH; let g; if (H.length < 2) g = w === H[0].id ? null : H[0]; else { const L = H.filter(h => h.id !== w), nx = H.slice().sort((p, q) => p.next - q.next)[0]; g = L.includes(nx) && F.rng() < 0.55 ? nx : L[Math.floor(F.rng() * L.length)]; } u.mryH = g ? g.id : -1; fightEmit(F, 'mryGone', { unit: u, from: w, to: u.mryH }); }
const mrySees = (F, u, h) => u.mryH === h.id || (typeof bmLit === 'function' && !!bmLit(F, h));
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (mryIs(u)) { u.mryKO = 0; const H = F.living('hero'); u.mryH = H.length ? H.slice().sort((p, q) => p.next - q.next)[0].id : -1; } return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, L = u.side === 'hero' && a.move && !a.move.ally ? F.units.filter(q => mryIs(q) && !q.down) : null, H = L && L.map(q => q.hp), r = fr0.apply(this, arguments);
    if (L) L.forEach((q, i) => { if (q.hp < H[i]) { const Z = a.mryHit = a.mryHit || {}; if (Z[q.id] == null) { Z[q.id] = mrySees(F, q, u) ? 1 : 0; if (Z[q.id] && !q.down) { q.mryKO = Math.min(MRY_OUT, (q.mryKO || 0) + 1); fightEmit(F, 'mryGot', { unit: q, by: u, n: q.mryKO, at: b.L }); } } } }); return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = en0.apply(this, arguments); if (!a) return r;
    if (mryIs(u)) { if (!u.down && a.blows.length) { if (u.mryKO) fightEmit(F, 'mryUp', { unit: u, n: u.mryKO }); u.mryKO = 0; } return r; }
    if (u.side !== 'hero') return r; for (const q of F.units) if (mryIs(q) && !q.down && !q.off) {
      if (a.mryHit && a.mryHit[q.id] === 0 && !u.down && !q.broken) { const d = Math.min(u.hp - 1, Math.round(u.hpMax * MRY_NIP)); if (d > 0) fightHurt(F, u, d); fightEmit(F, 'mryNip', { unit: q, by: u, dmg: Math.max(0, d) }); } mryGo(F, q);
    } return r;
  };
}
{ const load = () => {
  sfkFights('morays', 'The Morays', { x: 472 }); for (const e of ['', 'Act']) if (FIGHTS['morays' + e]) FIGHTS['morays' + e] = Object.assign({}, FIGHTS['morays' + e], { field: 'lightrock' });
  SFK_DMG.push((F, u) => (mryIs(u) && F.act && F.act.actor.side === 'hero' && u.mryH === F.act.actor.id ? MRY_IN : 1));
  SFK_STAT.push((F, u, add) => { if (!mryIs(u)) return; add('mryIn'); if (u.mryKO) add('mryKO', { n: u.mryKO }); });
  SFK_AUTO.push((F, u, id, m, t) => (mryIs(t) && !m.ally ? (mrySees(F, t, u) ? 9 : -5) : 0));
  sfkGloss([
    { id: 'mryIn', name: 'Holes', icon: 'mryIn', short: 'Water runs out of the hole a moray is in. If that hole is in front of the fighter whose turn it is, attack. If it is not, another one bites back.', full: 'There is a hole in the rock in front of each fighter, and a moray in one of them. Water runs out of that hole. A fighter who attacks with the moray in front of them deals 35% more damage and hurts one of the morays. A fighter who attacks when it is somewhere else gets bitten after the attack. An attack made in the light always hurts one. The moray moves each time a fighter finishes a turn, and Strike always comes from the hole with the water.' },
    { id: 'mryKO', name: 'Hurt Morays', icon: 'mryKO', short: 'How many morays are hurt. Their next attack has that many fewer in it.', full: 'A hurt moray stays in the rock until the others have had their turn. Their next attack has one moray less for each of them, up to 2.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
