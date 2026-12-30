'use strict';
// THE SAINT (plan 49): her moves, kit, mind and test fights (data and engine only: tools/check.js loads this file in Node).
// Drawn in js/foes/saint.js; effects and sounds in saint-fx.js.
//
// The moonblade does the work. She moves a hand, a foot or a finger, and it goes.
//
//   saiWheel   Moonwheel     she steps inside the blade, becomes the spokes of it, and rolls through one of them; and back (1.8, 3.0)
//   saiCradle  Cradle        it slides under one of them and picks them up. Rocked three times, and then the two points close (1.55, 2.2, 2.85, 3.75)
//   saiShade   Your Shadow   the moon comes up behind one of them, so their shadow lies at her feet. She puts a foot on it (2.9)
//   saiWater   Still Water   two fingers to the floor and it is water. The blade goes round under it like a fin, and leaps (2.5, 3.4, 4.3: any order)
//   saiLend    Wear This     she peels the light off her blade and hangs it behind the head of one of you (no blow)
//   saiGive    Give It Back  it comes home, through whoever is wearing it: her hardest blow (2.9)
//
// At half her health she takes the band off her eyes (u.saiOpen; drawn in saint-open.js, saint-full.js). Then:
//   saiEyes    Eyes Open     no blow. A moon as wide as the stage comes up behind her, and every move after it is that moon
//   saiMoon    Moonfall      the blade hangs point down over one of you. How long it hangs is different each time; it lifts a little, then it drops
//   saiLook    Look at Me    the moon is an eye. Whoever it looks at is cut (4, any order)
//   saiFive    Five Moons    it comes apart into five. They light up in some order, each looking at somebody, and fall in that same order (5)
//   saiPluck   In My Hand    from here it is small. She takes the moon out of the sky between two fingers, and flicks it: each time it bounces off somebody it is bigger (3)
//   saiPlay    Shadow Play   she steps into the moon. Her shadow swings the blade in there, and the cuts land out here (2, then all, when her shadow is bigger than the moon)
//   saiBow     Moonbow       her blade is the bow and the moon is the arrows: it wanes a step with each (3), and the last goes up into it and comes down on everyone
//   saiFull    The Full Moon once, at a fifth of her health: up to it, all of you, off the floor; five cuts in front of it, a phase each; and then she drops it (5, then all)
//
// HER RULE, THE HALO. F.saiHalo = { s: her, w: who wears it, n: 0 new .. 4 full }. The wearer deals 50% more and mends a little at the end of each of
// their turns; every one of those turns fills it a step. Once it is full, her next turn takes it back. Brace hands it to whoever comes next, as full
// as it is; so does swapping them out. While it is out she takes 25% more: her blade has no light left in it.

