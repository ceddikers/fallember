'use strict';
// THE BARNACLE MAN (area 4 act 1, plan 75): his moves, his rule, his mind (data and engine only). Drawn in barnacle.js, effects in barnacle-fx.js. Names start with brn.
//
// He was the statue on the harbour wall: a sailor, saluting. The wall went into the sea and he went with it, and an arm came off, and things grew on him. He got tired of
// saluting. One foot is still on a lump of the wall, with the plate that says who he was. He has the rudder off some boat, and he swings it like a man chopping hedges.
//
// HIS RULE: SCRAPED CLEAN. u.brnN: how many clumps of shell he has left, of twelve.
//  - every hit knocks one off (a critical hit two), and the pale stone shows where it was;
//  - with more than four on him, a close attack cuts the hands of whoever made it (a little, three times at most in one attack). Arrows and spells don't care;
//  - with none left he's only an old statue: hits do 60% more to him, for good.
//
//   brnRudder  Rudder      it's stuck in the sand behind him. He pulls. He pulls again. When it comes, it comes all at once (1)
//   brnPort    Hard to Port, Hard to Starboard   one way, and the weight of it takes him right round, once or twice, and back the other way into somebody else (2)
//   brnShake   Shake It Off   like a dog, from the feet up. The shells go everywhere (3, and it costs him two clumps)
//   brnKeel    Keelhaul    gets the rudder behind you, ploughs you out through the sand and back again (2, and the second sinks you a step). Block the first clean and there's nobody on it
const BRN_MAX = 12, BRN_CUT = 4, BRN_BARE = 1.6, BRN_TUG = [1, 2, 3], BRN_TURN = [1, 1.5, 2], BRN_SHK = [[0.2, 0.72, 0.72], [0.62, 0.62, 1.12], [0.4, 1.14, 0.62]], BRN_HOOK = [0.1, 0.44, 0.8], brnIs = u => !!u && u.kind === 'barnacle';
const brnGo = (P, t0, t1, x0, g0, x1, g1) => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 38)); for (let i = 1; i <= n; i++) P.push([lerp(t0, t1, i / n), lerp(x0, x1, i / n), lerp(g0, g1, i / n), 'step']); };
const brnOff = (F, u, n, why) => { if (!(u.brnN > 0)) return; const from = u.brnN; u.brnN = Math.max(0, from - n); fightEmit(F, 'brnOff', { unit: u, n: from - u.brnN, left: u.brnN, why }); if (!u.brnN) fightEmit(F, 'brnBare', { unit: u }); };
const BRN_TAIL = [[0.5, 'reA', 0.3], [0.7, 'wk', 0.2], [1.36, 'wk', 0], [1.66, 'idle', 0.28]];
function brnRudderPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, BRN_TUG), y = sfkGy(a, g, 1), X = g.x + 76, K = [[0.24, 'wk', 0.18], [0.98, 'wk', 0], [1.18, 'rdA', 0.18]], P = [[0.16, u.x, 0]], tg = []; brnGo(P, 0.16, 1.0, u.x, 0, X + 30, y); let t = 1.2;
  for (let i = 0; i < n; i++) { tg.push(t + 0.12); K.push([t + 0.16, 'rdT', 0.14, 'out'], [t + 0.34, 'rdT', 0], ...(i < n - 1 ? [[t + 0.46, 'rdR', 0.12]] : [])); P.push([t + 0.04, X + 30, y], [t + 0.18, X + 25, y, 'out'], [t + 0.34, X + 23, y, 'lin'], ...(i < n - 1 ? [[t + 0.46, X + 31, y, 'in']] : [])); t += i < n - 1 ? 0.5 : 0.34; }
  const T = t + 0.32; K.push([t + 0.1, 'rdB', 0.1, 'in'], [T - 0.1, 'rdM', 0.1, 'lin'], [T, 'rdC', 0.08, 'in'], [T + 0.12, 'rdD', 0.1, 'out'], [T + 0.3, 'rdE', 0.18]); P.push([t + 0.1, X + 14, y, 'in'], [T, X - 2, y, 'lin'], [T + 0.16, X - 12, y, 'out']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.4, big: true, brnR: true })], { P, fl: [[0, 1]], tug: tg, loose: t, home: { at: 0.62, dur: 0.9, steps: 4, back: true } });
}
function brnPortPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), w = jgBeat(F, a, BRN_TURN), T1 = 1.5, ya = sfkGy(a, A, 1), yb = sfkGy(a, B, 1), XA = A.x + 74, XB = B.x + 74, n = Math.round(w * 2), d = 0.34, t0 = T1 + 0.2, K = [[0.24, 'wk', 0.18], [0.86, 'wk', 0], [1.08, 'ptA', 0.22, 'out'], [T1 - 0.14, 'ptB', 0.22], [T1, 'ptC', 0.09, 'in'], [T1 + 0.14, 'ptD', 0.12, 'out']], P = [[0.16, u.x, 0]], fl = [[0, 1]]; brnGo(P, 0.16, 0.9, u.x, 0, XA + 14, ya); P.push([T1 - 0.14, XA + 20, ya], [T1, XA - 2, ya, 'in'], [T1 + 0.14, XA - 8, ya, 'out']);
  // round he goes: a half turn at a time, stamping
  const H = n % 2 ? n + 1 : n; for (let i = 0; i < H; i++) { const s = t0 + d * i; fl.push([s + 0.06, i % 2 ? 1 : 0]); K.push([s + 0.05, 'ptS', i ? 0.05 : 0.11, 'lin'], [s + d * 0.62, i % 2 ? 'ptU' : 'ptT', 0.14]); const k = (i + 1) / H; P.push([s + d * 0.9, lerp(XA - 8, XB + 12, k) + (i % 2 ? 0 : 7), lerp(ya, yb, k), 'step']); }
  const T2 = t0 + d * H + 0.34; K.push([T2 - 0.12, 'ptV', 0.18], [T2, 'ptX', 0.08, 'in'], [T2 + 0.14, 'ptY', 0.12, 'out'], [T2 + 0.2, 'ptY', 0]); P.push([T2 - 0.12, XB + 18, yb], [T2, XB - 2, yb, 'in'], [T2 + 0.16, XB - 9, yb, 'out']);
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 9, str: 0.95, big: true, brnP: 0 }), sfkB(a, T2, B, { wt: 11, str: 1.1, big: true, brnP: 1 })], { P, fl, turns: Array.from({ length: H }, (_, i) => t0 + d * i), home: { at: 0.62, dur: 0.9, steps: 4, back: true } });
}
function brnShakePlan(F, a) {
  const u = a.actor, W = jgWho(F, a, 3), w = jgBeat(F, a, BRN_SHK), T1 = 1.5 + w[0], T = [T1, T1 + w[1], T1 + w[1] + w[2]], X = Math.max(sfkRow(F).x1 + 116, u.x - 30), K = [[0.3, 'shA', 0.24], [0.62, 'shA', 0]], P = [[0.1, u.x, 0], [0.5, X, 0, 'step']]; let t = 0.62;
  T.forEach((s, i) => { let j = 0; for (; t + 0.1 < s - 0.52; t += 0.1, j++) K.push([t + 0.1, j % 2 ? 'shL' : 'shR', 0.09]); K.push([s - 0.44, 'shG', Math.max(0.06, Math.min(0.16, s - 0.44 - t))], [s - 0.32, i % 2 ? 'shV' : 'shU', 0.09, 'in'], [s - 0.16, i % 2 ? 'shV' : 'shU', 0]); t = s - 0.12; });
  sfkSet(F, a, K, T.map((s, i) => sfkB(a, s, W[i], { wt: i === 2 ? 7 : 5, str: [0.52, 0.52, 0.7][i], brnS: i, big: i === 2, ranged: true })), { P, fl: [[0, 1]], shk: [0.62, T[2] - 0.4], off: T.map(s => s - 0.34), home: { at: 0.4, dur: 0.5, steps: 2, back: true } });
}
const BRN_KEEL = { out: 0.52, back: 0.44, len: 62 };
function brnKeelPlan(F, a) {
  const u = a.actor, H = F.living('hero'), st = h => (typeof wsStep === 'function' ? wsStep(h) : 0), g0 = sfkOne(a), lo = Math.min(...H.map(st)), g = st(g0) > lo && F.rng() < 0.6 ? H.find(h => st(h) === lo) : g0, w = jgBeat(F, a, BRN_HOOK), T1 = 1.5 + w, y = sfkGy(a, g, 1), X = g.x + 64, D = BRN_KEEL, T2 = T1 + 0.18 + D.out + D.back, K = [[0.24, 'wk', 0.18], [0.92, 'wk', 0], [1.16, 'keA', 0.24, 'out'], [T1 - 0.14, 'keB', Math.max(0.1, T1 - 1.34)], [T1, 'keC', 0.1, 'in'], [T1 + 0.14, 'keH', 0.12]], P = [[0.16, u.x, 0]]; brnGo(P, 0.16, 0.96, u.x, 0, X + 16, y);
  K.push([T1 + 0.18 + D.out * 0.4, 'keP', 0.18], [T1 + 0.18 + D.out, 'keQ', 0.24], [T2 - 0.12, 'keS', 0.22], [T2, 'keZ', 0.08, 'in'], [T2 + 0.14, 'keY', 0.12, 'out'], [T2 + 0.2, 'keY', 0]); P.push([T1 - 0.14, X + 20, y], [T1, X, y, 'in'], [T1 + 0.18, X, y], [T1 + 0.18 + D.out, X + D.len, y, 'in'], [T2, X - 2, y, 'in']);
  sfkSet(F, a, K, [sfkB(a, T1, g, { wt: 7, str: 0.62, brnK: 0 }), sfkB(a, T2, g, { wt: 12, str: 1.12, big: true, brnK: 1 })], { P, fl: [[0, 1]], keel: { T1, T2, g, X }, home: { at: 0.62, dur: 0.9, steps: 4, back: true } });
}
{
  const load = () => {
    const ROW = { spread: 'row', mix: true, wild: true };
    Object.assign(MOVES, {
      brnRudder: { name: 'Rudder', who: 'barnacle', ranged: true, delay: 1.1, prep: brnRudderPlan, lead: [], blows: fltOneB, tail: [[0.34, 'rdE', 0], [0.72, 'reA', 0.38], [0.88, 'wk', 0.16], [1.46, 'wk', 0], [1.76, 'idle', 0.28]], end: 1.76 },
      brnPort: Object.assign({ name: 'Hard to Port, Hard to Starboard', who: 'barnacle', ranged: true, delay: 1.1, prep: brnPortPlan, lead: [], blows: fltOneB, tail: BRN_TAIL, end: 1.66 }, ROW),
      brnShake: Object.assign({ name: 'Shake It Off', who: 'barnacle', ranged: true, delay: 1, prep: brnShakePlan, lead: [], blows: fltOneB, tail: [[0.3, 'shA', 0.2], [0.5, 'shA', 0], [0.9, 'idle', 0.34]], end: 0.92 }, ROW),
      brnKeel: { name: 'Keelhaul', who: 'barnacle', ranged: true, delay: 1.1, prep: brnKeelPlan, lead: [], blows: fltOneB, tail: BRN_TAIL, end: 1.66 },
    });
    KITS.barnacle = { name: 'Barnacle Man', art: 'barnacle', hp: 1420, stats: { str: 66, mag: 36, def: 28, res: 14, spd: 24, eva: 0 }, stagger: 42, weak: ['frost'], resist: ['storm'], pickY: 48,
      moves: ['brnRudder', 'brnPort', 'brnShake', 'brnKeel'],
      ai: (F, u) => { if (!u.mem.n) return sfkSay(u, F.rng() < 0.5 ? 'brnRudder' : 'brnPort'); return sfkPick(F, u, [['brnRudder', 1.1], ['brnPort', F.living('hero').length > 1 ? 1.1 : 0.7], ['brnShake', (u.brnN ?? BRN_MAX) >= 5 ? 0.9 : 0], ['brnKeel', 1]]); } };
    sfkFights('barnacle', 'Barnacle Man', { x: 456 });
    SFK_DMG.push((F, u) => (brnIs(u) && u.brnN === 0 ? BRN_BARE : 1));
    SFK_STAT.push((F, u, add) => { if (!brnIs(u)) return; const n = u.brnN ?? BRN_MAX; if (n > 0) add('brnShl', n); if (n > BRN_CUT) add('brnShp'); if (!n) add('brnBar'); });
    const near = m => m && !m.ranged && !m.ally; SFK_AUTO.push((F, u, id, m, t) => (!brnIs(t) ? 0 : t.brnN === 0 ? 30 : t.brnN > BRN_CUT && near(m) && u.hp < u.hpMax * 0.35 ? -16 : (m && m.blows ? Math.min(4, m.blows.length) * 2 : 0)));
    sfkGloss([
      { id: 'brnShl', name: 'Shells', icon: 'brnShl', short: 'How many clumps of shell he has left. Every hit knocks one off. With none left he takes much more damage.', full: 'The Barnacle Man starts with twelve clumps of shell. Every hit knocks one off, and a critical hit knocks off two. With none left, he takes 60% more damage for the rest of the fight.' },
      { id: 'brnShp', name: 'Sharp', icon: 'brnShp', short: 'Close attacks on him hurt whoever makes them a little, until he is down to four clumps.', full: 'He still has more than four clumps of shell, and they are sharp. Whoever hits him from close up takes a little damage each time, at most three times in one attack. It never knocks anybody out. Arrows and spells are safe.' },
      { id: 'brnBar', name: 'Scraped Clean', icon: 'brnBar', short: 'He has no shells left. He takes 60% more damage.', full: 'You knocked every shell off him. He is only an old statue now, and takes 60% more damage for the rest of the fight.' },
    ]);
    const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (brnIs(u) && u.brnN == null) u.brnN = BRN_MAX; return F; };
    const fr0 = fightResolve; fightResolve = function (F, a, b) {
      const u = a.actor, his = brnIs(u) && b.grade && !b.brnSeen, hero = !his && u.side === 'hero' && !b.brnSeen; if (his) b.brnSeen = true;
      if (his && b.def.brnK === 0 && b.grade !== 'miss' && (b.grade === 'clean' || b.key === 'dodge')) sfkCut(a, b, [[0.16, 'keM', 0.14, 'out'], [0.4, 'keM', 0.0], [0.62, 'reA', 0.2], [0.8, 'wk', 0.18], [1.5, 'wk', 0], [1.78, 'idle', 0.26]], 1.78, { keel: null, home: { at: 0.72, dur: 0.86, steps: 4, back: true } });          // (before the engine settles it: it counts what's left)
      const r = fr0.apply(this, arguments);
      if (hero) { const q = b.struckU || b.tgt || a.target; if (brnIs(q) && b.dmg > 0) { b.brnSeen = true; const m = a.move; if (q.brnN > BRN_CUT && near(m) && !b.def.arrow && !(b.def.mag && !b.def.str) && !u.down && (a.brnC || 0) < 3) { a.brnC = (a.brnC || 0) + 1; const n = Math.min(u.hp - 1, Math.max(1, Math.round(u.hpMax * 0.02))); if (n > 0) { fightHurt(F, u, n); if (F.stats) F.stats.taken += n; fightEmit(F, 'brnCut', { unit: u, from: q, dmg: n }); } } brnOff(F, q, b.crit ? 2 : 1, 'hit'); } return r; }
      if (!his) return r; if (b.def.brnS === 0 || b.def.brnS === 2) brnOff(F, u, 1, 'shake');
      if (b.def.brnK === 1 && b.grade !== 'clean' && b.key !== 'dodge') { const h = b.tgt || a.target; if (h && !h.down && typeof wsSink === 'function' && wsSink(F, h, 1)) fightEmit(F, 'ryaPull', { unit: h, from: u }); }
      return r;
    };
  }; if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
