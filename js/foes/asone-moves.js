'use strict';
// THE TWO AS ONE (plan 50): its rule, moves, kit, mind and test fights (data and engine only: tools/check.js loads this file in Node).
// Body: asone.js; how it comes, opens and falls: asone-fuse.js, asone-fx.js; its attacks as drawn: asone-acts.js (the first form),
// asone-acts2.js (the second).
//
// ITS RULE, TWO LIVES IN ONE BODY. u.aso = { hp: [his, hers], max, side, dn, left }. One side of it is turned to the party (side: 0 his, 1
// hers). Only that side is hurt, and that side makes the next attack; then it turns round. A pair move hurts both, and so does anything while
// it is staggered. When one side falls (dn) the other fights on, and after three turns brings it back (asoBack) with 40% of its health. It is
// beaten when both are down: bring them both low, then finish them together.
//
//   his     asoCut    Through the Cut       a cut in the air before him, and one beside each of you. He puts the sword in here and it comes out there (3); then her moon does (1)
//           asoPull   Come Closer           a black moon in the steel hand. One of you is dragged across the stage to it: the sword (2.35), her crescent from behind (3.1), the wing (4.2)
//   hers    asoShut   Shut the Moon         half a moon and half a night, one each side of somebody. They shut on them three times, and the last time they stop just short first (2.1, 2.95, 4.4)
//           asoDrop   Drop by Drop          the rain stops where it is. She touches one drop, and the light goes from drop to drop till it gets to you (3); and then all of it lets go (everyone)
//   both    asoHalf   Half Moon             they let go of each other. He comes from one side and she from the other, in turn (4), and then both at once (1)
//   half    asoOpen   (no name yet)         at half its health. No blow. The moon shuts with them in it, goes up, and is cut open from inside
//   opened  asoOrbit  Orbit (his)           it hangs over the middle of you and the five pieces go round it, wider and quicker, through one of you at a time (5)
//           asoSwing  The Pendulum (hers)   a moonblade as big as a house on a thread of light. It swings through you (4), she cuts the thread, and it drops (1)
//           asoSplit  Let Go (both)         it comes at you as one and splits on you (1); he cuts one of you and she another (2); one again in the air, and down, and split (1); round the last one, closer and closer, into one (1)
//           asoBoat   The Boat (both)       the crescent lifts all of you off the ground, up past the clouds. It goes by on its two wings and hits whoever is on that side (4); then it cuts the boat in two
//           asoNew    New Moon, Full Moon   once, at under two fifths: half the world black, half white, and the line between them is the sword. It crosses the stage five times; then the halves change places
//   last    asoAll    The Longest Night     once, at a fifth: everything it has (asone-last.js). Apart, eight cuts in turn, quicker and quicker; together, up under all
//                                           of you and into the sky; four more up there as one, three as two, through each other; the two halves of the moon shut
//                                           and their two wings make one sword, and it carries all of you back down with it (21 blows)
//   down    asoBack   Not Yet               the one still standing gives the other its hand (no blow)

