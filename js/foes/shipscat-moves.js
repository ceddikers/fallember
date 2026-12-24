'use strict';
// THE SHIP'S CAT (area 5 act 2, plan 77 number 13): what it does, its rule, its mind (data and engine only). Drawn in shipscat.js, effects in shipscat-fx.js. Names start with shc.
//
// A cat. It comes with the others and doesn't take a side.
//
// ITS RULE: IT'S COMFORTABLE. It sits on somebody (u.shcOn: who, by id; h.shcCat: the cat on them).
//  - A fighter with the cat on them has to lift it off before they can do anything that needs getting up: one press, and it has to be exactly right (shcLift).
//    Clean: they get on with what they chose. Not clean: that was their turn. They can Brace, use an item or trade without getting up.
//  - A friend can lift it off them: Attack, aimed at the cat. That's the friend's turn.
//  - Trade passes the cat on, to an enemy as well. An enemy with a cat on them loses their next two turns.
//  - Somebody who's hit hard while it's on them loses the cat too.
//  - It can't be hit, or aimed at while there's anybody else. Its bar is how long it'll stay (u.hp, SHC_STAY of its own turns, or SHC_ALONE with nobody else to annoy): each clean lift takes one off. Then it goes. With nobody else left on its side it goes at once.
//
//   shcSit    Comfortable     walks up, thinks about it, jumps. Clean: you've stepped back, and it lands on the deck. Otherwise it's on you
//   shcNo     No              one paw. 1 damage
//   shcDash   For No Reason   once round everybody at full speed. 1 damage, and whoever it trips goes a bit later
//   shcDoze   Asleep          a turn gone by
//   shcStare  Staring         with the Goose: a whole round of it
//   shcLeave  Bored           it has a stretch, and that's that
//   shcLift   (theirs)        the press that lifts it off
const SHC_STAY = 5, SHC_ALONE = 3, SHC_FOE = 2, SHC_TRIP = 0.18, shcIs = u => !!u && u.kind === 'shipscat';
const SHC_BT = { shcSit: [0, 0.46, 0.92], shcNo: [0, 1, 2], shcDash: [0, 0.34, 0.7] }, SHC_LW = [0, 0.42, 0.2, 0.72];
const shcCat = F => F.units.find(u => shcIs(u) && !u.down) || null, shcHas = (F, c) => (c && c.shcOn != null ? F.units.find(q => q.id === c.shcOn && !q.down) || null : null);
// what isn't allowed to be stood up for
const SHC_SITS = new Set(['brace', 'item', 'swap', 'whistle', 'trade']);
function shcPut(F, c, h, o = {}) { if (!c || !h || c.down || h.down || h.shcCat != null) return false; shcOff(F, c, 'move'); c.shcOn = h.id; c.shcLast = h.id; h.shcCat = c.id; h.shcN = 0; if (h.side === 'hero') { h.shcSt = h.stance || null; h.stance = 'kneel'; } fightEmit(F, 'shcOn', { unit: h, cat: c, why: o.why || 'sit', from: o.from || null }); return true; }
function shcOff(F, c, why, by) { const h = c && c.shcOn != null ? F.units.concat(F.bench || []).find(q => q.id === c.shcOn || q.shcCat === c.id) : null; if (!c || c.shcOn == null) return null; c.shcOn = null; if (h) { h.shcCat = null; if (h.stance === 'kneel') h.stance = h.shcSt || null; h.shcSt = null; } fightEmit(F, 'shcOff', { unit: h || c, cat: c, why, by: by || null }); return h; }
// that's enough of this. (u.shcGo: the only thing that takes its bar all the way down)
function shcGone(F, c, why) { if (!c || c.down) return; shcOff(F, c, 'go'); c.shcBed = null; c.gooSt = null; c.shcGo = why || 'bored'; fightEmit(F, 'shcGo', { unit: c, why: c.shcGo }); fightHurt(F, c, c.hpMax + 9); }
const shcMates = (F, u) => F.living('enemy').filter(q => q !== u && !shcIs(q) && !q.off);
// where it stands to jump on somebody, and to reach them with a paw (measured on the picture)
const SHC_AT = { jump: 54, lap: 19, no: 24 };