const saiIs = u => !!u && u.kind === 'saint', saiB = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
const SAI_PASS = [5.5, 6.6, 7.55, 8.35, 9.05], SAI_LAND = 5.2;          // (The Full Moon: when each cut lands, and how long after the last of them the moon does)
Object.assign(MOVES, {
  saiWheel: {
    name: 'Moonwheel', who: 'saint', reach: 46, delay: 1.3,
    lead: [[0.3, 'whR', 0.28, 'out'], [0.56, 'whC', 0.24], [0.74, 'whC', 0], [0.94, 'whS', 0.2, 'out']],
    blows: [saiB(1.9, [[0, 'whS', 0]], { wt: 9, str: 0.75, body: true, wheel: 0 }), saiB(3.05, [[0, 'whS', 0]], { wt: 11, str: 0.95, big: true, body: true, wheel: 1 })],
    tail: [[1.04, 'whS', 0], [1.22, 'whD', 0.18, 'in'], [1.6, 'whD', 0], [1.94, 'whE', 0.32], [2.4, 'idle', 0.42]], end: 2.15,
  },
  saiCradle: {
    name: 'Cradle', who: 'saint', ranged: true, delay: 1.3,
    lead: [[0.36, 'crO', 0.34], [0.5, 'crO', 0], [0.52, 'crU', 0.02], [0.98, 'crU', 0]],
    blows: [0, 1, 2].map(i => saiB(1.6 + i * 0.66, [[0, i % 2 ? 'crB' : 'crA', 0.56]], { wt: 4, str: 0.34, rock: i })).concat(saiB(3.85, [[-0.56, 'crH', 0.3], [-0.3, 'crH', 0], [0, 'crS', 0.14, 'in']], { wt: 12, str: 0.95, big: true, shut: true })),
    tail: [[0.5, 'crS', 0], [0.95, 'crL', 0.4], [1.2, 'crL', 0], [1.22, 'wax', 0.02], [1.9, 'idle', 0.66]], end: 1.6,
  },
  saiShade: {
    name: 'Your Shadow', who: 'saint', ranged: true, delay: 1.5,
    lead: [[0.34, 'sdR', 0.3], [0.36, 'sdU', 0.02], [0.66, 'sdU', 0.28, 'out'], [0.95, 'sdU', 0], [1.4, 'sdW', 0.42], [1.8, 'sdC', 0.38], [2.2, 'sdF', 0.38], [2.5, 'sdH', 0.28]],
    blows: [saiB(2.95, [[-0.16, 'sdH', 0], [-0.07, 'sdD', 0.09, 'in'], [0, 'sdD', 0], [0.1, 'sdT', 0.1, 'out']], { wt: 16, str: 1.45, big: true, shade: true })],
    tail: [[0.7, 'sdT', 0], [1.1, 'sdC', 0.36], [1.14, 'wax', 0.02], [1.8, 'idle', 0.64]], end: 1.5,
  },
  saiWater: {
    name: 'Still Water', who: 'saint', ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => saiTrim(F, a),
    lead: [[0.5, 'waK', 0.46], [0.72, 'waK', 0], [0.82, 'waT', 0.1, 'in'], [1.1, 'waT', 0], [1.6, 'waL', 0.46]],
    blows: [0, 1, 2].map(i => saiB(2.6 + i * 0.92, [[-0.34, 'waG', 0.34], [-0.06, 'waG', 0], [0.06, 'waF', 0.12, 'out']], { wt: 8, str: 0.75, leap: i })),
    tail: [[0.5, 'waL', 0.4], [0.9, 'waL', 0], [0.92, 'wax', 0.02], [1.6, 'idle', 0.66]], end: 1.5,
  },
  // She draws a finger down the edge and the light comes off it, a thin ring; she looks at it, and lets it go. It lands behind a head
  saiLend: {
    name: 'Wear This', who: 'saint', ranged: true, delay: 0.9, aimAt: (F, u) => saiLow(F),
    lead: [[0.4, 'haT', 0.38], [1.02, 'haP', 0.6], [1.3, 'haH', 0.26], [1.62, 'haH', 0], [1.84, 'haG', 0.2, 'out'], [2.5, 'haG', 0], [3.1, 'idle', 0.58]], blows: [], tail: [], end: 3.2,
  },
  // She holds out a hand for it. Nothing happens. Then the fingers shut
  saiGive: {
    name: 'Give It Back', who: 'saint', ranged: true, delay: 1.6, signature: true, aimAt: (F, u) => (F.saiHalo ? F.saiHalo.w : saiLow(F)),
    lead: [[0.5, 'gvO', 0.48], [1.5, 'gvO', 0], [1.95, 'gvW', 0.44]],
    blows: [saiB(2.9, [[-0.3, 'gvW', 0], [-0.1, 'gvS', 0.1, 'in'], [0, 'gvP', 0.1, 'out']], { wt: 22, str: 2.1, big: true, give: true })],
    tail: [[0.62, 'gvP', 0], [1.1, 'gvR', 0.46], [1.5, 'gvR', 0], [2.1, 'idle', 0.56]], end: 1.9,
  },
  saiEyes: {
    name: 'Eyes Open', who: 'saint', ranged: true, delay: 0.6,
    lead: [[0.5, 'opA', 0.48], [0.8, 'opA', 0], [1.2, 'opB', 0.4], [1.6, 'opB', 0], [1.61, 'opP0', 0.01], [2, 'opP', 0.38, 'out'], [2.5, 'opP', 0], [2.9, 'opS', 0.4], [3.1, 'opS', 0], [3.11, 'opL', 0.01], [3.9, 'opL', 0], [4.3, 'opW', 0.36, 'out'], [5.7, 'opW', 0], [6.4, 'idle', 0.66]], blows: [], tail: [], end: 6.5,
  },
  saiMoon: {
    name: 'Moonfall', who: 'saint', ranged: true, delay: 1.5, plan: (F, a) => saiMoonPlan(F, a), lead: [],
    blows: [saiB(3.1, [], { wt: 20, str: 1.6, big: true, fallen: true })], tail: [[0.6, 'mfD', 0], [1.1, 'mfR', 0.46], [1.14, 'wax', 0.02], [1.8, 'idle', 0.64]], end: 1.6,
  },
  saiLook: {
    name: 'Look at Me', who: 'saint', ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => saiSpread(F, a),
    lead: [[0.42, 'lkC', 0.4], [1.1, 'lkC', 0], [1.5, 'lkO', 0.36, 'out'], [1.85, 'lkO', 0]],
    blows: [0, 1, 2, 3].map(i => saiB(2.3 + i * 0.62, [[-0.3, i % 2 ? 'lkA' : i ? 'lkB' : 'lkO', 0.02], [-0.1, i % 2 ? 'lkB0' : 'lkA0', 0.2], [0, i % 2 ? 'lkB' : 'lkA', 0.08, 'in']], { wt: 8, str: 0.52, look: i })),
    tail: [[0.5, 'lkB', 0], [0.9, 'lkC', 0.38], [1.3, 'lkC', 0], [1.9, 'idle', 0.56]], end: 1.7,
  },
  saiFive: {
    name: 'Five Moons', who: 'saint', ranged: true, spread: 'row', mix: true, delay: 1.6, signature: true, plan: (F, a) => { saiSpread(F, a); a.saiOrd = saiShuf(F, 5); },
    lead: [[0.45, 'fvD', 0.42], [1, 'fvU', 0.5, 'out'], [2.7, 'fvU', 0]],
    blows: [0, 1, 2, 3, 4].map(i => saiB(3.2 + i * 0.6, [[-0.26, i ? (i % 2 ? 'fvA' : 'fvB') : 'fvU', 0.02], [-0.1, i % 2 ? 'fvB0' : 'fvA0', 0.16], [0, i % 2 ? 'fvB' : 'fvA', 0.08, 'in']], { wt: 8, str: 0.46, five: i })),
    tail: [[0.5, 'fvA', 0], [1, 'fvD', 0.46], [1.6, 'idle', 0.56]], end: 1.6,
  },
  saiPluck: {
    name: 'In My Hand', who: 'saint', ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => { a.blows = a.blows.slice(0, F.living('hero').length > 1 ? 3 : 2); saiSpread(F, a); },
    lead: [[0.6, 'plU', 0.56], [1.1, 'plU', 0], [1.2, 'plP', 0.1, 'in'], [1.36, 'plP', 0], [1.46, 'plQ', 0.1], [1.56, 'plP', 0.1], [2, 'plL', 0.4], [2.7, 'plL', 0], [2.95, 'plF', 0.22], [3.12, 'plF', 0], [3.18, 'plG', 0.06, 'out']],
    blows: [0, 1, 2].map(i => saiB([3.55, 4.25, 5.1][i], [], { wt: [7, 11, 18][i], str: [0.45, 0.65, 1][i], big: i === 2, marble: i })),
    tail: [[0.1, 'plG', 0], [0.6, 'plR', 0.44], [1.5, 'plR', 0], [2.1, 'idle', 0.56]], end: 1.9,
  },
  saiPlay: {
    name: 'Shadow Play', who: 'saint', ranged: true, spread: 'row', mix: true, delay: 1.6, signature: true, plan: (F, a) => saiGroupPlan(F, a, 2, [3, 3.75], 5.1), lead: [],
    blows: [0, 1].map(i => saiB(3, [], { wt: 9, str: 0.6, play: i })).concat([0, 1, 2].map(i => saiB(5.1, [], { wt: 16, str: 0.8, big: true, crash: 1, grp: 1, play: 2 }))),
    tail: [[0.3, 'syC', 0], [0.9, 'syE', 0.5], [1.35, 'syE', 0], [1.36, 'syL', 0.01], [1.72, 'syL', 0], [2, 'syD', 0.1, 'in'], [2.3, 'syD', 0], [2.9, 'idle', 0.56]], end: 2.7,
  },
  saiBow: {
    name: 'Moonbow', who: 'saint', ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => saiBowPlan(F, a), lead: [],
    blows: [0, 1, 2].map(i => saiB(2.4, [], { wt: 8, str: 0.55, bow: i })).concat([0, 1, 2].map(i => saiB(6.5, [], { wt: 15, str: 0.75, big: true, crash: 1, grp: 1, bow: 3 }))),
    tail: [[0.4, 'bwV', 0], [1.1, 'bwE', 0.6], [1.8, 'idle', 0.66]], end: 1.7,
  },
  saiFull: {
    name: 'The Full Moon', who: 'saint', ranged: true, spread: 'row', mix: true, delay: 2, ult: true, signature: true, plan: (F, a) => saiFullPlan(F, a), lead: [],
    blows: [...[0, 1, 2, 3, 4].map(i => saiB(SAI_PASS[i], [], { wt: 10, str: 0.38, big: i === 4, roll: i })), ...[0, 1, 2].map(i => saiB(11 + 0.001 * i, [], { wt: 22, str: 0.9, big: true, crash: 1, grp: 1, land: true }))], tail: [], end: 3.9,
  },
});
// who each blow is for: everyone once, in an order of its own, and after that anybody but the one before
function saiShuf(F, n) { const o = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }
function saiSpread(F, a, B = a.blows) { const L = F.living('hero').filter(h => !h.off), o = saiShuf(F, L.length); if (!L.length) return; B.forEach((b, i) => { let k = i < L.length ? o[i] : Math.floor(F.rng() * L.length); if (i >= L.length && L.length > 1 && L[k] === B[i - 1].tgt) k = (k + 1) % L.length; b.tgt = L[k]; b.i = i; if (L.length < 3) b.def = Object.assign({}, b.def, { str: b.def.str * (L.length === 2 ? 0.8 : 0.55) }); }); a.target = B[0].tgt; }
const SAI_HANGS = [0.55, 1.15, 1.85];
// some blows one at a time (Ls: when), then one on everybody at N
function saiGroupPlan(F, a, n, Ls, N) { const t = a.t0, P = a.blows.slice(0, n), E = a.blows.slice(n), H = F.living('hero').filter(h => !h.off); saiSpread(F, a, P); P.forEach((b, i) => { b.L = t + Ls[i]; }); H.forEach((h, i) => { if (E[i]) { E[i].tgt = h; E[i].L = t + N + 0.001 * i; } }); a.blows = [...P, ...E.slice(0, H.length)]; a.blows.forEach((b, i) => { b.i = i; }); a.saiN = t + N;
  if (a.id === 'saiPlay') a.callKeys = [[t + 0.4, 'syT', 0.38], [t + 0.66, 'syK', 0.24], [t + 0.8, 'syJ', 0.12, 'out'], [t + 1.5, 'syJ', 0], [t + 1.51, 'syS', 0.01], [t + 2.3, 'syS', 0], [t + 2.7, 'syA0', 0.36], [P[0].L - 0.12, 'syA0', 0], [P[0].L, 'syA', 0.12, 'in'], [P[1].L - 0.4, 'syA', 0.02], [P[1].L - 0.12, 'syB0', 0.26], [P[1].L, 'syB', 0.12, 'in'], [P[1].L + 0.3, 'syB', 0], [a.saiN - 0.5, 'syC0', 0.46], [a.saiN - 0.14, 'syC0', 0], [a.saiN, 'syC', 0.14, 'in']]; }
