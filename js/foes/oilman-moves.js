'use strict';
// THE OIL MAN (area 4 act 3, plan 75): his moves, his rule, his mind (data and engine only). Drawn in oilman.js, effects in oilman-fx.js. Names start with oil.
//
// Sells lamp oil. Has a tank of it on his back, a hose, and not much feeling for other people's things.
//
// HIS RULE: TOPPING UP. The tank (u.oilN, 0 to 100) fills with your ultimate charge: he takes it from whoever has the most. Full, he spends the lot in one jet.
//  - win the tug of war (a clean block) and the hose lets go: it hits him, and some of it comes out;
//  - a fire hit while it's more than half full blows it up on his back.
//
//   oilTop   Top Up          the hose, and a tug of war
//   oilDrip  Drip            no attack: he skates round all of you with it running, and he's quick back
//   oilLit   Light It        (only with oil down) and off it goes along the line, to each one it was poured round
//   oilJet   Jet             (only when it's full) one long flame, swept across everybody
//   oilWipe  Wipe Your Feet  along on his knees, wrench first. Twice if the floor's oily
const OIL_TAKE = 0.3, OIL_FILL = 36, OIL_SPILL = 26, OIL_BANG = 0.14, OIL_LATE = 0.55, oilIs = u => !!u && u.kind === 'oilman';
const OIL_BT = { oilTop: [0.1, 0.55, 1.0], oilLit: [[1, 0], [2, 0.12], [3, 0.05]], oilJet: [[0.1, 0.46, 0.62], [0.5, 0.7, 0.46], [0.3, 0.46, 0.46]], oilWipe: [[0.1, 0.62], [0.5, 1.0], [0.25, 0.5]] };
// where it's been poured: right round each one it's for, one after the other. P: the line, with how far along each bit of it is; at: how far along each of them is
function oilLine(F, u) {
  const H = foeWild(F.living('hero'), F.living('hero').length, F.rng), P = [], at = []; let x = u.x - 34, y = u.y + 6, s = 0; const add = (X, Y) => { s += Math.hypot(X - x, (Y - y) * 1.6); x = X; y = Y; P.push({ x, y, s }); }; P.push({ x, y, s: 0 });
  for (const h of H) { const a0 = Math.atan2((y - h.y) * 2.2, x - h.x), d = F.rng() < 0.5 ? 1 : -1, X0 = x, Y0 = y, ex = h.x + 24 * Math.cos(a0), ey = h.y + 2 + 10 * Math.sin(a0); for (let i = 1; i <= 10; i++) { const k = i / 10; add(lerp(X0, ex, k) , lerp(Y0, ey, k) + 5 * Math.sin(k * Math.PI * 2)); } for (let i = 1; i <= 20; i++) { const a = a0 + d * i / 20 * TAU; add(h.x + 24 * Math.cos(a), h.y + 2 + 10 * Math.sin(a)); if (i === 12) at.push(s); } }
  return { P, at, H, len: s };
}
const oilAt = (L, s) => { const P = L.P; for (let i = 1; i < P.length; i++) if (P[i].s >= s) { const a = P[i - 1], b = P[i], k = (s - a.s) / Math.max(0.01, b.s - a.s); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }; } return P[P.length - 1]; };
const oilMost = F => F.living('hero').slice().sort((p, q) => (q.od || 0) - (p.od || 0))[0];
// on: when the nozzle gets hold of them; T: the last pull
function oilTopPlan(F, a) {
  const u = a.actor, m = oilMost(F), g = m && m.od > 0 ? m : sfkOne(a), w = jgBeat(F, a, OIL_BT.oilTop), th = 0.86, on = 1.12, T = 1.78 + w, X = u.x - 24, K = [[0.24, 'tpA', 0.22], [0.52, 'tpA', 0], [0.76, 'tpB', 0.2, 'out'], [th, 'tpC', 0.08, 'in'], [on, 'tpC', 0], [on + 0.2, 'tpD', 0.16]];
  for (let t = on + 0.44, i = 0; t < T - 0.34; t += 0.24, i++) K.push([t, i % 2 ? 'tpD' : 'tpD2', 0.2]); K.push([T - 0.08, 'tpE', 0.24, 'out'], [T, 'tpF', 0.08, 'in']); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 8, str: 0.75, big: true, ranged: true, olS: true })], { P: [[0, u.x, 0], [0.5, X, 0, 'step'], [on, X, 0], [T - 0.1, X - 10, 0, 'lin'], [T, X + 14, 0, 'in']], fl: [[0, 1]], hose: { th, on, T }, home: { at: 0.8, dur: 0.4, steps: 1 } });
}
// he goes along the line himself, bent double, whistling probably
function oilDripPlan(F, a) {
  const u = a.actor, L = oilLine(F, u), t0 = 0.5, T = t0 + clamp(L.len / 330, 1.1, 2.1), P = [[0, u.x, 0], [t0, u.x - 6, 4]], fl = [[0, 1]], n = 22; let x = u.x; for (let i = 1; i <= n; i++) { const q = oilAt(L, L.len * i / n), t = lerp(t0, T, i / n); P.push([t, q.x + 14, q.y - u.y - 2, 'lin']); if (Math.abs(q.x + 14 - x) > 3) fl.push([t - (T - t0) / n, q.x + 14 > x ? 0 : 1]); x = q.x + 14; } P.push([T + 0.12, x + 16, P[P.length - 1][2], 'out'], [T + 0.66, u.x, 0]); fl.push([T + 0.1, 0], [T + 0.66, 1]); F.oilL = Object.assign(L, { t0: a.t0 + t0, T: a.t0 + T, u });
  const K = [[0.22, 'drA', 0.2], [t0, 'drB', 0.14, 'in'], [T, 'drB', 0], [T + 0.2, 'drC', 0.16], [T + 0.66, 'wkA', 0.1], [T + 0.9, 'idle', 0.2]]; a.sf = { P, K, fl, drip: [t0, T] }; jgLead(a, K); a.oilEnd = T + 1.0;
}
// k flicks of the lighter before it catches; then the fire goes along the line at V
function oilLitPlan(F, a) {
  const u = a.actor, L = F.oilL || (F.oilL = Object.assign(oilLine(F, u), { t0: a.t0 - 1, T: a.t0 - 0.5, u })), [k, g] = jgBeat(F, a, OIL_BT.oilLit), V = 300 - 120 * g, K = [[0.24, 'ltA', 0.22]], fk = []; let t = 0.42; for (let i = 0; i < k; i++) { K.push([t + 0.06, 'ltB', 0.06, 'in'], [t + 0.22, 'ltA', 0.12]); fk.push(t + 0.06); t += 0.32; } const t0 = t + 0.2; K.push([t0 - 0.02, 'ltC', 0.16, 'in'], [t0 + 0.3, 'ltC', 0], [t0 + 0.5, 'ltD', 0.18]); const Q = L.H.map((h, i) => [h, L.at[i]]).filter(q => !q[0].down); let last = -9; const B = Q.map(([h, s], i) => { const T = Math.max(t0 + s / V, last + 0.42); last = T; return sfkB(a, T, h, { wt: i === Q.length - 1 ? 9 : 7, str: i === Q.length - 1 ? 0.95 : 0.78, big: true, ranged: true, el: 'fire', olF: i }); });
  sfkSet(F, a, K, B, { P: [[0, u.x, 0], [0.4, u.x - 8, 0, 'step']], fl: [[0, 1]], lit: { t0, V, fk, L, T: B.map(b => b.L - a.t0) }, home: { at: 0.6, dur: 0.4, steps: 1 } }); a.oilL = L;
}
// on: when it catches. Q: who it goes across, in order down (or up) the pier
function oilJetPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, OIL_BT.oilJet), H = F.living('hero').slice().sort((p, q) => p.y - q.y), Q = F.rng() < 0.5 ? H : H.reverse(), W = Q.length > 1 ? Q.slice(0, 3) : [Q[0], Q[0]], on = 1.3 + G[0], T = [on + 0.42]; for (let i = 1; i < W.length; i++) T.push(T[i - 1] + G[i]); const X = u.x + 6, K = [[0.26, 'jtA', 0.24], [0.5, 'jtA2', 0.1, 'in'], [on - 0.1, 'jtB', 0.3], [on, 'jtC', 0.08, 'in'], [T[T.length - 1] + 0.1, 'jtC', 0]];
  sfkSet(F, a, K, W.map((h, i) => sfkB(a, T[i], h, { wt: i === W.length - 1 ? 13 : 10, str: i === W.length - 1 ? 1.25 : 1.05, big: true, ranged: true, el: 'fire', olJ: i })), { P: [[0, u.x, 0], [0.4, X, 0, 'step'], [on, X, 0], [T[T.length - 1], X + 18, 0, 'lin']], fl: [[0, 1]], jet: { on, off: T[T.length - 1] + 0.24, T, Q: W }, past: [6, 0, 0.3], home: { at: 0.8, dur: 0.5, steps: 2 } });
}
function oilWipePlan(F, a) {
  const u = a.actor, oily = !!F.oilL, [A, B0] = jgWho(F, a, 2), [w, h] = jgBeat(F, a, OIL_BT.oilWipe), two = oily && A !== B0, Q = two && B0.x > A.x ? [B0, A] : [A, B0], y1 = sfkGy(a, Q[0], 1), J = 0.72 + w, T = J + 0.5, K = [[0.24, 'wpA', 0.22], [J - 0.1, 'wpA', 0], [J, 'wpB', 0.12, 'in'], [T - 0.1, 'wpB2', 0.3], [T, 'wpC', 0.08, 'in'], [T + 0.16, 'wpC2', 0.12, 'out']], P = [[0, u.x, 0], [0.3, u.x + 14, 0]], L = [sfkB(a, T, Q[0], { wt: 9, str: oily ? 0.9 : 1.1, big: true, olW: 0 })]; stvGo(P, 0.36, J, u.x + 14, 0, u.x - 40, y1 * 0.5); P.push([T, Q[0].x + 27, y1, 'lin']); let x = Q[0].x + 27, y = y1;
  if (two) { const y2 = sfkGy(a, Q[1], 1), T2 = T + Math.max(0.5, h); K.push([T + 0.36, 'wpB', 0.18], [T2 - 0.1, 'wpB2', 0.2], [T2, 'wpC', 0.08, 'in'], [T2 + 0.16, 'wpC2', 0.12, 'out']); P.push([T + 0.1, x - 6, y1], [T2, Q[1].x + 26, y2, 'lin']); L.push(sfkB(a, T2, Q[1], { wt: 10, str: 1.0, big: true, olW: 1 })); x = Q[1].x + 26; y = y2; } void x; void y;
  sfkSet(F, a, K.sort((p, q) => p[0] - q[0]), L, { P, fl: [[0, 1]], slide: J, oily, past: [-46, 0, 0.5], home: { at: 0.66, dur: 1.0, steps: 5 } });
}
const oilOne = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], OIL_ROW = { spread: 'row', mix: true, wild: true };
Object.assign(MOVES, {
  oilTop: { name: 'Top Up', who: 'oilman', ranged: true, delay: 0.95, prep: oilTopPlan, lead: [], blows: oilOne, tail: [[0.2, 'tpF', 0], [0.5, 'tpG', 0.2], [0.9, 'tpG', 0], [1.2, 'idle', 0.26]], end: 1.24 },
  oilDrip: { name: 'Drip', who: 'oilman', ranged: true, bare: true, delay: 0.42, prep: oilDripPlan, lead: [], blows: [], tail: [], end: 3.4 },
  oilLit: Object.assign({ name: 'Light It', who: 'oilman', ranged: true, el: 'fire', delay: 1.05, prep: oilLitPlan, lead: [], blows: oilOne, tail: [[0.4, 'ltD', 0], [0.8, 'idle', 0.3]], end: 0.9 }, OIL_ROW),
  oilJet: Object.assign({ name: 'Jet', who: 'oilman', ranged: true, el: 'fire', delay: 1.25, prep: oilJetPlan, lead: [], blows: oilOne, tail: [[0.24, 'jtC', 0], [0.5, 'jtD', 0.2, 'out'], [0.8, 'jtD', 0], [1.2, 'idle', 0.3]], end: 1.34 }, OIL_ROW),
  oilWipe: Object.assign({ name: 'Wipe Your Feet', who: 'oilman', ranged: true, delay: 1.0, prep: oilWipePlan, lead: [], blows: oilOne, tail: [[0.4, 'wpC2', 0], [0.64, 'wpD', 0.2], [1.5, 'wkA', 0.12], [1.76, 'idle', 0.24]], end: 1.78 }, OIL_ROW),
});
KITS.oilman = { name: 'Oil Man', art: 'oilman', hp: 1260, stats: { str: 61, mag: 44, def: 20, res: 16, spd: 30, eva: 0 }, stagger: 36, weak: ['fire'], resist: ['water'], pickY: 44, moves: ['oilTop', 'oilDrip', 'oilLit', 'oilJet', 'oilWipe'],
  ai: (F, u) => { const n = u.oilN || 0, L = F.oilL, ok = L && L.H.some(h => !h.down), m = oilMost(F); if (n >= 100) return sfkSay(u, 'oilJet'); if (!u.mem.n) return sfkSay(u, 'oilTop'); if (ok) return sfkPick(F, u, [['oilLit', 1.6], ['oilWipe', 0.8], ['oilTop', 0.4]]); return sfkPick(F, u, [['oilTop', m && m.od > 0 ? 1.5 : 0.7], ['oilDrip', sfkAgo(u, 'oilDrip') > 2 ? 1.2 : 0.3], ['oilWipe', 0.8]]); } };
{
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = oilIs(u) && b.grade && !b.olSeen, h = b.tgt || a.target; if (!his) return fr0.apply(this, arguments); b.olSeen = true; const cl = b.grade === 'clean' && b.key !== 'dodge';
    if (b.def.olS) {
      if (cl) b.olBack = true; else if (b.key !== 'dodge' || b.grade === 'miss') { const n = Math.min(h.od || 0, OD_MAX * OIL_TAKE); h.od = Math.max(0, (h.od || 0) - n); b.olTook = true; u.oilN = Math.min(100, (u.oilN || 0) + (n > 0 ? OIL_FILL : OIL_FILL * 0.6)); fightEmit(F, 'oilTook', { unit: u, hero: h, n: u.oilN }); }
    }
    const r = fr0.apply(this, arguments); if (b.olBack && !u.down) { u.oilN = Math.max(0, (u.oilN || 0) - OIL_SPILL); fightEmit(F, 'oilBack', { unit: u, n: u.oilN }); fightPush(F, u, 0.3, 'push'); }
    if (b.i >= a.blows.length - 1) { if (a.sf && a.sf.jet) u.oilN = 0; if (a.oilL && F.oilL === a.oilL) F.oilL = null; if (a.sf && a.sf.slide && F.oilL) F.oilL = null; } return r;
  };
  // fire, and what he's carrying
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) {
    const r = fh0.call(this, F, u, dmg, ...k); if (!oilIs(u) || u.oilIn || !(dmg > 0) || u.down) return r; const a = F.act, m = a && a.actor && a.actor.side === 'hero' ? a.move : null; if (!m || !(m.el === 'fire' || (m.blows || []).some(q => q.el === 'fire'))) return r;
    if (F.oilL && F.oilL.u === u && !(F.oilL.T > F.t)) { F.oilL = null; fightEmit(F, 'oilBurnt', { unit: u }); }
    if ((u.oilN || 0) > 50) { const n = Math.round(u.hpMax * OIL_BANG * (0.6 + u.oilN / 160)); u.oilN = 0; fightEmit(F, 'oilBang', { unit: u, dmg: n }); u.oilIn = true; fh0.call(this, F, u, n); u.oilIn = false; if (F.stats && F.stats.dealt != null) F.stats.dealt += n; if (!u.down) fightPush(F, u, OIL_LATE, 'push'); } return r;
  };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { const r = fs0.apply(this, arguments), a = F.act; if (a && a.oilEnd && a.id === 'oilDrip' && a.endT != null) a.endT = a.t0 + a.oilEnd; return r; };
  sfkFights('oilman', 'The Oil Man', { low: 0.5, x: 470 }); SFK_STAT.push((F, u, add) => { if (oilIs(u) && u.oilN > 0) add('oilTank', Math.round(u.oilN)); }); SFK_AUTO.push((F, u, id, m, t) => (oilIs(t) && (m.el === 'fire' || (m.blows || []).some(q => q.el === 'fire')) ? (t.oilN > 50 ? 30 : F.oilL ? 8 : 0) : 0));
  sfkGloss([{ id: 'oilTank', name: 'Oil Tank', icon: 'oilTank', short: 'How full his tank is. At 100 he uses Jet on everyone. Hit him with fire above 50 and it blows up.', full: "The Oil Man fills his tank with your ultimate charge. At 100 he spends it all on Jet, which hits everyone. If you hit him with fire while it's above 50, the tank blows up on his back and his next turn comes later." }]);
}