const asoIs = u => !!u && u.kind === 'asone', asoB = (at, keys, o) => Object.assign({ at, input: 'guard', keys }, o);
const ASM = { half: 0.5, sky: 0.38, last: 0.2, back: 0.4, left: 3 };
const ASM_CUT = [2.3, 3.05, 3.7, 5.0], ASM_HALF = [2.15, 2.85, 3.5, 4.1, 5.75], ASM_DROP = [2.75, 3.5, 4.15, 5.95];
const ASM_ORB = [2.2, 2.75, 3.28, 3.78, 5.1], ASM_SWG = [2.45, 3.3, 4.1, 4.85, 6.5], ASM_BOAT = [3.1, 3.8, 4.5, 5.15, 6.95], ASM_APART = [1.9, 2.5, 3.0, 4.3, 6.2], ASM_NEW = [3.0, 3.75, 4.45, 5.1, 5.7, 7.75];
// The Longest Night, from its start: s the eight cuts, join, up (all of you), air (four), x (three times, all of you), moon (it is one again), hit (the sword, all of
// you), by (the clouds it takes you through, all of you), off it, and end (all of you)
const ASL = { part: 1.5, s: [2.35, 3.0, 3.6, 4.15, 4.67, 5.17, 5.65, 6.12], join: 6.5, up: 7.15, air: [8.7, 9.25, 9.78, 10.28], x: [11.15, 11.75, 12.35], moon: 13.5, full: 15.1, hit: 15.95, by: [16.6, 17.2, 17.8], land: 18.65, end: 19.6 };
const ASL_G = [ASL.up, ...ASL.x, ASL.hit, ...ASL.by, ASL.end];
Object.assign(MOVES, {
  asoAll: {
    name: 'The Longest Night', who: 'asone', asoSide: 2, ranged: true, spread: 'row', mix: true, delay: 2.1, ult: true, signature: true, plan: (F, a) => aslPlan(F, a),
    lead: [], blows: [...ASL.s.map((s, i) => asoB(s, [], { wt: 6, str: 0.19, one: i })), ...[0, 1, 2].map(() => asoB(ASL.up, [], { wt: 12, str: 0.18, mag: 0.04, big: true, crash: 1, grp: 1 })), ...ASL.air.map((s, i) => asoB(s, [], { wt: 7, str: 0.21, air: i })),
      ...ASL_G.slice(1).flatMap((s, g) => [0, 1, 2].map(() => asoB(s, [], g === 7 ? { wt: 22, str: 0.53, mag: 0.24, big: true, crash: 1, grp: 9 } : { wt: g === 3 ? 15 : 9, str: g === 3 ? 0.24 : 0.11, mag: g === 3 ? 0.06 : 0.02, big: g === 3, crash: 1, grp: g + 2 })))],
    tail: [[1.5, 'xlV', 0], [1.95, 'xlE', 0.4], [2.6, 'xlE', 0], [3.3, 'two', 0.66]], end: 3.4,
  },
  asoCut: {
    name: 'Through the Cut', who: 'asone', asoSide: 0, ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => { saiSpread(F, a); a.asoW = a.blows.map((b, i) => (i === 3 ? 1 : Math.floor(F.rng() * 3))); asoWide(a); },
    lead: [[0.42, 'ctG', 0.4], [0.6, 'ctG', 0], [0.7, 'ctC', 0.1, 'in'], [1, 'ctC', 0], [1.4, 'ctR', 0.38]],
    blows: [0, 1, 2].map(i => asoB(ASM_CUT[i], [[-0.34, i ? 'ctT' : 'ctR', 0], [-0.1, 'ctR', i ? 0.2 : 0], [0, 'ctT', 0.1, 'in']], { wt: 8, str: 0.62, stab: i })).concat(asoB(ASM_CUT[3], [[-0.92, 'ctT', 0.02], [-0.5, 'ctM', 0.4], [-0.34, 'ctM', 0], [-0.22, 'ctP', 0.12, 'in'], [0, 'ctP', 0]], { wt: 13, str: 0.95, big: true, through: true })),
    tail: [[0.5, 'ctP', 0], [1.2, 'idle', 0.66]], end: 1.35,
  },
  asoPull: {
    name: 'Come Closer', who: 'asone', asoSide: 0, ranged: true, delay: 1.4,
    lead: [[0.45, 'plO', 0.42, 'out'], [0.9, 'plO', 0], [1.4, 'plF', 0.45], [1.95, 'plF', 0], [2.12, 'plG', 0.16]],
    blows: [asoB(2.35, [[-0.12, 'plG', 0], [-0.05, 'plT', 0.07, 'in'], [0, 'plK', 0.05, 'lin'], [0.09, 'plU', 0.09, 'out']], { wt: 8, str: 0.6, pull: 0 }), asoB(3.15, [[-0.5, 'plU', 0], [-0.2, 'plH', 0.28], [0, 'plC', 0.12, 'in'], [0.1, 'plC', 0]], { wt: 8, str: 0.6, pull: 1 }), asoB(4.3, [[-0.45, 'plV', 0.5, 'out'], [-0.14, 'plV', 0], [0, 'plW', 0.13, 'in'], [0.12, 'plX', 0.12, 'out']], { wt: 14, str: 0.95, big: true, gust: true, pull: 2 })],
    tail: [[0.6, 'plX', 0], [1.3, 'idle', 0.66]], end: 1.5,
  },
  asoShut: {
    name: 'Shut the Moon', who: 'asone', asoSide: 1, ranged: true, delay: 1.4,
    lead: [[0.4, 'smU', 0.38], [0.62, 'smU', 0], [0.64, 'smO', 0.02], [1.2, 'smW', 0.5], [1.8, 'smW', 0]],
    blows: [asoB(2.15, [[-0.22, 'smW2', 0.14], [0, 'smC', 0.12, 'in'], [0.12, 'smC', 0]], { wt: 7, str: 0.5, shut: 0 }), asoB(3.05, [[-0.5, 'smV', 0.34], [-0.12, 'smV', 0], [0, 'smD', 0.12, 'in'], [0.12, 'smD', 0]], { wt: 7, str: 0.5, shut: 1 }), asoB(4.55, [[-1.02, 'smX', 0.42], [-0.84, 'smN', 0.12, 'in'], [-0.14, 'smN', 0], [0, 'smE', 0.12, 'in'], [0.1, 'smE', 0]], { wt: 14, str: 1.05, big: true, shut: 2 })],
    tail: [[0.55, 'smE', 0], [0.95, 'smU', 0.38], [0.97, 'smB', 0.02], [1.55, 'idle', 0.56]], end: 1.6,
  },
  asoDrop: {
    name: 'Drop by Drop', who: 'asone', asoSide: 1, ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => { saiGroupPlan(F, a, 3, ASM_DROP, ASM_DROP[3]); asoWide(a); },
    lead: [[0.6, 'drU', 0.55], [1.25, 'drU', 0], [1.4, 'drF', 0.14, 'in'], [1.56, 'drF', 0]],
    blows: [0, 1, 2].map(i => asoB(ASM_DROP[i], i < 2 ? [[-0.5, 'drU', 0.2], [-0.4, 'drF', 0.1, 'in'], [-0.2, 'drF', 0]] : [[0, 'drF', 0]], { wt: 7, str: 0.5, mag: 0.1, drop: i })).concat([0, 1, 2].map(i => asoB(ASM_DROP[3], i ? [] : [[-1.1, 'drH', 0.5], [-0.3, 'drH', 0], [0, 'drC', 0.16, 'in']], { wt: 13, str: 0.75, big: true, crash: 1, grp: 1, drop: 3 }))),
    tail: [[0.5, 'drC', 0], [1.2, 'idle', 0.66]], end: 1.4,
  },
  asoHalf: {
    name: 'Half Moon', who: 'asone', asoSide: 2, ranged: true, spread: 'row', mix: true, delay: 1.7, signature: true, plan: (F, a) => { saiSpread(F, a); a.blows.slice(0, 4).forEach((b, i) => { b.his = i % 2 === 0; }); },
    lead: [[0.45, 'hfA', 0.42], [0.7, 'hfA', 0], [0.82, 'hfB', 0.1, 'out'], [0.84, 'hfO', 0.02]],
    blows: [0, 1, 2, 3, 4].map(i => asoB(ASM_HALF[i], [], { wt: i === 4 ? 16 : 8, str: i === 4 ? 1.0 : 0.5, big: i === 4, halfN: i })),
    tail: [[0.86, 'hfO', 0], [0.88, 'hfJ', 0.02], [1.02, 'hfK', 0.12, 'in'], [1.3, 'hfK', 0], [1.9, 'idle', 0.56]], end: 1.95,
  },
  asoOrbit: {
    name: 'Orbit', who: 'asone', asoSide: 0, ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => saiSpread(F, a),
    lead: [[0.4, 'orA', 0.38], [0.62, 'orB', 0.16, 'out'], [1.5, 'orH', 0.5], [1.9, 'orH', 0]],
    blows: [0, 1, 2, 3].map(i => asoB(ASM_ORB[i], [[-0.22, i % 2 ? 'orH' : 'orN', 0.14], [0, i % 2 ? 'orR' : 'orL', 0.12, 'in']], { wt: 8, str: 0.46, orb: i })).concat(asoB(ASM_ORB[4], [[-0.95, 'orU', 0.3, 'out'], [-0.16, 'orU', 0], [0, 'orD', 0.12, 'in']], { wt: 15, str: 1.05, big: true, orb: 4 })),
    tail: [[0.5, 'orD', 0], [1.1, 'orH', 0.5], [1.7, 'two', 0.55]], end: 1.8,
  },
  asoSwing: {
    name: 'The Pendulum', who: 'asone', asoSide: 1, ranged: true, spread: 'row', mix: true, delay: 1.5, signature: true, plan: (F, a) => saiSpread(F, a),
    lead: [[0.5, 'swA', 0.46], [0.9, 'swU', 0.3, 'out'], [1.5, 'swU', 0]],
    blows: [0, 1, 2, 3].map(i => asoB(ASM_SWG[i], [[-0.34, i % 2 ? 'swR' : 'swL', 0.34], [0.06, i % 2 ? 'swL' : 'swR', 0.4]], { wt: 10, str: 0.52, swing: i })).concat(asoB(ASM_SWG[4], [[-1.0, 'swU', 0.4], [-0.3, 'swU', 0], [-0.2, 'swC', 0.08, 'in'], [0, 'swC', 0]], { wt: 16, str: 1.15, big: true, swing: 4 })),
    tail: [[0.6, 'swC', 0], [1.4, 'two', 0.7]], end: 1.6,
  },
  asoBoat: {
    name: 'The Boat', who: 'asone', asoSide: 2, ranged: true, spread: 'row', mix: true, delay: 1.7, signature: true, plan: (F, a) => asoGroups(F, a, 4, ASM_BOAT, [ASM_BOAT[4]]),
    lead: [[0.45, 'boA', 0.42], [0.8, 'boA', 0], [1.5, 'boB', 0.6], [2.2, 'boF', 0.4]],
    blows: [0, 1, 2, 3].map(i => asoB(ASM_BOAT[i], [[-0.16, 'boF', 0.14], [0, i % 2 ? 'boM' : 'boN', 0.1, 'in'], [0.2, 'boF', 0.2]], { wt: 9, str: 0.5, pass: i })).concat([0, 1, 2].map(i => asoB(ASM_BOAT[4], i ? [] : [[-0.9, 'boU', 0.4], [-0.16, 'boU', 0], [0, 'boD', 0.1, 'in']], { wt: 16, str: 0.95, big: true, crash: 1, grp: 1, pass: 4 }))),
    tail: [[0.7, 'boD', 0], [1.5, 'wide', 0.5], [2.1, 'two', 0.5]], end: 2.2,
  },
  asoSplit: {
    name: 'Let Go', who: 'asone', asoSide: 2, ranged: true, spread: 'row', mix: true, delay: 1.6, signature: true, plan: (F, a) => saiSpread(F, a),
    lead: [[0.4, 'orA', 0.38], [0.95, 'spA', 0.4, 'out'], [1.5, 'spA', 0], [1.64, 'spD', 0.12, 'in']],
    blows: [asoB(ASM_APART[0], [[0, 'spD', 0], [0.02, 'spO', 0.01]], { wt: 9, str: 0.5, apart: 0 }), asoB(ASM_APART[1], [], { wt: 8, str: 0.46, apart: 1 }), asoB(ASM_APART[2], [[0, 'spO', 0]], { wt: 8, str: 0.46, apart: 2 }), asoB(ASM_APART[3], [[-0.62, 'spO', 0], [-0.61, 'spJ', 0.01], [-0.42, 'spB', 0.14, 'out'], [-0.28, 'spB', 0], [-0.14, 'spD', 0.12, 'in'], [0, 'spD', 0], [0.02, 'spO', 0.01]], { wt: 9, str: 0.5, apart: 3 }), asoB(ASM_APART[4], [[-0.01, 'spO', 0], [0, 'spJ', 0.01]], { wt: 16, str: 1.1, big: true, apart: 4 })],
    tail: [[0.02, 'spJ', 0.01], [0.16, 'spB', 0.13, 'out'], [0.7, 'spB', 0], [1.6, 'two', 0.8]], end: 1.8,
  },
  asoNew: {
    name: 'New Moon, Full Moon', who: 'asone', asoSide: 2, ranged: true, spread: 'row', mix: true, delay: 1.9, signature: true, plan: (F, a) => asoGroups(F, a, 0, [], ASM_NEW),
    lead: [[0.5, 'nwA', 0.46], [0.75, 'nwA', 0], [1.0, 'nwB', 0.2, 'out'], [1.9, 'nwB', 0], [2.3, 'nwR', 0.3]],
    blows: [0, 1, 2, 3, 4].flatMap(g => [0, 1, 2].map(i => asoB(ASM_NEW[g], i ? [] : [[-0.24, 'nwR', 0.16], [-0.02, 'nwK', 0.14, 'in'], [0.22, 'nwK', 0]], { wt: 11, str: 0.3, mag: 0.08, crash: 1, grp: g + 1, line: g }))).concat([0, 1, 2].map(i => asoB(ASM_NEW[5], i ? [] : [[-1.2, 'nwT', 0.5], [-0.62, 'nwT', 0], [0, 'nwE', 0.56, 'in']], { wt: 20, str: 0.75, mag: 0.3, big: true, crash: 1, grp: 6, line: 5 }))),
    tail: [[0.9, 'nwE', 0], [1.7, 'wide', 0.6], [2.4, 'two', 0.6]], end: 2.5,
  },
  asoOpen: { name: 'Two Wings', who: 'asone', ranged: true, delay: 0.6, lead: [[0.5, 'idle', 0]], blows: [], tail: [], end: 10.6 },
  asoBack: { name: 'Not Yet', who: 'asone', ranged: true, delay: 0.9, plan: (F, a) => asoWide(a), lead: [[0.6, 'bkA', 0.56], [1.1, 'bkA', 0], [1.7, 'bkB', 0.5], [2.1, 'bkB', 0], [2.3, 'bkC', 0.16, 'out'], [2.8, 'bkC', 0], [3.4, 'idle', 0.56]], blows: [], tail: [], end: 3.5 },
});
// opened, it makes the moves of the first form with the second one's body (their poses are called the same with a w before them: asone-acts2.js)
// (2026-12-29) the poses js/anim62 and js/anim63 made out of these (ctC62w_asoCut) have no such twin, and a pose that isn't there stops the game: it's made here, once, from the big twin and what they changed
function asoBigPose(n) {
  const P = ART.asone.poses, k = 'w' + n; if (n === 'idle') return 'two'; if (P[k]) return k; const m = n.replace(/6[23].*$/, ''), A = P[m], B = P['w' + m], C = P[n]; if (!A || !B || !C) return P[n] ? n : 'two';
  const o = Object.assign({}, B); for (const c in C) if (typeof C[c] === 'number' && typeof A[c] === 'number' && typeof B[c] === 'number') o[c] = B[c] + C[c] - A[c]; P[k] = o; return k;
}
function asoWide(a) {
  if (!a.actor.asoWide) return; const w = K => K.map(([t, n, ...r]) => [t, asoBigPose(n), ...r]); a.move = Object.assign({}, a.move, { lead: w(a.move.lead), tail: w(a.move.tail) }); if (a.callKeys) a.callKeys = w(a.callKeys); a.blows.forEach(b => { b.def = Object.assign({}, b.def, { keys: w(b.def.keys || []) }); });
}