// Moonbow: each draw is long or short, never the same order; the last is up, into the moon
function saiBowPlan(F, a) {
  const t = a.t0, o = saiShuf(F, 3), D = [0.5, 0.85, 1.3], K = [[t + 0.6, 'bwT', 0.56]], Ls = []; let s = 1.1; for (let i = 0; i < 3; i++) { const d = D[o[i]], L = s + 0.3 + d; Ls.push(L); K.push([t + s, i ? 'bwN' : 'bwN', i ? 0.2 : 0.4], [t + s + 0.3, 'bwD', 0.3], [t + L - 0.02, 'bwD', 0], [t + L + 0.05, 'bwR', 0.07, 'out'], [t + L + 0.2, 'bwR', 0]); s = L + 0.42; } a.saiDr = o.map(j => D[j]); const U = s + 0.95; a.saiUp = t + U; saiGroupPlan(F, a, 3, Ls, U + 1.15);
  K.push([t + s + 0.1, 'bwV0', 0.28], [t + s + 0.5, 'bwV1', 0.4], [t + U - 0.02, 'bwV1', 0], [t + U + 0.06, 'bwV', 0.08, 'out']); a.callKeys = K;
}
function saiMoonPlan(F, a) { const t = a.t0, w = SAI_HANGS[Math.floor(F.rng() * 3)], L = t + 2.05 + w; a.blows[0].L = L; a.saiW = w; a.callKeys = [[t + 0.36, 'mfU', 0.34], [t + 0.75, 'mfU', 0], [t + 1.2, 'mfP', 0.42], [L - 0.44, 'mfP', 0], [L - 0.14, 'mfG', 0.28], [L - 0.1, 'mfG', 0], [L, 'mfD', 0.1, 'in']]; }
// The Full Moon: five times through them, quicker each time; then quiet; then down on all of them
function saiFullPlan(F, a) {
  const t = a.t0, H = F.living('hero').filter(h => !h.off), n = H.length, P = a.blows.slice(0, 5), E = a.blows.slice(5, 5 + n), N = t + SAI_PASS[4] + SAI_LAND; saiSpread(F, a, P); P.forEach((b, i) => { b.L = t + SAI_PASS[i]; }); H.forEach((h, i) => { if (E[i]) { E[i].tgt = h; E[i].L = N + 0.001 * i; } });
  a.blows = [...P, ...E]; a.blows.forEach((b, i) => { b.i = i; }); a.saiN = N; a.saiH = H; const e = P[4].L, K = [[t + 0.6, 'fmA', 0.56], [t + 1.1, 'fmU', 0.4], [t + 1.3, 'fmU', 0], [t + 1.8, 'fmB', 0.46, 'out'], [t + 3.2, 'fmB', 0], [t + 3.9, 'fsS', 0.6]];
  P.forEach((b, i) => { K.push([b.L - 0.45, 'fsW', i ? 0.01 : 0.3], [b.L - 0.1, 'fsW', 0], [b.L, 'fsC', 0.1, 'in'], [b.L + 0.24, 'fsC', 0]); }); K.push([e + 0.5, 'fsS', 0.01], [e + 1.5, 'fsO', 0.8, 'out'], [N - 2.75, 'fsO', 0], [N - 2, 'fmH', 0.7], [N - 0.6, 'fmH', 0], [N - 0.2, 'fmT', 0.34], [N, 'fmD', 0.16, 'in'], [N + 0.9, 'fmD', 0], [N + 1.5, 'fsR', 0.56, 'out'], [N + 2.5, 'fsR', 0], [N + 3, 'fmE', 0.46], [N + 3.2, 'fmE', 0], [N + 3.8, 'idle', 0.56]); a.callKeys = K;
}
function saiTrim(F, a) { a.blows = a.blows.slice(0, Math.max(1, Math.min(3, F.living('hero').length))); a.blows.forEach((b, i) => { b.i = i; }); a.target = a.blows[0].tgt || a.target; }

