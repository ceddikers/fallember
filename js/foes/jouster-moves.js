'use strict';
// THE JOUSTER (area 5 act 2, plan 77 number 12): his moves, his rule, his mind (data and engine only). Drawn in jouster.js, effects in jouster-fx.js. Names start with jst.
//
// White from hat to shoes, a pole as long as a rowing boat, and six people rowing him at you. It's a sport here.
//
// HIS RULE: STAND YOUR GROUND. The Raft is boats and decks tied together, and where he wants to go the decks come apart and there's a canal.
//  - He says who he's coming for before he comes (h.jstNext). Trade can hand that on to a friend.
//  - Block him clean and he's the one who goes in. He climbs out, wrings his hat and walks (u.jstOn false), and on foot he's no good at all: he takes more and hits like a broom.
//  - The boat comes round again a turn later (u.jstBack), and he's back up there.
//
//   jstTilt    Tilt           off to the right, round, and down the canal at one of you, faster every stroke (1). Count the strokes
//   jstHigh    High Tilt      the same, only he jumps off the ladder and comes down on you with the pole under him (1)
//   jstFoot    On Foot        uses the pole like a broom (2, feeble)
//   jstCrowd   For the Crowd  hat off, and everybody waves. The next tilt's harder. And he picks who it's for
const JST_UP = 50, JST_HOME = -8, JST_LANE = -14, JST_REACH = 100, JST_HIGH = 62, JST_FOOT = 74, JST_CHEER = 1.25, JST_WET = 1.25, JST_DUNK = 0.05, jstIs = u => !!u && u.kind === 'jouster';
// the strokes: how long each one is. The last one's the hit. One and a half seconds of it, two, or two and a half
const JST_BT = { jstTilt: [[0.42, 0.4, 0.4, 0.4], [0.62, 0.56, 0.44, 0.38], [0.36, 0.36, 0.92, 0.36], [0.6, 0.52, 0.44, 0.36, 0.3, 0.28]], jstHigh: [[0.4, 0.4, 0.4, 0.66], [0.5, 0.44, 0.38, 0.9], [0.34, 0.34, 0.34, 0.34, 0.54]], jstFoot: [[0.1, 0.56], [0.32, 0.4], [0, 0.78]] };
const jstNext = F => F.living('hero').find(h => h.jstNext) || null, jstPick = (F, not) => { const H = F.living('hero'), L = H.filter(h => h !== not); return (L.length ? L : H)[Math.floor(F.rng() * (L.length || H.length))] || null; };
function jstCall(F, u, h) { for (const q of F.units) q.jstNext = null; if (!h) return; h.jstNext = u.id; fightEmit(F, 'jstNext', { unit: h, by: u }); }
// the crowd, and the tickets
const jstMore = u => (u.jstHype ? JST_CHEER : 1) * (1 + (typeof STL_TIX === 'number' ? STL_TIX : 0.15) * (u.stlTix || 0));
// getting going, both tilts: (the boat's back: he jumps on), a wave of the pole, and off to the right
function jstOff(F, a, K, P, B) {
  const u = a.actor, H = JST_HOME, up = JST_UP; let t = 0; if (!u.jstOn) { t = 1.0; K.push([0.3, 'ftUp', 0.22], [0.52, 'jp', 0.18], [0.7, 'ju', 0.12, 'out'], [0.94, 'jp', 0.14, 'in'], [1.1, 'tS', 0.14]); P.push([0, u.x, 0, null, 0], [0.56, u.x, 0, null, 0], [0.9, u.x + 1, H, 'lin', up, 22]); B.push([0, 800, H], [0.12, 800, H], [0.6, u.x, H, 'out']); a.sf.on = 0.86; } else { P.push([0, u.x, H, null, up]); B.push([0, u.x, H]); a.sf.on = -1; }
  K.push([t + 0.28, 'tS', 0.24, 'out'], [t + 0.5, 'tS', 0], [t + 0.8, 'tR', 0.26]); P.push([t + 0.42, u.x, H, null, up], [t + 0.98, 800, H, 'in', up]); B.push([t + 0.42, u.x, H], [t + 0.98, 800, H, 'in']); return t + 1.02;
}
// down the canal: G the strokes, from 800 to X1, in lane gy. Each stroke is a shove and a run on
function jstRow(S, P, B, t, G, X1, gy, up) {
  const W = G.map((d, i) => Math.pow(d, 0.85) * (i === G.length - 1 ? 1.5 : 1)), sum = W.reduce((q, w) => q + w, 0), D = 800 - X1; let x = 800; S.st = []; P.push([t, 800, gy, null, up]); B.push([t, 800, gy]);
  G.forEach((d, i) => { const q = D * W[i] / sum, last = i === G.length - 1; S.st.push(t); if (!last) { P.push([t + d * 0.45, x - q * 0.6, gy, 'lin', up]); B.push([t + d * 0.45, x - q * 0.6, gy, 'lin']); } x -= q; t += d; P.push([t, x, gy, 'lin', up]); B.push([t, x, gy, 'lin']); }); return t;
}
// and round again: off to the left, and in at the right
function jstRound(u, P, B, t, x, gy, up) { const v = 560, t1 = t + (x + 60) / v, t2 = t1 + 0.12; for (const [Q, z] of [[P, up], [B, 0]]) { if (!Q) continue; Q.push([t1, -60, gy, 'lin', z], [t1 + 0.01, 800, JST_HOME, null, z], [t2, 800, JST_HOME, null, z], [t2 + 0.62, u.x, JST_HOME, 'out', z]); } return t2 + 0.62; }
function jstTiltPlan(F, a) {
  const u = a.actor, g = jstNext(F) || sfkOne(a), gs = gooMate(F, u, 'goose'), G = jgBeat(F, a, JST_BT.jstTilt).map(d => (gs ? d * 0.88 : d)), K = [], P = [], B = [], S = a.sf = {}; a.sf.on = -1; const t0 = jstOff(F, a, K, P, B), on = a.sf.on, gy = g.y - u.y + JST_LANE, X = g.x + JST_REACH, up = JST_UP, T = jstRow(S, P, B, t0, G, X, gy, up);
  K.push([t0 + 0.1, 'tR', 0], [T - G[G.length - 1] - 0.1, 'tB', Math.min(0.5, T - t0 - G[G.length - 1])], [T - 0.12, 'tC', 0.24], [T, 'tH', 0.1, 'in']); P.push([T + 0.07, X - 7, gy, 'lin', up]); B.push([T + 0.07, X - 7, gy, 'lin']); const e = jstRound(u, P, B, T + 0.07, X - 7, gy, up);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.95 * jstMore(u), big: true, jstT: 1, reach: JST_REACH })], Object.assign(S, { P, B, fl: [[0, 1]], T, on, t0, gy, past: true, home: { at: 9, dur: 1 }, goo: gs ? gs.id : null, X }));
  a.move = Object.assign({}, a.move, { tail: [[0.12, 'tH', 0.06], [0.34, 'tF', 0.2, 'out'], [e - T - 0.66, 'tF', 0], [e - T - 0.5, 'tS', 0], [e - T - 0.1, 'tS', 0], [e - T + 0.14, 'idle', 0.24]], end: e - T + 0.18 });
}
function jstHighPlan(F, a) {
  const u = a.actor, g = jstNext(F) || sfkOne(a), gs = gooMate(F, u, 'goose'), G = jgBeat(F, a, JST_BT.jstHigh).map(d => (gs ? d * 0.9 : d)), n = G.length, air = G[n - 1], K = [], P = [], B = [], S = a.sf = {}; a.sf.on = -1; const t0 = jstOff(F, a, K, P, B), on = a.sf.on, gy = g.y - u.y + JST_LANE, up = JST_UP, gt = g.y - u.y + 2, Xb = g.x + 112, P2 = [], T = jstRow(S, P2, B, t0, G, Xb, gy, up), tj = T - air, X = g.x + JST_HIGH, hz = 86;
  for (const q of P2) if (q[0] <= tj + 1e-6) P.push(q); const land = T + 0.6, xl = Xb - 0.6 * 330; K.push([t0 + 0.1, 'tR', 0], [tj - 0.24, 'jp', 0.24], [tj + 0.04, 'ju', 0.09, 'out'], [tj + air * 0.55, 'jA', air * 0.36], [T - 0.13, 'jA', 0], [T, 'jD', 0.1, 'in']);
  P.push([tj + air * 0.52, lerp(P[P.length - 1][1], X, 0.66), gy + 5, 'out', 134], [T - 0.13, X + 9, gt, 'lin', 132], [T, X, gt, 'in', hz], [T + 0.09, X, gt, null, hz - 2]); B.push([land, xl, gy, 'lin']); P.push([land, xl, gy, 'lin', up, 40]); const e = jstRound(u, P, B, land, xl, gy, up);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 12, str: 2.15 * jstMore(u), big: true, jstT: 2, reach: JST_HIGH })], Object.assign(S, { P, B, fl: [[0, 1]], T, on, t0, gy, gt, tj, land: land - T, past: true, home: { at: 9, dur: 1 }, goo: gs ? gs.id : null, X }));
  a.move = Object.assign({}, a.move, { tail: [[0.1, 'jD', 0.06], [0.34, 'jV', 0.16, 'out'], [0.54, 'ju', 0.14], [0.62, 'jp', 0.07, 'in'], [0.8, 'tF', 0.16], [e - T - 0.66, 'tF', 0], [e - T - 0.5, 'tS', 0], [e - T - 0.1, 'tS', 0], [e - T + 0.14, 'idle', 0.24]], end: e - T + 0.18 });
}
// blocked. The boat goes on and he doesn't. x, z: where he is when it happens
function jstIn(F, a, b) {
  const u = a.actor, S = a.sf, T = S.T, hi = b.def.jstT === 2, x0 = S.X, gy = S.gy, x1 = hi ? x0 + 16 : x0 + 44, cl = 0.1, w = hi ? 0.5 : 0.66, ts = T + cl + w, up = 0.78, out = x1 + 4, yd = gy + 15, P = S.P.filter(q => q[0] <= T + 1e-6), z0 = hi ? 86 : JST_UP, B = S.B.filter(q => q[0] <= T + 1e-6), bx = B[B.length - 1][1], dr = 1.24;
  P.push([T + cl, x0 + (hi ? 0 : 2), hi ? S.gt : gy, null, z0], [ts, x1, gy, 'lin', -6, hi ? 8 : 34], [ts + 0.02, x1, gy, null, -52], [ts + up - 0.34, x1, gy, null, -52], [ts + up, out, gy, 'out', -16], [ts + up + 0.16, out, gy, null, -16], [ts + up + 0.36, out + 3, yd, 'lin', 0, 7], [ts + up + dr, out + 3, yd]);
  const go = Math.max(0.3, Math.abs(u.x - out) / 290), e = ts + up + dr + go; P.push([e, u.x, 0, 'walk']); if (hi) B.push([T + 0.5, bx - 170, gy, 'lin']); else B.push([T + cl, bx - 14, gy, 'lin']); const q = B[B.length - 1]; B.push([q[0] + (q[1] + 160) / 480, -160, gy, 'lin']);
  const k = s => s - T; S.P = P; S.B = B; S.in = ts; S.x1 = x1; S.out = out; S.yd = yd; S.climb = ts + up; S.off = T + cl; S.fl = [[0, 1], [ts + up + dr, out > u.x ? 1 : 0], [e - 0.03, 1]]; S.wr = ts + up + 0.5; S.go = ts + up + dr; S.end = e;
  a.move = Object.assign({}, a.move, { tail: [[0.06, hi ? 'jD' : 'tH', 0.04], [cl + 0.12, 'fl1', 0.12, 'out'], [cl + w * 0.6, 'fl2', 0.2], [cl + w, 'fl2', 0], [cl + w + 0.1, 'cl1', 0.02], [k(ts + up + 0.18), 'cl1', 0], [k(ts + up + 0.38), 'cl2', 0.14], [k(ts + up + 0.52), 'wr1', 0.13], [k(ts + up + 0.68), 'wr2', 0.15], [k(ts + up + 0.84), 'wr1', 0.12], [k(ts + up + 0.98), 'wr2', 0.13], [k(ts + up + 1.1), 'wr2', 0], [k(ts + up + dr + 0.02), 'fw', 0.13], [k(e) - 0.03, 'fw', 0], [k(e) + 0.2, 'idle', 0.2]], end: k(e) + 0.24 }); if (isFinite(a.endT)) a.endT = b.L + (a.tailLate || 0) + a.move.end;
}
function jstFootPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, d] = jgBeat(F, a, JST_BT.jstFoot), gy = sfkGy(a, g, 2), X = g.x + JST_FOOT, t1 = 0.34 + Math.max(0.2, Math.hypot(u.x - X, gy) / 215), T1 = t1 + 0.4 + w, T2 = T1 + d, K = [[0.2, 'ftUp', 0.16], [0.36, 'fw', 0.16], [t1 - 0.02, 'fw', 0], [t1 + 0.12, 'bA', 0.12]]; if (w > 0.2) K.push([T1 - 0.32, 'bA2', 0.16]);
  K.push([T1 - 0.1, 'bA', 0.14], [T1, 'bB', 0.08, 'in'], [T1 + 0.1, 'bB', 0], [T2 - 0.1, 'bC', Math.min(0.24, d - 0.24)], [T2, 'bD', 0.08, 'in']); const dur = Math.max(0.24, Math.abs(u.x - X - 8) / 230), L = 0.42, P = [[0, u.x, 0], [0.2, u.x, 0], [t1, X, gy, 'walk'], [T1 - 0.1, X + 7, gy], [T1, X, gy, 'in'], [T1 + 0.12, X, gy], [T2 - 0.1, X + 6, gy], [T2, X - 2, gy, 'in'], [T2 + 0.14, X - 2, gy], [T2 + L, X + 8, gy], [T2 + L + dur, u.x, 0, 'lin']];
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 4, str: 0.42, jstF: 0, reach: JST_FOOT }), sfkB(a, T2, g, { wt: 4, str: 0.5, jstF: 1, reach: JST_FOOT })], { P, B: null, fl: [[0, 1], [T2 + L + 0.02, X + 8 < u.x ? 0 : 1], [T2 + L + dur - 0.02, 1]], past: true, home: { at: 9, dur: 1 }, foot: 1 }); a.move = Object.assign({}, a.move, { tail: [[0.12, 'bD', 0.06], [0.38, 'ftUp', 0.2], [L + 0.12, 'fw', 0.14], [L + dur - 0.02, 'fw', 0], [L + dur + 0.2, 'idle', 0.2]], end: L + dur + 0.24 });
  u.jstBack = Math.max(0, (u.jstBack || 0) - 1); se5Due(F, a.t0 + T2 + L, () => { if (!u.down) jstCall(F, u, jstPick(F, null)); });
}
function jstCrowdPlan(F, a) {
  const u = a.actor, H = JST_HOME, up = JST_UP, K = [[0.24, 'cr1', 0.2, 'out'], [0.6, 'cr2', 0.24], [0.96, 'cr1', 0.24], [1.3, 'cr3', 0.24], [1.62, 'cr3', 0], [1.9, 'pt', 0.2, 'out'], [2.4, 'pt', 0], [2.66, 'idle', 0.24]]; jgLead(a, K); a.sf = { P: [[0, u.x, H, null, up]], B: [[0, u.x, H]], K, fl: [[0, 1]], on: -1, crowd: 1 }; a.move = Object.assign({}, a.move, { end: 2.7 });
  se5Due(F, a.t0 + 1.0, () => { if (!u.down && !u.jstHype) { u.jstHype = 1; fightEmit(F, 'jstHype', { unit: u }); } }); se5Due(F, a.t0 + 1.9, () => { if (!u.down) jstCall(F, u, jstPick(F, jstNext(F))); });
}
const jstM = (name, prep, o) => Object.assign({ name, who: 'jouster', ranged: true, delay: 1.05, camTall: 128, prep, lead: [], blows: [{ at: 2, input: 'guard', wt: 6, str: 0.7, big: true, keys: [] }], tail: [], end: 1.2 }, o);
Object.assign(MOVES, { jstTilt: jstM('Tilt', jstTiltPlan, { aimAt: F => jstNext(F) }), jstHigh: jstM('High Tilt', jstHighPlan, { camTall: 190, aimAt: F => jstNext(F) }), jstFoot: jstM('On Foot', jstFootPlan, { delay: 0.95, camTall: 92 }), jstCrowd: jstM('For the Crowd', jstCrowdPlan, { bare: true, blows: [], end: 2.7, delay: 0.75 }) });
KITS.jouster = { name: 'Jouster', art: 'jouster', hp: 1520, stats: { str: 74, mag: 18, def: 17, res: 14, spd: 33, eva: 3 }, stagger: 36, weak: ['storm'], resist: ['water'], pickY: 84, moves: ['jstTilt', 'jstHigh', 'jstFoot', 'jstCrowd'],
  ai: (F, u) => { const m = u.mem; if (!u.jstOn) return sfkSay(u, u.jstBack > 0 ? 'jstFoot' : 'jstTilt'); if ((m.last === 'jstTilt' || m.last === 'jstHigh') && !gooMate(F, u, 'goose')) return sfkSay(u, 'jstCrowd'); m.tl = (m.tl || 0) + 1; return sfkSay(u, m.tl > 1 && (m.tl % 2 === 0 || F.rng() < 0.3) ? 'jstHigh' : 'jstTilt'); } };
{
  const mf0 = makeFight; makeFight = function () { jstTrade(); const F = mf0.apply(this, arguments); for (const h of F.units.concat(F.bench || [])) h.jstNext = null; for (const u of F.units) if (jstIs(u)) { u.jstOn = true; u.jstBack = 0; u.jstHype = 0; const L = F.living('hero'); if (L.length && !jstNext(F)) L[Math.floor(F.rng() * L.length)].jstNext = u.id; } return F; };
  // he gets on when the plan says he does; the boat's back
  const fs0 = fightStart; fightStart = function (F, u, id) { const r = fs0.apply(this, arguments), a = F.act; if (jstIs(u) && a && a.actor === u && a.sf && a.sf.on > 0) se5Due(F, a.t0 + a.sf.on, () => { if (!u.down) { u.jstOn = true; fightEmit(F, 'jstOn', { unit: u }); } }); return r; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = jstIs(u) && b.def && b.def.jstT && b.grade && !b.jstSeen; if (his) b.jstSeen = true; const r = fr0.apply(this, arguments); if (!his) return r; for (const q of F.units) if (q.jstNext === u.id) q.jstNext = null; u.jstHype = 0;
    if (!se5Clean(b)) return r; const S = a.sf; if (!S || u.down) return r; jstIn(F, a, b); u.jstOn = false; u.jstBack = 1; const n = Math.min(u.hp - 1, Math.round(u.hpMax * JST_DUNK)); se5Due(F, b.L + (a.tailLate || 0) + S.in - S.T, () => { if (u.down) return; if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } fightEmit(F, 'jstSplash', { unit: u, dmg: Math.max(0, n) }); }); return r;
  };
}
{ const load = () => {
  sfkFights('jouster', 'The Jouster', { x: 492 }); for (const e of ['', 'Act']) if (FIGHTS['jouster' + e]) FIGHTS['jouster' + e] = Object.assign({}, FIGHTS['jouster' + e], { field: 'raftmarket' });
  SFK_STAT.push((F, u, add) => { if (u.jstNext != null) add('jstNext'); if (jstIs(u)) { if (!u.jstOn) add('jstFoot'); else if (u.jstHype) add('jstHype'); } });
  // up there with everybody cheering, and down here with his shoes full
  SFK_DMG.push((F, u) => (jstIs(u) && !u.jstOn ? JST_WET : 1));
  sfkGloss([
    { id: 'jstNext', name: 'Next', icon: 'jstNext', short: "The Jouster's next tilt is at them. Trade can pass it to an ally.", full: 'The Jouster shows the target of his next tilt before he does it. Trade can pass it to an ally. Blocking it clean makes him fall in the water.' },
    { id: 'jstFoot', name: 'On foot', icon: 'jstFoot', short: 'Takes 25% more damage and hits weakly until his boat comes back.', full: 'The Jouster has fallen in. On foot he takes 25% more damage and his blows are weak. His boat comes back for him a turn later.' },
    { id: 'jstHype', name: 'Cheered on', icon: 'jstHype', short: 'His next tilt does 25% more.', full: 'The crowd likes him. The next tilt does 25% more damage.' },
  ]);
}; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
function jstTrade() { if (typeof TR_THINGS !== 'undefined' && !TR_THINGS.jstNext) TR_THINGS.jstNext = { name: 'The next tilt', icon: { pal: { a: '#2c64c8', b: '#ffffff', c: '#9cb0c8' }, rows: ['.....cc', '....bbc', '...aab.', '..bba..', '.aab...', 'bba....', 'ab.....'] }, can: (F, a, b) => a.jstNext != null && b.jstNext == null && b.side === 'hero', go(F, a, b) { const n = a.jstNext; a.jstNext = null; b.jstNext = n; fightEmit(F, 'jstNext', { unit: b, by: F.units.find(q => q.id === n) || null, trade: a }); }, note: () => 'NOT ME', hint: 'Send the Jouster after this ally instead', done: "HE'S COMING FOR THEM" }; }