// n blows on one of them at a time, when Ls says; then blows on all of them at once, when Gs says (b.def.grp 1, 2 ..)
function asoGroups(F, a, n, Ls, Gs) {
  const t = a.t0, P = a.blows.slice(0, n), E = a.blows.slice(n), H = F.living('hero').filter(h => !h.off); if (n) saiSpread(F, a, P); P.forEach((b, i) => { b.L = t + Ls[i]; }); const G = Gs.flatMap((L, g) => E.filter(b => b.def.grp === g + 1).slice(0, H.length).map((b, i) => { b.tgt = H[i]; b.L = t + L + 0.001 * i; return b; }));
  a.blows = [...P, ...G]; a.blows.forEach((b, i) => { b.i = i; }); if (a.blows[0]) a.target = a.blows[0].tgt;
}

// The Longest Night: who each one is for, in the order they land; its poses, on the fight clock
function aslPlan(F, a) {
  const t = a.t0, H = F.living('hero').filter(h => !h.off), n = H.length, P = a.blows.filter(b => !b.def.grp), c = {}; saiSpread(F, a, P); P.forEach(b => { b.L = t + (b.def.one != null ? ASL.s[b.def.one] : ASL.air[b.def.air]); });
  a.blows = a.blows.filter(b => { if (!b.def.grp) return true; const g = b.def.grp, i = c[g] = c[g] == null ? 0 : c[g] + 1; if (i >= n) return false; b.tgt = H[i]; b.L = t + ASL_G[g - 1] + 0.001 * i; return true; }); a.blows.forEach((b, i) => { b.i = i; }); if (a.blows[0]) a.target = a.blows[0].tgt;
  const K = a.callKeys = [], k = (s, p, i, e) => K.push([t + s, p, i, e]); k(0.6, 'xlA', 0.55); k(1.2, 'xlA', 0); k(ASL.part, 'xlB', 0.16, 'in'); k(ASL.part + 0.02, 'spO', 0.01); k(ASL.join - 0.01, 'spO', 0); k(ASL.join, 'xlL', 0.01); k(ASL.up - 0.12, 'xlL', 0); k(ASL.up, 'xlR', 0.1, 'in'); k(ASL.up + 0.5, 'xlR', 0);
  ASL.air.forEach((s, i) => { k(s - 0.2, i % 2 ? 'xlC' : 'xlD', 0.16, 'out'); k(s, i % 2 ? 'xlG' : 'xlF', 0.12, 'in'); k(s + 0.12, i % 2 ? 'xlG' : 'xlF', 0); }); k(ASL.air[3] + 0.4, 'spJ', 0.2); k(ASL.air[3] + 0.42, 'spO', 0.01); k(ASL.moon - 0.01, 'spO', 0); k(ASL.moon, 'spJ', 0.01); k(ASL.moon + 0.5, 'xlH', 0.46, 'out'); k(ASL.hit - 0.62, 'xlH', 0); k(ASL.hit - 0.18, 'xlW', 0.42); k(ASL.hit, 'xlS', 0.15, 'in');
  ASL.by.forEach(s => { k(s - 0.16, 'xlQ', 0.24); k(s, 'xlS', 0.11, 'in'); }); k(ASL.by[2] + 0.2, 'xlS', 0); k(ASL.by[2] + 0.55, 'xlH', 0.3); k(ASL.end - 0.3, 'xlN', 0.4); k(ASL.end, 'xlV', 0.12, 'in');
}
// (nobody left to hit: the rest of it doesn't happen)
function aslStop(a) {
  if (a.id !== 'asoAll' || !a.done || a.bi >= a.blows.length || a.aslOff) return; a.aslOff = true; const l = a.lastL, s = l - a.t0; a.callKeys = a.callKeys.filter(k => k[0] - k[2] < l + 0.1); const two = (s > ASL.part && s < ASL.join) || (s > ASL.air[3] + 0.3 && s < ASL.moon);
  a.move = Object.assign({}, a.move, { tail: two ? [[0.38, 'spO', 0], [0.4, 'spJ', 0.01], [0.62, 'spB', 0.18, 'out'], [1.1, 'spB', 0], [1.9, 'two', 0.76]] : [[0.5, 'spB', 0.4], [1.1, 'spB', 0], [1.9, 'two', 0.76]] }); a.endT = l + (a.tailLate || 0) + 2.1;
}

