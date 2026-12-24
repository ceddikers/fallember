'use strict';
// THE HORN BLOWER (area 5 act 3, plan 77 number 21): his moves, his rule, his mind (data and engine only). Drawn in hornblower.js, effects in hornblower-fx.js. Names start with hob.
//
// A round man, wearing the fog-horn. When it's foggy he blows it. When it isn't, he practices.
//
// HIS RULE: HE'S BREATHING IN. u.hobB is how many breaths he's got in him, 0 to 3, and you can count them on his buttons.
//  - He takes one more every time any of you finishes a turn. The next Note is as big as there's air for: one of you at one breath, two at two, and at three everybody, and it blows your turns back.
//  - Hit him in the middle (a move that costs 2 Focus or more, or an ultimate) and it all goes off at once: early, small, and backwards. He loses the air and hurts himself.
//  - Any attack made in the light does the same. You can see right where to aim (js/foes/beam-moves.js).
//  - With the Lamp Moths: wherever the horn's pointing, that's where they all go (js/foes/lampmoths-moves.js, u.lmoBlow).
//
//   hobNote    Note      1, 2 or everybody, by how much air there is. All of his air goes into it
//   hobMute    Mute      a cushion goes in the end, and then he swings the whole thing at you (1)
//   hobScales  Scales    four little ones, going up. The last's late (4, wild). One breath
//   hobWind    Allow Me  the Tin Sailor's stopped (tnsWindPlan, bare)
const HOB_FULL = 3, HOB_LATE = 0.35, HOB_BACK = 0.022, HOB_AT = 50, hobIs = u => !!u && u.kind === 'hornblower';
const HOB_BT = { hobNote: [[0.12, 0.56], [0.62, 0.84], [1.12, 0.5], [0.36, 1.06]], hobMute: [0, 1, 2, 1], hobScales: [[0.5, 0.5, 1.16], [0.44, 0.7, 1.4], [0.74, 0.46, 0.98], [0.46, 0.46, 1.62]] };
const hobFast = (a, x, y) => 0.12 + Math.hypot(a.x - x, a.y - y) / 1500;
function hobNotePlan(F, a) {
  const u = a.actor, n = clamp(Math.round(u.hobB || 0), 1, HOB_FULL), H = F.living('hero'), [w, d] = jgBeat(F, a, HOB_BT.hobNote), who = n >= 3 ? H.slice() : towWild(F, a, Math.min(n, Math.max(1, H.length))), K = [[0.18, 'at', 0.14], [0.44, 'inA', 0.24]], g = who[0]; let t = 0.7;
  // the last of it goes in a bit at a time. He never quite keeps still
  for (let k = 0; k * 0.3 < w + 0.1; k++) { K.push([t, k & 1 ? 'inC' : 'inB', 0.24]); t += 0.3; } const T = t + 0.18, X = u.x - 6;
  K.push([T - 0.08, 'bwA', 0.14, 'out'], [T, 'bwB', 0.06, 'in'], [T + 0.12, 'bwC', 0.08, 'out']); const L = [], TT = [], two = n === 2 && who.length > 1 && who[1] !== g;
  if (n >= 3) { const l = T + hobFast({ x: X, y: u.y }, g.x, g.y); for (const h of H) L.push(sfkB(a, l, h, { wt: 14, str: 0.5, big: true, crash: true, hob: 'all', ranged: true })); TT.push(l); }
  else { who.forEach((h, i) => { const l = T + hobFast({ x: X, y: u.y }, h.x, h.y) + i * d; L.push(sfkB(a, l, h, { wt: i || n === 1 ? 8 : 7, str: n === 1 ? 0.96 : 0.88 + 0.08 * i, big: i > 0 || n === 1, hob: 'note', hobI: i })); TT.push(l); }); }
  const e = TT[TT.length - 1], end = Math.max(e, T + 0.3 * n); for (let s = T + 0.24, k = 0; s < end; s += 0.13, k++) K.push([s, k & 1 ? 'bwC' : 'bwD', 0.1]);
  sfkSet(F, a, K, L, { P: [[0.2, u.x, 0], [0.7, u.x + 6, 0, 'step'], [T - 0.08, u.x + 9, 0], [T, u.x - 4, 0, 'in'], [end, u.x + (n >= 3 ? 16 : 4), 0, 'out']], fl: [[0, 1]], T, end, n, TT, two, who: who.map(h => h.id), home: { at: 0.7, dur: 0.4 } });
  const r = end - e; a.move = Object.assign({}, a.move, { tail: [[r + 0.02, 'bwC', 0], [r + 0.2, 'emp', 0.16], [r + 0.9, 'emp2', 0.4], [r + 1.1, 'idle', 0.2]], end: r + 1.14 });
}
function hobMutePlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, HOB_BT.hobMute), X = g.x + HOB_AT, gy = sfkGy(a, g, 2), t0 = 1.42 + Math.max(0.5, (u.x - X - 26) / 200), K = [[0.22, 'muA', 0.18], [0.44, 'muB', 0.16], [0.62, 'muC', 0.1, 'out'], [0.8, 'muD', 0.16], [1.04, 'muD', 0], [1.12, 'muE', 0.07, 'in'], [1.3, 'muW', 0.14], [t0 - 0.02, 'muW', 0]], P = [[1.3, u.x, 0], [t0, X + 26, gy, 'walk']], fl = [[0, 1]]; let t = t0 + 0.16;
  K.push([t, 'muS', 0.12]); for (let i = 0; i < n; i++) { const d = 0.46 - 0.06 * i; fl.push([t + d * 0.2, 0], [t + d * 0.7, 1]); K.push([t + d * 0.5, 'muS2', 0.1], [t + d, 'muS', 0.1]); P.push([t + d, X + 26 - 5 * i, gy, 'lin']); t += d; }
  const T = t + 0.44; K.push([T - 0.1, 'muX', 0.24, 'out'], [T, 'muY', 0.075, 'in'], [T + 0.12, 'muZ', 0.1, 'out']); P.push([T - 0.1, X + 28, gy], [T, X, gy, 'in'], [T + 0.12, X + 3, gy]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 1.06, big: true, hob: 'bell', reach: HOB_AT })], { P, fl, T, n, t0, toss: 0.62, in: 1.1 }); hobHome(a, T, 0.72);
}
function hobHome(a, T, at) {
  const u = a.actor, S = a.sf, q = S.P[S.P.length - 1], d = Math.max(0.4, Math.abs(u.x - q[1]) / 210); S.P.push([T + at, q[1], q[2]], [T + at + d, u.x, 0, 'walk']); S.fl.push([T + at + 0.02, 0], [T + at + d + 0.02, 1]); S.home = { at: 9, dur: 1 }; S.past = true;
  a.move = Object.assign({}, a.move, { tail: [[0.4, 'muZ', 0], [at - 0.06, 'emp', 0.2], [at + 0.08, 'at', 0.14], [at + d, 'at', 0], [at + d + 0.2, 'idle', 0.2]], end: at + d + 0.26 });
}
function hobScalesPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, HOB_BT.hobScales), who = towWild(F, a, 4), K = [[0.2, 'at', 0.14], [0.46, 'inA', 0.2]], fl = 0.42, T = [0.86]; for (const g of G) T.push(T[T.length - 1] + g); const Q = [];
  T.forEach((t, i) => { const l = i === 3; if (l) K.push([t - G[2] * 0.62, 'inB', 0.2], [t - G[2] * 0.36, 'inC', 0.2]); K.push([t - 0.1, l ? 'bwA' : 'scA', 0.12], [t, l ? 'bwB' : i & 1 ? 'scC' : 'scB', 0.05, 'in'], [t + 0.16, l ? 'bwC' : 'scA', 0.12]); Q.push({ i, t0: t, T: t + fl, to: who[i].id }); });
  sfkSet(F, a, K, Q.map((q, i) => sfkB(a, q.T, who[i], { wt: i === 3 ? 6 : 4, str: i === 3 ? 0.48 : 0.29 + 0.02 * i, big: i === 3, hob: 'toot', hobI: i })), { P: [[0, u.x, 0]], fl: [[0, 1]], T, home: { at: 0.4, dur: 0.2 } }); a.hobQ = Q; a.move = Object.assign({}, a.move, { tail: [[0.2, 'bwC', 0], [0.4, 'scB', 0.16], [0.7, 'idle', 0.2]], end: 0.86 });
}
const hobM = (name, prep, o) => Object.assign({ name, who: 'hornblower', ranged: true, delay: 1.05, camTall: 116, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  hobNote: hobM('Note', hobNotePlan, { spread: 'row', mix: true }), hobMute: hobM('Mute', hobMutePlan, {}), hobScales: hobM('Scales', hobScalesPlan, { spread: 'row', mix: true, wild: true }), hobWind: hobM('Allow Me', (F, a) => tnsWindPlan(F, a), { bare: true, blows: [], end: 3, delay: 0.7 }),
});
KITS.hornblower = { name: 'Horn Blower', art: 'hornblower', hp: 1760, stats: { str: 74, mag: 24, def: 26, res: 16, spd: 38, eva: 0 }, stagger: 42, weak: ['water'], resist: ['wind'], pickY: 56, moves: ['hobNote', 'hobMute', 'hobScales', 'hobWind'],
  ai: (F, u) => { const m = u.mem, b = u.hobB || 0; if (typeof tnsSlack === 'function' && tnsSlack(F, u)) return sfkSay(u, 'hobWind'); if (b >= HOB_FULL) return sfkSay(u, 'hobNote'); if (!m.n) return sfkSay(u, b ? 'hobScales' : 'hobMute'); return sfkPick(F, u, [['hobNote', b >= 2 ? 1.3 : b ? 0.6 : 0], ['hobMute', 1], ['hobScales', b ? 1 : 0.3]]); } };