// ---------------------------------------------------------------- her mind: none of the last two. The halo on her third turn, and again three turns after she has it back
function saiAi(F, u) {
  const m = u.mem, go = id => { m.last2 = m.last; m.last = id; return id; }, H = F.saiHalo; if (H && H.n >= SAI_FULL && F.living('hero').includes(H.w)) return 'saiGive';
  if (!u.saiOpen && u.hp <= u.hpMax * 0.6) return 'saiEyes';
  if (u.saiOpen && !m.full && u.hp <= u.hpMax * 0.2) { m.full = true; return go('saiFull'); }
  m.n = (m.n || 0) + 1; if (!H && m.n >= (m.lend || 3)) { m.lend = 1e9; return 'saiLend'; } if (m.n === 1) return go('saiCradle'); if (m.n === 2) return go('saiWheel');
  // (her eyes open: what she does with the moon, all six of them once, in any order, before anything twice)
  if (u.saiOpen) { if (!m.bag || !m.bag.length) m.bag = [...saiShuf(F, 3).map(i => ['saiPluck', 'saiPlay', 'saiBow'][i]), ...saiShuf(F, 3).map(i => ['saiMoon', 'saiLook', 'saiFive'][i])].filter(q => q !== m.last); return go(m.bag.shift()); }
  const ids = ['saiWheel', 'saiCradle', 'saiShade', 'saiWater'].filter(q => q !== m.last && q !== m.last2); return go(ids[Math.floor(F.rng() * ids.length)]);
}
KITS.saint = { name: 'The Saint', art: 'saint', bossy: true, hp: 39000, stats: { str: 184, mag: 155, def: 20, res: 20, spd: 48, eva: 0 }, stagger: 70, weak: [], resist: [], moves: ['saiWheel', 'saiCradle', 'saiShade', 'saiWater', 'saiLend', 'saiGive', 'saiEyes', 'saiMoon', 'saiLook', 'saiFive', 'saiPluck', 'saiPlay', 'saiBow', 'saiFull'], ai: saiAi };
FIGHTS.saint = { name: 'The Saint', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'saint', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.saintAct = withParty(FIGHTS.saint, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- the halo: in the engine (wrapped, not edited)
const SAI_FULL = 4, SAI_WEAR = { hit: 0.5, heal: 0.05, open: 0.25 };
const saiLow = F => F.living('hero').filter(h => !h.off).sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax || a.id - b.id)[0];
const saiWears = (F, u) => !!(F && F.saiHalo && F.saiHalo.w === u);
function saiPass(F, to, how) { const H = F.saiHalo; if (!H) return; const from = H.w; H.w = to; fightEmit(F, 'saiHalo', { unit: to, from, n: H.n, how }); }
function saiHome(F, how) { const H = F.saiHalo; if (!H) return; F.saiHalo = null; H.s.mem.lend = (H.s.mem.n || 0) + 4; fightEmit(F, 'saiHalo', { unit: null, from: H.w, n: H.n, how }); }
{
  const cq0 = cqBoost; cqBoost = function (F, a, b, beat) {
    let k = cq0(F, a, b, beat); const H = F.saiHalo; if (H) { if (H.w === (b.def.partner && a.partner ? a.partner : a.actor)) k *= 1 + SAI_WEAR.hit; if (saiIs(a.target)) k *= 1 + SAI_WEAR.open; } return k;
  };
  // (through them and home: the moment the blow has landed it is hers again)
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0(F, a, b); if (b.def.give && F.saiHalo) saiHome(F, 'back'); if ((a.id === 'saiFull' || a.id === 'saiPlay' || a.id === 'saiBow') && !a.done && typeof shrGroup === 'function') shrGroup(F, a, b); return r; };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F); if (!u || F.over) return r;
    if (a.id === 'saiEyes') { u.saiOpen = true; if (!F.saiHalo) u.mem.lend = u.mem.n + 3; return r; }
    if (a.id === 'saiLend' && !u.down && a.target && !a.target.down) { F.saiHalo = { s: u, w: a.target, n: 0 }; fightEmit(F, 'saiHalo', { unit: a.target, from: null, n: 0, how: 'lend' }); return r; }
    const H = F.saiHalo; if (!H) return r; if (H.s.down) { saiHome(F, 'end'); return r; } if (H.w.down) { saiHome(F, 'fell'); return r; }
    if (u !== H.w || a.free) return r;
    const to = u.brace && a.id === (KITS[u.kind].brace || 'brace') ? F.living('hero').filter(h => h !== u && !h.off).sort((x, y) => x.next - y.next || x.id - y.id)[0] : null; if (to) { saiPass(F, to, 'pass'); return r; }
    const heal = Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * SAI_WEAR.heal)); if (heal > 0) { u.hp += heal; fightEmit(F, 'heal', { unit: u, heal }); }
    if (H.n < SAI_FULL) { H.n++; fightEmit(F, 'saiHalo', { unit: u, from: u, n: H.n, how: 'fill' }); } return r;
  };
  const sw0 = fightSwap; fightSwap = function (F, out, inn) { const ok = sw0.apply(this, arguments); if (ok && saiWears(F, out)) saiPass(F, inn, 'swap'); return ok; };
  const nt0 = fightNextTurn; fightNextTurn = function (F) { const H = F.saiHalo; if (H && H.w.down) saiHome(F, 'fell'); return nt0(F); };          // (it burned or bled them out between turns)
}