// ---------------------------------------------------------------- two lives (in the engine: wrapped, not edited)
function asoMind(u) { if (!u.aso || u.aso.max * 2 !== u.hpMax) { u.hpMax = 2 * Math.round(u.hpMax / 2); u.hp = Math.min(u.hp, u.hpMax); const m = u.hpMax / 2, h = u.hp / 2; u.aso = { max: m, hp: [Math.ceil(h), Math.floor(h)], side: 0, dn: null, left: 0 }; } const A = u.aso, n = A.hp[0] + A.hp[1]; if (n !== u.hp && n > 0 && u.hp > 0) { A.hp[0] = Math.round(A.hp[0] * u.hp / n); A.hp[1] = u.hp - A.hp[0]; } return A; }          // (its health set from outside: both by the same part)
const asoBoth = (F, u) => !!(u.broken || (F.act && F.act.actor !== u && F.act.move && F.act.move.pair)), asoNow = u => (u.aso.dn != null ? 1 - u.aso.dn : u.aso.side);
function asoTell(F, u, how) { fightEmit(F, 'asoSide', { unit: u, side: asoNow(u), how }); }
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (asoIs(u)) asoMind(u); return F; };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    if (!asoIs(u) || u.down || !(dmg > 0)) return fh0(F, u, dmg); const A = asoMind(u), S = A.dn != null ? [1 - A.dn] : asoBoth(F, u) ? [0, 1] : [A.side]; let n = 0; for (const s of S) { const d = Math.min(A.hp[s], dmg); A.hp[s] -= d; n += d; }
    const r = fh0(F, u, n); if (u.down) return r; u.hp = A.hp[0] + A.hp[1]; if (A.dn == null) for (const s of [0, 1]) if (A.hp[s] <= 0) { A.dn = s; A.left = ASM.left; A.side = 1 - s; asoTell(F, u, 'out'); break; } return r;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0(F, a, b); if (asoIs(a.actor)) { if (!a.done) shrGroup(F, a, b); aslStop(a); } return r; };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = fe0(F); if (!asoIs(u) || u.down || F.over) return r; const A = asoMind(u);
    if (a.id === 'asoOpen') { u.asoWide = true; u.stance = 'two'; return r; }          // (once it is open it stays open)
    if (a.id === 'asoBack') { const s = A.dn; if (s == null) return r; A.hp[s] = Math.round(A.max * ASM.back); A.dn = null; A.side = s; u.hp = A.hp[0] + A.hp[1]; asoTell(F, u, 'back'); return r; }
    if (A.dn != null) { A.left = Math.max(0, A.left - 1); asoTell(F, u, 'count'); } else { A.side = 1 - A.side; asoTell(F, u, 'turn'); } return r;
  };
}

