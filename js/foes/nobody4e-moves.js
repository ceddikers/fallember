'use strict';
// THE SECRET BOSS, FORM 4: THE LAST CUT (2026-12-23, the user: "make him even cooler ... whatever you think he needs"): the rules and the blows, data only
// (tools/check.js loads this in Node). Loads after nobody4d-moves.js. How it looks: nobody4-last.js.
//
// In form 1 he takes hold of the thing on his back and doesn't draw it. In form 3 he draws it. This is the last time, once, when the road is on the ground and he
// is nearly beaten. His three swords go together into one, longer than three of him. He puts it on his shoulder and looks away, as he did the first time. Then he is
// gone, and he goes through one of you after another, right across the picture: five cuts, never the same order, two different rhythms. Nothing happens. He stands
// there with his back to you, and wherever he went the picture has come apart. He puts the point of it down in the road, and all of it breaks.
//   cut   the five. What comes loose stays loose until
//   shut  the point goes in: everybody at once. Sometimes he waits longer first
// Every one of the five you block perfectly (or dodge) takes a tenth off the last one.
const N4_LAST = { at: 0.1, join: [0.95, 1.4, 1.85], rest: 2.35, low: 3.3, L: [[4.35, 4.85, 5.65, 6.02, 6.8], [4.35, 5.15, 5.52, 6.32, 6.68]], shut: 2.35, late: 0.55, piece: 0.1, back: 1.35 };
function nobLastPlan(F, a) {
  const D = a.move.blows, G = N4_LAST, R = nobFront(F, a), M = nobRow(F, a, true), n = M.length, L = G.L[nobRoll(F, 141) < 0.5 ? 0 : 1], T = L.map((t, i) => (i < n ? M[i] : M[Math.floor(nobRoll(F, 142 + i) * n)]));
  for (let i = 1; i < 5; i++) if (n > 1 && T[i] === T[i - 1]) T[i] = M[(M.indexOf(T[i]) + 1) % n];          // (never the same one of you twice running)
  const e = L[4], Z = e + G.shut + (nobRoll(F, 151) < 0.4 ? G.late : 0), B = L.map((t, i) => { const b = nobMk(a, D[0], t, T[i]); b.ls = i; return b; }); R.forEach((h, i) => B.push(nobMk(a, D[1], Z + 0.001 * i, h)));
  a.nb = { id: 'last', own: true, R, M, L, T, e, Z, held: {} };
  const K = [[0.3, 'lsSee', 0.2], [0.62, 'lsUp', 0.2], [G.join[2] + 0.2, 'lsUp', 0], [G.rest, 'lsRest', 0.22], [G.low - 0.3, 'lsRest', 0], [G.low, 'lsDraw', 0.24], [L[0] - 0.07, 'lsDraw', 0]];
  L.forEach((t, i) => { K.push([t, 'lsGo', 0.07, 'in'], [t + 0.15, 'lsGo', 0]); if (i < 4) K.push([L[i + 1] - 0.17, 'lsDraw', 0.12], [L[i + 1] - 0.07, 'lsDraw', 0]); });
  K.push([e + 0.42, 'lsStand', 0.2], [Z - 0.42, 'lsStand', 0], [Z - 0.24, 'lsLift', 0.16], [Z - 0.08, 'lsLift', 0], [Z, 'lsSet', 0.08, 'in']); nobSet(a, B, K); a.actor.mem.cut = true; a.actor.mem.ans = a.actor.mem.mine = null;
}
{
  MOVES.nobLast = Object.assign({ name: 'The Last Cut', banner: true, who: 'nobody', reach: 25, delay: 1.2, ranged: true, links: true, spread: 'row', mix: true, plan: (F, a) => nobLastPlan(F, a), lead: [],
    blows: [{ at: 4.35, input: 'guard', k: 'cut', keys: [[0, 'lsGo', 0.1]], wt: 9, str: 0.15 }, { at: 9.2, input: 'guard', end: true, crash: 1, last: 1, k: 'shut', keys: [[0, 'lsSet', 0.1]], wt: 20, str: 0.66, big: true }],
    tail: [[1.5, 'lsSet', 0], [1.8, 'lsUp2', 0.24], [2.2, 'lsUp2', 0], [2.44, 'n3Stand', 0.2], [2.6, 'n4Fly', 0.14], [3.1, 'n4Fly', 0], [3.26, 'n3Land', 0.12], [3.6, 'idle', 0.28]], end: 3.65 }, N4_OFF);
  const due = (F, B) => !!B && !!KITS[B.kind].four && !!B.mem.road && !!F.nobLanded && !B.mem.cut && !B.down && B.hp <= B.hpMax * N4_LAST.at;
  const ai0 = KITS.nobody4.ai; KITS.nobody4.ai = (F, u) => { if (due(F, u)) { u.mem.mine = u.mem.ans = u.mem.all = null; return 'nobLast'; } return ai0(F, u); };
  // How far down he can go, whatever it is that hits him (minHp, js/engine.js): a quarter until The Whole Road, a tenth until this. Until 2026-12-23 it was only fightDamage that
  // held him up, so everybody striking back at the end of the road went straight past it and he was dead with this never seen. While the road goes on, a little more than a
  // tenth, so the two never come one straight after the other. Once this has started nothing holds him up: stop all of it, and that can be the end of him
  const n4Floor = (F, u) => { const m = u.mem, k = !m.road ? N4_ROAD.at : m.cut ? 0 : F.nobLanded ? N4_LAST.at : N4_LAST.at + 0.07; return k ? Math.ceil(u.hpMax * k) - (k === N4_LAST.at + 0.07 ? 0 : 1) : 0; };
  const fh0 = fightHurt; fightHurt = function (F, u) { if (u && u.side === 'enemy' && KITS[u.kind].four) u.minHp = Math.min(u.hp, n4Floor(F, u)); return fh0.apply(this, arguments); };
  // (and as soon as he is low enough it is his turn)
  const fe0 = fightEndAction; fightEndAction = function (F) { const r = fe0(F), B = nobOf(F); if (B && !F.over && due(F, B)) B.next = F.now; return r; };
  // a cut that never touched you: the last one is that much weaker
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr0(F, a, b); if (!a.nb || a.nb.id !== 'last' || b.ls == null || !nobSafe(b)) return r;
    const n = Object.keys(a.nb.held).length + 1; a.nb.held[b.ls] = 1; for (const q of a.blows) if (q.def.last) q.def.str = a.move.blows[1].str * (1 - N4_LAST.piece * n); fightEmit(F, 'nobPiece', { unit: a.actor, act: a, by: b.tgt, n }); return r;
  };
  KITS.nobody4.moves.push('nobLast');
}
