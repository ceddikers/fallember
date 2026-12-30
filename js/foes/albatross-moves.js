'use strict';
// THE ALBATROSS (area 5 act 2, docs/plan/82 section 4 number 4, 2026-12-25): its moves, its rule, its mind (data and engine only). Drawn in albatross.js, effects in albatross-fx.js. Names start with alb.
//
// A real one, three and a half meters across. It isn't on anybody's side.
//
// ITS RULE: LEAVE IT ALONE (albFree: there's somebody else here that isn't an albatross).
//  - You can't aim at it. Anything of yours that hits all of them catches it as well (F.albC, how often). The first time, no more critical hits by chance for the rest of the fight. The second time, your healing moves do half.
//    And it comes for whoever did it (u.albMad), once.
//  - Leave it be for three of its turns (u.albN) and it comes down next to whoever's worst hurt, and they go next.
//  - When the others are beaten it goes.
// ON ITS OWN, OR TWO OF THEM: it's after you, and you can hit it back. It comes for whoever hit it last (u.albMad).
//
//   albLow    Low Pass         all the way out, and then right along the floor, through you (1)
//   albRound  Round and Back   through you from in front, and from behind, and from in front (3, wild)
//   albDrop   Straight Down    up out of sight. There's only its shadow, and then there's it (1 heavy)
//   albOver   Overhead         it goes over you, and round. That's all it does (bare)
//   albGift   It Comes Down    (bare)
const albIs = u => !!u && u.kind === 'albatross', albFree = (F, u) => F.units.some(q => q.side === 'enemy' && !q.down && !q.passive && !albIs(q)) && !u.albOwn, albHim = (F, u) => (u.albMad == null ? null : F.units.find(h => h.id === u.albMad && h.side === 'hero' && !h.down && !h.off) || null);
const ALB_ONE = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], ALB_ROW = { spread: 'row', mix: true, wild: true };          // (written out: the Node tools load this file before most others)
const ALB_IN = 40, ALB_BT = { albLow: [0.1, 0.62, 0.34], albRound: [[0.82, 0.82], [0.72, 1.24], [1.16, 0.74]], albDrop: [0.36, 0.95, 0.62] };
function albLowPlan(F, a) {
  const u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, -2), T = 1.6 + jgBeat(F, a, ALB_BT.albLow), X = g.x + ALB_IN, P = [[0, u.x, 0], [0.22, u.x - 8, 0, null, 6], [0.72, 790, -20, 'in', 46], [T - 0.84, 800, gy, 'lin', 10], [T, X, gy, 'lin'], [T + 0.4, -150, gy, 'lin', 6], [T + 0.41, 830, -10, 'lin', 74], [T + 1.36, u.x, 0, 'out']];
  sfkSet(F, a, [[0.2, 'tnA', 0.16], [0.44, 'gl', 0.2], [T - 0.3, 'gl', 0], [T - 0.07, 'skA', 0.14], [T, 'skB', 0.055, 'in']], [sfkB(a, T, g, { wt: 11, str: 1.32, big: true, albH: 'low' })], { P, T, fl: [[0, 1], [0.24, 0], [0.8, 1]], out: [0.78, T - 0.44], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.2, 'skB', 0], [0.33, 'gl', 0.08], [0.9, 'gl', 0], [1.12, 'brk', 0.18], [1.46, 'idle', 0.26]], 1.5);
}
function albRoundPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, ALB_BT.albRound), W = jgWho(F, a, 3), Y = W.map(g => sfkGy(a, g, -2)), T = [1.5]; T.push(T[0] + G[0]); T.push(T[1] + G[1]); const P = [[0, u.x, 0], [0.22, u.x - 8, 0, null, 6], [0.72, 790, -20, 'in', 46]], fl = [[0, 1], [0.24, 0]], K = [[0.2, 'tnA', 0.16], [0.44, 'gl', 0.2]];
  T.forEach((q, i) => { const s = i === 1 ? -1 : 1, x0 = s > 0 ? 800 : -160, x1 = s > 0 ? -160 : 800; P.push([q - (i ? 0.44 : 0.7), x0, Y[i], 'lin', 12], [q, W[i].x + s * ALB_IN, Y[i], 'lin'], [q + 0.29, x1, Y[i], 'lin', 10]); fl.push([q - 0.45, s > 0 ? 1 : 0]); K.push([q - 0.24, 'gl', i ? 0.1 : 0], [q - 0.07, 'skA', 0.12], [q, 'skB', 0.055, 'in']); }); const L = T[2]; P.push([L + 0.3, 830, -10, 'lin', 74], [L + 1.26, u.x, 0, 'out']);
  sfkSet(F, a, K, T.map((q, i) => sfkB(a, q, W[i], { wt: i === 2 ? 9 : 7, str: i === 2 ? 0.86 : 0.64, big: i === 2, albH: 'round' })), { P, T, fl, out: [0.78, T[0] - 0.4], past: true, home: { at: 9, dur: 1 } }); stvStay(a); mntEnd(a, [[0.2, 'skB', 0], [0.33, 'gl', 0.08], [0.84, 'gl', 0], [1.04, 'brk', 0.18], [1.36, 'idle', 0.26]], 1.4);
}
function albDropPlan(F, a) {
  const u = a.actor, g = sfkOne(a), gy = sfkGy(a, g, -2), T = 1.56 + jgBeat(F, a, ALB_BT.albDrop), X = g.x + 25, P = [[0, u.x, 0], [0.26, u.x - 6, 0, null, -10], [0.44, u.x - 10, 0, null, 30], [0.62, u.x - 14, 0, 'lin', 70], [0.98, u.x - 60, 0, 'in', 420], [T - 0.36, X + 30, gy, 'lin', 430], [T, X, gy, 'in'], [T + 0.62, X, gy], [T + 0.76, X + 6, gy, null, 26], [T + 1.42, u.x, 0, null, 0, 30]];
  sfkSet(F, a, [[0.24, 'upA', 0.2], [0.36, 'upB', 0.1, 'in'], [0.54, 'upA', 0.14], [0.68, 'upB', 0.1, 'in'], [0.9, 'dvU', 0.16], [T - 0.36, 'dv', 0.02], [T - 0.08, 'dv', 0], [T, 'sl', 0.06, 'in']], [sfkB(a, T, g, { wt: 15, str: 1.7, big: true, albH: 'drop' })], { P, T, up: 0.98, X, gy, fl: [[0, 1]], past: true, home: { at: 9, dur: 1 } }); mntEnd(a, [[0.12, 'sl2', 0.1, 'out'], [0.5, 'sl2', 0], [0.64, 'upA', 0.12], [0.78, 'upB', 0.1, 'in'], [0.98, 'upA', 0.16], [1.12, 'upB', 0.1, 'in'], [1.4, 'idle', 0.26]], 1.46);
}
const albEnds = (F, a, end) => { a.move = Object.assign({}, a.move, { end }); se5Due(F, a.t0 + 0.02, () => { a.endT = a.t0 + end; }); };
function albOverPlan(F, a) {
  const u = a.actor, R = sfkRow(F); jgLead(a, [[0.24, 'tnB', 0.2], [0.6, 'gl', 0.3], [1.5, 'gl', 0], [1.72, 'brk', 0.18], [1.98, 'idle', 0.24]]); a.sf = { P: [[0, u.x, 0], [0.24, u.x - 4, 0, null, 14], [0.95, -170, R.cy - u.y, 'in', 78], [0.96, 840, -14, 'lin', 82], [1.9, u.x, 0, 'out']], fl: [[0, 1]], over: true, past: true, home: { at: 9, dur: 1 } }; albEnds(F, a, 2.0);
}
function albGiftPlan(F, a) {
  const u = a.actor, H = F.living('hero').slice().sort((p, q) => p.hp / p.hpMax - q.hp / q.hpMax || p.id - q.id), h = H[0]; if (!h) return albOverPlan(F, a); const X = h.x + 60, gy = h.y - u.y + 3;
  jgLead(a, [[0.24, 'tnB', 0.2], [0.5, 'gl', 0.24], [0.96, 'brk', 0.2], [1.16, 'sit', 0.18], [1.5, 'sit', 0], [1.7, 'look', 0.18], [2.3, 'look', 0], [2.46, 'upA', 0.14], [2.6, 'upB', 0.1, 'in'], [2.78, 'upA', 0.16], [2.92, 'upB', 0.1, 'in'], [3.2, 'idle', 0.26]]);
  a.sf = { P: [[0, u.x, 0], [0.24, u.x - 4, 0, null, 14], [0.84, X + 30, gy, null, 34], [1.12, X, gy, 'out'], [2.42, X, gy], [2.6, X + 6, gy, null, 24], [3.16, u.x, 0, null, 0, 22]], fl: [[0, 1]], gift: h.id, G: 1.7, X, gy, past: true, home: { at: 9, dur: 1 } };
  se5Due(F, a.t0 + 1.72, () => { if (u.down || h.down) return; const n = Math.min(...F.units.filter(q => !q.down && !q.passive && q !== u).map(q => q.next)); h.next = Math.min(h.next, n - 0.01); fightEmit(F, 'albGift', { unit: h, by: u }); }); albEnds(F, a, 3.24);
}
const albM = (name, prep, o) => Object.assign({ name, who: 'albatross', ranged: true, delay: 1.05, camTall: 110, prep, aimAt: (F, u) => albHim(F, u), lead: [], blows: ALB_ONE, tail: [], end: 1.2 }, o);
Object.assign(MOVES, { albLow: albM('Low Pass', albLowPlan), albRound: albM('Round and Back', albRoundPlan, ALB_ROW), albDrop: albM('Straight Down', albDropPlan, { delay: 1.15 }), albOver: albM('Overhead', albOverPlan, { bare: true, blows: [], end: 2, delay: 1 }), albGift: albM('It Comes Down', albGiftPlan, { bare: true, blows: [], end: 3.24, delay: 1 }) });
KITS.albatross = { name: 'The Albatross', art: 'albatross', hp: 1600, stats: { str: 74, mag: 30, def: 14, res: 20, spd: 34, eva: 0 }, stagger: 40, weak: ['storm'], resist: ['wind'], pickY: 74, moves: ['albLow', 'albRound', 'albDrop', 'albOver', 'albGift'],
  ai: (F, u) => { const m = u.mem; if (albFree(F, u)) { if (albHim(F, u)) return m.last === 'albDrop' ? sfkSay(u, 'albLow') : sfkSay(u, 'albDrop'); if (u.albN <= 1) return sfkSay(u, 'albGift'); return sfkSay(u, 'albOver'); } if (!m.at) { m.at = 1; return sfkSay(u, 'albLow'); } return sfkPick(F, u, [['albLow', 1.1], ['albRound', 1.1], ['albDrop', 1]]); } };