function hobIn(F, u, n = 1) { const w = u.hobB || 0; u.hobB = Math.min(HOB_FULL, w + n); if (u.hobB > w) fightEmit(F, 'hobIn', { unit: u, n: u.hobB }); }
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (hobIs(u)) u.hobB = 0; return F; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, L = u.side === 'hero' && a.move && !a.move.ally ? F.units.filter(q => hobIs(q) && !q.down && q.hobB > 0) : null, H = L && L.map(q => q.hp), his = hobIs(u) && b.def && b.def.hob === 'all' && b.grade && !b.hobSeen; if (his) b.hobSeen = true; const r = fr0.apply(this, arguments);
    if (L) L.forEach((q, i) => { if (q.hp < H[i]) (a.hobHit = a.hobHit || {})[q.id] = 1; });
    if (his) { const h = b.tgt || a.target; if (h && !h.down && !se5Clean(b)) { h.next += (100 / h.spd) * HOB_LATE; fightEmit(F, 'hobLate', { unit: h, by: u, at: b.L }); } }
    return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, m = a && a.move, lit = a && typeof bmLit === 'function' && bmLit(F, u), r = en0.apply(this, arguments); if (!a) return r;
    if (hobIs(u)) { if (!u.down) { if (a.id === 'hobNote') { const M = (u.hobB || 0) >= 1 && gooMate(F, u, 'lampmoths'), S = a.sf; u.hobB = 0; if (M && S && S.who) { M.lmoBlow = S.who.slice(); M.next = Math.min(M.next, F.now + 0.01); } } else if (a.id === 'hobScales') u.hobB = Math.max(0, (u.hobB || 0) - 1); else hobIn(F, u); } return r; }
    if (u.side !== 'hero') return r; const hard = (m.cost || 0) >= 2 || m.ult || m.pair;
    for (const q of F.units) if (hobIs(q) && !q.down && !q.off) {
      if (a.hobHit && a.hobHit[q.id] && q.hobB > 0 && (hard || lit)) { const n = q.hobB, d = Math.min(q.hp - 1, Math.round(q.hpMax * HOB_BACK * n)); q.hobB = 0; if (d > 0) { fightHurt(F, q, d); F.stats.dealt += d; } q.next = Math.max(q.next, F.now) + (100 / q.spd) * 0.07 * n; fightEmit(F, 'hobPop', { unit: q, by: u, n, dmg: Math.max(0, d), lit }); }
      else if (!q.broken) hobIn(F, q);
    }
    return r;
  };
}
{ const load = () => {
  sfkFights('hornblower', 'The Horn Blower', { low: 0.3, x: 484 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['hornblower' + e]) FIGHTS['hornblower' + e].field = 'lightrock'; if (FIGHTS.hornblowerAct) FIGHTS.hornblowerLit = Object.assign({}, FIGHTS.hornblowerAct, { bmAt: 1 });
  SFK_STAT.push((F, u, add) => { if (hobIs(u)) add(u.hobB >= HOB_FULL ? 'hobFull' : 'hobAir', { n: u.hobB || 0 }); });
  SFK_AUTO.push((F, u, id, m, t) => (hobIs(t) && t.hobB > 0 && ((m.cost || 0) >= 2 || m.ult) ? 4 * t.hobB : 0));
  sfkGloss([
    { id: 'hobAir', name: 'Breathing In', icon: 'hobAir', short: 'How many breaths he has in him. Hit him with a move that costs 2 Focus or more to knock them out of him.', full: 'The Horn Blower takes a breath each time one of you finishes a turn, up to 3. His next Note is bigger for every breath: it hits one of you, then two, then everybody. Hit him with a move that costs 2 Focus or more, or with any attack made in the light, and the horn goes off early and backwards. He loses all of his air and hurts himself.' },
    { id: 'hobFull', name: 'Full of Air', icon: 'hobFull', short: 'His next Note hits everybody and pushes your turns back. Hit him with a move that costs 2 Focus or more to stop it.', full: 'The Horn Blower has 3 breaths in him. His next Note hits all of you, and anybody who does not block it clean has their next turn pushed back. Hit him with a move that costs 2 Focus or more, or with any attack made in the light, and he loses the air.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
