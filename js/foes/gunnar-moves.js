'use strict';
// GUNNAR, FIVE O'CLOCK (area 6 act 1's secret boss; docs/plan/83 section 6 and 85 section 10; 2026-12-28). His rules, his ordinary moves and his mind. Data and engine only: this runs in Node. The three big ones are in
// gunnar2-moves.js, his body in gunnar.js, the water in gunnar-fx.js. Names of its own start with gnr.
//
// He was captain of a small boat. Nine years ago a wave took it, and his boy was on it. He goes down to the sea every day before it's light and hits it. It's started to work.
// He isn't fighting you. You're standing between them.
//
// THE PLACE: the bottom of the sea, stood open. A wall of water behind you and another one behind him.
//
// THE RULE: THE WALLS. F.gnr.w, 0 to 4: how close the one behind you has come. Every punch of his goes through and hits the sea.
//   a hit you miss         it comes a step closer
//   a hit you block clean  it goes a step back (just blocked: it stays where it is)
//   four                   it comes down on everybody, him too (gnrSea). He punches it open again and it's back at nothing
// HIS PUNCH: how far back his arm goes is how hard it'll hit (GNR_LV). It never says when.
//
//   gnrOne     Punch        he walks up and hits somebody                                                                 1 heavy
//   gnrTwo     Again        one straight, and an uppercut for the next one along. From half, a third on the way down      2, then 3
//   gnrFloor   The Floor    he hits the sand. It runs along under there, and a fist of it comes up under somebody         3, wild. From half 4
//   gnrWall    The Wall     he turns round and hits the sea on his side. It comes out on yours, from behind you           2 heavy, wild
//   gnrOn      Come On      his arms go down. He takes 25% more until his next turn, and he counts (F.gnr.on)             none
//   gnrAll     Everything   and then you get all of it back. More for every time he was hit                               1 very heavy, on whoever hit him last
//   gnrSea     THE SEA      (four)                                                                                        1 on everybody, and him
//   gnrYears   NINE YEARS   (half), gnrSame THE SAME WAVE (15%): gunnar2-moves.js
const GNR_FULL = 4, GNR_HALF = 0.5, GNR_LAST = 0.15, GNR_OPEN = 1.25, GNR_OWN = 0.03, GNR_LV = [1.1, 1.5, 1.95], gnrIs = u => !!u && u.kind === 'gunnar', gnrHim = F => F && F.units.find(gnrIs), gnrLate = F => !!(F && F.gnr && F.gnr.half);
// how far in front of somebody he stands so that it's his fist they get. B: with the coat on, A: without it
const GNR_R = { B: { ph: 60, u1: 36, d1: 44, lh: 58 }, A: { ph: 66, u1: 38, d1: 46, lh: 62 } };
const GNR_BT = {
  gnrOne: [0, 0.62, 1.3],
  // before the first, and from each to the next
  gnrTwo: [[0, 0.92, 0.8], [0.42, 0.66, 1.16], [0.16, 1.3, 0.62]],
  // before he hits it, then until each of them's up
  gnrFloor: [[0, 0.86, 0.5, 0.5, 0.62], [0.3, 1.1, 0.78, 0.42, 0.42], [0.12, 0.72, 0.9, 0.46, 0.8]],
  gnrWall: [[0, 1.2], [0.36, 0.74], [0.14, 1.5]], gnrAll: [0, 0.7, 1.4], gnrSea: [0, 0.5, 1.05],
};

// (and what it goes on into, once it's landed)
const GNR_ON = { u1: 'u2', d1: 'd2' };