// ---------------------------------------------------------------- the plans. It starts from wherever it's got to: a lap, his nets, or its coil of rope
function shcFrom(F, u) { const h = shcHas(F, u); if (h) { const L = shcSpot(h); return { x: h.x + L.x, gy: h.y + L.y - u.y, z: L.z, on: true, h }; } const b = u.shcBed != null ? F.units.find(q => q.id === u.shcBed && !q.down) : null; if (b) return { x: b.x + SHC_BED.x, gy: b.y + SHC_BED.y - u.y, z: SHC_BED.z, on: true, h: b }; return { x: u.x, gy: 0, z: SHC_COIL, on: false }; }
const SHC_COIL = 7, SHC_BED = { x: -34, y: 3, z: 9 };          // (how high off the deck its rope is, and his nets)
// how it lies on each of them. x and y from their feet, z up
const shcSpot = h => (h.side === 'hero' ? { x: SHC_AT.lap, y: 2, z: 2 } : h.kind === 'goose' ? { x: 6, y: 2, z: 17 } : h.kind === 'netmender' ? { x: -13, y: 3, z: 15 } : { x: -18, y: 3, z: 0 });
// down off whatever it's on: K and P up to when it's on its feet on the deck. Gives the second it's ready to walk
function shcDown(F, u, K, P, D) { P.push([0.1, D.x, D.gy, null, D.z]); if (D.on) { K.push([0.2, 'wake', 0.18], [0.42, 'cr', 0.16], [0.52, 'lpA', 0.08, 'in'], [0.68, 'lpB', 0.1, 'out'], [0.8, 'ld', 0.08]); P.push([0.44, D.x, D.gy, null, D.z], [0.74, D.x + 26, D.gy + 2, 'lin', 0, 8]); return { t: 0.84, x: D.x + 26, gy: D.gy + 2 }; } K.push([0.16, 'cr', 0.14], [0.3, 'lpA', 0.1], [0.46, 'ld', 0.1]); P.push([0.2, D.x, D.gy, null, D.z], [0.42, D.x - 16, D.gy + 2, 'lin', 0, 5]); return { t: 0.5, x: D.x - 16, gy: D.gy + 2 }; }
// back to the rope, in no hurry, and it won't be seen to have gone back
function shcHome(P, fl, K, t0, x, gy, u, o = {}) { const T = Math.max(0.5, Math.hypot(u.x - 16 - x, gy) / (o.sp || 176)); P.push([t0, x, gy], [t0 + T, u.x - 15, 2, 'walk'], [t0 + T + 0.1, u.x - 15, 2], [t0 + T + 0.32, u.x, 0, 'lin', SHC_COIL, 6]); fl.push([t0 + 0.01, u.x - 16 > x ? 0 : 1], [t0 + T + 0.4, 1]); K.push([t0 + 0.12, 'walk', 0.12], [t0 + T, 'walk', 0], [t0 + T + 0.1, 'cr', 0.1], [t0 + T + 0.22, 'lpA', 0.1], [t0 + T + 0.36, 'ld', 0.1], [t0 + T + 0.6, 'idle', 0.22]); return t0 + T + 0.62; }
const shcTail = (a, last, K, end) => { a.move = Object.assign({}, a.move, { lead: a.move.lead.concat(K.filter(k => k[0] < last)), tail: K.filter(k => k[0] >= last).map(([t, n, b, e]) => [t - last, n, b, e]), end: end - last }); };

function shcSitPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, SHC_BT.shcSit), D = shcFrom(F, u), K = [], P = [], S = shcDown(F, u, K, P, D), X = g.x + SHC_AT.jump, gy = sfkGy(a, g, 2), foe = g.side === 'enemy', far = Math.abs(X - S.x), t1 = S.t + Math.max(0.36, far / 168), L = shcSpot(g), fl = [[0, D.on && D.h ? (D.x > X ? 1 : 0) : 1], [S.t, X > S.x ? 0 : 1], [t1 + 0.04, 1]];
  K.push([S.t + 0.12, 'walk', 0.12], [t1 - 0.02, 'walk', 0]); P.push([S.t, S.x, S.gy], [t1, X, gy, 'walk']); let t = t1;
  // it looks at them. It looks at something else. The back end goes from side to side
  if (w > 0.3) { K.push([t + 0.2, 'st', 0.18], [t + 0.42, 'stL', 0.2]); t += 0.46; if (w > 0.7) { K.push([t + 0.16, 'st', 0.14], [t + 0.34, 'st', 0]); t += 0.46; } }
  K.push([t + 0.16, 'wgA', 0.15], [t + 0.25, 'wgB', 0.08], [t + 0.34, 'wgA', 0.08], [t + 0.43, 'wgB', 0.08], [t + 0.5, 'wgA', 0.07]); const J = t + 0.54, T = J + 0.3; K.push([J, 'wgC', 0.05], [J + 0.07, 'lpA', 0.07, 'in'], [J + 0.2, 'lpB', 0.12], [T, 'ld', 0.08]); P.push([J, X + 3, gy, 'out'], [T, g.x + L.x + 2, g.y + L.y - u.y, 'lin', L.z, 20]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 3, shcFix: 0, shcS: true })], { P, fl, T, J, past: true, t1 }); a.sf.home = { at: 9, dur: 1 }; a.sf.gy = gy; a.sf.X = X; a.shcG = g.id;
  shcTail(a, T, [[T + 0.14, 'ld', 0.1]], T + 2);
}
// what came of it. Clean: they aren't there. It lands on the deck, has a look round as if that was the idea, and goes back to its rope
function shcSat(F, a, b, g, clean) {
  const u = a.actor, S = a.sf, z = b.L - a.t0, L = shcSpot(g), x = g.x + L.x + 2, gy = g.y + L.y - u.y, K = []; S.P = S.P.filter(p => p[0] <= z + 1e-6); let end;
  if (clean) { S.P.push([z + 0.12, x - 2, gy, 'in', 0], [z + 0.9, x - 2, gy]); K.push([z + 0.12, 'ld', 0.06], [z + 0.34, 'st', 0.2], [z + 0.6, 'stL', 0.2], [z + 0.86, 'stL', 0]); end = shcHome(S.P, S.fl, K, z + 0.92, x - 2, gy, u, { sp: 260 }); }
  // it presses them flat with both paws, one and then the other, and goes round once, and lies down
  else { S.P.push([z + 0.1, x - 2, gy, 'out', L.z], [z + 2.0, x - 2, gy, null, L.z]); K.push([z + 0.1, 'ld', 0.06], [z + 0.26, 'knA', 0.14], [z + 0.44, 'knB', 0.16], [z + 0.62, 'knA', 0.16], [z + 0.8, 'knB', 0.16], [z + 0.98, 'cr', 0.14]); S.fl.push([z + 0.92, 0], [z + 1.14, 1]); K.push([z + 1.2, 'cr', 0], [z + 1.44, 'curl', 0.24]); end = z + 1.5; }
  a.move = Object.assign({}, a.move, { tail: K.map(([t, n, q, e]) => [t - z, n, q, e]), end: end - z }); if (isFinite(a.endT)) a.endT = b.L + end - z; S.sat = !clean;
}
function shcNoPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, SHC_BT.shcNo), D = shcFrom(F, u), K = [], P = [], fl = [], on = D.on && D.h === g; let t, X, gy, z = 0;
  if (on) { X = D.x; gy = D.gy; z = D.z; P.push([0.1, X, gy, null, z]); K.push([0.24, 'wake', 0.22], [0.5, 'st', 0.24]); fl.push([0, 1]); t = 0.6; }
  else { const S = shcDown(F, u, K, P, D); X = g.x + SHC_AT.no; gy = sfkGy(a, g, 2); t = S.t + Math.max(0.36, Math.abs(X - S.x) / 172); fl.push([0, 1], [S.t, X > S.x ? 0 : 1], [t + 0.02, 1]); K.push([S.t + 0.12, 'walk', 0.12], [t - 0.02, 'walk', 0], [t + 0.22, 'st', 0.2]); P.push([S.t, S.x, S.gy], [t, X, gy, 'walk']); t += 0.3; }
  // the paw comes up. It might have a wash first. It might only have been going to have a wash
  if (w === 1) { K.push([t + 0.2, 'stL', 0.2], [t + 0.42, 'stL', 0]); t += 0.46; } if (w === 2) { K.push([t + 0.2, 'wsA', 0.2], [t + 0.34, 'wsB', 0.13], [t + 0.48, 'wsA', 0.13], [t + 0.62, 'wsB', 0.13], [t + 0.74, 'wsA', 0.1]); t += 0.76; }
  const T = t + 0.72; K.push([t + 0.3, 'pwA', 0.28], [T - 0.1, 'pwB', 0.28, 'lin'], [T, 'pwC', 0.06, 'in']); P.push([T - 0.1, X, gy, null, z], [T, X - (on ? 0 : 2), gy, 'in', z]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 4, shcFix: 1, shcN: true, big: true })], { P, fl, T, past: true, on, pw: t }); a.sf.home = { at: 9, dur: 1 };
  const E = [[T + 0.16, 'pwC', 0], [T + 0.32, 'pwB', 0.14], [T + 0.56, 'st', 0.2]]; let end; if (on) { P.push([T + 1.4, X, gy, null, z]); E.push([T + 0.8, 'st', 0], [T + 1.0, 'cr', 0.18], [T + 1.26, 'curl', 0.24]); end = T + 1.3; } else { P.push([T + 0.8, X, gy]); end = shcHome(P, fl, E, T + 0.84, X, gy, u, { sp: 240 }); } shcTail(a, T, E, end);
}
// once round everybody. In and out of their feet, one after the other, the far end on its heels, and home as though it had been there all along
function shcDashPlan(F, a) {
  const u = a.actor, H = sfkRow(F).H.slice().sort((p, q) => q.x - p.x || p.y - q.y), w = jgBeat(F, a, SHC_BT.shcDash), D = shcFrom(F, u), K = [], P = [], S = shcDown(F, u, K, P, D), fl = [[0, 1]], sp = 330, L = [], g0 = 1.0 * w;
  // the eyes go first
  K.push([S.t + 0.14, 'wd', 0.12], [S.t + 0.3 + g0 * 0.5, 'wd', 0], [S.t + 0.4 + g0, 'wgA', 0.1], [S.t + 0.5 + g0, 'wgB', 0.08], [S.t + 0.58 + g0, 'wgC', 0.08], [S.t + 0.7 + g0, 'rn', 0.1, 'in']); P.push([S.t, S.x, S.gy], [S.t + 0.58 + g0, S.x + 4, S.gy, 'out']); let t = S.t + 0.58 + g0, x = S.x + 4, y = S.gy;
  const V = H.length > 1 ? (F.rng() < 0.5 ? [H[0], ...H.slice(1).reverse()] : H.slice()) : [H[0], H[0]]; let dir = -1;
  V.forEach((h, i) => { const gy = h.y + 3 - u.y, X = h.x + (i ? -17 : 24); if (i && V[i - 1] === h) { const e = Math.max(60, h.x - 118); P.push([t + (x - e) / sp, e, gy - 6, 'out']); t += (x - e) / sp; K.push([t - 0.1, 'rn', 0], [t + 0.04, 'sk', 0.1, 'out'], [t + 0.26, 'cr', 0.14], [t + 0.38, 'rn', 0.1, 'in']); fl.push([t + 0.12, 0]); P.push([t + 0.26, e - 4, gy - 4]); t += 0.28; x = e - 4; dir = 1; } else if (i) { const e = Math.max(64, Math.min(x, X) - 46), m = (y + gy) / 2; const d1 = Math.hypot(x - e, y - m) / sp; P.push([t + d1, e, m, 'lin']); t += d1; x = e; y = m; fl.push([t, 0]); dir = 1; } const d = Math.max(i ? 0.24 : 0.2, Math.hypot(X - x, (gy - y) * 1.4) / sp); t += d; if (i && t - (L[L.length - 1].L - a.t0) < 0.46) t = L[L.length - 1].L - a.t0 + 0.46 + 0.1 * F.rng(); P.push([t, X, gy, 'lin']); if (i && dir > 0 && i < V.length - 1) { fl.push([t + 0.1, 1]); dir = -1; } x = X; y = gy; L.push(sfkB(a, t, h, { wt: 4, shcFix: 1, shcD: true, big: i === V.length - 1 })); });
  const last = t; K.push([last, 'rn', 0]); const E = [], out = dir > 0 ? x + 74 : Math.max(70, x - 70); P.push([last + 0.24, out, y, 'out']); E.push([last + 0.2, 'rn', 0], [last + 0.32, 'sk', 0.1, 'out'], [last + 0.56, 'st', 0.2], [last + 0.7, 'wsA', 0.14], [last + 0.84, 'wsB', 0.13], [last + 0.98, 'wsA', 0.13], [last + 1.1, 'st', 0.12]); P.push([last + 1.16, out + 3 * dir, y]);
  sfkSet(F, a, K, L, { P, fl, past: true, go: S.t + 0.58 + g0, T: last }); a.sf.home = { at: 9, dur: 1 }; const end = shcHome(P, fl, E, last + 1.2, out + 3 * dir, y, u, { sp: 280 }); shcTail(a, last, E, end);
}
// not doing anything, and going on doing it. Where it is
function shcBide(F, a, K) { const D = shcFrom(F, a.actor); a.sf = { P: [[0, D.x, D.gy, null, D.z], [9, D.x, D.gy, null, D.z]], K, fl: [[0, a.actor.gooSt != null ? shcFaces(F, a.actor) : 1]], home: { at: 99, dur: 1 } }; jgLead(a, K); return D; }
const shcFaces = (F, u) => { const g = F.units.find(q => q.id === u.gooSt); return g && g.x + (g.gooSt ? g.gooSt.x - g.x : 0) > u.x ? 0 : 1; };
const shcDozePlan = (F, a) => { const D = shcFrom(F, a.actor); shcBide(F, a, D.on ? [[0.3, 'curl', 0.2], [0.5, 'curT', 0.16], [0.72, 'curl', 0.2]] : [[0.24, 'wsA', 0.2], [0.38, 'wsB', 0.13], [0.52, 'wsA', 0.13], [0.8, 'idle', 0.2]]); };
const shcStarePlan = (F, a) => shcBide(F, a, [[0.4, 'gz', 0.34], [1.5, 'gz', 0]]);
function shcLeavePlan(F, a) { const D = shcFrom(F, a.actor), S = [[0.24, 'wake', 0.22], [0.5, 'cr', 0.2], [0.8, 'sbA', 0.26], [1.16, 'sbA', 0], [1.42, 'sbB', 0.22], [1.7, 'sbB', 0]]; shcBide(F, a, S); a.sf.D = D; se5Due(F, a.t0 + 1.72, () => shcGone(F, a.actor, 'bored')); }
const shcB1 = [{ at: 2, input: 'guard', wt: 3, shcFix: 0, keys: [] }], shcM = (name, prep, o) => Object.assign({ name, who: 'shipscat', ranged: true, noCounter: true, noHop: () => true /* nobody hops back out of a cat's way: js/giveway.js */, delay: 1, camTall: 64, prep, lead: [], blows: shcB1, tail: [], end: 1.2 }, o);
Object.assign(MOVES, {
  shcSit: shcM('Comfortable', shcSitPlan, { aimAt: (F, u) => shcWho(F, u) }), shcNo: shcM('No', shcNoPlan, { aimAt: (F, u) => shcHas(F, u) || shcWho(F, u) }),
  shcDash: shcM('For No Reason', shcDashPlan, { spread: 'row', mix: true, wild: true }),
  shcDoze: shcM('Asleep', shcDozePlan, { bare: true, blows: [], end: 0.86, delay: 1 }), shcStare: shcM('Staring', shcStarePlan, { bare: true, blows: [], end: 1.5 }), shcLeave: shcM('Bored', shcLeavePlan, { bare: true, blows: [], end: 1.8 }),
  shcMove: shcM('Comfortable', shcMovePlan, { bare: true, blows: [], end: 2.6 }),
  shcLift: { name: 'Lift It Off', who: 'hero', ranged: true, ally: true, noCut: true, delay: 1, shcLift: true, hint: 'Press exactly as their hands close. Only a clean press lifts the cat off',
    lead: [], blows: [{ at: 1.36, input: 'act', wt: 0, beat: true, keys: [] }], tail: [], end: 1.24 },
});
// onto somebody on its own side. Nobody has a say in that
function shcMovePlan(F, a) {
  const u = a.actor, g = shcMates(F, u).filter(q => q.shcCat == null && q.kind !== 'goose').sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x))[0], D = shcFrom(F, u), K = [], P = [], S = shcDown(F, u, K, P, D); if (!g) { a.sf = { P: P.concat([[9, S.x, S.gy]]), K, fl: [[0, 1]], home: { at: 99, dur: 1 } }; jgLead(a, K); return; }
  const L = shcSpot(g), d = S.x < g.x ? -1 : 1, X = g.x + L.x + d * 34, gy = g.y + L.y - u.y, t1 = S.t + Math.max(0.3, Math.abs(X - S.x) / 172), J = t1 + 0.36, T = J + 0.28; K.push([S.t + 0.12, 'walk', 0.12], [t1 - 0.02, 'walk', 0], [t1 + 0.16, 'wgA', 0.14], [t1 + 0.25, 'wgB', 0.08], [t1 + 0.33, 'wgC', 0.07], [J + 0.06, 'lpA', 0.06], [J + 0.2, 'lpB', 0.12], [T, 'ld', 0.08], [T + 0.24, 'knA', 0.16], [T + 0.42, 'knB', 0.16], [T + 0.62, 'cr', 0.16], [T + 0.9, 'curl', 0.24]);
  P.push([S.t, S.x, S.gy], [t1, X, gy, 'walk'], [J, X, gy], [T, g.x + L.x, gy, 'lin', L.z, 16], [T + 9, g.x + L.x, gy, null, L.z]); a.sf = { P, K, fl: [[0, 1], [S.t, X > S.x ? 0 : 1], [t1, d < 0 ? 0 : 1], [T + 0.7, 1]], home: { at: 99, dur: 1 }, T }; jgLead(a, K); a.move = Object.assign({}, a.move, { end: T + 0.96 }); a.endT = Infinity; se5Due(F, a.t0 + T, () => { if (!g.down && !u.down) shcPut(F, u, g, { why: 'own' }); });
}
// ---------------------------------------------------------------- who it'll have. Somebody it hasn't had yet, if there is one
function shcWho(F, u) { const H = F.living('hero').filter(h => !h.off && h.shcCat == null), L = H.filter(h => h.id !== u.shcLast), Q = L.length ? L : H; return Q.length ? Q[Math.floor((u.shcRng || F.rng)() * Q.length)] : null; }
KITS.shipscat = { name: "Ship's Cat", art: 'shipscat', hp: SHC_STAY, stats: { str: 1, mag: 1, def: 10, res: 10, spd: 34, eva: 0 }, stagger: 99, weak: [], resist: [], pickY: 16, wsNo: true, trNo: true,
  moves: ['shcSit', 'shcNo', 'shcDash', 'shcMove', 'shcDoze', 'shcStare', 'shcLeave'],
  ai: (F, u) => {
    const m = u.mem, h = shcHas(F, u), say = id => sfkSay(u, id); if (u.gooSt != null) return say('shcStare'); if (u.hp <= 1 && m.n >= u.hpMax - 2) return say('shcLeave');
    if (u.shcBed != null) { if ((u.shcNap = (u.shcNap || 0) + 1) <= 2) return say('shcDoze'); u.shcWake = 1; return say('shcSit'); }
    if (h) { if (h.side === 'enemy') return h.shcN >= SHC_FOE ? say('shcSit') : say('shcDoze'); return say(sfkAgo(u, 'shcNo') > 1 && F.rng() < 0.55 ? 'shcNo' : 'shcDoze'); }
    if (!shcWho(F, u)) return say('shcDoze'); if (!m.n || sfkAgo(u, 'shcSit') > 1) return say(m.n > 1 && shcMates(F, u).some(q => q.kind !== 'goose' && q.shcCat == null) && F.rng() < 0.25 ? 'shcMove' : 'shcSit');
    return sfkPick(F, u, [['shcSit', 1.2], ['shcNo', 0.8], ['shcDash', 0.9]]);
  } };
