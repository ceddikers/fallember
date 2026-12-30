'use strict';
// THE MODEL MAKER (an optional boss of area 5 act 2, plan 77 section 6.2): her moves, her rule, her mind (data and engine only). Drawn in modeller.js, the rest in modeller-fx.js.
// Names start with mdl. She builds ships in bottles. They aren't models: she found them out there with their lamps going out, and she's put them somewhere safe.
//
// HER RULE: THE BOTTLE. Her tweezers pick a fighter up (block them clean and they don't) and put them in the bottle on her bench: h.mdlIn. In there they're an inch tall. They can't hurt her, and nothing
// she does out here can touch them, but she can give the bottle a shake. What they can do is hit the cork: MDL_CORK of it, 2 for an attack that ends clean and 1 for one that doesn't. Then it goes
// off like a cannon, into her glasses: a tenth of her health, and she can't see (blind). Whoever was in there is back in the row. F.mdlCork is what's left of it.
// At half she takes everybody (F.mdlHalf), and the rest is inside: her tools come in down the neck one at a time, as big as trees. Break one and she drops it.
//
//   mdlTweeze   Tweezers              click, click, and she reaches over with great care (1; not clean: in the bottle)
//   mdlSand     Sandpaper             four strokes, along the grain (4)
//   mdlGlue     Glue                  a line of it along the floor. She waits for it to go tacky (everyone in the row can't swap for a round; then 1)
//   mdlMasts    Up With the Masts     she pulls one thread, and ships come up out of the floor under you, masts first (3, wild. In the bottle: 4)
//   mdlWater    Waterline             she takes a breath, holds it, and paints one perfect line across everybody (her one sweep)
//   mdlFleet    Line of Battle        six tiny warships, and the guns are real (6, wild. Miss any and you're late). (2026-12-25: they did 1 damage each)
//   mdlLook     A Closer Look         her eye fills the lens, and the lamp comes through it to a point (1 and Burn)
//   mdlShake    A Little Shake        whoever's in the bottle (2)
//   mdlBottle   THE BOTTLE            (once, at half) everybody
//   mdlPinch    Tweezers, Bigger      (1)          mdlBlock   Coarse Sandpaper   (4, wild)          mdlDab   Touching Up   the brush (3, wild)
//   mdlNice     Weather               a little lighthouse (everyone +1 Focus), or fog (every hit does a third less, both ways, until her next turn)
//   mdlIce      Iceberg               (1)
//   mdlShip     SHIP IN A BOTTLE      (once, at 15%) a hundred ships that were lying flat stand up and sail, and eight of them are on her hook (8, wild). Then the light goes out, and every bottle on every shelf hits its cork at once, and one of those is yours
const mdlIs = u => !!u && u.kind === 'modeller', MDL_HALF = 0.5, MDL_LAST = 0.15, MDL_CORK = 3, MDL_STAND = { x: 340, y: 246 }, MDL_NECK = { x: 588, y: 104 };
const MDL_LT = { wt: 6, str: 0.5 }, MDL_MD = { wt: 9, str: 0.82 }, MDL_HV = { wt: 13, str: 1.4, big: true };
const MDL_BT = {
  mdlTweeze: [0, 0.5, 0.92], mdlSand: [[0.26, 0.5, 0.26], [0.5, 0.26, 0.52], [0.26, 0.26, 0.7]], mdlGlue: [0, 0.42, 0.95], mdlMasts: [[0, 0.56, 0.5], [0.3, 0.42, 0.8], [0.1, 0.8, 0.42]], mdlWater: [[0, 0.44], [0.4, 0.44], [0.2, 0.62]],
  mdlFleet: [[0.3, 0.3, 0.5, 0.3, 0.42], [0.42, 0.3, 0.3, 0.6, 0.3], [0.3, 0.55, 0.3, 0.3, 0.55]], mdlLook: [0, 0.4, 0.85], mdlShake: [[0, 0.62], [0.34, 0.5], [0.12, 0.95]], mdlPinch: [0, 0.48, 0.95], mdlBlock: [[0.62, 0.5, 0.62], [0.5, 0.78, 0.5], [0.78, 0.5, 0.5]], mdlDab: [[0, 0.56, 0.5], [0.36, 0.46, 0.8], [0.15, 0.84, 0.5]], mdlIce: [0, 0.42, 0.9],
  mdlShip: [[0.5, 0.5, 0.36, 0.64, 0.5, 0.4, 0.62], [0.62, 0.38, 0.5, 0.5, 0.38, 0.66, 0.5], [0.42, 0.6, 0.5, 0.36, 0.62, 0.5, 0.56]],
};
const mdlIn = F => F.units.filter(h => h.side === 'hero' && h.mdlIn && !h.down), mdlFree = F => F.units.filter(h => h.side === 'hero' && !h.mdlIn && !h.down && !h.off), mdlHer = F => F.units.find(mdlIs);
const mdlTo = (h, d) => clamp(h.x + d, 40, 600);
function mdlTweezePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, MDL_BT.mdlTweeze), T = 1.3 + w, gy = sfkGy(a, g, 1), X = g.x + 84, K = [[0.16, 'clA', 0.12], [0.4, 'clB', 0.14], [0.66, 'tzS', 0.16], [T - 0.52, 'tzR', 0.2], [T - 0.2, 'tzR2', 0.24], [T - 0.09, 'tzO', 0.1, 'out'], [T, 'tzC', 0.06, 'in'], [T + 0.02, 'tzC', 0]]; if (w > 0.6) K.push([1.0, 'clB', 0.16], [1.18, 'tzS', 0.16]);
  sfkSet(F, a, K, [sfkB(a, T, g, Object.assign({ mdlP: true }, MDL_HV, { str: 1.15 }))], { P: [[0.5, u.x, 0], [T - 0.5, X + 26, gy, 'walk'], [T - 0.14, X + 34, gy, 'out'], [T, X, gy, 'in']], fl: [[0, 1]], T, clicks: [0.2, 0.42], home: { at: 1.0, dur: 0.7, back: true, steps: 4 } });
}
function mdlSandPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, MDL_BT.mdlSand), T = [1.15]; for (const q of G) T.push(T[T.length - 1] + q); const gy = sfkGy(a, g, 1), X = i => g.x + (i % 2 ? 58 : 50), K = [[0.3, 'run', 0.14], [T[0] - 0.42, 'saK', 0.16], [T[0] - 0.14, 'saA', 0.2]], P = [[0.14, u.x, 0], [T[0] - 0.4, g.x + 66, gy, 'walk'], [T[0] - 0.1, g.x + 68, gy, 'out']];
  T.forEach((t, i) => { const f = i % 2 === 0; if (i) K.push([Math.max(T[i - 1] + 0.08, t - 0.12), f ? 'saA' : 'saC', 0.1, 'out']); K.push([t, f ? 'saB' : 'saD', 0.06, 'in']); P.push([t, X(i), gy, 'in'], [Math.min(t + 0.12, (T[i + 1] || t + 1) - 0.1), X(i) + (f ? 3 : 8), gy, 'out']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, g, Object.assign({ mdlS: i }, i === 3 ? MDL_MD : MDL_LT, { str: i === 3 ? 0.62 : 0.42 }))), { P, fl: [[0, 1]], home: { at: 0.86, dur: 0.6, back: true, steps: 3 } });
}
function mdlGluePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, MDL_BT.mdlGlue), R = sfkRow(F), T = 2.5 + w, gy = sfkGy(a, g, 1), y0 = R.cy + 15 - u.y, end = 1.36, X0 = R.x1 + 60, X1 = R.x0 - 6;
  sfkSet(F, a, [[0.22, 'glA', 0.18], [0.5, 'glA', 0], [0.66, 'glB', 0.14], [end, 'glB', 0], [end + 0.24, 'glW', 0.2], [T - 0.62, 'glW', 0], [T - 0.3, 'glF', 0.2], [T - 0.1, 'glF', 0], [T, 'glC', 0.08, 'in']], [sfkB(a, T, g, Object.assign({}, MDL_HV, { str: 1.2 }))],
    { P: [[0.2, u.x, 0], [0.66, X0 + 26, y0, 'walk'], [end, X1 + 40, y0, 'lin'], [end + 0.5, g.x + 92, gy, 'walk'], [T - 0.12, g.x + 88, gy], [T, g.x + 58, gy, 'in']], fl: [[0, 1]], glue: { t0: 0.7, t1: end, x0: X0, x1: X1, y: R.cy + 15 }, dip: 0.3, home: { at: 0.5, dur: 0.7, back: true, steps: 4 } });
  se5Due(F, a.t0 + end, () => { if (u.down) return; for (const h of mdlFree(F)) h.mdlGl = 2; fightEmit(F, 'mdlGlue', { unit: u, who: mdlFree(F) }); });
}
function mdlMastsPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, MDL_BT.mdlMasts), n = F.mdlHalf ? 4 : 3, W = jgWho(F, a, n), T = [1.35 + G[0]]; for (let i = 1; i < n; i++) T.push(T[i - 1] + (i === 3 ? 0.6 : G[i]));
  if (F.mdlHalf) return sfkSet(F, a, [[0.4, 'gTh', 0.3], [T[0] - 0.3, 'gTh', 0], [T[0] - 0.06, 'gTh2', 0.22, 'out'], [T[0] + 0.06, 'gTh3', 0.08, 'in']], T.map((t, i) => sfkB(a, t, W[i], Object.assign({ mdlM: i }, i === n - 1 ? MDL_HV : MDL_MD, { str: i === n - 1 ? 1.05 : 0.7 }))), { P: [[0.3, u.x, 0], [T[0] - 0.1, 470, 0], [T[0] + 0.06, 486, 0, 'in', 26]], fl: [[0, 1]], T, W, ship: true, home: { at: 0.7, dur: 0.5, back: true } });
  const K = [[0.24, 'msA', 0.2], [0.6, 'msA', 0], [T[0] - 0.24, 'msB', 0.24], [T[0] - 0.05, 'msP', 0.1, 'in']]; T.forEach((t, i) => { if (i) K.push([t - 0.16, 'msR', 0.12, 'out'], [t - 0.03, 'msP', 0.08, 'in']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ mdlM: i }, i === n - 1 ? MDL_HV : MDL_MD, { str: i === n - 1 ? 1.05 : 0.74 }))), { P: [[0.16, u.x, 0], [T[0] - 0.05, u.x + 10, 0, 'out']], fl: [[0, 1]], T, W, ship: true, home: { at: 0.8, dur: 0.4 } });
}
// she goes down the whole row with her arm out, and she doesn't breathe. Nearest the back first, and the line goes through each of them
function mdlWaterPlan(F, a) {
  const u = a.actor, H = mdlFree(F).slice().sort((p, q) => p.y - q.y), [w, gap] = jgBeat(F, a, MDL_BT.mdlWater), T0 = 1.5 + w, T = H.map((h, i) => T0 + gap * i), at = 64, Y = h => h.y + 1 - u.y, P = [[0.44 + w, u.x, 0], [0.5 + w, u.x, 0], [T0 - 0.24, H[0].x + at + 34, Y(H[0]) - 5, 'walk']], C = [[H[0].x + 34, Y(H[0]) - 5]].concat(H.map(h => [h.x, Y(h)])), z = C[C.length - 1]; C.push([z[0] - 26, z[1] + 9]); const cr = (p, q, r, s, k) => 0.5 * (2 * q + (r - p) * k + (2 * p - 5 * q + 4 * r - s) * k * k + (3 * q - p - 3 * r + s) * k * k * k), tm = [T0 - 0.24].concat(T, [T[T.length - 1] + 0.4]);
  for (let i = 0; i < C.length - 1; i++) for (let j = 1; j <= 6; j++) { const c = d => C[clamp(i + d, 0, C.length - 1)], k = j / 6; P.push([lerp(tm[i], tm[i + 1], k), at + cr(c(-1)[0], c(0)[0], c(1)[0], c(2)[0], k), cr(c(-1)[1], c(0)[1], c(1)[1], c(2)[1], k), 'lin']); } const last = T[T.length - 1];
  sfkSet(F, a, [[0.2, 'clA', 0.14], [0.44 + w, 'wlA', 0.3], [T0 - 0.4, 'wlA', 0], [T0 - 0.2, 'wlB', 0.16], [last + 0.3, 'wlB', 0]], T.map((t, i) => sfkB(a, t, H[i], Object.assign({ mdlW: true }, MDL_MD, { str: 0.95 }))), { P, fl: [[0, 1]], line: { t0: T0 - 0.2, t1: last + 0.36 }, home: { at: 0.95, dur: 0.72, back: true, steps: 5 } });
}
function mdlFleetPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, MDL_BT.mdlFleet), W = jgWho(F, a, 6), T = [2.05]; for (const q of G) T.push(T[T.length - 1] + q);
  sfkSet(F, a, [[0.26, 'flA', 0.2], [0.42, 'flA2', 0.1], [0.56, 'flA', 0.1], [0.7, 'flA2', 0.1], [0.84, 'flA', 0.1], [1.06, 'flB', 0.12, 'in'], [1.3, 'flB', 0], [1.6, 'flC', 0.24], [T[5], 'flC', 0]], T.map((t, i) => sfkB(a, t, W[i], { wt: 4, str: 0.3, mdlF: i })), { P: [[0.16, u.x, 0], [0.4, u.x - 22, 2, 'walk'], [1.4, u.x - 22, 2], [1.7, u.x + 14, 0, 'walk']], fl: [[0, 1]], T, W, fleet: 1.0, home: { at: 0.7, dur: 0.4 } });
}
function mdlLookPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, MDL_BT.mdlLook), T = 1.75 + w, gy = sfkGy(a, g, 1);
  if (F.mdlHalf) return sfkSet(F, a, [[0.5, 'gLe', 0.4], [T - 0.2, 'gLe', 0], [T, 'gLe2', 0.12, 'in']], [sfkB(a, T, g, Object.assign({ mdlL: true, inflicts: { id: 'burn', on: 'miss' } }, MDL_HV, { str: 1.15 }))], { P: [[0.2, u.x, 0], [0.7, g.x + 120, 0], [T, g.x + 92, 0]], fl: [[0, 1]], beam: { t0: 0.8, T, id: g.id }, home: { at: 0.6, dur: 0.5, back: true } });
  sfkSet(F, a, [[0.22, 'clA', 0.14], [0.5, 'lkA', 0.2], [0.94, 'lkB', 0.22], [T - 0.3, 'lkB', 0], [T, 'lkC', 0.2, 'in']], [sfkB(a, T, g, Object.assign({ mdlL: true, inflicts: { id: 'burn', on: 'miss' } }, MDL_HV, { str: 1.15 }))], { P: [[0.2, u.x, 0], [0.8, g.x + 128, gy, 'walk'], [T, g.x + 116, gy]], fl: [[0, 1]], beam: { t0: 0.86, T, id: g.id }, clicks: [0.24, 0.92], home: { at: 0.8, dur: 0.6, back: true, steps: 3 } });
}
function mdlShakePlan(F, a) {
  const u = a.actor, L = mdlIn(F), g = L.length ? L[Math.floor(F.rng() * L.length)] : sfkOne(a), [w, h] = jgBeat(F, a, MDL_BT.mdlShake), T1 = 1.35 + w, T2 = T1 + h;
  sfkSet(F, a, [[0.3, 'idle', 0]], [sfkB(a, T1, g, Object.assign({ mdlK: 0 }, MDL_MD, { str: 0.62 })), sfkB(a, T2, g, Object.assign({ mdlK: 1 }, MDL_MD, { str: 0.8, big: true }))], { P: [[0.3, u.x, 0]], fl: [[0, 1]], shake: [T1, T2], id: g.id, carry: (h2, s) => ({ dx: mdlSlide([T1, T2], s), up: 0, dy: 0 }), home: { at: 0.4, dur: 0.2 } });
}
// where the floor has thrown them: over against the glass on the one side, and then the other
function mdlSlide([a, b], s) { const Q = [[0, 0], [a - 0.42, 0], [a - 0.1, 26], [a, 34], [a + 0.12, 26], [b - 0.36, 22], [b - 0.08, -46], [b, -56], [b + 0.14, -46], [b + 0.5, 0]]; if (s <= 0) return 0; for (let i = 1; i < Q.length; i++) if (s < Q[i][0]) { const k = (s - Q[i - 1][0]) / Math.max(0.01, Q[i][0] - Q[i - 1][0]); return lerp(Q[i - 1][1], Q[i][1], i % 5 === 3 ? k * k : smooth(k)); } return 0; }
// ---- everybody
function mdlBottlePlan(F, a) {
  const u = a.actor, H = F.units.filter(h => h.side === 'hero' && !h.down && !h.off).sort((p, q) => q.x - p.x), n = H.length, T = H.map((h, i) => 1.75 + i * 0.86), end = 1.75 + (n - 1) * 0.86 + 0.5, sy = MDL_STAND.y + 7 - u.y, sx = MDL_STAND.x + 118;
  const K = [[0.2, 'clA', 0.14], [0.54, 'clB', 0.14], [0.9, 'clC', 0.16], [1.3, 'bgA', 0.24]], P = [[0.4, u.x, 0], [T[0] - 0.4, u.x - 6, 0, 'walk']]; T.forEach((t, i) => { const h = H[i], y = h.y - u.y + 2; K.push([t - 0.12, 'bgB', 0.12, 'out'], [t + 0.02, 'bgC', 0.07, 'in'], [t + 0.2, 'bgD', 0.14], [t + 0.44, 'bgC', 0.1, 'in']); P.push([t - 0.1, h.x + 82, y], [t, h.x + 70, y, 'in'], [t + 0.1, h.x + 72, y], [t + 0.38, sx, sy], [t + 0.5, sx - 6, sy, 'out']); });
  P.push([end + 0.1, sx + 4, sy], [end + 0.4, sx - 14, sy, 'walk'], [end + 3.4, u.x, 0]); K.push([end + 0.34, 'bgE', 0.24], [end + 1.0, 'bgE', 0], [end + 3.5, 'gTw', 0.3]);
  a.sf = { P, fl: [[0, 1]], T, take: H.map(h => h.id), inn: end + 1.0, clicks: [0.24, 0.56, 0.92], home: { at: 99, dur: 1 } }; jgLead(a, (a.sf.K = K)); a.move = Object.assign({}, a.move, { end: end + 4.0 });
  se5Due(F, a.t0 + end + 1.0, () => { if (u.down) return; F.mdlHalf = true; F.mdlCork = 0; for (const h of F.units) if (h.side === 'hero') { h.mdlIn = 0; h.mdlGl = 0; } fightEmit(F, 'mdlHalf', { unit: u }); });
}
// ---- as big as trees
function mdlPinchPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, MDL_BT.mdlPinch), T = 1.25 + w, gy = sfkGy(a, g, 1);
  sfkSet(F, a, [[0.3, 'gTw', 0.2], [0.7, 'gTwO', 0.3], [T - 0.24, 'gTwO', 0], [T - 0.1, 'gTwU', 0.12, 'out'], [T, 'gTwC', 0.07, 'in']], [sfkB(a, T, g, Object.assign({ mdlG: 'pinch' }, MDL_HV, { str: 1.55, wt: 15 }))], { P: [[0.3, u.x, 0], [T - 0.3, g.x + 8, gy, null, 58], [T - 0.1, g.x + 10, gy, 'out', 70], [T, g.x + 2, gy, 'in', 6]], fl: [[0, 1]], T, grab: g.id, carry: (h, s, z, act) => { const b = act && act.blows[0]; if (!b || !act.done || b.grade === 'clean' || b.grade === 'good' || z < 0.12 || h.down) return { dx: 0, up: 0, dy: 0 }; const k = smooth(clamp((z - 0.12) / 0.34, 0, 1)) * (1 - smooth(clamp((z - 1.05) / 0.4, 0, 1))); return { dx: -10 * k, up: 74 * k, dy: 0, roll: 7 * k * Math.sin(z * 9) }; }, home: { at: 1.6, dur: 0.6, back: true } });
}
function mdlBlockPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 4), G = jgBeat(F, a, MDL_BT.mdlBlock), T = [1.25]; for (const q of G) T.push(T[T.length - 1] + q); const P = [[0.4, u.x, 0], [T[0] - 0.36, W[0].x + 120, sfkGy(a, W[0], -3), null, 30], [T[0] - 0.2, W[0].x + 126, sfkGy(a, W[0], -3), 'out']];
  T.forEach((t, i) => { const d = i % 2 ? 1 : -1, gy = sfkGy(a, W[i], -3), nx = W[i + 1], nd = -d; P.push([t, W[i].x - d * 34, gy, 'in'], [t + 0.12, W[i].x + d * 6, gy, 'out']); if (nx) P.push([T[i + 1] - 0.16, clamp(nx.x - nd * 112, 70, 590), sfkGy(a, nx, -3), null, 14]); });
  sfkSet(F, a, [[0.4, 'gSa', 0.3], [T[0] - 0.2, 'gSa', 0], ...T.flatMap((t, i) => [[t - 0.1, 'gSa', 0.1], [t, i % 2 ? 'gSaR' : 'gSaL', 0.07, 'in']])], T.map((t, i) => sfkB(a, t, W[i], Object.assign({ mdlG: 'sand', mdlD: i % 2 ? 1 : -1 }, i === 3 ? MDL_HV : MDL_MD, { str: i === 3 ? 0.95 : 0.6 }))), { P, fl: [[0, 1]], home: { at: 0.4, dur: 0.6, hop: 40, back: true } });
}
function mdlDabPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), G = jgBeat(F, a, MDL_BT.mdlDab), T = [1.35 + G[0], 1.35 + G[0] + G[1], 1.35 + G[0] + G[1] + G[2]], P = [[0.4, u.x, 0]], K = [[0.4, 'gBr', 0.3]];
  T.forEach((t, i) => { const gy = sfkGy(a, W[i], 1); P.push([t - 0.26, W[i].x + 26, gy, null, 62], [t - 0.1, W[i].x + 30, gy, 'out', 72], [t, W[i].x + 2, gy, 'in', 4], [t + 0.1, W[i].x - 16, gy, 'out', 2]); K.push([t - 0.12, 'gBrU', 0.14, 'out'], [t, 'gBrD', 0.07, 'in'], [t + 0.14, 'gBrS', 0.12, 'out']); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ mdlG: 'dab', mdlC: i }, i === 2 ? MDL_HV : MDL_MD, { str: i === 2 ? 1.05 : 0.72 }))), { P, fl: [[0, 1]], home: { at: 0.5, dur: 0.6, hop: 20, back: true } });
}
function mdlNicePlan(F, a) {
  const u = a.actor, n = (u.mem.mdlN = (u.mem.mdlN || 0) + 1), what = n % 2 ? 'light' : 'wool', at = 1.5; a.sf = { P: [[0.3, u.x, 0], [0.9, 392, -34, null, 60], [at, 392, -34, 'in', 14], [at + 0.5, 392, -34], [at + 1.1, u.x, 0]], fl: [[0, 1]], nice: what, at, home: { at: 99, dur: 1 } };
  jgLead(a, (a.sf.K = [[0.4, 'gTwH', 0.3], [at, 'gTwH', 0], [at + 0.16, 'gTwO', 0.14, 'out'], [at + 0.8, 'gTw', 0.3]]));
  se5Due(F, a.t0 + at + 0.4, () => { if (u.down) return; F.mdlNice = { what, t: F.t }; if (what === 'light') for (const h of F.living('hero')) fightGain(h, 1); fightEmit(F, 'mdlNice', { unit: u, what }); });
}
function mdlIcePlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, MDL_BT.mdlIce), T = 1.55 + w, gy = sfkGy(a, g, -2);
  sfkSet(F, a, [[0.4, 'gTwH', 0.3], [T - 0.3, 'gTwH', 0], [T - 0.18, 'gTwO', 0.1, 'out']], [sfkB(a, T, g, Object.assign({ mdlG: 'ice' }, MDL_HV, { str: 1.5, wt: 15, mdlI: true }))], { P: [[0.3, u.x, 0], [T - 0.5, g.x + 20, gy, null, 104], [T - 0.18, g.x + 14, gy, null, 110], [T + 0.3, g.x + 40, gy, null, 100]], fl: [[0, 1]], ice: { from: 0.4, go: T - 0.2, T, id: g.id }, home: { at: 0.8, dur: 0.6, back: true } });
}
// ---- one thread. heave: she pulls it and all of them stand up, wind: she blows down the neck and they fill, Q: the eight that are on her hook, each in the lane of whoever it's for (go: she lets it off,
// fly: how long it takes to get there). Then she wipes the glass, puts the cork in, the light goes out, their lamps come on, they knock, and the whole fleet goes for the cork with everybody aboard
function mdlShipPlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 8), G = jgBeat(F, a, MDL_BT.mdlShip), T = [3.4]; for (const q of G) T.push(T[T.length - 1] + q); const z = T[7], S = { heave: 1.2, wind: 2.0, wipe: z + 0.8, cork: z + 2.15, up: z + 2.65, dark: z + 3.3, lamps: z + 3.85, knock: [z + 5.15, z + 5.6, z + 6.0], last: z + 8.0 }, me = mdlFree(F).find(h => h.kind === 'hero') || mdlFree(F)[0] || W[0];
  const Q = T.map((t, i) => { const fly = i === 7 ? 0.66 : 0.46; return { i, T: t, fly, go: t - fly, s: i === 7 ? 1.6 : 0.72, id: W[i].id, gx: W[i].x, y: W[i].y, q: 0 }; }); for (const q of Q) q.before = Q.filter(r => r.i < q.i && r.i < 7 && r.id === q.id).map(r => r.go);
  const L = T.map((t, i) => sfkB(a, t, W[i], Object.assign({ mdlM: i, mdlU: true }, i === 7 ? MDL_HV : MDL_LT, { str: i === 7 ? 1.25 : 0.52 }))); L.push(sfkB(a, S.last, me, { wt: 1, str: 0.01, big: true, mdlPop: true }));
  const gy = i => sfkGy(a, W[i], 0), P = [[0.4, u.x, 0], [S.heave - 0.1, 470, 6], [S.heave + 0.06, 500, 6, 'in', 46], [S.wind - 0.1, 508, 0, null, 60], [Q[0].go - 0.5, 484, gy(0), null, 12]], K = [[0.5, 'gTh', 0.36], [S.heave - 0.3, 'gTh2', 0.26], [S.heave - 0.08, 'gTh2', 0], [S.heave + 0.04, 'gTh3', 0.12, 'in'], [S.wind, 'gTh3', 0], [Q[0].go - 0.5, 'gTh2', 0.36]];
  // the hook goes from one to the next, in among them, and lets each off with a flick
  for (const q of Q) { const x = q.i === 7 ? 590 : 476; P.push([q.go - 0.1, x, gy(q.i), null, 8], [q.go + 0.08, x + 14, gy(q.i), 'out', 30]); K.push([q.go, 'gTh2', q.i ? 0.12 : 0], [q.go + 0.08, 'gTh3', 0.08, 'out']); }
  P.push([z, 560, 0, null, 60], [z + 0.7, 570, 0, null, 130], [z + 1.4, u.x, 0], [S.last, u.x, 0]); K.push([z + 0.4, 'gTh3', 0], [z + 0.7, 'gNo', 0.3], [S.last, 'gNo', 0]);
  sfkSet(F, a, K, L, Object.assign(S, { P, fl: [[0, 1]], T, W, Q, ship: true, ult: true, me: me.id, home: { at: 99, dur: 1 } }));
}
const MDL_ONE = [{ at: 1.2, input: 'guard', wt: 10, str: 1, big: true, keys: [] }], mdlBare = n => Array.from({ length: n }, (_, i) => Object.assign({}, MDL_ONE[0], { at: 1 + i * 0.4 }));
Object.assign(MOVES, {
  mdlTweeze: { name: 'Tweezers', who: 'modeller', ranged: true, delay: 1.1, camTall: 140, prep: mdlTweezePlan, lead: [], blows: MDL_ONE, tail: [[0.12, 'tzC', 0], [0.4, 'tzL', 0.22], [0.62, 'tzD', 0.2], [0.86, 'tzP', 0.14], [1.1, 'clB', 0.2], [1.66, 'idle', 0.3]], end: 1.8 },
  mdlSand: { name: 'Sandpaper', who: 'modeller', ranged: true, delay: 1.1, camTall: 130, prep: mdlSandPlan, lead: [], blows: mdlBare(4), tail: [[0.14, 'saD', 0], [0.4, 'saE', 0.2], [0.66, 'saF', 0.12, 'out'], [0.86, 'saE', 0.14], [1.4, 'idle', 0.24]], end: 1.55 },
  mdlGlue: { name: 'Glue', who: 'modeller', ranged: true, delay: 1.1, camTall: 130, prep: mdlGluePlan, lead: [], blows: MDL_ONE, tail: [[0.14, 'glC', 0], [0.4, 'glW', 0.2], [1.24, 'idle', 0.24]], end: 1.35 },
  mdlMasts: { name: 'Up With the Masts', who: 'modeller', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, camTall: 150, prep: mdlMastsPlan, lead: [], blows: mdlBare(3), tail: [[0.3, 'mdlHold', 0], [0.9, 'mdlBack', 0.3]], end: 1.3 },
  mdlWater: { name: 'Waterline', who: 'modeller', ranged: true, spread: 'row', mix: true, delay: 1.2, camTall: 130, prep: mdlWaterPlan, lead: [], blows: MDL_ONE, tail: [[0.4, 'wlB', 0], [0.66, 'wlC', 0.16, 'out'], [0.94, 'wlC', 0], [1.5, 'idle', 0.26]], end: 1.7 },
  mdlFleet: { name: 'Line of Battle', who: 'modeller', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.2, camTall: 130, prep: mdlFleetPlan, lead: [], blows: mdlBare(6), tail: [[0.4, 'flC', 0], [0.9, 'idle', 0.3]], end: 1.2 },
  mdlLook: { name: 'A Closer Look', who: 'modeller', el: 'fire', ranged: true, delay: 1.2, camTall: 140, prep: mdlLookPlan, lead: [], blows: MDL_ONE, tail: [[0.3, 'mdlHold', 0], [0.9, 'mdlBack', 0.3]], end: 1.45 },
  mdlShake: { noCounter: true, name: 'A Little Shake', who: 'modeller', ranged: true, delay: 0.7, prep: mdlShakePlan, lead: [], blows: mdlBare(2), tail: [[0.5, 'idle', 0]], end: 0.9 },
  mdlBottle: { name: 'THE BOTTLE', who: 'modeller', ranged: true, bare: true, hint: "She puts the whole party in the bottle", delay: 0.6, prep: mdlBottlePlan, lead: [], blows: [], tail: [], end: 8 },
  mdlPinch: { name: 'Tweezers, Bigger', who: 'modeller', ranged: true, delay: 1.1, camTall: 200, prep: mdlPinchPlan, lead: [], blows: MDL_ONE, tail: [[0.12, 'gTwC', 0], [1.06, 'gTwC', 0], [1.4, 'gTwO', 0.2], [1.8, 'gTw', 0.24]], end: 2.0 },
  mdlBlock: { name: 'Coarse Sandpaper', who: 'modeller', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.15, camTall: 170, prep: mdlBlockPlan, lead: [], blows: mdlBare(4), tail: [[0.4, 'gSa', 0.2], [1.0, 'gTw', 0.2]], end: 1.15 },
  mdlDab: { name: 'Touching Up', who: 'modeller', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.15, camTall: 200, prep: mdlDabPlan, lead: [], blows: mdlBare(3), tail: [[0.44, 'gBr', 0.24], [1.0, 'gTw', 0.2]], end: 1.15 },
  mdlNice: { name: 'Weather', who: 'modeller', ranged: true, bare: true, delay: 0.7, prep: mdlNicePlan, lead: [], blows: [], tail: [], end: 2.9 },
  mdlIce: { name: 'Iceberg', who: 'modeller', el: 'frost', ranged: true, delay: 1.1, camTall: 210, prep: mdlIcePlan, lead: [], blows: MDL_ONE, tail: [[0.4, 'gTwO', 0], [1.0, 'gTw', 0.3]], end: 1.45 },
  mdlShip: { noCounter: true, name: 'SHIP IN A BOTTLE', who: 'modeller', ult: true, ranged: true, spread: 'row', mix: true, wild: true, delay: 1.5, camTall: 220, prep: mdlShipPlan, lead: [], blows: mdlBare(9), tail: [[0.9, 'daze', 0], [1.5, 'hurt', 0.06, 'out'], [1.9, 'hurt', 0], [2.3, 'daze', 0.3], [2.9, 'look', 0.3], [3.7, 'look', 0], [4.0, 'clA', 0.2], [4.4, 'clA', 0], [4.8, 'idle', 0.3]], end: 4.9 },
});
// (two of them are done by whichever she has hold of: her own hands out here, a tool in there)
{ const Q = { mdlMasts: ['msP', 'idle', 'gTh3', 'gTw'], mdlLook: ['lkC', 'idle', 'gLe2', 'gTw'] }; for (const id in Q) { const m = MOVES[id], p0 = m.prep; m.prep = function (F, a) { const r = p0.call(this, F, a), i = F.mdlHalf ? 2 : 0; a.move = Object.assign({}, a.move, { tail: a.move.tail.map(([t, n, d, e]) => [t, n === 'mdlHold' ? Q[id][i] : n === 'mdlBack' ? Q[id][i + 1] : n, d, e]) }); return r; }; } }
const mdlPhaseMove = (F, u) => !u.mdlHalf && u.hp / u.hpMax <= MDL_HALF ? 'mdlBottle' : null;
function mdlAi(F, u) {
  const m = u.mem, k = u.hp / u.hpMax, free = mdlFree(F), inn = mdlIn(F), row = free.length > 1; if (F.mdlNice && F.mdlNice.what === 'wool') { F.mdlNice = null; fightEmit(F, 'mdlNice', { unit: u, what: null }); }
  const phase = mdlPhaseMove(F, u);
  if (phase) { u.mdlHalf = true; return sfkSay(u, phase); }
  if (F.mdlHalf && k <= MDL_LAST && !m.mdlShip) { m.mdlShip = true; return sfkSay(u, 'mdlShip'); }
  if (F.mdlHalf) { if (!m.mdlB1) { m.mdlB1 = 1; return sfkSay(u, 'mdlPinch'); } return sfkPick(F, u, [['mdlPinch', 1.2], ['mdlBlock', 1.2], ['mdlDab', 1.2], ['mdlMasts', 1.1], ['mdlLook', 0.9], ['mdlIce', 1], ['mdlNice', m.n > 6 && sfkAgo(u, 'mdlNice') > 5 ? 1.2 : 0]]); }
  if (!free.length) { m.last = null; return sfkSay(u, 'mdlShake'); } if (!m.n) return sfkSay(u, 'mdlTweeze');
  return sfkPick(F, u, [['mdlTweeze', !inn.length && !m.mdlShip && sfkAgo(u, 'mdlTweeze') > 2 ? 1.7 : 0], ['mdlSand', 1], ['mdlGlue', row && sfkAgo(u, 'mdlGlue') > 3 ? 0.9 : 0.4], ['mdlMasts', 1.2], ['mdlWater', row && sfkAgo(u, 'mdlWater') > 2 ? 1.2 : 0], ['mdlFleet', sfkAgo(u, 'mdlFleet') > 3 ? 1 : 0], ['mdlLook', 1], ['mdlShake', inn.length ? 1.2 : 0]]);
}
KITS.modeller = { name: 'The Model Maker', art: 'modeller', boss: true, hp: 33000, stats: { str: 91, mag: 60, def: 30, res: 34, spd: 40, eva: 0 }, stagger: 100, weak: ['earth'], resist: ['wind'], immune: ['sleep', 'frozen', 'confused', 'doom'], pickY: 56, pulNo: true, sfkNo: true, trNo: true,
  moves: ['mdlTweeze', 'mdlSand', 'mdlGlue', 'mdlMasts', 'mdlWater', 'mdlFleet', 'mdlLook', 'mdlShake', 'mdlBottle', 'mdlPinch', 'mdlBlock', 'mdlDab', 'mdlNice', 'mdlIce', 'mdlShip'], ai: mdlAi,
  // Leave the trapped fighter time to knock the cork out.
  phaseMove: (F, u, natural) => !natural && mdlIn(F).length ? null : mdlPhaseMove(F, u) };

