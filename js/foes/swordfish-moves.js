'use strict';
// THE SWORDFISH (area 5 act 1, plan 77 number 1): its moves, its rule, its mind (data and engine only). Drawn in swordfish.js, effects in swordfish-fx.js. Names start with swf.
// First, a few parts the act's five common enemies share (names start with se5).
//
// A real swordfish, as long as Ash is tall. It thinks the boat is another swordfish.
//
// ITS RULE: IT GETS STUCK. Between its turns it's in the water: the fin goes along the side of the boat, and swords hardly reach it over the rail (aloft). To hit anybody it has to
//  come aboard. Block it clean and it goes into the planks by the nose and stays there, tail up, till its next turn (u.swfIn): everything hits it half again as hard.
//
//   swfOver     Over      out of the water, over the rail, over the whole deck and off the other side (1)
//   swfThrough  Through   a plank lifts. Then all of them (1)
//   swfFence    Fence     stands on its tail and duels, with whoever it likes (3)
//   swfJelly    With Jelly  over, by way of the jellies: what it touches is stung (Static: js/foes/jellies-moves.js, fightStormy)

// ---------------------------------------------------------------- shared by the five (se5)
// somebody who isn't standing where they were: the unit itself is put there, and the plan it's in the middle of is told
function se5Put(a, u, x, y) { const S = a && a.sf, d = u.y - y; if (S && a.actor === u) S.P = S.P.map(q => [q[0], q[1], (q[2] || 0) + d, ...q.slice(3)]); u.x = x; u.y = y; }
// what's left of a plan after second z is thrown away, and this goes on the end of it
const se5Then = (a, z, P) => { a.sf.P = a.sf.P.filter(q => q[0] <= z + 0.001).concat(P); }, se5Tail = (a, b, tail, end) => { a.move = Object.assign({}, a.move, { tail, end }); if (isFinite(a.endT)) a.endT = Math.max(a.endT, b.L + end); };
// something that happens at second at of the fight, whatever else is going on
function se5Due(F, at, fn) { (F.se5Q = F.se5Q || []).push({ at, fn }); }
{ const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments), Q = F.se5Q; if (Q && Q.length) for (const q of Q.slice()) if (F.t >= q.at) { Q.splice(Q.indexOf(q), 1); if (!F.over) q.fn(); } return r; }; }
const se5Clean = b => b.grade === 'clean' && b.key !== 'dodge', se5Mate = (F, u, kind) => F.living('enemy').find(q => q !== u && q.kind === kind && !q.off);
// (three of these files come before flatfoot-moves.js in the tools, which read them by name: what needs its parts waits there)
const se5Late = f => { if (typeof sfkFights === 'function') f(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(f); };
const se5Field = kind => { for (const e of ['', 'Act', 'Low', 'One', 'Two', 'With']) if (FIGHTS[kind + e]) FIGHTS[kind + e] = Object.assign({}, FIGHTS[kind + e], { field: 'opensea' }); };

// ---------------------------------------------------------------- the fish
const SWF_Y = 212, SWF_IN = 1.5, swfIs = u => !!u && u.kind === 'swordfish', swfStuck = u => swfIs(u) && !!u.swfIn && !u.down;
const SWF_BT = { swfOver: [0, 0.35, 0.78], swfThrough: [0.1, 0.5, 0.95], swfFence: [[0.42, 0.72], [0.72, 0.42], [0.5, 1.0]] };
// (if it's in the planks: a round of wriggling was enough. It comes out with a pop and goes home over the rail). How long that takes
function swfFree(u, K, P, W) {
  const s = u.swfIn; if (!s) { P.push([0, u.x, 0]); return 0; } const h = u.swfHome, dy = s.y - h.y; u.x = h.x; u.y = h.y; u.swfIn = null; u.grounded = 0; W.push([0, 0], [1.0, 1]);
  K.push([0.14, 'stkA', 0.14], [0.26, 'stkB', 0.1], [0.38, 'stkA', 0.1], [0.5, 'stkB', 0.1], [0.62, 'pull', 0.1, 'out'], [0.84, 'arc', 0.18], [1.04, 'dive', 0.18, 'in']); P.push([0, s.x, dy], [0.5, s.x, dy], [0.62, s.x + 4, dy, 'out', 30], [1.08, h.x, 0, 'lin', -34, 44]); return 1.1;
}
function swfOverPlan(F, a) {
  const u = a.actor, K = [], P = [], W = [[0, 1]], D = swfFree(u, K, P, W), g = sfkOne(a), w = jgBeat(F, a, SWF_BT.swfOver), go = D + 0.82 + w, T = go + 0.46, gy = sfkGy(a, g, 1), J = a.id === 'swfJelly' && se5Mate(F, u, 'jellies'), x0 = J ? J.x + 74 : u.x + 84;
  K.push([D + 0.2, 'un', 0.18, 'in'], [D + 0.42, 'un', 0], [D + 0.52, 'race', 0.1], [go - 0.14, 'race', 0], [go, 'dip', 0.12, 'in'], [go + 0.08, 'leap', 0.08, 'out'], [T - 0.14, 'fly', 0.2], [T, 'hit', 0.08, 'in']);
  P.push([D + 0.22, u.x, 0], [D + 0.36, x0 + 60, 0], [D + 0.5, x0 + 74, 0, 'lin'], [go - 0.02, x0, 0, 'in'], [go + 0.18, lerp(x0, g.x + 48, 0.4), gy * 0.34, 'lin', J ? 62 : 78, 15], [T, g.x + 48, gy, 'lin', 26, 12], [T + 0.36, -96, gy + 8, 'lin', 2]); W.push([go + 0.1, 0]);
  a.swfJ = J || null; if (J) a.swfJT = go + 0.12;
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 10, str: J ? 1.2 : 1.35, big: true, swfS: 'over' })], { P, fl: [[0, 1]], W, go, D, T, past: true, spin: w > 0.5 ? [go + 0.06, T - 0.04, 360] : null, home: { at: 0.44, dur: 0.02 } });
}
function swfThroughPlan(F, a) {
  const u = a.actor, K = [], P = [], W = [[0, 1]], D = swfFree(u, K, P, W), g = sfkOne(a), w = jgBeat(F, a, SWF_BT.swfThrough), T = D + 1.2 + w, gy = sfkGy(a, g, 2), x = g.x + 12;
  K.push([D + 0.2, 'un', 0.18, 'in'], [D + 0.4, 'un', 0], [D + 0.5, 'up', 0.02], [T - 0.13, 'up', 0], [T, 'upH', 0.1, 'in']);
  P.push([D + 0.24, u.x, 0], [D + 0.42, x, gy, 'lin', -120], [T - 0.13, x, gy, 'lin', -92], [T, x, gy, 'in', -44], [T + 0.2, x + 4, gy, 'out', 62], [T + 0.34, x + 14, gy, null, 66], [T + 0.62, x + 26, gy, 'in', -110]); W.push([D + 0.38, 2]);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.4, big: true, swfS: 'up' })], { P, fl: [[0, 1]], W, D, T, past: true, plank: { x: x + 2, y: g.y, t0: D + 0.56, T }, home: { at: 0.7, dur: 0.02 } });
}
function swfFencePlan(F, a) {
  const u = a.actor, K = [], P = [], W = [[0, 1]], D = swfFree(u, K, P, W), Q = jgWho(F, a, 3), G = jgBeat(F, a, SWF_BT.swfFence), go = D + 0.5, L0 = go + 0.44, at = g => g.x + 60;
  K.push([D + 0.22, 'un', 0.2, 'in'], [go, 'dip', 0.12, 'in'], [go + 0.1, 'leap', 0.1, 'out'], [L0 - 0.08, 'fnJ', 0.2], [L0, 'fnS', 0.07, 'in'], [L0 + 0.16, 'fnA', 0.14, 'out'], [L0 + 0.3, 'fnB', 0.13], [L0 + 0.42, 'fnA', 0.12]);
  P.push([go - 0.02, u.x, 0], [L0, at(Q[0]) + 8, sfkGy(a, Q[0], 1), 'lin', 0, 50]); W.push([go + 0.12, 0]); let t = L0 + 0.44, x = at(Q[0]) + 8, y = sfkGy(a, Q[0], 1); const L = [], HIT = [['thA', 'thB'], ['slA', 'slB'], ['chA', 'chB']];
  Q.forEach((g, i) => { const mv = i && Q[i - 1] !== g, T = i ? L[i - 1].L - a.t0 + Math.max(mv ? 0.62 : 0, G[i - 1]) : t + 0.22, gy = sfkGy(a, g, 1), X = at(g) - (i === 1 ? 8 : 0), big = i === 2, wd = big ? 0.3 : 0.16, p0 = i ? L[i - 1].L - a.t0 + 0.14 : t; if (i) K.push([p0, HIT[i - 1][1] + '2', 0.1, 'out']); if (T - wd - 0.1 > p0 + 0.12) K.push([p0 + 0.14, 'fnA', 0.13], [T - wd - 0.06, i & 1 ? 'fnA' : 'fnB', 0.1]);
    K.push([T - 0.07, HIT[i][0], Math.min(wd - 0.04, T - 0.07 - p0 - 0.02), 'out'], [T, HIT[i][1], 0.07, 'in']); if (i) P.push([p0 - 0.04, x + 5, y, 'out']); P.push([T - (big ? 0.24 : 0.12), X + 12, gy, 'step', 0, mv ? 20 : 7]); if (big) P.push([T - 0.1, X + 6, gy, 'out', 22]); P.push([T, X, gy, 'in']); x = X; y = gy; L.push(sfkB(a, T, g, { wt: big ? 9 : 6, str: big ? 0.85 : 0.5, big, swfF: i, swfS: big ? 'fence' : null })); });
  sfkSet(F, a, K.sort((p, q) => p[0] - q[0]), L, { P, fl: [[0, 1]], W, D, land: L0, home: { at: 0.34, dur: 0.56, hop: 54, back: true } });
}
const swfB1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], SWF_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  swfOver: { name: 'Over', who: 'swordfish', ranged: true, delay: 1.05, camTall: 130, prep: swfOverPlan, lead: [], blows: swfB1, tail: [[0.1, 'fly', 0.08], [0.4, 'fly', 0], [0.46, 'un', 0.04]], end: 0.9 },
  swfThrough: { name: 'Through', who: 'swordfish', ranged: true, delay: 1.1, camTall: 130, prep: swfThroughPlan, lead: [], blows: swfB1, tail: [[0.16, 'upF', 0.12], [0.3, 'tn', 0.13], [0.42, 'dn', 0.12], [0.62, 'dn', 0], [0.7, 'un', 0.04]], end: 1.1 },
  swfFence: Object.assign({ name: 'Fence', who: 'swordfish', ranged: true, delay: 1.1, prep: swfFencePlan, lead: [], blows: swfB1, tail: [[0.12, 'chB2', 0.1, 'out'], [0.3, 'fnA', 0.16], [0.36, 'fnS', 0.06, 'in'], [0.48, 'back', 0.1, 'out'], [0.76, 'arc', 0.24], [0.92, 'dive', 0.14, 'in'], [1.0, 'un', 0.05]], end: 1.2 }, SWF_ROW),
  swfJelly: { name: 'With Jelly', who: 'swordfish', el: 'storm', ranged: true, delay: 1.05, camTall: 130, prep: swfOverPlan, lead: [], blows: swfB1, tail: [[0.1, 'fly', 0.08], [0.4, 'fly', 0], [0.46, 'un', 0.04]], end: 0.9 },
});
KITS.swordfish = { name: 'Swordfish', art: 'swordfish', hp: 1560, stats: { str: 74, mag: 40, def: 18, res: 18, spd: 36, eva: 0 }, stagger: 36, weak: ['storm'], resist: ['water'], pickY: 30, wsNo: true, pulNo: true,
  aloft: 0.5, aloftStag: true, moves: ['swfOver', 'swfThrough', 'swfFence', 'swfJelly'],
  ai: (F, u) => { const m = u.mem, J = se5Mate(F, u, 'jellies'); if (J && !m.jel && m.n) { m.jel = 1; return sfkSay(u, 'swfJelly'); } if (!m.n) return sfkSay(u, 'swfOver'); return sfkPick(F, u, [['swfOver', 1.1], ['swfThrough', 1], ['swfFence', 1.1], ['swfJelly', J ? 0.8 : 0]]); } };
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (swfIs(u)) { u.swfHome = { x: u.x, y: SWF_Y }; u.y = SWF_Y; } return F; };
  // blocked clean, it goes end over end and into the deck
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = swfIs(u) && b.def && !b.swfSeen && b.grade, how = his && b.def.swfS, h = b.tgt || a.target; if (his) b.swfSeen = true; const r = fr0.apply(this, arguments); if (!his) return r;
    if (!how || !se5Clean(b)) return r;
    const S = a.sf, z = b.L - a.t0, q = se5At(S.P, z), X = clamp((h ? h.x : u.x - 200) + (how === 'fence' ? 92 : 112), 300, 420), Y = h ? h.y : FIGHT_Y, gy = Y - u.y, up = how === 'over' ? 58 : how === 'up' ? 40 : 26, len = how === 'fence' ? 0.4 : 0.5;
    se5Then(a, z, how === 'up' ? [[z + 0.12, q.x + 10, gy, 'out', 30], [z + 0.12 + len, X, gy, 'lin', 0, 62]] : [[z + 0.05, q.x + 4, q.gy, 'out', q.z + 6], [z + 0.05 + len, X, gy, 'lin', 0, up]]); const L = (how === 'up' ? 0.12 : 0.05) + len; S.past = true; S.home = { at: 9, dur: 1 }; S.W = S.W.filter(w => w[0] <= z).concat([[z, 0]]); S.stick = z + L; S.spin2 = [z + (how === 'up' ? 0.1 : 0.04), z + L - 0.05, how === 'fence' ? -360 : -720];
    se5Put(a, u, X, Y); u.swfIn = { x: X, y: Y }; u.grounded = 9; u.mem.stuck = (u.mem.stuck || 0) + 1;
    se5Tail(a, b, [[0.05, how === 'over' ? 'fly' : 'arc', 0.05], [L - 0.06, 'tmb', 0.14], [L, 'stkI', 0.05, 'in'], [L + 0.1, 'stkA', 0.08, 'out'], [L + 0.22, 'stkB', 0.1], [L + 0.34, 'stkA', 0.1], [L + 0.6, 'stk', 0.2]], L + 0.66); fightEmit(F, 'swfStick', { unit: u, at: b.L + L }); return r;
  };
}
// where a plan has the body at second s (js/foes/flatfoot.js has this for the picture; the rules need it too)
function se5At(P, s) { let i = P.findIndex(q => s < q[0]); if (i === 0) i = 1; if (i < 0) { const q = P[P.length - 1]; return { x: q[1], gy: q[2] || 0, z: q[4] || 0 }; } const A = P[i - 1], B = P[i], k = clamp((s - A[0]) / Math.max(1e-6, B[0] - A[0]), 0, 1); return { x: lerp(A[1], B[1], k), gy: lerp(A[2] || 0, B[2] || 0, k), z: lerp(A[4] || 0, B[4] || 0, k) }; }
se5Late(() => {
  sfkFights('swordfish', 'The Swordfish', { x: 462 }); se5Field('swordfish');
  SFK_DMG.push((F, u) => (swfStuck(u) ? SWF_IN : 1)); SFK_STAT.push((F, u, add) => { if (swfStuck(u)) add('swfIn'); }); SFK_AUTO.push((F, u, id, m, t) => (swfStuck(t) ? 36 : 0));
  sfkGloss([{ id: 'swfIn', name: 'Stuck in the Deck', icon: 'swfIn', short: 'Its nose is in the planks. Hits on it do half as much again.', full: 'You blocked it clean and it went into the deck nose first. It cannot get out until its next turn. Until then hits on it do 50% more damage, and swords reach it.' }]);
});