// ================================================================ writing a plan
// po: a pose, by then, and how long it takes. go: he's there by then. walk: on his feet, a step at a time. face: 1 at you, 0 at the sea
function gnrBegin(F, a, m) {
  const u = a.actor, A = gnrLate(F), S = { m, A, R: GNR_R[A ? 'A' : 'B'], x: u.x, gy: 0, P: [[0, u.x, 0, 'lin', 0]], K: [[0.01, 'idle', 0]], fl: [[0, 1]], X: {} };
  S.po = (t, n, d = 0, e) => { S.K.push(e ? [t, n, d, e] : [t, n, d]); return S; }; S.go = (t, x, gy, e = 'io', up = 0, hop = 0) => { S.P.push([t, x, gy, e, up, hop, 0]); S.x = x; S.gy = gy; return S; }; S.stay = t => { S.P.push([t, S.x, S.gy, 'lin', 0]); return S; }; S.face = (t, d) => { S.fl.push([t, d]); return S; };
  S.walk = (t0, t1, x, gy) => { const n = Math.max(1, Math.round(Math.hypot(x - S.x, (gy - S.gy) * 1.4) / 56)), x0 = S.x, g0 = S.gy; S.stay(t0); for (let i = 1; i <= n; i++) S.P.push([lerp(t0, t1, i / n), lerp(x0, x, i / n), lerp(g0, gy, i / n), 'step', 0, 0, 0]); S.x = x; S.gy = gy; S.po(t0, 'idle').po(t0 + 0.14, 'wk', 0.14).po(t1 - 0.04, 'wk'); return S; };
  // home again, the way he came: he turns his back on you to do it
  S.home = (t, n = 'rt') => { const t1 = t + clamp(Math.hypot(u.x - S.x, S.gy * 1.4) / 230, 0.3, 0.95); if (Math.hypot(u.x - S.x, S.gy) < 12) { S.po(t, n, 0.2).go(t + 0.34, u.x, 0).po(t + 0.46, 'idle', 0.4); return t + 0.5; } S.po(t, n, 0.2).face(t + 0.06, u.x > S.x ? 0 : 1).walk(t + 0.06, t1 + 0.06, u.x, 0).face(t1 + 0.12, 1).po(t1 + 0.46, 'idle', 0.38); return t1 + 0.5; };
  // his arm back, and then through them. T: it lands. lv: how far back. X: where he is as it does. w: from when
  S.hit = (T, w, X, gy, lv, o = {}) => { const p = o.p || 'p' + lv, h = o.h || 'ph', sw = o.sw || 0.085, d = o.d == null ? 1 : o.d; S.po(Math.min(T - sw - 0.05, w + 0.3), p, Math.min(0.26, T - sw - 0.06 - w), 'out').po(T - sw, p).po(T, h, sw, 'in').po(T + 0.02, h); if (GNR_ON[h]) S.po(T + 0.12, GNR_ON[h], 0.1, 'out').po(T + 0.16, GNR_ON[h]); else S.po(T + 0.1, h); S.go(T - sw, X + 18 * d, gy, 'io').go(T, X, gy, 'in').go(T + 0.09, X - 7 * d, gy, 'out'); return S; };
  return S;
}
const gnrB = (a, T, g, def) => sfkB(a, T, g, Object.assign({ wt: 13, big: true, ranged: true, gnW: 1 }, def));
function gnrSet(F, a, S, blows, o) { const T = blows.map(b => b.L - a.t0), sf = Object.assign({ m: S.m, late: S.A, P: S.P, fl: S.fl, past: true, T, W: blows.map(b => b.tgt), home: { at: 99, dur: 0.1 } }, S.X, o); if (blows.length) sfkSet(F, a, S.K, blows, sf); else { a.sf = sf; sf.K = S.K; jgLead(a, S.K); } }
// everything after the last hit goes in its tail
function gnrAfter(a, end) { const Q = a.blows.length ? Math.max(...a.blows.map(b => b.L)) - a.t0 : 0, L = a.move.lead || []; if (!a.blows.length) { a.move = Object.assign({}, a.move, { end }); return; } const A = L.filter(k => k[0] > Q + 0.005).map(k => [k[0] - Q, ...k.slice(1)]); a.move = Object.assign({}, a.move, { lead: L.filter(k => k[0] <= Q + 0.005), tail: A.length ? A : [[0.3, 'idle', 0]], end: end - Q }); }
// how far back. Never the same twice running
function gnrLv(F, u) { const L = [0, 1, 2].filter(k => k !== u.mem.gnLv), k = L[Math.floor(F.rng() * L.length)]; return (u.mem.gnLv = k); }
// somebody each, and nobody twice while there's somebody who hasn't been
function gnrWho(F, a, n) { const R = jgRow(F), w = R.includes(a.want) ? a.want : R[0], O = [w]; while (O.length < n) { const Q = R.filter(h => !O.slice(-(Math.min(R.length, n) - 1) || O.length).includes(h)), P = Q.length ? Q : R; O.push(P[Math.floor(F.rng() * P.length)]); } return O; }