// ---------------------------------------------------------------- the lift
function shcLiftGo(F, u, h, then) {
  const c = shcCat(F); F.inputs.push([F.t, 'choose', 'shcLift', h.id]); fightStart(F, u, 'shcLift', h); const a = F.act; let w; do w = Math.floor((c.shcRng || F.rng)() * SHC_LW.length); while (w === c.shcLw); c.shcLw = w; w = SHC_LW[w] + (u !== h ? 0.5 : 0); for (const b of a.blows) b.L += w; a.lastL += w;
  a.shcCat = c; a.shcOf = h; a.shcThen = u === h ? then : null; a.hasted = true; fightEmit(F, 'shcLift', { unit: u, of: h, cat: c, act: a, at: a.blows[0].L }); return true;
}
function shcLifted(F, a, b) {
  const u = a.actor, c = a.shcCat, h = a.shcOf; a.shcG = b.grade === 'clean' ? 'clean' : b.grade === 'good' ? 'good' : 'miss'; if (!c || c.down) { a.free = u === h; return; }
  if (a.shcG === 'clean') { shcOff(F, c, 'lift', u); c.hp = Math.max(1, c.hp - 1); if (u === h) { a.free = true; a.shcAgain = true; } }
  else { fightEmit(F, 'shcNope', { unit: u, of: h, cat: c, dmg: a.shcG === 'miss' ? 1 : 0 }); if (a.shcG === 'miss') { fightHurt(F, u, u.hp > 1 ? 1 : 0); } }
}
{
  const mf0 = makeFight; makeFight = function () {
    shcTrade(); const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) { h.shcCat = null; h.shcN = 0; if (h.stance === 'kneel') h.stance = null; } const L = F.units.filter(shcIs); if (!L.length) return F;
    L.forEach((c, n) => { c.hp = c.hpMax = F.units.some(q => q.side === 'enemy' && !shcIs(q)) ? SHC_STAY : SHC_ALONE; c.slips = true; c.shcRng = makeRng((Math.imul((F.seed || 1) + 1301 + n * 53, 2654435761)) >>> 0); const m = F.units.find(q => q.kind === 'netmender'); if (m && !n) c.shcBed = m.id; });
    // nobody can aim at it, and nothing that jumps from one to the next goes to it, while there's somebody else over there
    const lv = F.living; F.living = side => { const Q = lv(side); if (side !== 'enemy') return Q; const R = Q.filter(q => !shcIs(q)); return R.length ? R : Q; };
    // with the cat on them: what they chose waits until it's off
    const c0 = F.choose; F.choose = function (c) {
      const u = F.turn; if (F.phase !== 'menu' || F.over || !u || !c || u.side !== 'hero' || F.shcOk) return c0.apply(this, arguments); const g = F.units[c.target], k = shcIs(g) ? shcHas(F, g) : null;
      if (u.shcCat != null && !SHC_SITS.has(c.cmd)) return shcLiftGo(F, u, u, c); if (k && k !== u && k.side === 'hero' && c.cmd === 'attack') return shcLiftGo(F, u, k, null); return c0.apply(this, arguments);
    }; return F;
  };
  // it isn't where the blow is
  const qs0 = qsSlip; qsSlip = function (F, a) { if (shcIs(a.target)) { a.target.shcDodge = F.t; return true; } return qs0.apply(this, arguments); }; const qp0 = qsSplashSlip; qsSplashSlip = function (F, a, b, o) { if (shcIs(o)) { o.shcDodge = F.t; return true; } return qp0.apply(this, arguments); };
  const fh0 = fightHurt; fightHurt = function (F, u, n, ...k) { if (shcIs(u) && !u.shcGo) return; return fh0.call(this, F, u, n, ...k); }; const fa0 = fightAfflict; fightAfflict = function (F, u) { if (shcIs(u)) return false; return fa0.apply(this, arguments); };
  const fd0 = fightDamage; fightDamage = function (a, b, d) { return d && d.shcFix != null ? d.shcFix : fd0.apply(this, arguments); };
  // an enemy with a cat on them stays where they are
  const ts0 = fxTurnStart; fxTurnStart = function (F, u) { const r = ts0.apply(this, arguments); if (!r && u.shcCat != null && u.side === 'enemy' && !u.broken) { u.shcN = (u.shcN || 0) + 1; return 'shcCat'; } return r; };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const r = nt0.apply(this, arguments), T = F.shcThen, u = F.turn; F.shcThen = null; if (shcIs(u) && !u.down && F.act && F.act.actor === u) { if (F.act.id !== 'shcLeave') u.hp = Math.max(1, u.hp - (u.hp > 1 ? 1 : 0)); if (u.shcWake) { u.shcWake = 0; } }
    if (T && F.phase === 'menu' && u && u.id === T.id) { const c = T.c, g = F.units[c.target]; if (c.target == null || g && !g.down) F.choose(c); } return r;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, r = fe0.apply(this, arguments); if (a && a.shcAgain && !a.actor.down && !F.over) { const u = a.actor; u.next = F.now - 1e-6; u.tsFx = { i: TURN_STEPS.length, fr: '' }; if (u.turnN) u.turnN--; F.gapT = F.t + 0.06; F.shcThen = { id: u.id, c: a.shcThen }; } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, own = shcIs(u) && b.grade && !b.shcSeen, h = b.tgt || a.target; if (own) b.shcSeen = true; const r = fr0.apply(this, arguments); if (a.id === 'shcLift' && b.grade && !a.shcG) shcLifted(F, a, b);
    if (own && b.def.shcS && a.sf) { const ok = b.grade === 'clean' || se5Clean(b) || h.shcCat != null; shcSat(F, a, b, h, ok); if (!ok && !h.down) shcPut(F, u, h, { why: 'jump' }); else shcOff(F, u, 'move'); if (u.shcBed != null) u.shcBed = null; }
    if (own && b.def.shcD && !se5Clean(b) && b.grade !== 'good' && !h.down) { fightPush(F, h, SHC_TRIP); fightEmit(F, 'shcTrip', { unit: h, cat: u }); }
    // hit hard with it on them: it's not staying for that
    if (!shcIs(u) && u.side === 'enemy' && h && h.shcCat != null && b.grade && b.dmg > 0 && !se5Clean(b) && b.grade !== 'good') { const c = shcCat(F); if (c && c.shcOn === h.id) shcOff(F, c, 'hit', u); } return r;
  };
  // whoever it was on is down, or it's the only one left over there: it's off
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments), c = !F.over && shcCat(F); if (c) { if (c.shcOn != null && !shcHas(F, c)) shcOff(F, c, 'down'); if (c.shcBed != null && !F.units.some(q => q.id === c.shcBed && !q.down) && shcMates(F, c).length) c.shcBed = null; if (c.gooSt != null && !F.units.some(q => q.id === c.gooSt && !q.down)) c.gooSt = null; if (F.units.some(q => q.side === 'enemy' && !shcIs(q)) && !shcMates(F, c).length && !(F.act && F.act.actor === c && !F.act.done)) { shcGone(F, c, 'alone'); if (!F.act && !F.over && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); } } } return r; };
  const sw0 = typeof fightSwap === 'function' ? fightSwap : null; if (sw0) fightSwap = function (F, out, inn) { const c = out && out.shcCat != null ? shcCat(F) : null, r = sw0.apply(this, arguments); if (r && c) { out.shcCat = null; if (out.stance === 'kneel') out.stance = null; inn.shcCat = c.id; c.shcOn = inn.id; inn.stance = 'kneel'; } return r; };
}
{ const load = () => {
  sfkFights('shipscat', "The Ship's Cat", { x: 456 }); for (const e of ['', 'Act']) if (FIGHTS['shipscat' + e]) FIGHTS['shipscat' + e] = Object.assign({}, FIGHTS['shipscat' + e], { field: 'raftmarket' });
  SFK_STAT.push((F, u, add) => { if (u.shcCat != null) add('shcOn'); if (shcIs(u)) add('shcStay', { n: Math.max(1, u.hp) }); });
    sfkGloss([
    { id: 'shcOn', name: 'A Cat on You', icon: 'shcOn', short: 'Lift the cat off with a clean press before you can do anything standing up.', full: 'The cat has sat down on this fighter. To attack or use a skill they first have to lift it off, and only a clean press does it. If they miss, the turn is over. They can still Brace, use an item or trade, and Trade can pass the cat to a friend or to an enemy. An enemy with the cat on them loses their next two turns.' },
    { id: 'shcStay', name: 'Only Visiting', icon: 'shcStay', short: "It can't be hit. The number is how many more turns it will stay.", full: "The Ship's Cat can't be hit, so don't try. The number is how many more of its own turns it will stay. Each clean lift takes one off, and it also goes when everyone else on its side is beaten." },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
function shcTrade() { if (typeof TR_THINGS !== 'undefined' && !TR_THINGS.shcOn) TR_THINGS.shcOn = { name: 'The cat', icon: { pal: { a: '#d4701c', b: '#f8a840', c: '#fff4e4', d: '#80b030' }, rows: ['a.....a', 'ab...ba', 'abbabba', 'adbbbda', 'abbcbba', '.bcccb.', '..ccc..'] }, foes: true, can: (F, a, b) => a.shcCat != null && b.shcCat == null && !shcIs(b), go(F, a, b) { const c = shcCat(F); if (!c) return; shcOff(F, c, 'trade', b); shcPut(F, c, b, { why: 'trade', from: a }); }, note: () => 'NOT ON YOU', hint: "The cat gets off you and sits on them. An enemy it's on can't act for two turns", done: 'IT LIKES THEM BETTER' }; }