// ---------------------------------------------------------------- its mind: whoever is turned to you moves next. Every fourth turn, the two of them (opened, every third)
const ASM_HIS = [['asoCut', 'asoPull'], ['asoOrbit', 'asoCut']], ASM_HERS = [['asoShut', 'asoDrop'], ['asoSwing', 'asoDrop']], ASM_TWO = [['asoHalf'], ['asoSplit', 'asoBoat']];
const asoPhaseMove = (F, u) => !u.asoWide && u.hp <= u.hpMax * ASM.half ? 'asoOpen' : null;
function asoAi(F, u) {
  const m = u.mem, A = asoMind(u), w = u.asoWide ? 1 : 0, phase = asoPhaseMove(F, u);
  if (phase) { m.n = 0; m.two = null; return phase; }
  if (A.dn != null && A.left <= 0) return 'asoBack';
  if (w && !m.ult && u.hp <= u.hpMax * ASM.last) { m.ult = m.sky = true; return 'asoAll'; } if (w && !m.sky && u.hp <= u.hpMax * ASM.sky) { m.sky = true; return 'asoNew'; }
  m.n = (m.n || 0) + 1; const T = ASM_TWO[w]; if (A.dn == null && m.n % (w ? 3 : 4) === (w ? 2 : 3)) { m.two = (m.two == null ? -1 : m.two) + 1; return T[m.two % T.length]; } const s = asoNow(u), L = (s ? ASM_HERS : ASM_HIS)[w], k = 'i' + s; m[k] = m[k] == null ? 0 : m[k] + 1; return L[m[k] % L.length];
}
KITS.asone = { name: 'The Two as One', art: 'asone', bossy: true, hp: 32500, stats: { str: 143, mag: 131, def: 21, res: 21, spd: 48, eva: 0 }, stagger: 80, weak: [], resist: [], moves: ['asoCut', 'asoPull', 'asoShut', 'asoDrop', 'asoHalf', 'asoOpen', 'asoOrbit', 'asoSwing', 'asoSplit', 'asoBoat', 'asoNew', 'asoAll', 'asoBack'], ai: asoAi,
  // Leave the other side's countdown on the normal clock.
  phaseMove: (F, u, natural) => !natural && u.aso?.dn != null ? null : asoPhaseMove(F, u) };