// ================================================================ the first half
function gnrOnePlan(F, a) {
  const S = gnrBegin(F, a, 'one'), g = sfkOne(a), gy = sfkGy(a, g, 3), lv = gnrLv(F, a.actor), X = g.x + S.R.ph, t0 = 0.2, t1 = t0 + clamp((S.x - X) / 230, 0.45, 0.95), T = t1 + 0.52 + jgBeat(F, a, GNR_BT.gnrOne);
  S.walk(t0, t1, X + 18, gy).hit(T, t1 - 0.02, X, gy, lv).po(T + 0.5, 'ph'); const e = S.home(T + 0.62); S.X = { lv, H: [{ T, k: 'ph', lv, X, g }] }; gnrSet(F, a, S, [gnrB(a, T, g, { str: GNR_LV[lv], wt: 14 + 3 * lv, gnK: 'one', gnL: lv })]); gnrAfter(a, e);
}
function gnrTwoPlan(F, a) {
  const S = gnrBegin(F, a, 'two'), n = S.A ? 3 : 2, W = gnrWho(F, a, n), Y = W.map(g => sfkGy(a, g, 3)), b = jgBeat(F, a, GNR_BT.gnrTwo), X0 = W[0].x + S.R.ph, t0 = 0.2, t1 = t0 + clamp((S.x - X0) / 250, 0.4, 0.85), T0 = t1 + 0.44 + b[0], T1 = T0 + b[1], T2 = T1 + b[2], X1 = W[1].x + S.R.u1;
  S.walk(t0, t1, X0 + 18, Y[0]).hit(T0, t1 - 0.02, X0, Y[0], 0).po(T0 + 0.16, 'ph').hit(T1, T0 + 0.18, X1, Y[1], 1, { p: 'u0', h: 'u1', sw: 0.1 }).po(T1 + 0.34, 'u2'); let T = T1; const H = [{ T: T0, k: 'ph', lv: 1, X: X0, g: W[0] }, { T: T1, k: 'u1', lv: 1, X: X1, g: W[1] }];
  if (n > 2) { const X2 = W[2].x + S.R.d1; S.K = S.K.filter(k => k[0] <= T1 + 0.17); S.hit(T2, T1 + 0.18, X2, Y[2], 2, { p: 'd0', h: 'd1', sw: 0.09 }).po(T2 + 0.4, 'd2'); H.push({ T: T2, k: 'd1', lv: 2, X: X2, g: W[2] }); T = T2; }
  const e = S.home(T + 0.5); S.X = { H }; gnrSet(F, a, S, [T0, T1, T2].slice(0, n).map((t, i) => gnrB(a, t, W[i], { str: [0.72, 0.86, 1.05][i], wt: [12, 15, 17][i], gnK: ['one', 'up', 'dn'][i], gnL: i }))); gnrAfter(a, e);
}
// G: his fist's in the sand. RT: when each of them comes up
function gnrFloorPlan(F, a) {
  const S = gnrBegin(F, a, 'floor'), n = S.A ? 4 : 3, W = jgWho(F, a, n), b = jgBeat(F, a, GNR_BT.gnrFloor), G = 0.86 + b[0], T = [G + b[1]]; for (let i = 1; i < n; i++) T.push(T[i - 1] + b[i + 1]); const Z = T[n - 1];
  S.po(0.12, 'idle').po(0.46, 'f0', 0.32, 'out').po(G - 0.09, 'f0').po(G, 'f1', 0.09, 'in').po(Z + 0.3, 'f1').stay(G - 0.4).go(G - 0.09, S.x - 8, 3).go(G, S.x - 18, 4, 'in').stay(Z + 0.3); const e = S.home(Z + 0.42); S.X = { G, gx: a.actor.x - 18 - (S.A ? 40 : 34), gy: a.actor.y + 6 };
  gnrSet(F, a, S, T.map((t, i) => gnrB(a, t, W[i], { str: 0.62, wt: 12, gnK: 'floor', gnL: i }))); gnrAfter(a, e);
}
// Q: each time he hits it. It comes out behind you GNR_GO later
const GNR_GO = 0.66;
function gnrWallPlan(F, a) {
  const S = gnrBegin(F, a, 'wall'), u = a.actor, W = jgWho(F, a, 2), b = jgBeat(F, a, GNR_BT.gnrWall), X = Math.min(556, u.x + 58), t1 = 0.66, Q0 = t1 + 0.46 + b[0], Q1 = Q0 + b[1], T = [Q0 + GNR_GO, Q1 + GNR_GO];
  S.face(0.14, 0).walk(0.16, t1, X - 18, -4).hit(Q0, t1 - 0.02, X, -4, 2, { d: -1 }).po(Q0 + 0.16, 'ph').hit(Q1, Q0 + 0.2, X + 4, -4, 2, { d: -1, p: 'l1', h: 'lh' }).po(Q1 + 0.6, 'lh'); const h = Math.max(Q1 + 0.7, T[1] - 0.1); S.po(h, 'rt', 0.22).face(h + 0.12, 1).walk(h + 0.12, h + 0.5, u.x, 0).po(h + 0.9, 'idle', 0.38); S.X = { Q: [Q0, Q1], wx: X };
  gnrSet(F, a, S, T.map((t, i) => gnrB(a, t, W[i], { str: 1.08, wt: 17, back: true, gnK: 'wall', gnL: i }))); gnrAfter(a, Math.max(h + 0.95, T[1] + 0.5));
}
// his arms go down
function gnrOnPlan(F, a) { const S = gnrBegin(F, a, 'on'); S.po(0.12, 'idle').po(0.5, 'on', 0.36).po(0.86, 'on').po(1.02, 'onU', 0.12, 'out').po(1.24, 'on', 0.2).stay(1.7); S.X = { at: 0.5 }; gnrSet(F, a, S, []); gnrAfter(a, 1.75); }
function gnrAllPlan(F, a) {
  const S = gnrBegin(F, a, 'all'), G = F.gnr, n = G.got || 0, R = F.living('hero'), g = R.find(h => h.id === G.who) || sfkOne(a), gy = sfkGy(a, g, 3), X = g.x + S.R.ph, t0 = 0.3, t1 = t0 + clamp((S.x - X) / 250, 0.45, 0.9), T = t1 + 0.86 + jgBeat(F, a, GNR_BT.gnrAll);
  S.K = [[0.01, 'on', 0], [0.26, 'on', 0]]; S.stay(t0).walk(t0, t1, X + 18, gy).hit(T, t1 - 0.02, X, gy, 2, { p: 'p3', sw: 0.08 }).po(T + 0.75, 'ph'); const e = S.home(T + 0.9); S.X = { n, H: [{ T, k: 'ph', lv: 3, X, g }] }; gnrSet(F, a, S, [gnrB(a, T, g, { str: 1.15 + 0.3 * n, wt: 22, gnK: 'all', gnL: n })]); gnrAfter(a, e);
}
// T: it's on everybody. up: he hits it from the inside
function gnrSeaPlan(F, a) {
  const S = gnrBegin(F, a, 'sea'), T = 2.35 + jgBeat(F, a, GNR_BT.gnrSea), up = T + 1.75; S.po(0.1, 'idle').po(0.5, 'lk', 0.36).po(T, 'lk').po(T + 0.12, 'un', 0.12).po(T + 0.7, 'un').po(T + 1.2, 'p2', 0.5).po(up - 0.09, 'p2').po(up, 'pu', 0.09, 'in').po(up + 0.7, 'pu').po(up + 1.05, 'rt', 0.3).po(up + 1.5, 'idle', 0.4).stay(up - 0.1).go(up, S.x - 10, 2, 'in').stay(up + 0.8).go(up + 1.2, S.x, 0);
  const R = sfkRow(F); S.X = { up, R0: { x0: R.x0, x1: R.x1, cx: R.cx, cy: R.cy } }; gnrSet(F, a, S, rfeAll(F, a, T, { str: 1.35, wt: 22, gnK: 'sea', gnL: 0 })); gnrAfter(a, up + 1.55);
}
// (whoever's hit now: he goes to them)
function gnrAim(a) {
  const S = a.sf; if (!S || !S.H) return; for (let i = a.bi; i < a.blows.length; i++) { const b = a.blows[i], h = S.H[i]; if (!b || !b.tgt || !h || !h.g || h.g === b.tgt) continue; const dx = b.tgt.x - h.g.x, dy = b.tgt.y - h.g.y, was = i ? S.H[i - 1].T + 0.12 : 0, nxt = S.H[i + 1] ? S.H[i + 1].T - 0.3 : h.T + 0.62; for (const p of S.P) if (p[0] > was && p[0] <= nxt) { const k = p[0] < h.T - 0.1 ? smooth(clamp((p[0] - was) / Math.max(0.05, h.T - 0.1 - was), 0, 1)) : 1; p[1] += dx * k; p[2] += dy * k; } h.g = b.tgt; h.X += dx; }
}

