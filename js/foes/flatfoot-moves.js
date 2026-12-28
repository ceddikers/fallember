'use strict';
// THE FLATFOOT (area 4 act 1, plan 75): its moves, its rule, its mind (data and engine only). It is drawn in flatfoot.js, effects in flatfoot-fx.js.
//
// ---------------------------------------------------------------- FIRST: PARTS SHARED BY THE EIGHT ENEMIES OF THE DRY SEA FLOOR (names start with sfk)
// Their attacks are planned as they start: a.sf holds where the body goes (P), which way it faces (fl) and how it goes home (home); the poses go in the
// move's lead, the blows are made here. Each blow knows who it was planned for (sfkFor), so if they fall first the body goes to whoever it is for now.
//   P: [seconds from the start, stage x, lanes down from its own line, ease, height off the floor, an extra hop on the way there, a bow in the path]
//   eases: in out lin walk snap; none is a soft start and stop
const sfkB = (a, T, tgt, def) => Object.assign(jgBlow(Object.assign({ at: 0, input: 'guard', keys: [] }, def), a.t0 + T, tgt), { sfkFor: tgt });
const sfkSet = (F, a, K, L, o) => { a.sf = o; o.K = K; jgLead(a, K); jgSet(F, a, L); };
const sfkOne = a => (a.want && !a.want.down ? a.want : a.target), sfkGy = (a, g, d = 2) => g.y - a.actor.y + d;
const sfkRow = F => { let H = F.living('hero'); if (!H.length) H = F.units.filter(u => u.side === 'hero' && !u.off); return { H, x0: Math.min(...H.map(h => h.x)), x1: Math.max(...H.map(h => h.x)), cx: H.reduce((s, h) => s + h.x, 0) / H.length, cy: H.reduce((s, h) => s + h.y, 0) / H.length }; };
// blow i comes sooner than planned: everything after now is pulled in with it. keep: how long before the blow its own poses start (they are kept)
function sfkPull(F, a, i, L, keep, pose) {
  const b = a.blows[i], d = b.L - L, s = F.t - a.t0, T = b.L - a.t0 - keep; if (d <= 0.03) return false;
  const mv = Q => Q.filter(q => q[0] <= s || q[0] >= T - 1e-6).map(q => (q[0] <= s ? q : [Math.max(s + 0.02, q[0] - d), ...q.slice(1)]));
  a.sf.K = mv(a.sf.K); if (pose) a.sf.K.push([s + 0.1, pose, 0.09, 'out']); a.sf.P = a.sf.P.filter(q => q[0] <= s || q[0] >= T - 1e-6).map(q => (q[0] <= s ? q : [q[0] - d, ...q.slice(1)])); a.sf.fl = mv(a.sf.fl); for (const n of ['at', 'at2']) if (a.sf[n]) a.sf[n] = a.sf[n].map(x => (x > s ? Math.max(s, x - d) : x));
  a.blows.forEach((q, j) => { if (j >= i) { q.L -= d; q.def = Object.assign({}, q.def, { at: q.L - a.t0 }); q.open = Math.max(q.L - Math.max(OPEN_MIN, F.win.good + 0.08), j > i ? a.blows[j - 1].L + 0.02 : F.t + 0.02); } });
  jgLead(a, a.sf.K); return true;
}
// a move cut short after the blow that has just been settled: what's left of it is thrown away and tail plays instead
function sfkCut(a, b, tail, end, sf) { a.blows.length = b.i + 1; a.move = Object.assign({}, a.move, { tail, end }); a.sfCut = b.L - a.t0; if (sf) Object.assign(a.sf, sf); }
const sfkSay = (u, id) => { const m = u.mem; m.n = (m.n || 0) + 1; m['t_' + id] = m.n; return (m.last = id); }, sfkAgo = (u, id) => { const m = u.mem; return m['t_' + id] == null ? 99 : m.n - m['t_' + id]; };
// one of L ([id, weight]...), not the last one again, sooner one not seen for a while
function sfkPick(F, u, L) { const Q = L.filter(q => q[1] > 0 && q[0] !== u.mem.last).map(([id, w]) => [id, w * Math.min(3, sfkAgo(u, id) > 9 ? 3 : 0.4 + 0.5 * sfkAgo(u, id))]); if (!Q.length) return sfkSay(u, L[0][0]); let r = F.rng() * Q.reduce((s, q) => s + q[1], 0); for (const [id, w] of Q) { r -= w; if (r <= 0) return sfkSay(u, id); } return sfkSay(u, Q[Q.length - 1][0]); }
// a fight for it alone, with three of you, and (elites) just over its finisher
function sfkFights(kind, name, o = {}) {
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }], E = o.enemies || [{ kind, x: o.x || 456, y: FIGHT_Y }]; FIGHTS[kind] = { name, field: 'seafloor', heroes: H(), enemies: E };
  if (typeof withParty === 'function') FIGHTS[kind + 'Act'] = withParty(FIGHTS[kind], two, []); if (o.low) { FIGHTS[kind + 'Low'] = Object.assign({}, FIGHTS[kind + 'Act'] || FIGHTS[kind], { sfkLow: o.low }); FIGHTS[kind + 'One'] = Object.assign({}, FIGHTS[kind], { sfkLow: o.low }); }
}
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0.apply(this, arguments); if (def.sfkLow) for (const u of F.units) if (u.side === 'enemy') u.hp = Math.round(u.hpMax * def.sfkLow); return F; };
}
const SFK_GLOSS = [], sfkGloss = L => { for (const g of L) { SFK_GLOSS.push(g); if (typeof GLOSSARY !== 'undefined') { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; } } };
const SFK_DMG = [], SFK_STAT = [], SFK_AUTO = [];          // (one list each for all eight: how much more or less an enemy takes, its status icons, what auto-battle thinks)
{
  const fh0 = fightHurt; fightHurt = function (F, u, dmg, ...k) { if (dmg > 0 && u && u.side === 'enemy') { let m = 1; for (const f of SFK_DMG) m *= f(F, u) || 1; if (m !== 1) { const was = dmg; dmg = Math.max(1, Math.round(dmg * m)); (u.sfkNum = (u.sfkNum || []).filter(e => e[0] === F.t)).push([F.t, was, dmg]); } } return fh0.call(this, F, u, dmg, ...k); };
  // (2026-12-25) the number that comes up is what it really lost. The rule goes on as its health goes down, after the hit's been worked out, so a third of it still said all of it
  const real = (F, u, n) => { const e = u && u.sfkNum && u.sfkNum.find(q => q[0] === F.t && q[1] === n); return e ? e[2] : n; };
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments), e = F.events[F.events.length - 1]; if (!o || !e || e.type !== type || !F.units.some(u => u.sfkNum)) return r;
    const a = e.act, foe = a && a.actor && a.actor.side === 'enemy' ? a.actor : null, u = e.to || (foe && !e.unit ? null : e.blow && e.blow.struckU || e.unit || a && a.target);
    if (typeof e.dmg === 'number') e.dmg = real(F, u, e.dmg); if (foe) for (const k of ['counter', 'shatter', 'thorn', 'zap']) if (typeof e[k] === 'number') e[k] = real(F, foe, e[k]);
    if (Array.isArray(e.splash) && e.splash.some(q => q.unit && q.unit.sfkNum)) e.splash = e.splash.map(q => Object.assign({}, q, { dmg: real(F, q.unit, q.dmg) })); return r;
  };
}
function sfkStatuses(F, u, add) { if (!u.down) for (const f of SFK_STAT) f(F, u, add); }
function sfkAuto(F, u, id, m, t) { let v = 0; if (t && !m.ally && t.side === 'enemy') for (const f of SFK_AUTO) v += f(F, u, id, m, t) || 0; return v; }
// ================================================================ THE FLATFOOT ITSELF (names start with ff)
// A mudskipper as big as a dog, in a puddle it thinks is a lake. It has never lost a fight, because it has never been in one that counted.
//
// ITS RULE: ITS PUDDLE.
//  - between its turns it's in the puddle with its hands on the edge, and hits on it do half;
//  - it has to come out to attack. Block one of its leaps clean and it goes home upside down and lands on its back in the open: half as much again till its next turn;
//  - two of them can't stand each other. The first thing either does is go and have it out, and while they're at it neither's in its puddle.
//
//   fltFlop   Belly Flop        a long wriggle, and then all of it, from a great height
//   fltSkip   Skip              flat and spinning, off one of you, off another, and then a high one that comes down late
//   fltMud    Mud in Your Eye   a cheekful of mud. The next press that fighter makes is harder to time
//   fltFin    Fin Fight         up on its tail with its fin up, and slaps
//   fltSpat   Fin Fight         (two of them) at each other
const FLT_WRIG = [0.05, 0.5, 0.95], FLT_SKIP3 = [0.5, 0.78, 1.08], FLT_PUFF = [0.1, 0.45, 0.8], FLT_SLAP = [[0.3, 0.62, 0.3], [0.42, 0.95, 0.24], [0.26, 0.74, 0.5]], FLT_MUDK = 0.7, fltIs = u => !!u && u.kind === 'flatfoot', fltMate = (F, u) => F.living('enemy').find(q => q !== u && fltIs(q));
// out of the puddle and onto the sand in front of it (the start of everything it does)
const fltUp = (u, K, P) => { K.push([0.12, 'ouA', 0.1, 'in'], [0.3, 'ouB', 0.16, 'out'], [0.44, 'ouC', 0.1, 'in']); P.push([0.12, u.x, 0], [0.42, u.x - 46, 0, 'lin', 0, 26]); };
const fltHome = { at: 0.34, dur: 0.62, hop: 46, back: true };
function fltFlopPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, FLT_WRIG), K = [], P = [], go = 1.0 + w, T = go + 0.66, gy = sfkGy(a, g, 1); fltUp(u, K, P); K.push([0.62, 'crA', 0.16], [go - 0.14, 'crW', Math.max(0.1, go - 0.8), 'lin'], [go - 0.02, 'crB', 0.1, 'in'], [go + 0.09, 'lpA', 0.1, 'out'], [go + 0.32, 'lpB', 0.2], [T - 0.1, 'lpD', 0.2, 'lin'], [T, 'flA', 0.07, 'in'], [T + 0.12, 'flB', 0.1, 'out']);
  P.push([go - 0.02, u.x - 40, 0, 'lin'], [T - 0.2, g.x + 24, gy, null, 104, 62], [T, g.x + 9, gy, 'in', 9]); sfkSet(F, a, K, [sfkB(a, T, g, { wt: 11, str: 1.35, big: true, fltL: true })], { P, fl: [[0, 1]], go, wr: [0.62, go - 0.14], home: fltHome });
}
function fltSkipPlan(F, a) {
  const u = a.actor, W = foeWild(F.living('hero'), 3, F.rng), w = jgBeat(F, a, FLT_SKIP3), K = [], P = [], go = 0.92, T1 = go + 0.42, T2 = T1 + 0.46, T3 = T2 + w + 0.12; fltUp(u, K, P); K.push([0.64, 'skA', 0.18], [go - 0.04, 'skB', 0.2], [go + 0.06, 'skC', 0.08, 'in'], [T1 - 0.04, 'skC', 0], [T1, 'skD', 0.04], [T1 + 0.1, 'skC', 0.08], [T2 - 0.04, 'skC', 0], [T2, 'skD', 0.04], [T2 + 0.12, 'skC', 0.1], [T3 - 0.12, 'skC', 0], [T3, 'flA', 0.09, 'in'], [T3 + 0.12, 'flB', 0.1, 'out']);
  const y = i => sfkGy(a, W[i], 1), z3 = 60 + 128 * w; P.push([go, u.x - 34, 0, null], [T1, W[0].x + 12, y(0), 'lin', 14, 16], [T2, W[1].x + 10, y(1), 'lin', 14, 44], [T3, W[2].x + 8, y(2), 'lin', 10, z3]);
  sfkSet(F, a, K, [sfkB(a, T1, W[0], { wt: 6, str: 0.6, fltK: 0 }), sfkB(a, T2, W[1], { wt: 6, str: 0.6, fltK: 1 }), sfkB(a, T3, W[2], { wt: 8, str: 0.8, fltK: 2, fltL: true, big: true })], { P, fl: [[0, 1]], go, spin: [go, T3 - 0.1], home: fltHome });
}
function fltMudPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, FLT_PUFF), K = [], P = [], go = 1.18 + w, T = go + 0.26, X = Math.max(sfkRow(F).x1 + 86, g.x + 104), gy = sfkGy(a, g, 1); fltUp(u, K, P); K.push([0.72, 'muA', 0.2], [1.0, 'muB', 0.24], [go - 0.07, 'muC', Math.max(0.1, go - 1.1), 'lin'], [go, 'muD', 0.06, 'in'], [go + 0.3, 'muD', 0], [go + 0.5, 'muE', 0.16, 'out']); P.push([0.86, X, gy, 'lin', 0, 14], [go - 0.02, X + 5, gy, 'lin'], [go + 0.3, X + 22, gy, 'out']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 5, str: 0.8, fltM: true, el: 'water' })], { P, fl: [[0, 1]], go, home: { at: 0.4, dur: 0.6, hop: 40, back: true } });
}
function fltFinPlan(F, a) {
  const u = a.actor, [A, B] = jgWho(F, a, 2), g = jgBeat(F, a, FLT_SLAP), K = [], P = [], T1 = 1.62, T2 = T1 + g[0], T3 = T2 + g[1] + (A !== B ? 0.12 : 0), T4 = T3 + g[2], ya = sfkGy(a, A, 1), yb = sfkGy(a, B, 1); fltUp(u, K, P);
  K.push([0.7, 'fnA', 0.2, 'out'], [0.86, 'fnA', 0], [0.96, 'fnW', 0.1], [1.08, 'fnA', 0.1], [1.2, 'fnW', 0.1], [T1 - 0.12, 'slA', 0.18], [T1, 'slB', 0.07, 'in'], [T2 - 0.1, 'slC', 0.12], [T2, 'slD', 0.07, 'in'], [T2 + 0.24, 'fnA', 0.14], [T3 - 0.12, 'slA', 0.18], [T3, 'slB', 0.07, 'in'], [T4 - 0.1, 'slE', 0.12], [T4, 'slF', 0.07, 'in'], [T4 + 0.12, 'slG', 0.1, 'out']);
  P.push([1.36, A.x + 36, ya, 'step'], [T1, A.x + 27, ya, 'in'], [T2, A.x + 24, ya], [T3 - 0.14, B.x + 34, yb, 'lin', 0, A !== B ? 20 : 6], [T3, B.x + 27, yb, 'in'], [T4, B.x + 23, yb]);
  sfkSet(F, a, K, [sfkB(a, T1, A, { wt: 5, str: 0.42, fltS: 0 }), sfkB(a, T2, A, { wt: 5, str: 0.42, fltS: 1 }), sfkB(a, T3, B, { wt: 5, str: 0.42, fltS: 0 }), sfkB(a, T4, B, { wt: 8, str: 0.75, fltS: 2, big: true })], { P, fl: [[0, 1]], fin: 0.62, home: fltHome });
}
// at each other: it goes over there, up they both get, and it's slaps till somebody's had enough (nobody ever says who)
function fltSpatPlan(F, a) {
  const u = a.actor, m = fltMate(F, u); if (!m) { a.fltNo = true; return; } const d = m.x > u.x ? 1 : -1, X = m.x - d * 58, gy = m.y - u.y + 1, K = [], P = []; fltUp(u, K, P); a.fltWith = m; u.fltOut = m.fltOut = true; u.mem.spat = m.mem.spat = true; F.fltSpat = { a: u, b: m, t0: a.t0, d };
  K.push([0.7, 'fnA', 0.18, 'out'], [0.86, 'fnW', 0.1], [1.0, 'fnA', 0.1], [1.2, 'slA', 0.14], [1.28, 'slB', 0.06, 'in'], [1.46, 'slC', 0.12], [1.52, 'slD', 0.06, 'in'], [1.66, 'slA', 0.12], [1.72, 'slB', 0.06, 'in'], [1.86, 'slE', 0.1], [1.94, 'slF', 0.07, 'in'], [2.06, 'slG', 0.1, 'out'], [2.5, 'fnW', 0.2], [2.66, 'fnA', 0.12], [2.78, 'bnA', 0.12], [3.3, 'bnA', 0], [3.5, 'sitA', 0.2]);
  P.push([0.9, X, gy, null, 0, 18], [1.94, X, gy], [2.1, X - d * 14, gy, 'out'], [2.74, X - d * 14, gy], [3.36, u.x, 0, null, 0, 34]); a.sf = { P, K, fl: [[0, 1], [0.44, d < 0 ? 1 : 0], [2.78, d < 0 ? 0 : 1], [3.36, 1]], spat: true }; jgLead(a, K);
}
const FLT_ROW = { spread: 'row', mix: true, wild: true }, fltOneB = [{ at: 1.8, input: 'guard', wt: 8, str: 1, big: true, keys: [] }], FLT_TAIL = [[0.34, 'flB', 0], [0.5, 'bnA', 0.14, 'out'], [0.84, 'dvA', 0.26], [0.96, 'dvB', 0.1, 'in'], [1.3, 'idle', 0.3, 'out']];
Object.assign(MOVES, {
  fltFlop: { name: 'Belly Flop', who: 'flatfoot', ranged: true, delay: 1, prep: fltFlopPlan, lead: [], blows: fltOneB, tail: FLT_TAIL, end: 1.32 },
  fltSkip: Object.assign({ name: 'Skip', who: 'flatfoot', ranged: true, delay: 1.1, prep: fltSkipPlan, lead: [], blows: fltOneB, tail: FLT_TAIL, end: 1.32 }, FLT_ROW),
  fltMud: { name: 'Mud in Your Eye', who: 'flatfoot', ranged: true, delay: 0.9, prep: fltMudPlan, lead: [], blows: fltOneB, tail: [[0.24, 'muE', 0], [0.52, 'bnA', 0.2, 'out'], [0.9, 'dvA', 0.26], [1.0, 'dvB', 0.1, 'in'], [1.34, 'idle', 0.3, 'out']], end: 1.36 },
  fltFin: Object.assign({ name: 'Fin Fight', who: 'flatfoot', ranged: true, delay: 1, prep: fltFinPlan, lead: [], blows: fltOneB, tail: [[0.24, 'slG', 0], [0.5, 'bnA', 0.2, 'out'], [0.84, 'dvA', 0.26], [0.96, 'dvB', 0.1, 'in'], [1.3, 'idle', 0.3, 'out']], end: 1.32 }, FLT_ROW),
  fltSpat: { name: 'Fin Fight', who: 'flatfoot', ranged: true, delay: 0.7, bare: true, prep: fltSpatPlan, lead: [], blows: [], tail: [], end: 3.6 },
});
KITS.flatfoot = { name: 'Flatfoot', art: 'flatfoot', hp: 1180, stats: { str: 60, mag: 40, def: 18, res: 18, spd: 31, eva: 0 }, stagger: 34, weak: ['storm'], resist: ['water'], pickY: 22,
  moves: ['fltFlop', 'fltSkip', 'fltMud', 'fltFin', 'fltSpat'],
  ai: (F, u) => { if (!u.mem.spat && fltMate(F, u) && !fltMate(F, u).mem.spat) return sfkSay(u, 'fltSpat'); if (!u.mem.n) return sfkSay(u, F.rng() < 0.6 ? 'fltFlop' : 'fltFin'); return sfkPick(F, u, [['fltFlop', 1.2], ['fltSkip', 1.1], ['fltMud', F.living('hero').some(h => h.fltMud) ? 0.2 : 0.8], ['fltFin', 1]]); } };
{
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { if (fltIs(actor)) { actor.fltBk = false; if (id !== 'fltSpat') actor.fltOut = false; } return fs0.apply(this, arguments); };
  // mud in the eyes: the next press that one makes, attacking or blocking, has to be closer
  const pk0 = pressK; pressK = function (F, a, b) { const k = pk0.apply(this, arguments), h = a.actor.side === 'hero' ? a.actor : b.tgt || a.target; return h && h.fltMud ? k * FLT_MUDK : k; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, his = fltIs(u) && b.grade && !b.fltSeen, h = u.side === 'hero' ? u : b.tgt || a.target; if (his) b.fltSeen = true; const had = h && h.fltMud && b.grade && b.input; const r = fr0.apply(this, arguments);
    if (had) { h.fltMud = false; fightEmit(F, 'fltWipe', { unit: h }); }
    if (his && b.def.fltM && b.grade !== 'clean' && h && !h.down) { h.fltMud = true; fightEmit(F, 'fltMud', { unit: h, from: u }); }
    if (his && b.def.fltL && b.grade === 'clean' && b.key !== 'dodge' && !u.down) { u.fltBk = true; a.sf.home = { at: 0.06, dur: 0.7, hop: 74, back: true }; a.sf.toX = -40; a.move = Object.assign({}, a.move, { tail: [[0.06, 'flB', 0], [0.2, 'tmA', 0.12, 'out'], [0.72, 'tmA', 0], [0.78, 'bkS', 0.06, 'in'], [0.92, 'bkU', 0.12, 'out'], [1.06, 'bk', 0.12]], end: 1.1 }); fightEmit(F, 'fltBack', { unit: u }); }
    return r;
  };
  sfkFights('flatfoot', 'Flatfoot', { x: 452 }); FIGHTS.flatfootTwo = Object.assign({}, FIGHTS.flatfootAct, { name: 'Two Flatfoots', enemies: [{ kind: 'flatfoot', x: 430, y: FIGHT_Y - 20 }, { kind: 'flatfoot', x: 494, y: FIGHT_Y + 16 }] });
  SFK_DMG.push((F, u) => (!fltIs(u) ? 1 : u.fltBk ? 1.5 : u.fltOut || (F.act && F.act.actor === u && !F.act.done) ? 1 : 0.5)); SFK_STAT.push((F, u, add) => { if (u.fltMud) add('fltEye'); if (fltIs(u)) add(u.fltBk ? 'fltBack' : u.fltOut ? 'fltOut' : 'fltPud'); }); SFK_AUTO.push((F, u, id, m, t) => (fltIs(t) ? (t.fltBk ? 34 : t.fltOut ? 8 : -10) : 0));
  sfkGloss([
    { id: 'fltPud', name: 'In Its Puddle', icon: 'fltPud', short: 'It is under the mud. Hits on it do half damage.', full: 'Between its turns the Flatfoot hides in its puddle, and hits on it do half damage. If you block one of its leaps clean, it lands on its back outside the puddle.' },
    { id: 'fltBack', name: 'On Its Back', icon: 'fltBack', short: 'It cannot get up. Hits on it do half as much again until its next turn.', full: 'You blocked its leap clean and it landed on its back, out of its puddle. Hits on it do 50% more damage until its next turn.' },
    { id: 'fltOut', name: 'Out of Its Puddle', icon: 'fltOut', short: 'It is busy with the other one. Hits on it do full damage.', full: 'It came out to fight the other Flatfoot, so it is not in its puddle. Hits on it do full damage until its next turn.' },
    { id: 'fltEye', name: 'Mud in Your Eye', icon: 'fltEye', short: 'The next press is harder to time, because the window is smaller.', full: 'This fighter has mud in their eyes. The window for the next press they make, to attack or to block, is 30% smaller. Then they wipe it off.' },
  ]);
}

// (the tools read these files by name: three of the eight come before this one there, and leave what needs these parts waiting here)
if (typeof globalThis !== 'undefined' && globalThis.SFK_WAIT) { for (const f of globalThis.SFK_WAIT) f(); globalThis.SFK_WAIT = null; }