// it and the Minutes (called again by spindle-moves.js: in Node the files come in another order)
function mntTwo(id, name, a, b, field, o) { if (FIGHTS[id] || !KITS[a] || !KITS[b] || typeof sfkFights !== 'function') return; sfkFights(id, name, { enemies: [{ kind: a, x: 440, y: FIGHT_Y + 14 }, { kind: b, x: 522, y: FIGHT_Y - 14 }] }); for (const e of ['', 'Act']) if (FIGHTS[id + e]) FIGHTS[id + e] = Object.assign({}, FIGHTS[id + e], { field }, o); }
function albPairs() { mntTwo('albTwo', 'Two Albatrosses', 'albatross', 'albatross', 'raftmarket'); mntTwo('albRank', 'An Albatross over the Rank', 'rank5', 'albatross', 'raftmarket'); mntTwo('albSpin', 'An Albatross and the Spindle', 'spindle', 'albatross', 'raftmarket'); mntTwo('albSoon', 'An Albatross over the Rank', 'rank5', 'albatross', 'raftmarket', { albN: 1 }); }
// something of yours has caught it
function albCatch(F, u, by) { F.albC = Math.min(2, (F.albC || 0) + 1); u.albMad = by.id; u.albN = 3; fightEmit(F, 'albCaught', { unit: u, by, n: F.albC }); }
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments), A = F.units.filter(albIs); if (!A.length) return F; F.albC = 0; F.albPair = F.units.some(q => q.side === 'enemy' && !albIs(q)); for (const u of A) { u.albN = def && def.albN || 3; u.albMad = null; }
    if (!F.albPair) return F; for (const u of A) { u.albHi = true; u.x = 350; u.y = FIGHT_Y - 26; } const l0 = F.living; F.living = side => { const L = l0(side); if (side !== 'enemy') return L; const on = L.filter(q => !albIs(q)); return on.length ? on : L; };
    const c0 = F.choose; F.choose = function (c) { const t = c && F.units[c.target]; if (t && albIs(t) && albFree(F, t)) return false; return c0.apply(this, arguments); }; return F;
  };
  const fc0 = fightCrit; fightCrit = function (F, u) { if (F.albC >= 1 && u && u.side === 'hero') return false; return fc0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, A = F.albC == null || u.side !== 'hero' ? null : F.units.filter(q => albIs(q) && !q.down); if (!A || !A.length) return fr0.apply(this, arguments);
    const d = b.def || {}, half = F.albC >= 2 && (d.heal || d.healParty || d.healAll), m0 = u.st.mag, H = A.map(q => q.hp); let r; if (half) u.st.mag = m0 / 2; try { r = fr0.apply(this, arguments); } finally { if (half) u.st.mag = m0; }
    if (F.albPair) { if (!F.over && b.grade && b.grade !== 'miss' && !a.albDone && !(a.move && a.move.ally) && ((a.move && a.move.all) || d.all || a.quiver)) { const q = A.find(q => !q.down && albFree(F, q)); if (q) { a.albDone = true; albCatch(F, q, u); } } } else A.forEach((q, i) => { if (q.hp < H[i] && !q.down) q.albMad = u.id; });
    return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = en0.apply(this, arguments), u = a && a.actor; if (albIs(u) && !u.down) { if (a.id === 'albOver') u.albN = Math.max(1, u.albN - 1); if (a.id === 'albGift') u.albN = 3; if (a.blows.length && F.albPair) u.albMad = null; } return r; };
  // the others are beaten: it goes
  const fh0 = fightHurt; fightHurt = function (F, u) { const r = fh0.apply(this, arguments); if (F.albPair && u && u.side === 'enemy' && u.down && !albIs(u) && !F.units.some(q => q.side === 'enemy' && !q.down && !q.passive && !albIs(q))) for (const q of F.units) if (albIs(q) && !q.down) { q.albGo = true; fh0.call(this, F, q, q.hp); } return r; };
}
{ const load = () => {
  sfkFights('albatross', 'The Albatross'); for (const e of ['', 'Act']) if (FIGHTS['albatross' + e]) FIGHTS['albatross' + e] = Object.assign({}, FIGHTS['albatross' + e], { field: 'raftmarket' });
  albPairs(); SFK_STAT.push((F, u, add) => { if (albIs(u)) { if (albFree(F, u)) add('albAway', { n: u.albN }); else add('albBack'); } else if (u.side === 'hero' && F.albC != null) { if (F.units.some(q => albIs(q) && !q.down && q.albMad === u.id)) add('albMad'); if (F.albC >= 1) add('albLuck'); if (F.albC >= 2) add('albHeal'); } });
  SFK_AUTO.push((F, u, id, m) => (F.albPair && m && m.all && F.albC < 2 && F.units.some(q => albIs(q) && !q.down) ? -14 : 0));
  sfkGloss([
    { id: 'albAway', name: 'Leave It Alone', icon: 'albAway', short: "Cannot be targeted. Attacks only after it is hit. A move that hits every enemy hits it too and causes bad luck. The number is how many turns until it helps.", full: "The Albatross is on neither side. It cannot be targeted, but a move that hits every enemy hits it too. The first time, the party stops getting critical hits by chance for the rest of the fight. The second time, the party's healing moves do half. The Albatross attacks the fighter who hit it. On its third turn in a row without being hit, it lands beside the most hurt fighter, and that fighter goes next." },
    { id: 'albBack', name: 'Hungry', icon: 'albBack', short: 'Attacks whoever hit it last.', full: 'With no other kind of enemy around, the Albatross attacks the party and can be targeted. It attacks the last fighter who hit it.' },
    { id: 'albMad', name: "It's Coming for You", icon: 'albMad', short: 'The Albatross attacks this fighter next.', full: 'This fighter was the last one to hurt the Albatross. Its next attack starts with them.' },
    { id: 'albLuck', name: 'Bad Luck', icon: 'albLuck', short: 'No more critical hits by chance this fight.', full: 'The Albatross was hit. Nobody gets a critical hit by chance for the rest of the fight.' },
    { id: 'albHeal', name: 'Worse Luck', icon: 'albHeal', short: 'Healing moves do half for this fight.', full: 'The Albatross was hit twice. Healing moves do half for the rest of the fight.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