const GNR_1 = [{ at: 2, input: 'guard', wt: 13, str: 1.2, big: true, keys: [] }], GNR_ROW = { spread: 'row', mix: true, wild: true };
const gnrM = (name, plan, o) => Object.assign({ name, who: 'gunnar', ranged: true, delay: 1, camTall: 170, carryAll: true, prep: (F, a) => { plan(F, a); for (const b of a.blows) b.sfkFor = null; }, lead: [], blows: GNR_1, tail: [], end: 1.4 }, o);
Object.assign(MOVES, {
  gnrOne: gnrM('Punch', gnrOnePlan), gnrTwo: gnrM('Again', gnrTwoPlan, GNR_ROW), gnrFloor: gnrM('The Floor', gnrFloorPlan, GNR_ROW), gnrWall: gnrM('The Wall', gnrWallPlan, GNR_ROW),
  gnrOn: gnrM('Come On', gnrOnPlan, { bare: true, blows: [], delay: 0.8, noCounter: true }), gnrAll: gnrM('Everything', gnrAllPlan), gnrSea: gnrM('THE SEA', gnrSeaPlan, { spread: 'row', delay: 1.2 }),
});

// ---------------------------------------------------------------- his mind
function gnrAi(F, u) {
  const S = F.gnr, n = F.living('hero').length, k = u.hp / u.hpMax; if (!S) return sfkSay(u, 'gnrOne'); if (S.on && MOVES.gnrAll) return sfkSay(u, 'gnrAll'); if (!S.half && k <= GNR_HALF && MOVES.gnrYears) return sfkSay(u, 'gnrYears'); if (S.half && !S.same && k <= GNR_LAST && MOVES.gnrSame) return sfkSay(u, 'gnrSame');
  if (S.w >= GNR_FULL) return sfkSay(u, 'gnrSea'); if (!u.mem.n) return sfkSay(u, 'gnrOne');
  return sfkPick(F, u, [['gnrOne', 1.05], ['gnrTwo', n > 1 ? 1.15 : 0.8], ['gnrFloor', 0.95], ['gnrWall', 0.95], ['gnrOn', sfkAgo(u, 'gnrOn') > 4 && u.mem.n > 1 ? 0.75 : 0]]);
}
KITS.gunnar = { name: 'Gunnar', art: 'gunnar', boss: true, hp: 48000, halfBar: 2, stats: { str: 112, mag: 40, def: 32, res: 26, spd: 34, eva: 0 }, stagger: 130, weak: ['storm'], resist: ['frost'], immune: ['sleep', 'frozen', 'confused', 'stun', 'doom'], pickY: 70, hvNo: true, sfkNo: true, pulNo: true, trNo: true, trFav: 'turn', moves: ['gnrOne', 'gnrTwo', 'gnrFloor', 'gnrWall', 'gnrOn', 'gnrAll', 'gnrSea', 'gnrYears', 'gnrSame'], ai: gnrAi };