// ---------------------------------------------------------------- the rule
const mdlClean = b => b.grade === 'clean', mdlBad = b => !b.grade || b.grade === 'miss' || b.grade === 'wrong';
function mdlPut(F, h, u) { if (!h || h.down || h.off || h.mdlIn || F.mdlHalf || (u.mem || {}).mdlShip) return false; h.mdlIn = u.id + 1; F.mdlCork = MDL_CORK; h.mdlGl = 0; fightEmit(F, 'mdlPut', { unit: h, by: u }); return true; }
function mdlOut(F, h, how) { if (!h || !h.mdlIn) return; h.mdlIn = 0; fightEmit(F, 'mdlOut', { unit: h, how }); }
{
  const mf0 = makeFight; makeFight = function (def) {
    const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) { h.mdlIn = 0; h.mdlGl = 0; } if (!F.units.some(mdlIs)) return F; F.mdlHalf = !!def.mdlHalf; F.mdlCork = 0; F.mdlNice = null;
    // nothing out here is aimed at somebody who's in there; it's still their turn when it's their turn
    const all = F.living; F.living = side => { const L = all(side), on = side === 'enemy' ? L : L.filter(h => !h.mdlIn || h === F.turn || (F.act && F.act.actor === h)); return on.length ? on : L; };
    const c0 = F.canSwap; F.canSwap = () => (!c0 || c0()) && !(F.turn && (F.turn.mdlIn || F.turn.mdlGl > 0)); const u = mdlHer(F); if (F.mdlHalf) u.mdlHalf = true; if (def.mdlLast) { u.mdlHalf = true; F.mdlHalf = true; } if (def.mdlStart) { const h = F.units.filter(q => q.side === 'hero')[def.mdlStart - 1]; if (h) { h.mdlIn = u.id + 1; F.mdlCork = def.mdlCork || MDL_CORK; } } return F;
  };
  const sw0 = fightSwap; fightSwap = function (F, out) { if (out && (out.mdlIn || out.mdlGl > 0)) return false; return sw0.apply(this, arguments); };
  // what they do to her from in there: nothing. What wool does: a third less, to everybody
  const fh0 = fightHurt; fightHurt = function (F, u) { const a = F.act; if (mdlIs(u) && a && a.actor && a.actor.mdlIn && !F.mdlPay) return; return fh0.apply(this, arguments); };
  const fd0 = fightDamage; fightDamage = function (from, to, d) { const r = fd0.apply(this, arguments); if (typeof r !== 'number' || !d) return r; if (d.mdlPop) return 0; const u = mdlIs(from) ? from : mdlIs(to) ? to : null; return u && u.mdlWl ? Math.max(1, Math.round(r * 0.67)) : r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, mine = mdlIs(u) && b.def && !b.mdlSeen && b.grade, h = b.tgt || a.target; if (mine) b.mdlSeen = true; const r = fr0.apply(this, arguments); if (!mine || !h) return r; const ok = b.grade === 'clean' || (b.key === 'dodge' && !mdlBad(b));
    if (b.def.mdlP && !ok && !h.down && mdlFree(F).length + mdlIn(F).length > 0 && !u.down) { a.mdlGot = h.id; se5Due(F, F.t + 0.5, () => mdlPut(F, h, u)); }
    if (b.def.mdlF != null && mdlBad(b) && !h.down) { h.mdlLate = (h.mdlLate || 0) + 1; if (h.mdlLate === 1) fightPush(F, h, 0.3, 'push'); }
    if (b.def.mdlPop) { a.mdlWon = ok ? 2 : mdlBad(b) ? 0 : 1; fightEmit(F, 'mdlBurst', { unit: u, by: h, how: a.mdlWon }); F.mdlHalf = false; F.mdlNice = null; u.mdlWl = false; const n = Math.round(u.hpMax * [0.02, 0.05, 0.08][a.mdlWon]); se5Due(F, F.t + 1.5, () => { if (!u.down) { const d = Math.min(u.hp - 1, n); if (d > 0) { F.mdlPay = true; fightHurt(F, u, d); F.mdlPay = false; fightEmit(F, 'boonHit', { unit: u, from: h, dmg: d, kind: 'mdlPop' }); } } }); }
    return r;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act;
    if (a && a.actor && a.actor.mdlGl > 0 && !a.mdlGlT) { a.mdlGlT = true; if (--a.actor.mdlGl <= 0) fightEmit(F, 'mdlGlOff', { unit: a.actor }); } if (a && mdlIs(a.actor)) for (const q of F.units) q.mdlLate = 0;
    return fe0.apply(this, arguments);
  };
  // what somebody in the bottle has done to the cork, as soon as their last hit has landed. When it goes, everybody waits for it
  const mdlTell = F => { const a = F.act, u = mdlHer(F), h = a && a.actor; if (!a || !a.done || a.mdlTold || !u || u.down || h.side !== 'hero' || !h.mdlIn || a.target !== u || !a.blows.length || F.t < a.lastL + 0.03) return;
    a.mdlTold = true; const L = a.blows.filter(b => b.grade), c = L.length && mdlClean(L[L.length - 1]) ? 2 : 1; F.mdlCork = Math.max(0, F.mdlCork - c); fightEmit(F, 'mdlCork', { unit: u, by: h, n: c, left: F.mdlCork }); if (F.mdlCork) return;
    mdlOut(F, h, 'cork'); fightEmit(F, 'mdlShot', { unit: u, by: h }); a.endT = Math.max(a.endT, F.t + 1.9); const n = Math.round(u.hpMax * 0.1);
    se5Due(F, F.t + 1.05, () => { if (u.down || F.over) return; const d = Math.min(u.hp - 1, n); F.mdlPay = true; fightHurt(F, u, d); F.mdlPay = false; fightEmit(F, 'boonHit', { unit: u, from: h, dmg: d, kind: 'mdlCork' }); fightAfflict(F, u, 'blind', { n: 1, by: h }); }); };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); if (F.mdlCork != null) { mdlTell(F); const u = mdlHer(F); if (u) u.mdlWl = !!(F.mdlNice && F.mdlNice.what === 'wool'); for (const h of F.units) if (h.mdlIn && (h.down || !u || u.down)) mdlOut(F, h, 'gone'); } return r; };
  sfkFights('modeller', 'The Model Maker', { low: 0.17, x: 462 }); for (const k of ['modeller', 'modellerAct', 'modellerLow']) if (FIGHTS[k]) FIGHTS[k] = Object.assign({}, FIGHTS[k], { field: 'modelshop', act: 2, area: 5 }); if (FIGHTS.modellerLow) FIGHTS.modellerLow = Object.assign({}, FIGHTS.modellerLow, { mdlHalf: true, field: 'inbottle' });
  if (FIGHTS.modellerAct) { FIGHTS.modellerIn = Object.assign({}, FIGHTS.modellerAct, { mdlHalf: true, field: 'inbottle' }); FIGHTS.modellerOne = Object.assign({}, FIGHTS.modellerAct, { mdlStart: 1, mdlCork: 1 }); }          // (for looking at: everybody in the bottle; one of them in it, and the cork nearly out)
}
SFK_STAT.push((F, u, add) => { if (u.mdlIn) add('mdlIn', F.mdlCork); if (u.mdlGl > 0) add('mdlGl', u.mdlGl); if (mdlIs(u) && u.mdlWl) add('mdlWl'); });
SFK_AUTO.push((F, u, id, m, t) => (mdlIs(t) && u.mdlIn ? 16 : 0));
sfkGloss([
  { id: 'mdlIn', name: 'In the Bottle', icon: 'mdlIn', short: "This fighter is an inch tall, in a bottle on her bench. Attack the cork to get out.", full: "The Model Maker has put this fighter in a bottle. They cannot hurt her, and only A Little Shake can hurt them. Any attack they make hits the cork, and one that ends CLEAN counts twice. After 3 the cork comes out, hits her in the glasses for a tenth of her HP, and Blinds her. Blocking her tweezers CLEAN stops her from picking a fighter up." },
  { id: 'mdlGl', name: 'Glued', icon: 'mdlGl', short: "This fighter's boots are stuck. Cannot be swapped out.", full: "Standing in the Model Maker's glue. This fighter cannot be swapped out until they have had two turns." },
  { id: 'mdlWl', name: 'Fog', icon: 'mdlWl', short: 'All hits do a third less damage until her next turn.', full: "There is fog in the bottle. Hits on her and hits on the party do a third less damage until her next turn." },
]);

