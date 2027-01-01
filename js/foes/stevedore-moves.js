'use strict';
// THE STEVEDORE (elite, area 4 act 3, plan 75): her moves, her rule, her mind (data and engine only). Drawn in stevedore.js, effects in stevedore-fx.js. Names start with stv.
//
// She has four hundred crates to shift before the tide, and the tide went out years ago. You are in the way of number eleven.
//
// HER RULE: LEAVE IT WHERE I PUT IT. A crate she throws stays where it lands, next to whoever it was for (F.stvBox, four at the most).
//  - when that fighter next lands a hit on her, the crate goes back at her with it: more damage, and what's inside does something;
//  - block a thrown one clean and it goes straight back;
//  - Stack: she takes every crate off the floor and builds a wall of them. While it's up hits do less than half, and each hit takes one crate off it.
//  inside: nothing (0), a bomb (1: twice as much), a goose (2: it chases her and her turn comes later), a potion (3: it mends whoever sent it)
//
//   stvMind   Mind Out        one crate, from over her head
//   stvTwo    Two at a Time   one along the floor and one up in the air: they don't get there together
//   stvRoll   Rolling Barrel  three barrels, off the toe of her boot
//   stvWalk   Shoulder        she's going that way. You're in it
//   stvStack  Stack           no attack: the wall
//   stvLabel  Give Me That    picks somebody up, looks for the label, puts them where they go
//   stvLot    The Whole Lot   (once, under 30%) she lifts the end of the pier, and everything on it comes down
const STV_LOW = 0.3, STV_WALL = 0.42, STV_MAX = 4, STV_BACK = [0.045, 0.09, 0.04, 0.04], STV_LATE = 0.45, stvIs = u => !!u && u.kind === 'stevedore';
const STV_BT = { stvMind: [0.05, 0.55, 1.05], stvTwo: [[0.1, 0.5], [0.5, 0.9], [0.3, 1.25]], stvRoll: [[0.55, 0.55, 0.42], [0.45, 0.95, 0.3], [0.9, 0.45, 0.6]], stvWalk: [[0.1, 0], [0.6, 0.35], [0.3, 0.7]], stvLabel: [0.5, 0.95, 1.4], stvLot: [[0.6, 0.6, 0.95, 0.6], [0.95, 0.55, 0.6, 0.85], [0.55, 0.95, 0.55, 0.75]] };
const stvBoxes = F => F.stvBox || (F.stvBox = []), stvKind = F => { const r = F.rng(); return r < 0.4 ? 0 : r < 0.62 ? 1 : r < 0.82 ? 2 : 3; };
const stvGo = (P, t0, t1, x0, g0, x1, g1) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 34)); for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
const stvHome = { at: 0.6, dur: 0.86, steps: 3, back: true };
// she throws from where she is: if somebody goes down partway, what's thrown goes to somebody else, and she doesn't
const stvStay = a => { for (const b of a.blows) b.sfkFor = null; };
function stvMindPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, STV_BT.stvMind), r = 1.16 + w, T = r + 0.34, X = u.x - 26, K = [[0.24, 'thA', 0.2], [0.42, 'thA', 0], [0.7, 'thB', 0.2, 'out'], [r, 'thC', 0.09, 'in'], [r + 0.14, 'thD', 0.12, 'out']];
  let z = 0.7; for (let i = 0; z + 0.26 < r - 0.32; i++) K.push([z += 0.26, i % 2 ? 'thB' : 'thB3', 0.24]); K.push([r - 0.1, 'thB2', Math.max(0.08, r - 0.12 - z), 'lin']); K.sort((p, q) => p[0] - q[0]);          // it's heavy: she gets it settled while she aims
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.35, big: true, ranged: true, stB: 1 })], { P: [[0, u.x, 0], [0.4, u.x - 8, 0, 'step'], [r - 0.12, u.x - 8, 0], [r, X, 0, 'in'], [r + 0.3, X, 0]], fl: [[0, 1]], box: [{ r, T, k: stvKind(F), hi: 34 }], home: { at: 0.3, dur: 0.5, steps: 1, back: true } });
}
function stvTwoPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), [w, h] = jgBeat(F, a, STV_BT.stvTwo), r1 = 1.02 + w, T1 = r1 + 0.42, r2 = r1 + 0.4, T2 = Math.max(r2 + 0.7, T1 + 0.4) + h, K = [[0.24, 'thA', 0.2], [0.44, 'thA', 0], [0.7, 'twA', 0.2, 'out'], [r1 - 0.08, 'twB', Math.max(0.08, r1 - 0.8), 'lin'], [r1, 'twC', 0.09, 'in'], [r2 - 0.08, 'twD', 0.2], [r2, 'twE', 0.09, 'in'], [r2 + 0.14, 'twF', 0.14, 'out']]; for (let t = r2 + 0.36, i = 0; t < T2 - 0.1; t += 0.17, i++) K.push([t, i % 2 ? 'twH' : 'twG', 0.13]);          // dusts her hands off while it comes down
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 8, str: 0.8, big: true, ranged: true, stB: 1 }), sfkB(a, T2, B, { wt: 10, str: 0.95, big: true, ranged: true, stB: 2 })], { P: [[0, u.x, 0], [0.4, u.x - 8, 0, 'step'], [r1 - 0.1, u.x - 8, 0], [r1, u.x - 20, 0, 'in'], [r2, u.x - 26, 0], [T2, u.x - 26, 0]], fl: [[0, 1]], box: [{ r: r1, T: T1, k: stvKind(F), low: true }, { r: r2, T: T2, k: stvKind(F), hi: 112 }], home: { at: 0.3, dur: 0.5, steps: 1, back: true } }); stvStay(a);
}
function stvRollPlan(F, a) {
  const u = a.actor, W = foeWild(F.living('hero'), 3, F.rng), G = jgBeat(F, a, STV_BT.stvRoll), K = [[0.26, 'rlA', 0.22], [0.42, 'rlS', 0.1, 'in'], [0.62, 'rlA', 0.16]], r = [1.0], L = [], bar = []; for (let i = 1; i < 3; i++) r.push(r[i - 1] + G[i - 1]); for (let i = 0; i < 3; i++) { const v = [0.62, 0.62, G[2]][i] + (i === 1 && G[0] > 0.8 ? 0.1 : 0), T = r[i] + v; K.push([r[i] - 0.1, 'rlB', 0.16, 'out'], [r[i], 'rlC', 0.08, 'in'], [r[i] + 0.12, 'rlD', 0.1, 'out']); L.push(sfkB(a, T, W[i], { wt: i === 2 ? 9 : 7, str: i === 2 ? 0.75 : 0.6, big: i === 2, ranged: true, stR: i })); bar.push({ r: r[i], T, i }); }
  L.sort((p, q) => p.L - q.L); for (let i = 1; i < 3; i++) if (L[i].L - L[i - 1].L < 0.36) L[i].L = L[i - 1].L + 0.36; bar.forEach(b => { b.T = L.find(q => q.def.stR === b.i).L - a.t0; }); sfkSet(F, a, K, L, { P: [[0, u.x, 0], [0.4, u.x + 6, 0, 'step'], [r[2] + 0.2, u.x + 6, 0]], fl: [[0, 1]], bar, home: { at: 0.3, dur: 0.4, steps: 1 } }); stvStay(a);
}
// through one of you and on into another, and then she walks back round
function stvWalkPlan(F, a) {
  const u = a.actor, [A, B0] = jgWho(F, a, 2), [w, h] = jgBeat(F, a, STV_BT.stvWalk), Q = A !== B0 && B0.x > A.x ? [B0, A] : [A, B0], [g1, g2] = Q, y1 = sfkGy(a, g1, 1), y2 = sfkGy(a, g2, 1), T = 1.7 + w, two = g1 !== g2, T2 = T + 0.62 + h, P = [[0, u.x, 0], [0.5, u.x + 5, 0]], K = [[0.26, 'shU', 0.2], [0.5, 'shA', 0.18], [T - 0.2, 'shA', 0], [T - 0.08, 'shW', 0.1], [T, 'shB', 0.08, 'in'], [T + 0.16, 'shA', 0.14]];
  stvGo(P, 0.5, T - 0.12, u.x + 5, 0, g1.x + 40, y1); P.push([T, g1.x + 26, y1, 'in']); const L = [sfkB(a, T, g1, { wt: 9, str: 0.95, big: true, stW: 1 })]; let xe = g1.x + 26, ye = y1, te = T;
  if (two) { P.push([T + 0.2, g1.x + 22, y1], [T2 - 0.12, g2.x + 40, y2, 'step'], [T2, g2.x + 25, y2, 'in']); K.push([T2 - 0.2, 'shA', 0], [T2 - 0.08, 'shW', 0.1], [T2, 'shB', 0.08, 'in']); L.push(sfkB(a, T2, g2, { wt: 10, str: 1.0, big: true, stW: 2 })); xe = g2.x + 25; ye = y2; te = T2; } void xe; void ye; void te;
  sfkSet(F, a, K, L, { P, fl: [[0, 1]], walk: true, home: { at: 0.5, dur: 1.15, steps: 5 } });
}
function stvStackPlan(F, a) { const u = a.actor, K = [[0.24, 'thA', 0.2], [0.5, 'skA', 0.2, 'out'], [0.66, 'skB', 0.12, 'in'], [0.9, 'thA', 0.18], [1.12, 'skA', 0.18, 'out'], [1.28, 'skB2', 0.12, 'in'], [1.6, 'skC', 0.2], [1.72, 'skD', 0.08, 'in']]; a.sf = { P: [[0, u.x, 0], [0.3, u.x + 8, 0, 'step'], [2, u.x + 8, 0]], K, fl: [[0, 1]], put: [0.66, 1.28, 1.72] }; jgLead(a, K); }
// up over her head, turned round to find the label, and put down where it says
function stvLabelPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, STV_BT.stvLabel), R = sfkRow(F), gy = sfkGy(a, g, 1), G0 = 1.05, up = 1.34, T = 2.1 + w, X = Math.max(66, R.x0 - 30), dx = X - g.x, P = [[0, u.x, 0], [0.12, u.x, 0]], K = [[0.3, 'gbW', 0.2], [G0 - 0.12, 'gbW', 0], [G0, 'gbA', 0.1, 'in'], [up, 'gbB', 0.24, 'out'], [up + 0.24, 'gbB', 0], [up + 0.4, 'gbC', 0.14], [T - 0.44, 'gbE', 0.16], [T - 0.1, 'gbB2', 0.24, 'out'], [T, 'gbD', 0.09, 'in'], [T + 0.16, 'gbD2', 0.12, 'out']];
  for (let t = up + 0.66, i = 0; t < T - 0.7; t += 0.26, i++) K.push([t, i % 2 ? 'gbC' : 'gbE', 0.14]); K.sort((p, q) => p[0] - q[0]); stvGo(P, 0.12, G0 - 0.08, u.x, 0, g.x + 30, gy); P.push([G0, g.x + 24, gy, 'in'], [up, g.x + 26, gy], [T - 0.5, g.x + 26, gy], [T - 0.1, X + 40, gy, 'step'], [T, X + 34, gy, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.4, big: true, stG: true })], { P, fl: [[0, 1]], grab: [G0, up, T], gdx: dx, home: { at: 0.8, dur: 1.2, steps: 6 },
    carry: (h, s, k) => { const b = a.blows[0], S = a.sf; if (h !== b.tgt || s < G0) return null; const v = View.of(u), ux = v ? v.x : g.x + 26, cl = b.grade === 'clean' && b.key !== 'dodge'; if (s < T && !b.grade) { const z = easeOut(clamp((s - G0) / (up - G0), 0, 1)), d = clamp((s - T + 0.1) / 0.1, 0, 1), q = 1 - d * d, wob = s > up ? 14 * Math.sin((s - up) * 12) * (1 - d) : 0; return { dx: lerp(0, ux - 4 - h.x, z) * q + dx * (1 - q), up: 74 * z * q, roll: (-84 * z + wob) * q, piv: 22 }; } const w2 = T + 0.05, f = s - w2, bk = smooth(clamp((f - (cl ? 0.1 : 0.75)) / 0.5, 0, 1)); void S; void k; if (bk >= 1) return null; return { dx: dx * (1 - bk), up: cl ? 24 * 4 * bk * (1 - bk) : 0 }; } });
}
// THE WHOLE LOT. up: when the end of the pier starts to lift; let: when she lets it go; load: what comes down it, and at whom
function stvLotPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, STV_BT.stvLot), Q = foeWild(R.H, 6, F.rng), W = ['barrel', 'crate', 'coil', 'crate', 'boat'], T = [3.3]; for (const g of G) T.push(T[T.length - 1] + g); for (const h of R.H) if (!Q.slice(0, 5).includes(h)) { const i = Q.findIndex((q, j) => j < 5 && Q.indexOf(q) !== j); if (i >= 0) Q[i] = h; }
  const X = Math.max(R.x1 + 128, Math.min(u.x, 480)), hx = R.x1 + 46, T6 = T[4] + 2.0, K = [[0.3, 'loA', 0.24], [0.5, 'loA2', 0.12, 'in'], [0.66, 'loA', 0.12], [0.8, 'loA2', 0.12, 'in'], [1.1, 'loB', 0.24], [1.4, 'loB', 0], [1.9, 'loB2', 0.44, 'lin'], [2.2, 'loC', 0.26, 'in'], [2.62, 'loD', 0.34], [T[4] + 0.2, 'loD', 0]];
  for (let i = 0; i < 4; i++) K.push([T[4] + 0.44 + i * 0.26, i % 2 ? 'loD' : 'loD2', 0.16]); K.push([T6 - 0.3, 'loE', 0.14, 'out'], [T6 - 0.12, 'loF', 0.12, 'in'], [T6 + 0.1, 'loF', 0]);
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, Q[i], { wt: i === 4 ? 11 : 8, str: i === 4 ? 0.9 : 0.68, big: true, ranged: true, stL: i })).concat(sfkB(a, T6, Q[5], { wt: 14, str: 1.75, big: true, ranged: true, stZ: true })), { P: [[0, u.x, 0], [0.3, u.x, 0], [1.0, X, 0, 'step'], [T[4] + 0.3, X, 0], [T6 - 0.34, X - 52, 0, 'step'], [T6 - 0.1, X - 40, 0, 'out'], [T6 + 0.2, X - 40, 0]], fl: [[0, 1]], low: true, up: 1.42, full: 2.62, let: T6 - 0.14, hx, X, W, T, T6, Q, home: { at: 1.2, dur: 0.8, steps: 3, back: true } }); stvStay(a);
}
const stvOne = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], STV_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  stvMind: { name: 'Mind Out', who: 'stevedore', ranged: true, delay: 1.05, prep: stvMindPlan, lead: [], blows: stvOne, tail: [[0.16, 'thD', 0], [0.42, 'wkA', 0.22], [0.86, 'idle', 0.3]], end: 0.9 },
  stvTwo: Object.assign({ name: 'Two at a Time', who: 'stevedore', ranged: true, delay: 1.15, prep: stvTwoPlan, lead: [], blows: stvOne, tail: [[0.2, 'twF', 0], [0.44, 'wkA', 0.22], [0.88, 'idle', 0.3]], end: 0.92, camTall: 150 }, STV_ROW),
  stvRoll: Object.assign({ name: 'Rolling Barrel', who: 'stevedore', ranged: true, delay: 1.05, prep: stvRollPlan, lead: [], blows: stvOne, tail: [[0.2, 'rlD', 0], [0.42, 'wkA', 0.2], [0.8, 'idle', 0.3]], end: 0.84 }, STV_ROW),
  stvWalk: Object.assign({ name: 'Shoulder', who: 'stevedore', ranged: true, delay: 1.1, prep: stvWalkPlan, lead: [], blows: stvOne, tail: [[0.14, 'shC', 0.12, 'out'], [0.46, 'shA', 0.2], [1.5, 'wkA', 0.2], [1.8, 'idle', 0.28]], end: 1.84 }, STV_ROW),
  stvStack: { name: 'Stack', who: 'stevedore', ranged: true, bare: true, delay: 0.8, prep: stvStackPlan, lead: [], blows: [], tail: [], end: 2.1 },
  stvLabel: { name: 'Give Me That', who: 'stevedore', ranged: true, delay: 1.15, prep: stvLabelPlan, lead: [], blows: stvOne, tail: [[0.5, 'gbD2', 0], [0.72, 'gbF', 0.18, 'out'], [0.84, 'gbF2', 0.08, 'in'], [1.0, 'wkA', 0.14], [1.96, 'wkA', 0], [2.2, 'idle', 0.24]], end: 2.24, camTall: 130 },
  stvLot: Object.assign({ name: 'The Whole Lot', who: 'stevedore', ranged: true, delay: 1.5, prep: stvLotPlan, lead: [], blows: stvOne, tail: [[0.6, 'loF', 0], [0.8, 'gbF', 0.18], [0.92, 'gbF2', 0.08, 'in'], [1.06, 'gbF', 0.1], [1.16, 'gbF2', 0.08, 'in'], [1.4, 'wkA', 0.2], [2.0, 'wkA', 0], [2.26, 'idle', 0.26]], end: 2.3, camTall: 190 }, STV_ROW),
});
KITS.stevedore = { name: 'The Stevedore', art: 'stevedore', elite: true, hp: 2700, stats: { str: 68, mag: 30, def: 26, res: 14, spd: 24, eva: 0 }, stagger: 64, weak: ['fire'], resist: ['earth'], pickY: 50, hvNo: true,
  moves: ['stvMind', 'stvTwo', 'stvRoll', 'stvWalk', 'stvStack', 'stvLabel', 'stvLot'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * STV_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'stvLot'); } if (!u.mem.n) return sfkSay(u, 'stvMind'); const n = stvBoxes(F).length, row = F.living('hero').length > 1;
    if (n >= 3 && !u.stvWall && sfkAgo(u, 'stvStack') > 2) return sfkSay(u, 'stvStack'); return sfkPick(F, u, [['stvMind', n < STV_MAX ? 1.2 : 0.3], ['stvTwo', n < STV_MAX - 1 ? 1.1 : 0.2], ['stvRoll', 1], ['stvWalk', row ? 1 : 0.8], ['stvLabel', 0.9], ['stvStack', !u.stvWall && sfkAgo(u, 'stvStack') > 3 ? (n ? 0.8 : 0.25) : 0]]);
  } };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = stvIs(u) && b.grade && !b.stvSeen, h = b.tgt || a.target; if (his) b.stvSeen = true; const r = fr0.apply(this, arguments); if (!his) return r;
    if (b.def.stB) { const k = a.sf.box[b.i < a.sf.box.length ? b.i : 0].k, L = stvBoxes(F); if (b.grade === 'clean' && b.key !== 'dodge') stvBack(F, u, h, { k }, 0.3, true); else if (!u.down) { L.push({ h, k, t: F.t }); while (L.length > STV_MAX) L.shift(); fightEmit(F, 'stvLand', { unit: u, hero: h, k }); } }
    if (b.def.stL === 4 || b.def.stZ) { if (F.stvBox && F.stvBox.length) F.stvBox = []; } return r;
  };
  // somebody with a crate next to them hits her: it goes too
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) {
    const had = stvIs(u) && dmg > 0 && !u.stvIn && u.stvWall > 0; if (had) dmg = Math.max(1, Math.round(dmg * STV_WALL)); const r = fh0.call(this, F, u, dmg, ...k); if (!stvIs(u) || u.stvIn || !(dmg > 0)) return r; const a = F.act, h = a && a.actor;
    if (had) { u.stvWall--; fightEmit(F, 'stvKnock', { unit: u, n: u.stvWall }); return r; }
    if (h && h.side === 'hero' && !h.down && !a.stvSent && !u.down) { const L = stvBoxes(F), i = L.findIndex(q => q.h === h); if (i >= 0) { a.stvSent = true; const B = L.splice(i, 1)[0]; stvBack(F, u, h, B, 0.12); } } return r;
  };
  function stvBack(F, u, h, B, wait, now) {
    if (u.down) return; const n = Math.max(1, Math.round(u.hpMax * STV_BACK[B.k])); fightEmit(F, 'stvBack', { unit: u, hero: h, k: B.k, dmg: n, wait, now: !!now }); u.stvIn = true; fh0.call(null, F, u, n); u.stvIn = false; if (F.stats && F.stats.dealt != null) F.stats.dealt += n;
    if (B.k === 2 && !u.down) fightPush(F, u, STV_LATE, 'push'); if (B.k === 3 && h && !h.down) { const m = Math.min(h.hpMax - h.hp, Math.round(h.hpMax * 0.18)); if (m > 0) { h.hp += m; fightEmit(F, 'stvMend', { unit: h, n: m }); } }
  }
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { const r = fs0.apply(this, arguments); if (stvIs(actor) && id === 'stvStack') { const L = stvBoxes(F), n = clamp(L.length + 1, 2, 4); fightEmit(F, 'stvTake', { unit: actor, list: L.slice() }); F.stvBox = []; actor.stvWall = n; } return r; };
  sfkFights('stevedore', 'The Stevedore', { low: 0.29, x: 470 }); SFK_STAT.push((F, u, add) => { if (stvIs(u) && u.stvWall > 0) add('stvWall', u.stvWall); if (F.stvBox && u.side === 'hero') { const n = F.stvBox.filter(q => q.h === u).length; if (n) add('stvBox', n); } }); SFK_AUTO.push((F, u, id, m, t) => (stvIs(t) && F.stvBox && F.stvBox.some(q => q.h === u) && !t.stvWall ? 14 : 0));
  sfkGloss([
    { id: 'stvBox', name: 'Crate', icon: 'stvBox', short: 'She left a crate next to this fighter. Their next hit on her sends it back.', full: 'The Stevedore left a crate next to this fighter. The next time they land a hit on her while she has no wall of crates, the crate goes back at her for more damage. A bomb does twice as much, a goose makes her turn come later, and a potion heals the fighter who sent it.' },
    { id: 'stvWall', name: 'Stacked Up', icon: 'stvWall', short: 'She is behind a wall of crates. Hits on her do less than half. Each hit knocks one crate off.', full: 'The Stevedore has built a wall of crates in front of her. Hits on her do 58% less damage, and each hit knocks one crate off the wall. The number is how many crates are left.' },
  ]);
}