// ---------------------------------------------------------------- the rule, wired in
const gnrPut = (F, n) => { const S = F.gnr, was = S.w; S.w = clamp(n, 0, GNR_FULL); if (S.w !== was) fightEmit(F, 'gnrStep', { unit: gnrHim(F), n: S.w, was }); };
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = gnrHim(F); if (!u) return F; F.gnr = Object.assign({ w: 1, half: false, same: false, on: false, got: 0, who: null }, def.gnr); if (def.gnrHp) u.hp = Math.max(1, Math.round(u.hpMax * def.gnrHp)); if (F.gnr.on) u.stance = 'on'; return F; };
  // he can't fall before he's hit that wave
  const fh0 = fightHurt; fightHurt = function (F, u) { if (F.gnr && gnrIs(u)) u.minHp = F.gnr.same || !MOVES.gnrSame ? 0 : 1; return fh0.apply(this, arguments); };
  const re0 = fightResolve; fightResolve = function (F, a, b) {
    const S = F.gnr; if (!S || !b) return re0.apply(this, arguments); const his = gnrIs(a.actor), r = re0.apply(this, arguments);
    if (his && b.def.gnW && b.grade && !F.over) { const d = b.key === 'dodge' || b.evaded ? 0 : b.grade === 'clean' ? -1 : b.grade === 'miss' ? 1 : 0, k = Math.round(b.L * 100); if (d && b.def.gnK !== 'sea' && S.sT !== k) { S.sT = k; gnrPut(F, S.w + d); } if (b.def.gnK === 'sea') S.sea = true; }
    // his arms are down, and somebody hit him
    if (S.on && a.actor.side === 'hero' && b.grade && b.grade !== 'miss' && !a.gnGot && gnrIs(b.tgt || a.target)) { a.gnGot = true; S.got = Math.min(6, S.got + 1); S.who = a.actor.id; fightEmit(F, 'gnrTake', { unit: gnrHim(F), n: S.got, from: a.actor }); }
    // (knocked over with his arms down: whatever he was counting, he's lost it)
    if (S.on) { const q = gnrHim(F); if (q && q.broken) { S.on = false; S.got = 0; } }
    return r;
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, S = F.gnr; if (S && a && gnrIs(a.actor) && a.sf) { const u = a.actor; if (a.id === 'gnrOn' && !u.broken) { S.on = true; S.got = 0; S.who = null; u.stance = 'on'; } if (a.id === 'gnrAll') { S.on = false; S.got = 0; u.stance = null; } if (a.id === 'gnrSea' || a.id === 'gnrYears' || a.id === 'gnrSame') { S.w = 0; } if (a.id === 'gnrYears') S.half = true; if (a.id === 'gnrSame') S.same = true; }
    return ea0.apply(this, arguments);
  };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments), S = F && F.gnr; if (!S || !o) return r;
    // and it's come down on him too
    if (type === 'act' && o.act && o.act.sf && o.act.sf.m === 'sea' && gnrIs(o.act.actor)) { const u = o.act.actor; se5Due(F, o.act.t0 + o.act.sf.T[0] + 0.02, () => { if (u.down || F.over) return; const d = Math.min(u.hp - 1, Math.round(u.hpMax * GNR_OWN)); if (d > 0) { fightHurt(F, u, d); fightEmit(F, 'gnrOwn', { unit: u, dmg: d }); } }); }
    return r;
  };
}
// (the tools read these files in the order of the alphabet, and what this needs comes later)
(f => { if (typeof sfkFights === 'function') f(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(f); })(() => {
  RFE_KINDS.add('gunnar');
  SFK_DMG.push((F, u) => (F.gnr && gnrIs(u) && F.gnr.on && !u.broken ? GNR_OPEN : 1));
  SFK_STAT.push((F, u, add) => { const S = F.gnr; if (!S || !gnrIs(u) || u.down) return; if (S.w) add('gnrWalls', S.w); if (S.on) add('gnrCome', S.got || undefined); });
  // (auto-battle: with his arms down, the big ones)
  SFK_AUTO.push((F, u, id, m, t) => { if (!F.gnr || !gnrIs(t) || !m || !F.gnr.on) return 0; return 2 * (m.cost || 0) + (m.ult ? 12 : 0) - (F.gnr.got > 2 && !m.cost ? 2 : 0); });
  sfkGloss([
    { id: 'gnrWalls', name: 'The Walls', icon: 'gnrWalls', short: 'A missed block brings the sea closer. At 4 it falls on everyone.', full: "Every punch goes through and hits the sea behind the party. A missed block brings the sea a step closer. A clean block pushes it a step back. At 4 it falls on everyone, Gunnar included." },
    { id: 'gnrCome', name: 'Come On', icon: 'gnrCome', short: 'Takes 25% more damage. His next punch hits harder.', full: 'His arms are down, so he takes 25% more damage until his next turn. Then he hits whoever hit him last, and he hits harder for every time he was hit.' },
  ]);
});

// ---------------------------------------------------------------- fights to look at him in
{
  const base = { name: 'Gunnar', field: 'gnrsea', act: 1, area: 6, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }] }, two = [{ kind: 'mage' }, { kind: 'duelist' }], put = (n, o) => { FIGHTS[n + 'One'] = Object.assign({}, base, { enemies: [{ kind: 'gunnar', x: 498, y: FIGHT_Y }] }, o); FIGHTS[n] = typeof withParty === 'function' ? withParty(FIGHTS[n + 'One'], two, []) : FIGHTS[n + 'One']; FIGHTS[n + 'Act'] = FIGHTS[n]; };
  put('gunnar', {}); put('gunnarFull', { gnr: { w: 4 } }); put('gunnarOn', { gnr: { on: true, got: 3 } }); put('gunnarHalf', { gnrHp: 0.49 }); put('gunnarLate', { gnrHp: 0.45, gnr: { half: true } }); put('gunnarLow', { gnrHp: 0.14, gnr: { half: true } }); put('gunnarOver', { gnrHp: 0.12, gnr: { half: true, same: true } });
}