FIGHTS.asone = { name: 'The Two as One', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'asone', x: 452, y: FIGHT_Y }] };
if (typeof withParty === 'function') FIGHTS.asoneAct = withParty(FIGHTS.asone, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- its icons and words (main.js unitStatuses asks asoStatuses)
function asoStatuses(F, u, add) { if (!asoIs(u) || u.down || !u.aso) return; if (u.aso.dn != null) add(u.aso.dn ? 'asoNoHer' : 'asoNoHim', u.aso.left); else add(u.aso.side ? 'asoHer' : 'asoHim'); }
{
  const all = ' It has two health bars, his and hers. Your hits only hurt the side turned to you, and that side makes the next attack. Then it turns around. Pair moves hurt both sides, and so does anything while it\'s staggered. When one side falls, you have 3 turns to finish the other, or it brings the first one back with 40% of its health.';
  if (typeof GLOSSARY !== 'undefined') for (const e of [
    { id: 'asoHim', name: 'His Side', icon: 'asoHim', short: 'His side is turned to you. Your hits hurt him, not her, and he attacks next. Then it turns around.', full: 'His side is turned to you.' + all },
    { id: 'asoHer', name: 'Her Side', icon: 'asoHer', short: 'Her side is turned to you. Your hits hurt her, not him, and she attacks next. Then it turns around.', full: 'Her side is turned to you.' + all },
    { id: 'asoNoHim', name: 'He Is Down', icon: 'asoNoHim', unit: 'turn', short: 'His side is down. Finish her before the count runs out, or she brings him back.', full: 'His side is down.' + all },
    { id: 'asoNoHer', name: 'She Is Down', icon: 'asoNoHer', unit: 'turn', short: 'Her side is down. Finish him before the count runs out, or he brings her back.', full: 'Her side is down.' + all },
  ]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
}

// ---------------------------------------------------------------- the auto-battle: what is past the end of one bar is wasted, finishing one side early
// is a mistake while the other is still well, and what hurts both is worth more
function asoAutoOn() {          // (tools that load auto.js after this file call it themselves)
  if (typeof autoValue !== 'function' || autoValue.aso) return;
  const av = autoValue; autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av(F, u, id, cmd, t, ctx); if (v <= 0 || !asoIs(t) || !t.aso) return v; const A = t.aso, m = MOVES[id], s = asoNow(t), o = 1 - s; if (A.dn != null) return v;
    if (t.broken || (m && m.pair)) return v * 1.6; if (A.hp[s] < A.max * 0.12 && A.hp[o] > A.max * 0.42) return v * 0.35; return v;
  }; Object.assign(autoValue, av); autoValue.aso = true;
}
asoAutoOn();