// THE WHOLE FLEET gathers: she sets them down herself. One, and it folds itself flat; another; two more, quicker; and then every one she has ever made, all over the floor. All that's left is to pull the thread
const MDL_SET = [[-2.12, 352, 296], [-1.42, 452, 282], [-0.96, 300, 262], [-0.62, 404, 252]];
GATHER.mdlShip = { B: 3.0, tint: '#02181c', dark: 0.3, cam: { z: 1.12, in: 1.1, up: 84, lean: 0.1 }, K: [[-2.84, 'gTwH', 0.14], ...MDL_SET.flatMap(([s], i) => [[s, 'gTwH', 0.1], [s + 0.1, 'gTwO', 0.09, 'out'], [s + (i < 3 ? 0.24 : 0.2), 'gTwO', 0]]), [-0.3, 'gTwU', 0.12]], P: (F, a) => { const u = a.actor, L = [[-2.96, u.x + 40, 0, null, 40]]; MDL_SET.forEach(([s, x, y], i) => { const w = MDL_SET[i - 1], g = i ? s - w[0] - 0.2 : 0.6, gy = y - u.y; L.push([s - Math.min(0.3, g * 0.55), x + 10, gy, 'out', 88], [s, x, gy, 'in', 27], [s + 0.1, x, gy, null, 27], [s + 0.2, x + 12, gy, 'out', 62]); }); L.push([-0.2, 520, 0, 'out', 80], [0.2, u.x, 0, null, 0]); return L; } };
