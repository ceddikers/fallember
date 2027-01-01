'use strict';
// THE SAND RAY (area 4 act 1, plan 75): its moves, its rule, its mind (data and engine only). Drawn in sandray.js, effects in sandray-fx.js. Names start with rya.
//
// A stingray as wide as a cart that swims in wet sand the way the others swim in water. Somebody tried to catch it once: their fishing float is still tied to its tail,
// red and white, with a bell in it. So you can always see where it is. When the float goes under, so do you.
//
// ITS RULE: UNDERNEATH.
//  - between its turns it's under the sand: a hump, two wing tips, the tail and the float. Close attacks on it do half (arrows, spells and lightning do what they always do);
//  - it goes for whoever has sunk deepest;
//  - Breach ends with all of it coming down on somebody. Block that one clean and it goes over onto its back on top of the sand: half as much again till its next turn.
//
//   ryaBreach Breach     the float bobs, once or twice or three times, and goes under. Up through one of you, right over, and down flat on another (2)
//   ryaTail   Tail       it goes past, and the tail comes out of the sand behind you: one round the ankles, one from over the top (2, not in the same time twice)
//   ryaUnder  Undertow   round and round one of you, faster, and the sand goes round with it (3, all on the same one; the last one pulls you a step down)
//   ryaGlide  Glide      over the top of the sand and through every one of you, one wing down and then the other. From the front, or from behind
const RYA_BOB = [0.3, 0.72, 1.14], RYA_LASH = [[0, 0.72], [0.3, 1.0], [0.14, 0.52]], RYA_ORB = [[0.62, 0.46], [0.84, 0.4], [0.5, 0.72]], ryaIs = u => !!u && u.kind === 'sandray', ryaDeep = u => (typeof wsStep === 'function' ? wsStep(u) : 0);
// whoever is deepest in it, or whoever it was going for
const ryaMark = (F, a) => { const g = sfkOne(a), H = F.living('hero'), m = Math.max(...H.map(ryaDeep)); return m > 0 && ryaDeep(g) < m ? H.find(h => ryaDeep(h) === m) : g; };
const ryaDown = (u, K, P) => { K.push([0.2, 'dvA', 0.16, 'out'], [0.4, 'dvB', 0.18, 'in'], [0.56, 'dvC', 0.14], [0.66, 'un', 0.1]); P.push([0.2, u.x + 4, 0], [0.56, u.x - 18, 0, 'in']); };
// home again under the sand, and up a bit at a time
const RYA_TAIL = [[0.18, 'slB', 0], [0.36, 'dvB', 0.18, 'in'], [0.5, 'dvC', 0.12], [0.6, 'un', 0.1], [1.12, 'un', 0], [1.4, 'upA', 0.24], [1.62, 'idle', 0.22]], RYA_HOME = { at: 0.42, dur: 0.72, back: true }, RYA_END = 1.62;
function ryaBreachPlan(F, a) {
  const u = a.actor, A = ryaMark(F, a), R = F.living('hero').filter(h => h !== A), B = R.length ? R[Math.floor(F.rng() * R.length)] : A, w = jgBeat(F, a, RYA_BOB), K = [], P = [], T1 = 1.42 + w, T2 = T1 + 1.02, ya = sfkGy(a, A, 1), yb = sfkGy(a, B, 2), n = w < 0.5 ? 1 : w < 1 ? 2 : 3; ryaDown(u, K, P);
  P.push([1.12, A.x + 4, ya, null], [T1 - 0.14, A.x + 3, ya, 'lin', -46], [T1, A.x + 4, ya, 'in', 12], [T1 + 0.44, lerp(A.x, B.x, 0.4) + (A === B ? 16 : 6), lerp(ya, yb, 0.4), 'out', 132], [T2 - 0.2, B.x + 9, yb, null, 112], [T2, B.x + 5, yb, 'in', 0]);
  K.push([T1 - 0.12, 'un', 0], [T1 - 0.03, 'brA', 0.05], [T1 + 0.2, 'brB', 0.2], [T1 + 0.52, 'brC', 0.28], [T2 - 0.16, 'slW', 0.24], [T2, 'slH', 0.09, 'in'], [T2 + 0.13, 'slB', 0.1, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 8, str: 0.78, ryaU: true }), sfkB(a, T2, B, { wt: 12, str: 1.02, big: true, ryaF: true })], { P, fl: [[0, 1]], roll: [[T1 + 0.16, T2 - 0.2, 360]], bob: Array.from({ length: n }, (_, i) => 1.16 + i * 0.42), dunk: T1 - 0.24, home: RYA_HOME });
}
function ryaTailPlan(F, a) {
  const u = a.actor, [B0, B1] = jgWho(F, a, 2), A = ryaMark(F, a), B = B0 !== A ? B0 : B1 || A, g = jgBeat(F, a, RYA_LASH), K = [], P = [], T1 = 1.86 + g[0], T2 = T1 + g[1] + (A !== B ? 0.1 : 0), ya = sfkGy(a, A, 1), yb = sfkGy(a, B, 1), off = 104; ryaDown(u, K, P);
  P.push([1.18, A.x - off, ya, null], [T1, A.x - off + 4, ya], [T1 + 0.12, A.x - off + 2, ya], [T2 - 0.12, B.x - off - 4, yb, null], [T2, B.x - off, yb, 'in']);
  K.push([1.14, 'un', 0], [1.4, 'tlS', 0.2, 'out'], [T1 - 0.12, 'tlA', Math.min(0.3, T1 - 1.54)], [T1, 'tlB', 0.08, 'in'], [T1 + 0.14, 'tlC', 0.12, 'out'], [T2 - 0.12, 'thA', Math.min(0.34, T2 - T1 - 0.28)], [T2, 'thB', 0.07, 'in'], [T2 + 0.16, 'thC', 0.1, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 6, str: 0.72, ryaL: 0 }), sfkB(a, T2, B, { wt: 9, str: 1, big: true, ryaL: 1 })], { P, fl: [[0, 1]], up: 1.2, home: { at: 0.4, dur: 0.74, back: true } });
}
function ryaUnderPlan(F, a) {
  const u = a.actor, g = ryaMark(F, a), w = jgBeat(F, a, RYA_ORB), K = [], P = [], T1 = 2.06, T2 = T1 + w[0], T3 = T2 + w[1], y = sfkGy(a, g, -2), H = Math.PI / 2, t0 = 1.06, O = { t0, t1: T3, x: g.x + 6, y, rx: 58, ry: 17, K: [[t0, 0], [T1, H + TAU], [T2, H + 2 * TAU], [T3, H + 3 * TAU], [T3 + 0.4, H + 3 * TAU + 2]] }; ryaDown(u, K, P);
  const at = s => { let i = 0; while (i < O.K.length - 2 && s > O.K[i + 1][0]) i++; const A = O.K[i], B = O.K[i + 1], r = lerp(A[1], B[1], (s - A[0]) / (B[0] - A[0])), k = lerp(1.25, 0.82, clamp((s - t0) / (T3 - t0), 0, 1)); return [O.x + Math.cos(r) * O.rx * k, O.y + Math.sin(r) * O.ry * k]; }; for (let s = t0; s <= T3 + 1e-6; s += 0.035) { const q = at(s); P.push([s, q[0], q[1], 'lin']); } { const q = at(T3); P.push([T3 + 0.001, q[0], q[1], 'lin']); }
  K.push([1.0, 'un', 0], [1.3, 'ciA', 0.26, 'out'], ...[T1, T2, T3].flatMap((T, i) => [[T - 0.12, 'ciB', 0.12], [T, 'ciC', 0.08, 'in'], ...(i < 2 ? [[T + 0.2, 'ciA', 0.16]] : [[T + 0.16, 'ciD', 0.14, 'out']])]));
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 5, str: 0.46, ryaO: 0 }), sfkB(a, T2, g, { wt: 5, str: 0.46, ryaO: 1 }), sfkB(a, T3, g, { wt: 8, str: 0.8, big: true, ryaO: 2 })], { P, fl: [[0, 1]], orb: O, past: [-58, -10, 0.5], home: RYA_HOME });
}
function ryaGlidePlan(F, a) {
  const u = a.actor, back = F.rng() < 0.45, L = F.living('hero').slice().sort((p, q) => (back ? p.x - q.x : q.x - p.x)), K = [], P = [], d = back ? 1 : -1, y = h => sfkGy(a, h, -3), s0 = back ? 1.36 : 1.1, X0 = L[0].x - d * 150, D = []; ryaDown(u, K, P);
  let T = s0 + 0.62 + jgBeat(F, a, [0, 0.24, 0.46]); L.forEach((h, i) => { if (i) T += Math.max(0.36, Math.hypot(h.x - L[i - 1].x, (h.y - L[i - 1].y) * 1.6) / 190); D.push([T, h]); });
  P.push([s0 - 0.06, X0, y(L[0]), null], [D[0][0] - 0.44, X0 + d * 14, y(L[0]), null], ...D.map(([t, h], i) => [t, h.x - d * 2, y(h) + 1, i ? null : 'in', 6])); K.push([s0 - 0.08, 'un', 0], [s0 + 0.18, 'glA', 0.24, 'out'], [D[0][0] - 0.3, 'glD', 0.2], ...D.flatMap(([t], i) => [[t - 0.02, i % 2 ? 'glC' : 'glB', i ? 0.2 : 0.16]]));
  sfkSet(F, a, K, D.map(([t, h], i) => sfkB(a, t, h, { wt: 6, str: 0.68, ryaG: i, big: i === D.length - 1 })), { P, fl: [[0, 1], [s0 - 0.1, back ? 0 : 1]], glide: [s0, d], past: [d * 118, 2, 0.5], home: { at: 0.56, dur: 0.7, back: true } });
}
const RYA_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  ryaBreach: Object.assign({ name: 'Breach', who: 'sandray', ranged: true, delay: 1.1, prep: ryaBreachPlan, lead: [], blows: fltOneB, tail: RYA_TAIL, end: RYA_END }, RYA_ROW),
  ryaTail: Object.assign({ name: 'Tail', who: 'sandray', ranged: true, delay: 1, prep: ryaTailPlan, lead: [], blows: fltOneB, tail: [[0.24, 'thC', 0], [0.42, 'un', 0.2], [1.12, 'un', 0], [1.4, 'upA', 0.24], [1.62, 'idle', 0.22]], end: RYA_END }, RYA_ROW),
  ryaUnder: { name: 'Undertow', who: 'sandray', ranged: true, delay: 1.05, prep: ryaUnderPlan, lead: [], blows: fltOneB, tail: [[0.16, 'ciD', 0], [0.36, 'dvB', 0.18, 'in'], [0.5, 'dvC', 0.12], [0.6, 'un', 0.1], [1.12, 'un', 0], [1.4, 'upA', 0.24], [1.62, 'idle', 0.22]], end: RYA_END },
  ryaGlide: { name: 'Glide', who: 'sandray', ranged: true, delay: 1.05, spread: 'row', prep: ryaGlidePlan, lead: [], blows: fltOneB, tail: [[0.12, 'glD', 0.12, 'out'], [0.34, 'dvB', 0.2, 'in'], [0.48, 'dvC', 0.12], [0.58, 'un', 0.1], [1.2, 'un', 0], [1.46, 'upA', 0.24], [1.68, 'idle', 0.22]], end: 1.68 },
});
KITS.sandray = { name: 'Sand Ray', art: 'sandray', hp: 1320, stats: { str: 62, mag: 40, def: 22, res: 16, spd: 28, eva: 0 }, stagger: 40, weak: ['storm'], resist: ['water', 'earth'], pickY: 24, wsNo: true,
  moves: ['ryaBreach', 'ryaTail', 'ryaUnder', 'ryaGlide'],
  ai: (F, u) => { const H = F.living('hero'), deep = Math.max(...H.map(ryaDeep)); if (!u.mem.n) return sfkSay(u, F.rng() < 0.6 ? 'ryaBreach' : 'ryaTail'); return sfkPick(F, u, [['ryaBreach', 1.2], ['ryaTail', 1], ['ryaUnder', deep > 0 ? 1.5 : 0.8], ['ryaGlide', H.length > 1 ? 1 : 0.4]]); } };
{
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (ryaIs(actor)) actor.ryaBk = false; return fs0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = ryaIs(u) && b.grade && !b.ryaSeen; if (his) b.ryaSeen = true; const r = fr0.apply(this, arguments); if (!his) return r; const h = b.tgt || a.target;
    if (b.def.ryaO === 2 && b.grade !== 'clean' && h && !h.down && typeof wsSink === 'function' && wsSink(F, h, 1)) fightEmit(F, 'ryaPull', { unit: h, from: u });
    if (b.def.ryaF && b.grade === 'clean' && b.key !== 'dodge' && !u.down) { u.ryaBk = true; a.sf.home = { at: 0.04, dur: 0.62, hop: 60, back: true }; a.move = Object.assign({}, a.move, { tail: [[0.05, 'slH', 0], [0.3, 'bkR', 0.24, 'lin'], [0.62, 'bk', 0.3, 'out'], [0.74, 'bkF', 0.07, 'in'], [0.94, 'bk', 0.18, 'out']], end: 1.04 }); fightEmit(F, 'ryaBack', { unit: u }); }
    return r;
  };
  sfkFights('sandray', 'Sand Ray', { x: 452 });
  const under = (F, u) => !u.ryaBk && !(F.act && F.act.actor === u && !F.act.done), near = m => m && !m.ranged && !m.ally;
  SFK_DMG.push((F, u) => (!ryaIs(u) ? 1 : u.ryaBk ? 1.5 : under(F, u) && F.act && F.act.actor.side === 'hero' && near(F.act.move) && F.act.move.el !== 'storm' ? 0.5 : 1)); SFK_STAT.push((F, u, add) => { if (ryaIs(u)) add(u.ryaBk ? 'ryaBack' : 'ryaUnd'); }); SFK_AUTO.push((F, u, id, m, t) => (ryaIs(t) ? (t.ryaBk ? 34 : near(m) ? -12 : 6) : 0));
  sfkGloss([
    { id: 'ryaUnd', name: 'Underneath', icon: 'ryaUnd', short: 'It is under the sand. Close attacks on it do half damage.', full: 'Between its turns the Sand Ray is under the sand, and close attacks on it do half damage. Ranged attacks and spells are not affected. Pair moves do half too, except Thunderline and Tide Hymn. It attacks whoever has sunk deepest. Blocking the end of Breach CLEAN makes it land on its back.' },
    { id: 'ryaBack', name: 'On Its Back', icon: 'ryaBack', short: 'It is upside down on top of the sand. Takes 50% more damage until its next turn.', full: 'The end of Breach was blocked CLEAN, and it landed upside down on top of the sand. Hits on it do 50% more damage until its next turn, from close up as well.' },
  ]);
}
// (the statuses and the auto-battle notes of all eight, put where the game looks for them. Once)
if (typeof clbStatuses === 'function' && !globalThis.SFK_HOOKED) {
  globalThis.SFK_HOOKED = true; const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); sfkStatuses(F, u, add); }; const a0 = clbAuto; clbAuto = function (F, u, id, m, t) { return a0(F, u, id, m, t) + sfkAuto(F, u, id, m, t); };
}
