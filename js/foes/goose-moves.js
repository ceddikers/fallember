'use strict';
// THE GOOSE (area 5 act 2, plan 77 number 11): its moves, its rule, its mind (data and engine only). Drawn in goose.js, effects in goose-fx.js. Names start with goo.
//
// A goose. A real one.
//
// ITS RULE: IT'S YOU. It takes a dislike to one fighter as the fight starts (u.gooWho) and never goes for anybody else.
//  - Nothing changes its mind except that fighter running straight at it. Then it picks somebody else.
//  - With nobody else to pick, it isn't so sure of itself instead: the next thing it does takes a quarter less (u.gooShy).
//  - A hiss puts them on edge (h.gooEdge): the window for their next press is a fifth smaller. Trade can hand that to a friend.
//
//   gooHiss    Hiss               no damage. They're on edge
//   gooAnkles  Ankles             two bites, low down, never twice the same wait (2)
//   gooWing    Wing               up on its toes, a beat of the wings or two or three, and then the wing itself (1, the hardest hit of any of the five)
//   gooRun     Across the Square  it walks right over to the far side of the square, turns round, and comes back. It doesn't slow down (1)
//   gooStall   Through the Stall  the same with a Stallholder in the way. Something comes off the table at somebody else (2)
//   gooStare   Staring            with the Ship's Cat: a whole round of it. Nobody likes to interrupt, so hits on it do half
const GOO_EDGE = 0.8, GOO_SHY = 0.75, GOO_QUIET = 0.5, gooIs = u => !!u && u.kind === 'goose';
const GOO_BT = { gooAnkles: [[0, 0.42], [0.34, 0.76], [0.12, 1.08], [0.56, 0.36]], gooWing: [0, 1, 2], gooRun: [0, 0.42, 0.9] };
// the one it can't stand
function gooWho(F, u) { const H = F.living('hero').filter(h => !h.off), w = H.find(h => h.id === u.gooWho); if (w || !H.length) return w || null; const g = H[Math.floor((u.gooRng || F.rng)() * H.length)]; u.gooWho = g.id; return g; }
const gooMate = (F, u, kind) => F.units.find(q => q.side === 'enemy' && !q.down && q !== u && q.kind === kind && !q.off) || null;
// home again on foot, behind everybody. It takes its time over it and it doesn't look round
function gooWalk(P, fl, K, t0, x0, gy0, u, T, o = {}) { const far = Math.abs(u.x - x0), n = o.back ? -20 : 0; P.push([t0, x0, gy0]); if (n) P.push([t0 + T * 0.3, lerp(x0, u.x, 0.22), Math.min(gy0 + n, -8), 'lin'], [t0 + T * 0.8, lerp(x0, u.x, 0.82), Math.min(gy0 + n, -8) * 0.6, 'lin']); P.push([t0 + T, u.x, 0, n ? 'lin' : 'step']); fl.push([t0 + 0.02, u.x > x0 ? 0 : 1], [t0 + T + 0.06, 1]); void far; void K; }
function gooHissPlan(F, a) {
  const u = a.actor, g = sfkOne(a), X = g.x + 138, gy = sfkGy(a, g, 2) * 0.8, K = [[0.24, 'low', 0.2], [0.86, 'low', 0], [1.06, 'coil', 0.18], [1.3, 'coil', 0], [1.4, 'hs', 0.09, 'out'], [2.0, 'hs2', 0.3], [2.16, 'hs', 0.12], [2.34, 'up', 0.18], [2.6, 'up', 0], [2.8, 'walk', 0.2], [3.5, 'walk', 0], [3.7, 'idle', 0.2]], P = [[0.16, u.x, 0], [1.02, X, gy, 'step'], [1.3, X + 6, gy, 'out'], [1.4, X - 8, gy, 'out'], [2.1, X - 12, gy, 'lin'], [2.62, X - 8, gy]], fl = [[0, 1]]; gooWalk(P, fl, K, 2.64, X - 8, gy, u, 0.86);
  a.sf = { P, K, fl, T: 1.4 }; jgLead(a, K); se5Due(F, a.t0 + 1.44, () => { if (u.down || g.down) return; g.gooEdge = 1; fightEmit(F, 'gooEdge', { unit: g, by: u }); });
}
function gooAnklesPlan(F, a) {
  const u = a.actor, g = sfkOne(a), B = jgBeat(F, a, GOO_BT.gooAnkles), X = g.x + GOO_AT.nip, gy = sfkGy(a, g, 2), T1 = 1.12 + B[0], T2 = T1 + B[1], K = [[0.2, 'low', 0.18], [0.8, 'low', 0]], P = [[0.12, u.x, 0], [0.86, X + 26, gy, 'step']];
  // round and round at the end of its neck, deciding which ankle
  if (B[0] > 0.2) K.push([T1 - 0.34, 'wvA', 0.2]); K.push([T1 - 0.1, 'nA', 0.16], [T1, 'nB', 0.06, 'in'], [T1 + 0.1, 'nB', 0], [T1 + 0.19, 'nR', 0.09, 'out']); P.push([T1 - 0.1, X + 30, gy, 'out'], [T1, X, gy, 'in'], [T1 + 0.1, X + 2, gy], [T1 + 0.22, X + 20, gy, 'out', 0, 4]);
  if (B[1] > 0.6) { K.push([T1 + 0.36, 'wvA', 0.16], [T1 + 0.52, 'wvB', 0.16]); if (B[1] > 0.9) K.push([T1 + 0.7, 'wvA', 0.16]); P.push([T2 - 0.16, X + 26, gy - 3, 'step']); }
  K.push([T2 - 0.09, 'mA', Math.min(0.14, B[1] - 0.24)], [T2, 'mB', 0.06, 'in']); P.push([T2 - 0.09, X + 28, gy, 'out', 0, 5], [T2, X - 2, gy, 'in']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 5, str: 0.78, gooN: 0 }), sfkB(a, T2, g, { wt: 7, str: 0.92, big: true, gooN: 1 })], { P, fl: [[0, 1]], T1, T2, past: true }); a.sf.back = [X, gy]; gooHome(a, T2, [[T2 + 0.12, 'mB', 0], [T2 + 0.22, 'nR', 0.1, 'out']], [[T2 + 0.12, X, gy], [T2 + 0.32, X + 30, gy, 'out', 0, 9]], X + 30, gy, 0.42, 0.84);
}
// after the last one: what it does then, and the walk home. K and P count from the start of the move; the clock runs on past the last blow (past: true)
function gooHome(a, T, K, P, x, gy, at, dur, o = {}) {
  const u = a.actor, S = a.sf, fl = []; S.P = S.P.concat(P); gooWalk(S.P, fl, null, T + at, x, gy, u, dur, o); S.fl = S.fl.concat(fl); S.home = { at: 9, dur: 1 };
  const tail = K.map(([t, n, b, e]) => [t - T, n, b, e]); tail.push([at + 0.06, o.pose || 'walk', 0.18], [at + dur - 0.08, o.pose || 'walk', 0], [at + dur + 0.14, 'idle', 0.2]); a.move = Object.assign({}, a.move, { tail, end: at + dur + 0.16 });
}
function gooWingPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, GOO_BT.gooWing), X = g.x + GOO_AT.wing, gy = sfkGy(a, g, 2), up = 0.98, K = [[0.2, 'low', 0.18], [0.74, 'low', 0], [up, 'rrA', 0.2, 'out']], P = [[0.12, u.x, 0], [0.82, X + 22, gy, 'step'], [up, X + 18, gy, 'out']], bt = []; let t = up;
  for (let i = 0; i < n; i++) { K.push([t + 0.13, 'rrD', 0.12], [t + 0.34, 'rrA', 0.18, 'out']); P.push([t + 0.13, X + 17 - i, gy, null, 5], [t + 0.34, X + 16 - i, gy]); bt.push(t + 0.05); t += 0.36; }
  const T = t + 0.52; K.push([t + 0.2, 'wgA', 0.18], [T - 0.08, 'wgB', T - 0.28 - t, 'lin'], [T, 'wgC', 0.07, 'in']); P.push([T - 0.24, X + 24, gy, 'out'], [T - 0.08, X + 26, gy], [T, X, gy, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.95, big: true, gooW: true })], { P, fl: [[0, 1]], T, bt, past: true }); gooHome(a, T, [[T + 0.13, 'wgD', 0.09, 'out'], [T + 0.34, 'wgE', 0.16], [T + 0.62, 'up', 0.2]], [[T + 0.13, X - 3, gy, 'out'], [T + 0.6, X + 6, gy]], X + 6, gy, 0.72, 0.84);
}
const GOO_FAR = 596;
function gooRunPlan(F, a) {
  const u = a.actor, g = sfkOne(a), S = a.id === 'gooStall' && gooMate(F, u, 'stallholder'), w = jgBeat(F, a, GOO_BT.gooRun), gy = sfkGy(a, g, 1), far = S ? 612 : GOO_FAR, t1 = 0.3 + (far - u.x) / 170, go = t1 + 0.5 + w, sp = 395, X = g.x + GOO_AT.run, T = go + 0.12 + (far - X) / sp, yS = S ? S.y - u.y + 3 : 0;
  const K = [[0.18, 'up', 0.16], [0.36, 'walk', 0.16], [t1, 'walk', 0], [t1 + 0.16, 'up', 0.14], [t1 + 0.3, 'low', 0.14], [t1 + 0.46, 'pw', 0.12]], P = [[0.26, u.x, 0], [t1, far, yS, 'walk'], [go - 0.02, far + 6, yS], [go + 0.12, far - 14, yS, 'in']]; if (w > 0.2) for (let i = 0; i < Math.round(w / 0.2); i++) K.push([t1 + 0.46 + 0.2 * (i + 1) - 0.1, 'pw2', 0.08], [t1 + 0.46 + 0.2 * (i + 1), 'pw', 0.08]);
  K.push([go + 0.1, 'rn', 0.12, 'in'], [T - 0.1, 'rn', 0], [T, 'rnB', 0.08, 'in']); const L = [];
  if (S) { const ts = go + 0.12 + (far - 14 - S.x) / sp, O = F.living('hero').filter(h => h !== g), h = O.length ? O[Math.floor(F.rng() * O.length)] : g, T2 = Math.max(T + 0.46, ts + 1.15); P.push([ts, S.x, yS, 'lin'], [lerp(ts, T, 0.6), lerp(S.x, X, 0.6), gy, 'lin'], [T, X, gy, 'lin']); L.push(sfkB(a, T, g, { wt: 10, str: 1.35, big: true, gooR: true }), sfkB(a, T2, h, { wt: 6, str: 0.75, gooP: true })); a.gooPot = { t0: a.t0 + ts, L: a.t0 + T2, h: h.id, s: S.id }; }
  else { P.push([go + 0.12 + (far - X) / sp * 0.45, lerp(far - 14, X, 0.45), gy, 'lin'], [T, X, gy, 'lin']); L.push(sfkB(a, T, g, { wt: 11, str: 1.6, big: true, gooR: true })); }
  sfkSet(F, a, K, L, { P, fl: [[0, 1], [0.28, 0], [t1 + 0.18, 1]], t1, go, T, gy, X, past: true }); gooOver(a, T, X, gy, L[L.length - 1].L - a.t0);
}
// and on. Past all of them, feet out, wings out, stops, and has a shake
function gooOver(a, T, X, gy, last) {
  const e = Math.max(56, X - 178), s = T - last, K = [[T + 0.34, 'rn', 0.1], [T + 0.42, 'skA', 0.1, 'out'], [T + 0.78, 'skB', 0.3], [T + 1.0, 'up', 0.18], [T + 1.14, 'shA', 0.08], [T + 1.22, 'shB', 0.08], [T + 1.3, 'shA', 0.08], [T + 1.42, 'up', 0.1]], P = [[T + 0.36, lerp(X, e, 0.72), gy + 4, 'lin'], [T + 0.8, e, gy + 6, 'out'], [T + 1.44, e, gy + 6]];
  const u = a.actor, S = a.sf, fl = []; S.P = S.P.concat(P); gooWalk(S.P, fl, null, T + 1.46, e, gy + 6, u, 1.5, { back: true }); S.fl = S.fl.concat(fl); S.home = { at: 9, dur: 1 };
  a.move = Object.assign({}, a.move, { lead: a.move.lead.concat(K.filter(k => k[0] < last)), tail: K.filter(k => k[0] >= last).map(([t, n, b, z]) => [t - last, n, b, z]).concat([[s + 1.6, 'walk', 0.18], [s + 2.9, 'walk', 0], [s + 3.1, 'idle', 0.2]]), end: s + 3.12 });
}
// at the cat. The cat's looking back
function gooStarePlan(F, a) {
  const u = a.actor, C = gooMate(F, u, 'shipscat'), d = C && C.x > u.x ? 1 : -1, X = C ? C.x - d * 82 : u.x, gy = C ? (C.shcOn ? 0 : C.y - u.y) : 0, K = [[0.24, 'up', 0.2], [0.44, 'walk', 0.2], [1.0, 'walk', 0], [1.2, 'low', 0.18], [1.7, 'st', 0.4], [2.7, 'st2', 0.6], [2.8, 'st2', 0]], P = [[0.3, u.x, 0], [1.0, X, gy, 'step'], [2.8, X - d * 2, gy]];
  a.sf = { P, K, fl: [[0, 1], [0.3, X > u.x ? 0 : 1], [1.0, d > 0 ? 0 : 1]], stare: C ? C.id : null }; jgLead(a, K); u.gooSt = { id: C ? C.id : null, x: X, dy: gy, fl: d > 0 ? 0 : 1, t0: a.t0 }; u.mem.stare = 1; if (C) { C.gooSt = u.id; fightEmit(F, 'gooStare', { unit: u, cat: C }); }
}
const GOO_AT = { nip: 59, wing: 54, run: 49 };          // (how far off it stands to reach: measured on the picture)
const gooB1 = [{ at: 2, input: 'guard', wt: 9, str: 1.2, big: true, keys: [] }], gooM = (name, prep, o) => Object.assign({ name, who: 'goose', ranged: true, delay: 1.05, camTall: 96, prep, lead: [], blows: gooB1, tail: [], end: 1.2, aimAt: (F, u) => gooWho(F, u) }, o);
Object.assign(MOVES, {
  gooHiss: gooM('Hiss', gooHissPlan, { bare: true, blows: [], end: 3.72, delay: 0.9 }),
  gooAnkles: gooM('Ankles', gooAnklesPlan, {}), gooWing: gooM('Wing', gooWingPlan, {}), gooRun: gooM('Across the Square', gooRunPlan, {}), gooStall: gooM('Through the Stall', gooRunPlan, { spread: 'row', mix: true }),
  gooStare: gooM('Staring', gooStarePlan, { bare: true, blows: [], end: 2.82, delay: 0.7 }),
});
KITS.goose = { name: 'Goose', art: 'goose', hp: 1100, stats: { str: 88, mag: 20, def: 14, res: 14, spd: 35, eva: 4 }, stagger: 30, weak: ['fire'], resist: ['water'], pickY: 34, wsNo: true, trNo: true,
  moves: ['gooHiss', 'gooAnkles', 'gooWing', 'gooRun', 'gooStall', 'gooStare'],
  ai: (F, u) => {
    const m = u.mem, C = gooMate(F, u, 'shipscat'), S = gooMate(F, u, 'stallholder'), h = gooWho(F, u); if (C && C.shcOn == null && !m.stare && m.n && !C.broken) return sfkSay(u, 'gooStare'); if (S && !m.stall && m.n > 1) { m.stall = 1; return sfkSay(u, 'gooStall'); }
    if (!m.n) return sfkSay(u, F.rng() < 0.5 ? 'gooAnkles' : 'gooRun'); return sfkPick(F, u, [['gooHiss', h && !h.gooEdge && sfkAgo(u, 'gooHiss') > 2 ? 0.7 : 0], ['gooAnkles', 1.1], ['gooWing', 1.1], ['gooRun', S ? 0.3 : 0.9], ['gooStall', S ? 0.7 : 0]]);
  } };
{
  const mf0 = makeFight; makeFight = function () { gooTrade(); const F = mf0.apply(this, arguments); F.units.filter(gooIs).forEach((u, n) => { u.gooRng = makeRng((Math.imul((F.seed || 1) + 911 + n * 77, 2654435761)) >>> 0); gooWho(F, u); }); return F; };
  // on edge: the next press they make, hitting or blocking, has to be closer
  const pk0 = pressK; pressK = function (F, a, b) { const k = pk0.apply(this, arguments), h = a.actor.side === 'hero' ? a.actor : b.tgt || a.target; return h && h.gooEdge ? k * GOO_EDGE : k; };
  const fs0 = fightStart; fightStart = function (F, actor) { if (gooIs(actor) && actor.gooSt) { const C = F.units.find(q => q.id === actor.gooSt.id); if (C) C.gooSt = null; actor.gooSt = null; fightEmit(F, 'gooStareEnd', { unit: actor }); } const r = fs0.apply(this, arguments); if (gooIs(actor) && F.act && F.act.actor === actor && (F.act.blows || []).length) { F.act.gooShy = actor.gooShy; actor.gooShy = 0; } return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = gooIs(u) && b.grade && !b.gooSeen, h = u.side === 'hero' ? u : b.tgt || a.target, had = h && h.gooEdge && b.grade && b.input && b.input !== 'auto', def = b.def; if (his) { b.gooSeen = true; if (a.gooShy) b.def = Object.assign({}, def, { str: def.str * GOO_SHY }); }
    const r = fr0.apply(this, arguments); if (had) { h.gooEdge = 0; fightEmit(F, 'gooCalm', { unit: h }); }
    if (his && b.def.gooR && se5Clean(b) && !u.down && a.id === 'gooRun') {          // it's never been stopped before. It sits down
      const z = b.L - a.t0, q = se5At(a.sf.P, z), T = z; se5Then(a, z, [[T + 0.06, q.x + 3, q.gy, 'out'], [T + 0.42, q.x + 58, q.gy, 'lin', 0, 20], [T + 1.16, q.x + 58, q.gy]]); a.sf.fl = a.sf.fl.filter(f => f[0] <= z); const fl = []; gooWalk(a.sf.P, fl, null, T + 1.2, q.x + 58, q.gy, u, 0.8); a.sf.fl = a.sf.fl.concat(fl); a.sf.stop = z;
      a.move = Object.assign({}, a.move, { tail: [[0.05, 'rnX', 0.05, 'out'], [0.24, 'tm', 0.12], [0.42, 'sit', 0.08, 'in'], [0.56, 'sit2', 0.12], [0.8, 'sit', 0.12], [1.0, 'up', 0.18], [1.2, 'walk', 0.16], [1.9, 'walk', 0], [2.1, 'idle', 0.2]], end: 2.12 }); if (isFinite(a.endT)) a.endT = b.L + 2.12;
    }
    // somebody ran at it
    const e = b.struckU || a.target; if (u.side === 'hero' && gooIs(e) && !e.down && !a.move.ranged && !a.move.ally && b.dmg > 0 && e.gooWho === u.id && !e.gooSt && !a.gooRan) {
      a.gooRan = true; const O = F.living('hero').filter(q => q !== u && !q.off); if (O.length) { const n = O[Math.floor(e.gooRng() * O.length)]; e.gooWho = n.id; fightEmit(F, 'gooNew', { unit: n, by: e, was: u }); } else if (!e.gooShy) { e.gooShy = 1; fightEmit(F, 'gooShy', { unit: e }); }
    } return r;
  };
}
{ const load = () => {
  sfkFights('goose', 'The Goose', { x: 470 }); for (const e of ['', 'Act']) if (FIGHTS['goose' + e]) FIGHTS['goose' + e] = Object.assign({}, FIGHTS['goose' + e], { field: 'raftmarket' });
  SFK_DMG.push((F, u) => (gooIs(u) && u.gooSt && !u.broken ? GOO_QUIET : 1));
  SFK_STAT.push((F, u, add) => { if (u.side === 'hero' && F.living('enemy').some(e => gooIs(e) && e.gooWho === u.id)) add('gooYou'); if (u.gooEdge) add('gooEdge'); if (gooIs(u) && u.gooShy) add('gooShy'); if (gooIs(u) && u.gooSt) add('gooSt'); });
  SFK_AUTO.push((F, u, id, m, t) => (!gooIs(t) ? 0 : t.gooSt ? -16 : t.gooWho === u.id && !m.ranged && u.hp < u.hpMax * 0.6 ? 12 : 0));
  sfkGloss([
    { id: 'gooYou', name: "It's You", icon: 'gooYou', short: 'The Goose has picked this fighter. It only goes for them.', full: 'The Goose has picked this fighter and attacks nobody else. If they run up and hit it, it picks somebody else. Shooting it from a distance does not count.' },
    { id: 'gooEdge', name: 'On Edge', icon: 'gooEdge', short: 'The next press is harder to time, because the window is smaller.', full: 'The Goose hissed at this fighter. The window for the next press they make, to attack or to block, is 20% smaller. Trade can hand this to a friend.' },
    { id: 'gooShy', name: 'Not So Sure', icon: 'gooShy', short: 'You ran straight at it. Its next attack does a quarter less.', full: 'You ran straight at the Goose and it has nobody else to pick on. Its next attack does 25% less damage.' },
    { id: 'gooSt', name: 'Staring', icon: 'gooSt', short: 'It is staring at the cat. Hits on it do half until it stops.', full: 'The Goose and the cat are staring at each other, and neither does anything else for a round. Nobody likes to interrupt, so hits on the Goose do half damage until it stops.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
function gooTrade() { if (typeof TR_THINGS !== 'undefined' && !TR_THINGS.gooEdge) TR_THINGS.gooEdge = { name: 'Nerves', icon: { pal: { a: '#3c1408', b: '#e08020', c: '#ffd060', d: '#fff8d0' }, rows: ['a.....a', 'ba...ab', 'cb.a.bc', '.cbabc.', '..cdc..', '.cd.dc.', 'c.....c'] }, can: (F, a, b) => !!a.gooEdge && !b.gooEdge && b.side === 'hero', go(F, a, b) { a.gooEdge = 0; b.gooEdge = 1; }, note: () => 'ON EDGE', hint: 'A friend takes being On Edge off you', done: 'THEY HAVE IT NOW' }; }