// ---------------------------------------------------------------- its icon and words (main.js unitStatuses asks saiStatuses)
const SAI_EYES_SONG = 4.45;          // (into Eyes Open: her second song starts here, and nothing plays before that: js/music.js)
function saiStatuses(F, u, add) { const H = F.saiHalo; if (!H || u !== H.w) return; if (H.n >= SAI_FULL) add('saiHaloF'); else add('saiHalo', SAI_FULL - H.n); }
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'saiHalo', name: 'Halo', icon: 'saiHalo', unit: 'turn', short: 'Deals 50% more damage and heals a little each turn. When it fills, the Saint takes it back with her hardest attack.',
    full: 'The Saint\'s light. Whoever wears it deals 50% more damage and heals 5% of their max HP at the end of each turn. Each of those turns also fills it. After 4 turns it is full, and on her next turn she takes it back with her hardest attack. Brace gives it to the next fighter to act. Swapping the wearer out gives it to the new fighter. It does not empty when it moves. While a fighter has it, the Saint takes 25% more damage.' },
  { id: 'saiHaloF', name: 'Full Halo', icon: 'saiHaloF', short: 'The halo is full. On her next turn, the Saint takes it back with her hardest attack.',
    full: 'The halo is full, so on her next turn the Saint takes it back through whoever is wearing it. That is her hardest attack. Until then the wearer still deals 50% more damage. Brace gives it to the next fighter to act. Swapping the wearer out gives it to the new fighter.' },
]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }

// ---------------------------------------------------------------- the auto-battle: the wearer hits, she is hit while her light is out, and a full
// halo goes to someone who can take it (js/auto.js: what a move is worth, a Brace and a swap are asked for here)
const saiGiveDmg = (F, h) => { const H = F.saiHalo; return fightDamage(H.s, h, { str: MOVES.saiGive.blows[0].str }, {}, 1, F.K) * 0.8; };
const saiSoon = F => { const H = F.saiHalo; if (!H || H.n < SAI_FULL - 1) return false; const s = H.s.next, w = H.w.next; return H.n >= SAI_FULL || w <= s; };
function saiAutoOn() {          // (tools that load auto.js after this file call it themselves)
  if (typeof autoValue !== 'function' || autoValue.sai) return;
  const av = autoValue; autoValue = function (F, u, id, cmd, t, ctx) { const v = av(F, u, id, cmd, t, ctx), H = F.saiHalo; return !H || v <= 0 || !t || t.side === u.side ? v : v * (H.w === u ? 1 + SAI_WEAR.hit : 1) * (saiIs(t) ? 1 + SAI_WEAR.open : 1); };
  Object.assign(autoValue, av); autoValue.sai = true;
  const ao = autoOptions; autoOptions = function (F) {
    const out = ao(F), u = F.turn, H = F.saiHalo; if (!H || H.w !== u || !saiSoon(F)) return out; const d = saiGiveDmg(F, u), b = out.find(o => o.cmd === 'brace'), to = F.living('hero').filter(h => h !== u && !h.off).sort((x, y) => x.next - y.next)[0];
    if (b && to && d >= u.hp && to.hp > d * 1.05) { b.v = Math.max(b.v, (out[0] ? Math.max(...out.map(o => o.v)) : 0) + 1); out.sort((x, y) => y.v - x.v); } return out;
  };
  const as = autoSwap; autoSwap = function (F) {
    const H = F.saiHalo; if (H && H.n >= SAI_FULL && H.w.kind !== 'hero' && F.units.includes(H.w) && saiGiveDmg(F, H.w) >= H.w.hp) { const fit = (F.bench || []).filter(b => !b.down && b.hp > saiGiveDmg(F, b) * 1.05).sort((a, b) => b.hp - a.hp)[0]; if (fit && F.swap(H.w, fit)) return true; } return as(F);
  }; Object.assign(autoSwap, as);
}
saiAutoOn();
