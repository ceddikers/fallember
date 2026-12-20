'use strict';
// THE MASTER, plan 64 (docs/plan/64-the-master-three-stances.md): one old man, one wooden sword, three stances. This file is the
// fight itself: his rule (Guard), the three ways to meet his sword (Block, Answer, Clash), his moves, Come Here, One Lesson and
// what the auto-battle knows about him. His body and poses: js/foes/master.js. His effects, sounds and words: master64-fx.js.
// (It replaces plan 53's fight: master-moves.js, master-young-moves.js and their effects files are no longer loaded by the game.)
//
// GUARD (plan 64 section 2). A second bar under his health. While it stands he turns the party's attacks aside with the flat of
// the sword: they land for M64.TURN of what they would. It is worn down by how the party DEFENDS: a clean block, a won clash, an
// answer. A badly blocked blow gives him some back. Empty, his stance breaks: the sword knocked wide, a step back, and until his
// next turn everything lands in full and a little more (M64.OPEN). Then he sets his feet and it is full again.
//   (Built on the engine's own break: u.broken, no lost turn, so he is open for one round. The stagger gauge is off: stagger 0.)
// ANSWER. After a perfect block of one of his cuts, the fighter's weapon flashes; Space again inside a short window (M64.ANS)
// and they cut straight back: a small free hit, and more Guard off.
// CLASH. Some cuts lock with the fighter's weapon (b.def.clash). A ring closes on the lock; press as it meets. Won (clean or
// good): he is shoved back, a lot of Guard. Lost: the fighter is thrown back and takes the cut.
// THE FLAME (High). Every cut lands twice: the wood, then the fire along the same line (b.def.fire), each its own press.
//
// STANCES (by his health): Low to 65% (Rising Cut, Three Doors, Down the Row, Come Here), First Cut; Hip to 35% (Crossing,
// Two Draws, Lock, Come Here), Long Draw; High to 10% (Falling Cut, Ash Row, Kindling, Come Here); One Lesson, and it is over.

const M64 = {
  GUARD: 100,
  TURN: 0.4,          // (balance, 2026-12-17: was 0.34) what the party's attacks land for while his Guard stands
  OPEN: 1.25,          // and while it is broken (the engine's BREAK_MULT is taken out first)
  // Guard worn off (or given back, under 0) by each way of meeting his sword
  WEAR: { clean: 9, good: 3, bad: -5, answer: 8, clash: 24, clashGood: 13, clashLost: -8, kindle: -30 },
  ANS: { from: 0.08, to: 0.42, k: 0.42, min: 0.1 },          // the answer's window after the block, its strength, the least window worth opening
  KINDLE_HITS: 4,
  HIP: 0.65, HIGH: 0.35, END: 0.1,
};
const m64Bad = g => !g || g === 'miss' || g === 'wrong';
const m64R2 = x => Math.round(x * 100) / 100;
// his memory of the fight, made the first time anything asks
function m64M(u) {
  const M = u.mem || (u.mem = {});
  if (!M.m64) Object.assign(M, { m64: true, guard: M64.GUARD, stance: M64.start || 'low', inSt: 0, turnN: 0, called: {}, callSet: [], last: null, kindle: null, kindleAt: -9, gaps: [], breaks: 0, big: M64.start === 'high' });
    if (!M.stSet) { M.stSet = true; u.stance = 'm64' + M.stance[0].toUpperCase() + M.stance.slice(1); }
  return M;
}
const m64Of = F => F && F.units.find(q => q.side === 'enemy' && q.kind === 'master' && !q.down);
const m64Name = h => (h.kind === 'hero' ? KITS.hero.name : h.name);

// ---------------------------------------------------------------- Guard
function m64Wear(F, u, n, why, by) {
  const M = m64M(u); if (u.broken || u.down) return;
  M.guard = clamp(M.guard - n, 0, M64.GUARD);
  fightEmit(F, 'm64Guard', { unit: u, n, why, by });
  if (M.guard <= 0) m64Break(F, u, why, by);
}
// the break: the sword knocked wide, a step back; open until his next turn. A move of his under way ends here (a.cut: its
// cutTail is the step back)
function m64Break(F, u, why, by) {
  const M = m64M(u); M.guard = 0; M.breaks++; M.kindle = null;
  u.broken = true; u.stance = 'm64Open';
  const a = F.act; if (a && a.actor === u && !a.done) a.cut = true;
  fightEmit(F, 'm64Break', { unit: u, why, by });
}
// while his Guard stands, a blow of the party's (a move's: counters and answers are their own) lands for a third; broken, for a
// little more than full. The menu's forecast and the auto-battle read the same numbers, through this.
if (typeof fightDamage === 'function' && !fightDamage.m64) {
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (d && d.m64Zero) return 0;          // (One Lesson's keys: a press, no blow)
    const r = fd0(from, to, d, m, mul, K);
    if (!to || to.kind !== 'master' || !from || from.side !== 'hero' || !m || !KITS.master || !KITS.master.m64) return r;
    const M = m64M(to);
    return Math.max(1, Math.round(r * (to.broken ? M64.OPEN / BREAK_MULT : M.guard > 0 ? M64.TURN : 1)));
  };
  fightDamage.m64 = true;
}
// Kindling: the party's blows that land on him before his next turn are counted; the fourth puts the flame out
if (typeof fightResolve === 'function' && !fightResolve.m64) {
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0(F, a, b);
    if (a.actor.side === 'hero') {
      const u = b.struckU || a.target, M = u && u.kind === 'master' && u.mem && u.mem.m64 ? u.mem : null;
      if (M && M.kindle && !M.kindle.out && b.dmg > 0 && !u.broken && !u.down) {
        M.kindle.hits++;
        fightEmit(F, 'm64KindleHit', { unit: u, n: M.kindle.hits });
        if (M.kindle.hits >= M64.KINDLE_HITS) { M.kindle.out = true; fightEmit(F, 'm64Snuff', { unit: u, by: a.actor }); m64Break(F, u, 'snuff', a.actor); }
      }
    }
    return r;
  };
  fightResolve.m64 = true;
}
// One Lesson's cuts land as well as the key for that fighter went
if (typeof fightAutoGrade === 'function' && !fightAutoGrade.m64) {
  const g0 = fightAutoGrade;
  fightAutoGrade = function (a, b) { if (b.def && b.def.m64Cut != null && a.m64Keys) return a.m64Keys[b.def.m64Cut] || 'miss'; return g0(a, b); };
  fightAutoGrade.m64 = true;
}

// ---------------------------------------------------------------- Answer
// A press of Space inside the window after a perfect block is taken here, before the engine sees it (it would be too early for
// his next cut anyway: the window shuts before that cut's own presses open)
if (typeof fightPress === 'function' && !fightPress.m64) {
  const fp0 = fightPress;
  fightPress = function (F, p) {
    const a = F.act, A = a && a.m64Ans;
    if (A && !A.done && p.key === 'act' && F.phase === 'act' && !F.over && p.t >= A.t0 && p.t <= A.t1) { A.done = true; m64Answer(F, a, A, p.t); return; }
    return fp0(F, p);
  };
  fightPress.m64 = true;
}
function m64Answer(F, a, A, t) {
  const T = A.T, u = a.actor; if (!T || T.down || !F.units.includes(T) || u.down) return;
  const HK = KITS[T.kind], d = HK.counterMag ? { mag: M64.ANS.k * 2, m64Free: true } : { str: M64.ANS.k * 2, m64Free: true };
  const dmg = fightDamage(T, u, d, null, fightSpread(F), F.K);
  fightHurt(F, u, dmg); F.stats.dealt += dmg;
  fightEmit(F, 'm64Ans', { unit: T, foe: u, dmg, at: t, blow: A.b });
  m64Wear(F, u, M64.WEAR.answer, 'answer', T);
}

// ---------------------------------------------------------------- what each of his blows leaves behind
function m64OnLand(F, a, b, o) {
  const u = a.actor, M = m64M(u), T = b.tgt || a.target, D = b.def; if (!T) return;
  if (a.m64Keys && D.m64Key != null) { a.m64Keys[D.m64Key] = o.g; return; }          // One Lesson: the keys
  if (D.m64Cut != null) return;
  const dodged = b.key === 'dodge' && o.inTime;
  if (a.m64ch) a.m64ch.push(o.g === 'clean' && !dodged);          // Come Here: every press of it, clean or not
  if (dodged) return;
  if (D.clash) {
    const won = o.g === 'clean' || o.g === 'good';
    fightEmit(F, 'm64Clash', { unit: u, tgt: T, won, g: o.g, blow: b, cross: !!D.cross, lock: !!D.lock });
    if (won && D.cross && !u.down) {          // Crossing won: the cut opens on him
      const HK = KITS[T.kind], dmg = fightDamage(T, u, HK.counterMag ? { mag: 1.1, m64Free: true } : { str: 1.1, m64Free: true }, null, fightSpread(F), F.K);
      fightHurt(F, u, dmg); F.stats.dealt += dmg; fightEmit(F, 'm64Opens', { unit: u, by: T, dmg });
    }
    if (!won && D.lock) {          // Lock lost: thrown into the one behind
      const B = F.living('hero').filter(q => q !== T && q.x < T.x).sort((p, q) => q.x - p.x || p.id - q.id)[0];
      if (B) { const n = Math.min(B.hp - 1, Math.max(1, Math.round(b.full * 0.3))); if (n > 0) { fightHurt(F, B, n); F.stats.taken += n; } fightEmit(F, 'm64Bump', { unit: B, from: T, dmg: Math.max(0, n) }); }
    }
    m64Wear(F, u, o.g === 'clean' ? M64.WEAR.clash : o.g === 'good' ? M64.WEAR.clashGood : M64.WEAR.clashLost, won ? 'clash' : 'clashLost', T);
    return;
  }
  if (o.g === 'clean' && b.key === 'act') {
    m64Wear(F, u, M64.WEAR.clean, 'block', T);
    // the answer: its window, unless the next cut comes too soon for one (or the block broke him: then it's all open anyway)
    const nb = a.blows[b.i + 1], t1 = Math.min(b.L + M64.ANS.to, nb ? nb.open - 0.02 : Infinity), t0 = b.L + M64.ANS.from;
    if (!u.broken && !u.down && !T.down && t1 - t0 >= M64.ANS.min && !D.noAns) { a.m64Ans = { b, T, t0, t1, done: false }; fightEmit(F, 'm64AnsOpen', { unit: T, foe: u, t0, t1 }); }
  } else if (o.g === 'good') m64Wear(F, u, M64.WEAR.good, 'block', T);
  else if (m64Bad(o.g)) m64Wear(F, u, M64.WEAR.bad, 'bad', T);
}

// ---------------------------------------------------------------- moves
const m64B = (at, keys, o) => Object.assign({ at, input: 'guard', wt: 7, str: 1, wind: 0, body: true, sfx: 'm64Wood', keys }, o);
// his walk in each stance: n steps, one foot then the other, from a0 to a1 of the way to the one he goes for, between t0 and t1.
// One steady pace over the ground, starting from still and coming to rest (it used to ease out on every step, so he
// lurched: stop, go, stop). The poses are made here (m64LowA_35 and so on).
function m64Walk(t0, t1, a0, a1, n, st) {
  const K = [];
  for (let i = 1; i <= n; i++) {
    const adv = Math.round(100 * (a0 + (a1 - a0) * i / n)), base = 'm64' + st + (i & 1 ? 'A' : 'B'), id = base + '_' + adv;
    if (typeof MASTER_POSES !== 'undefined' && !MASTER_POSES[id]) MASTER_POSES[id] = Object.assign({}, MASTER_POSES[base], { adv: adv / 100 });
    K.push([m64R2(t0 + (t1 - t0) * i / n), id, m64R2((t1 - t0) / n), n === 1 ? 'out' : i === 1 ? 'walk0' : i === n ? 'walkN' : 'walk']);          // (one pace over the ground: master.js _blend)
  }
  return K;
}
const m64In = (st, t1, n = 6, a1 = 1) => m64Walk(0.42, t1, 0, a1, n, st);
const m64Home = (st, t, n = 6, a0 = 1) => [...m64Walk(t, t + 1.5, a0, 0, n, st), [m64R2(t + 1.72), 'm64' + st, 0.22, 'out']];
// cut shapes, keys relative to the landing (each one its own tip path)
// A cut, five drawings (the user's rule for every swing, 2026-12-13; the timing from Ash's rework, 2026-12-16): gathered
// (reached at g, over gIn), held; the top 0.13 s before contact; the blade in them at the landing (0.13 s to get there,
// never 0.04); through 0.085 s after; spent at s. The top and through poses are made from the two drawn ones (master.js).
function m64Cut(gather, contact, spent, o = {}) {
  let [top, thr] = typeof m64CutPoses === 'function' ? m64CutPoses(gather, contact) : [contact + '_top', contact + '_thr']; if (o.thr) thr = o.thr;          // (o.thr: a through pose of its own)
   const          // (the checks load the moves without his body)
    g = o.g == null ? -0.45 : o.g, gIn = o.gIn == null ? 0.3 : o.gIn, sp = o.s == null ? 0.3 : o.s, K = [];
  if (o.pre) K.push(...o.pre);
  K.push([g, gather, gIn, o.gE || 'out']);
  // (2026-12-18) he doesn't freeze in the gathered pose: from getting there to the cut he keeps sinking into it, slowly
  // (a hold that still moves). The sunk pose is made from the gathered one (m64Sink).
  if (g < -0.27) K.push([-0.26, g < -0.33 ? m64Sink(gather) : gather, g < -0.33 ? m64R2(-0.26 - g) : 0.01, 'lin']);
  K.push([-0.13, top, 0.13, 'out'], [0, contact, 0.13, 'in'], [0.085, thr, 0.085, 'out'], [sp, spent, Math.floor((sp - 0.085) * 1000) / 1000, 'out']);
  if (o.post) K.push(...o.post);
  return K;
}
// Three Doors, smoothed (2026-12-18): each cut used to go through and then snap back to its contact drawing, and he froze
// between the high cut and the low one. Now every cut stays where it went through to; the high cut's blade drops and
// scoops into the low one without stopping (m64TdDrop); and the sword is drawn back for the thrust slowly, in one pull.
if (typeof MASTER_POSES !== 'undefined' && typeof m64CutPoses === 'function') {
  const P = MASTER_POSES, T = P[m64CutPoses('m64TdUp', 'm64TdHigh')[1]], L = P.m64TdLow, D = {};
  for (const k in L) D[k] = typeof L[k] === 'number' && typeof T[k] === 'number' ? T[k] + (L[k] - T[k]) * 0.55 : L[k];
  // (the hands come in to his hip and the weight back, the point still low in front, so the low cut has somewhere to go from)
  Object.assign(D, { rHf: 3.6, rHs: 2.6, rEf: 1.2, rEs: 5.2, rHu: 14.6, rEu: 15.6, pa: -1.2, lean: 1, hx: -1, drop: 3, dip: 2, adv: 1 }); P.m64TdDrop = m64Lift(D);
}
function m64Sink(n) {
  const P = typeof MASTER_POSES !== 'undefined' ? MASTER_POSES : null, id = n + '_sk'; if (!P || !P[n]) return n;
  if (!P[id]) { const p = P[n]; P[id] = Object.assign({}, p, { dip: (p.dip || 0) + 1, drop: (p.drop || 0) + 1, lean: (p.lean || 0) + (p.lean < 0 ? -1.5 : 1.5), hx: (p.hx || 0) + (p.hx < 0 ? -1 : 0.5), rHu: p.rHu + (p.rHu > 22 ? 0.8 : -0.6), lHu: p.lHu + (p.lHu > 22 ? 0.8 : -0.6) }); if (typeof m64Lift === 'function') m64Lift(P[id]); }
  return id;
}
const M64K = {
  rise: m64Cut('m64RcLoad', 'm64RcHit', 'm64RcHold', { g: -0.5, gIn: 0.3, thr: 'm64RcCut' }),
  high: m64Cut('m64TdUp', 'm64TdHigh', 'm64TdHigh_thr', { g: -0.38, gIn: 0.32, s: 0.1 }),
  low: m64Cut('m64TdDrop', 'm64TdLow', 'm64TdLow_thr', { g: -0.26, gIn: 0.23, gE: 'io', s: 0.2 }),
  highQ: m64Cut('m64TdUp', 'm64TdHigh', 'm64TdHigh_thr', { g: -0.34, gIn: 0.2, s: 0.1 }), lowQ: m64Cut('m64TdDrop', 'm64TdLow', 'm64TdLow_thr', { g: -0.3, gIn: 0.12, s: 0.2 }),          // (Come Here's, on a fighter's beat)          // (cut high, then drop the blade to cut low: from where the high cut left it, never round behind him, 2026-12-18)
  mid: m64Cut('m64TdMidB', 'm64TdMid', 'm64TdMid_thr', { g: -0.46, gIn: 0.62, gE: 'io' }),
  pass: m64Cut('m64DrTrail', 'm64DrCut', 'm64DrPast', { g: -0.42, gIn: 0.3, s: 0.24 }),
  draw: m64Cut('m64HipF', 'm64HdCut', 'm64HdFol', { g: -0.3, gIn: 0.14, s: 0.2 }),
  back: m64Cut('m64HdFol', 'm64HbCut', 'm64HbFol', { g: -0.3, gIn: 0.1, s: 0.2 }),
  fall: m64Cut('m64FaUp', 'm64FaCut', 'm64FaHold', { g: -0.42, gIn: 0.3 }),
  fallQ: m64Cut('m64FaUp', 'm64FaCut', 'm64FaHold', { g: -0.32, gIn: 0.2, s: 0.18 }),
  flame: [[0, 'm64FaHold', 0.1]],          // (the fire catching up: his body stays where the cut left it)
};
const M64_FIRE = { el: 'fire', fire: true, str: 0.45, mag: 0.55, wt: 5, sfx: 'm64Flame', inflict: { id: 'burn', n: 2 }, noAns: true };
// a plan that lays the blows down where the move says (at: times from its start; whom: 'row' each in turn, or the one he picked)
function m64Lay(F, a, list) {
  a.blows = list.map((o, i) => ({ def: o.def, i, L: a.t0 + o.at, input: o.def.input, tgt: o.tgt || a.target, grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null }));
  a.target = a.blows[0] ? a.blows[0].tgt : a.target;
  m64Trim(a.blows);
  if (new Set(a.blows.map(b => b.tgt)).size > 1 && !a.move.ranged && !a.move.planted) a.multi = true;
}
// A blow's keys must end before the next blow's begin (the game plays keys in the order given: one set in the middle of
// another's made the pose jump back). What would overlap is dropped from the earlier blow, never its contact key.
function m64Trim(bl) {
  for (let i = 0; i + 1 < bl.length; i++) {
    const b = bl[i], n = bl[i + 1], nk = n.def.keys; if (!nk || !nk.length) continue;
    const lim = n.L + nk[0][0] - 0.01, ks = b.def.keys.filter(k => k[0] <= 0 || b.L + k[0] <= lim);
    if (ks.length !== b.def.keys.length) b.def = Object.assign({}, b.def, { keys: ks });
  }
}
const m64Row = (F, a) => foeRow(F, F.living('hero'), a);
// the row in a random order after the one he picked (m.mix, as the engine does it)
function m64Mixed(F, a) {
  const row = m64Row(F, a), sr = makeRng((Math.imul(F.seed, 2246822519) ^ Math.imul(F.n + 7, 3266489917)) >>> 0);
  for (let i = row.length - 1; i > 1; i--) { const j = 1 + Math.floor(sr() * i); [row[i], row[j]] = [row[j], row[i]]; }
  return row;
}

// ---- LOW
// Rising Cut: he walks to one of them, stops a step short, and the point comes up off the boards. One press.
const M64_LOW_IN = [[0, 'm64Low', 0], ...m64In('Low', 2.1)];
Object.assign(MOVES, {
  m64Rise: {
    name: 'Rising Cut', who: 'master', reach: 43, delay: 1.0, banner: false,
    lead: [...M64_LOW_IN, [2.3, 'm64LowF', 0.2, 'out']],
    blows: [m64B(3.1, M64K.rise, { wt: 8, str: 1.2, cut: 'rise' })],
    tail: [[0.6, 'm64RcHold', 0.2], [1.0, 'm64LowF', 0.36, 'out'], ...m64Home('Low', 1.1)], end: 2.9,
  },
  // Three Doors: high, low, a pause that is too long, then the middle
  m64Doors: {
    name: 'Three Doors', who: 'master', reach: 39, delay: 1.0,
    lead: [...M64_LOW_IN, [2.24, 'm64LowF', 0.14, 'out']],
    blows: [m64B(2.95, M64K.high, { wt: 6, str: 0.75, cut: 'high' }), m64B(3.6, M64K.low, { wt: 6, str: 0.75, cut: 'low' }), m64B(4.9, M64K.mid, { wt: 8, str: 1.0, cut: 'mid', sfx: 'm64Thrust' })],
    tail: [[0.6, 'm64TdMid_thr', 0.2], [1.1, 'm64LowF', 0.5], ...m64Home('Low', 1.1)], end: 2.9,
  },
  // Down the Row: one unbroken walk through the row, a cut at each of them as he passes, in any order (the path: master64-fx.js)
  m64Row: {
    name: 'Down the Row', who: 'master', reach: 31, delay: 1.0, spread: 'row', mix: true, walks: true, ranged: true, m64Path: 'row',
    plan(F, a) { const row = m64Mixed(F, a), D = a.move.blows[0]; m64Lay(F, a, row.map((h, i) => ({ def: D, at: 2.3 + i * 0.85, tgt: h }))); },
    lead: [[0, 'm64Low', 0], [0.36, 'm64DrTrail', 0.3, 'out'], ...m64Walk(0.7, 1.46, 0, 0, 3, 'Low'), [1.58, 'm64DrTrail', 0.12, 'out']],
    blows: [m64B(2.3, [...M64K.pass, [0.42, 'm64DrTrail', 0.18, 'out']], { wt: 6, str: 0.95, cut: 'pass' })],
    tail: [[0.4, 'm64DrPast', 0.2], [0.8, 'm64Low', 0.3, 'out'], ...m64Walk(0.9, 2.3, 0, 0, 6, 'Low'), [2.5, 'm64Low', 0.2, 'out']], end: 2.6,
  },
  // First Cut (65%): the school's first cut. Both hands up by the shoulder; a long step and one cut across the whole row; the
  // line hangs, then opens on each of them in turn. His young self makes the cut a few frames ahead of him (master64-fx.js).
  m64First: {
    name: 'First Cut', who: 'master', reach: 39, delay: 1.3, spread: 'row', mix: true, planted: true, banner: true, signature: true, flash: true, cutAt: 2.4,
    plan(F, a) { const row = m64Mixed(F, a), D = a.move.blows[0]; m64Lay(F, a, row.map((h, i) => ({ def: D, at: 3.3 + i * 0.55, tgt: h }))); },
    lead: [[0, 'm64Low', 0], [0.5, 'm64Low', 0.4], [1.5, 'm64FcSet', 0.8, 'out'], [2.26, 'm64FcSet', 0.3], [2.4, 'm64FcCut', 0.12, 'in'], [2.7, 'm64FcHold', 0.26, 'out']],
    blows: [m64B(3.3, [[0, 'm64FcHold', 0.1]], { wt: 9, str: 1.2, cut: 'first', sfx: 'm64Open' })],
    tail: [[0.7, 'm64FcHold', 0.4], [1.3, 'm64LowF', 0.5, 'out'], ...m64Home('Low', 1.4)], end: 3.2,
  },
});

// ---- HIP (a glint runs up the wood before every cut: master64-fx.js)
const M64_HIP_IN = [[0, 'm64Hip', 0], [0.4, 'm64Hip', 0.3], ...m64Walk(1.0, 2.1, 0, 1, 4, 'Hip')];
Object.assign(MOVES, {
  // Crossing: he and one of them run at each other and pass. Both stop, backs to each other. A beat. A clash decides who the
  // (2026-12-18: the clash is counted in: a low beat as the ring shows, a second halfway, press on the third. With the ring
  // alone the test bot got it clean 1 time in 11.)
  // cut opens on. (Both run on their own paths: master64-fx.js; the engine has one blow, the clash.)
  m64Cross: {
    name: 'Crossing', who: 'master', reach: 39, delay: 1.0, ranged: true, m64Path: 'cross', runAt: 1.5, passAt: 1.85, stopAt: 2.2,
    lead: [[0, 'm64Hip', 0], [0.5, 'm64Hip', 0.4], [1.3, 'm64LdStill', 0.2, 'out'], [1.5, 'm64HrunA', 0.08, 'out'], [1.62, 'm64HrunB', 0.1], [1.74, 'm64HrunA', 0.1], [1.85, 'm64LdOut', 0.06, 'in'], [2.2, 'm64LdOut', 0.3, 'out']],
    blows: [m64B(3.3, [[-0.8, m64Sink('m64LdOut'), 0.3, 'lin'], [0, 'm64LdRise', 0.74, 'io']], { wt: 9, str: 1.25, cut: 'cross', clash: true, cross: true, sfx: 'm64Open', lockAt: -0.8 })],
    tail: [[0.5, 'm64LdRise', 0.3], [0.9, 'm64Hip', 0.4, 'out'], ...m64Walk(1.0, 2.6, 0, 0, 6, 'Hip'), [2.8, 'm64Hip', 0.2, 'out']], end: 2.9,
  },
  // Two Draws: a draw at one, the sword back at his hip, a draw the other way at a second. The gap is never the same twice.
  m64Draws: {
    name: 'Two Draws', who: 'master', reach: 39, delay: 1.0, spread: 'row', mix: true, walks: true,
    plan(F, a) {
      const row = m64Mixed(F, a), M = m64M(a.actor), D = a.move.blows;
      let gap; for (let k = 0; k < 6; k++) { gap = m64R2(0.62 + F.rng() * 0.9); if (!M.gaps.some(g => Math.abs(g - gap) < 0.14)) break; }
      M.gaps.push(gap); if (M.gaps.length > 4) M.gaps.shift();
      m64Lay(F, a, [{ def: D[0], at: 2.75, tgt: row[0] }, { def: D[1], at: 2.75 + Math.max(0.5, gap), tgt: row[1] || row[0] }]);
    },
    lead: [...M64_HIP_IN, [2.3, 'm64HipF', 0.2, 'out']],
    blows: [m64B(2.75, [...M64K.draw, [0.4, 'm64HipF', 0.2, 'out']], { wt: 7, str: 1.0, cut: 'draw', sfx: 'm64Draw' }), m64B(3.6, M64K.back, { wt: 7, str: 1.0, cut: 'back', sfx: 'm64Draw' })],
    tail: [[0.4, 'm64HbFol', 0.2], [0.8, 'm64HipF', 0.36, 'out'], ...m64Home('Hip', 0.9)], end: 2.7,
  },
  // Lock: he steps in and the weapons lock at the guards. He leans; their feet slide. Two clash rings, one after the other.
  // Lose and they're thrown into the one behind.
  m64Lock: {
    name: 'Lock', who: 'master', reach: 31, delay: 1.0,
    lead: [...M64_HIP_IN, [2.2, 'm64HdCut', 0.1, 'in'], [2.36, 'm64Lock', 0.12, 'out']],
    blows: [m64B(3.2, [[-0.8, 'm64Lock', 0.04], [-0.06, 'm64LockIn', 0.62, 'in'], [0, 'm64LockIn', 0.04]], { wt: 8, str: 1.0, cut: 'lock', clash: true, lock: true, sfx: 'm64Clash', lockAt: -0.84 }),
      m64B(4.2, [[-0.6, 'm64Lock', 0.2, 'out'], [-0.06, 'm64LockIn', 0.5, 'in'], [0, 'm64LockIn', 0.04], [0.24, 'm64HbCut', 0.13, 'in']], { wt: 9, str: 1.2, cut: 'lock', clash: true, lock: true, sfx: 'm64Clash', lockAt: -0.7 })],
    tail: [[0.5, 'm64HbFol', 0.2], [0.9, 'm64HipF', 0.36, 'out'], ...m64Home('Hip', 1.0)], end: 2.8,
  },
  // Long Draw (35%): he goes very still. One draw that crosses the stage; he's on the far side with the sword out. A white line
  // hangs where each of them stands, and they open one at a time. His young self makes the draw a few frames ahead of him.
  m64Long: {
    name: 'Long Draw', who: 'master', reach: 39, delay: 1.3, spread: 'row', mix: true, ranged: true, banner: true, signature: true, flash: true, m64Path: 'long', drawAt: 2.6,
    plan(F, a) { const row = m64Mixed(F, a), D = a.move.blows[0]; m64Lay(F, a, row.map((h, i) => ({ def: D, at: 3.7 + i * 0.6, tgt: h }))); },
    lead: [[0, 'm64Hip', 0], [0.6, 'm64LdStill', 0.9, 'out'], [2.5, 'm64LdStill', 0.3], [2.6, 'm64LdOut', 0.08, 'in'], [3.0, m64Sink('m64LdOut'), 0.36, 'lin'], [3.66, 'm64LdRise', 0.6, 'io']],
    blows: [m64B(3.7, [[0, 'm64LdRise', 0.04]], { wt: 9, str: 1.25, cut: 'long', sfx: 'm64Open' })],
    tail: [[0.8, 'm64LdRise', 0.4], [1.5, 'm64Hip', 0.7, 'out'], ...m64Walk(2.2, 4.0, 0, 0, 8, 'Hip'), [4.2, 'm64Hip', 0.2, 'out']], end: 4.3,
  },
});

// ---- HIGH (the flame: every cut lands twice, the wood and then the fire; the gap is each move's own)
const M64_HIGH_IN = [[0, 'm64High', 0], ...m64In('High', 2.0)];
Object.assign(MOVES, {
  // Falling Cut: one cut from overhead onto one of them; the flame comes down the same line half a second later
  m64Fall: {
    name: 'Falling Cut', who: 'master', reach: 39, delay: 1.0,
    lead: [...M64_HIGH_IN, [2.2, 'm64HighF', 0.2, 'out']],
    blows: [m64B(2.95, M64K.fall, { wt: 9, str: 1.15, cut: 'fall' }), m64B(3.47, M64K.flame, Object.assign({}, M64_FIRE, { cut: 'fallFire' }))],
    tail: [[0.6, 'm64FaHold', 0.3], [1.0, 'm64HighF', 0.4, 'out'], ...m64Home('High', 1.1)], end: 2.9,
  },
  // Ash Row (2026-12-18, the user: "just have him move"): he goes to each of them in turn, the nearest first, and makes
  // one flat two-handed cut at each as he gets there. Each cut leaves a line of ash hanging across them. When he has cut
  // the last, the lines catch one after the other in the same order: the fire. (His path, the lines: master64-fx.js.)
  m64Ash: {
    name: 'Ash Row', who: 'master', reach: 31, delay: 1.1, spread: 'row', walks: true, ranged: true, m64Path: 'ash',
    plan(F, a) {
      const u = a.actor, d = h => Math.hypot(h.x - u.x, (h.y - u.y) * 2), row = F.living('hero').slice().sort((p, q) => d(p) - d(q) || p.id - q.id), [W, X] = a.move.blows, n = row.length, S = 2.9, G = 0.8;
      const list = row.map((h, i) => ({ def: W, at: S + i * G, tgt: h }));
      row.forEach((h, i) => list.push({ def: X, at: S + (n - 1) * G + 0.7 + i * 0.45, tgt: h }));
      m64Lay(F, a, list);
    },
    lead: [[0, 'm64High', 0], ...m64Walk(0.6, 2.2, 0, 0, 5, 'High')],
    blows: [m64B(2.9, m64Cut('m64ArLoad', 'm64ArCut', 'm64ArFol', { g: -0.36, gIn: 0.24, s: 0.2 }), { wt: 7, str: 0.9, cut: 'ash' }), m64B(4.4, [[0, 'm64ArFol', 0.1]], Object.assign({}, M64_FIRE, { cut: 'ashFire' }))],
    tail: [[0.5, 'm64ArFol', 0.3], [0.9, 'm64High', 0.4, 'out'], ...m64Walk(1.0, 2.4, 0, 0, 6, 'High'), [2.6, 'm64High', 0.2, 'out']], end: 2.7,
  },
  // Kindling: not an attack. He holds the sword upright and the flame climbs; his Guard fills fast. Hit him four times before
  // his next turn and the flame goes out, and his Guard drops instead.
  m64Kindle: {
    name: 'Kindling', who: 'master', ranged: true, stay: true, delay: 0.9, banner: true, kindle: true,
    lead: [[0, 'm64High', 0], [0.5, 'm64Kindle', 0.6, 'out'], [2.0, 'm64Kindle', 0.4]],
    blows: [], tail: [], end: 2.3,
  },
});

// ---------------------------------------------------------------- Come Here (plan 64 section 7)
// Once in each stance he lowers the sword, looks at one of them on the stage and says their name. The other two step back. A
// short exchange with that one: four to six blows on that fighter's own beat, in the stance he's in, and a few words through
// it. Clean all the way: one more line, and their Focus fills.
// Each fighter's own beat (the engine's enemy blows only take a block, so each one's press style is in its rhythm instead):
//   Ash: even, like counting.  Sophie: quick hops, a rest, quick again.  Simon: a fencer's beat with a feint in it (the long
//   wait).  Tess: one long draw, then three quick.  Celestia: two bars of a song.
const M64_BEAT = { hero: [0, 0.8, 1.6, 2.4, 3.2], mage: [0, 0.48, 0.96, 1.9, 2.38], duelist: [0, 0.6, 1.95, 2.42], archer: [0, 1.45, 1.92, 2.4], healer: [0, 0.52, 1.04, 2.1, 2.62, 3.14] };
const M64_CH_CUTS = { low: ['highQ', 'lowQ'], hip: ['draw', 'back'], high: ['fallQ'] };
// what he says. [the call, two lines through it, clean at the end, not clean]. {N}: their name. Plain and dry (plan 14): he
// says "nearly" now and then, never praises to their face.
const M64_LINES = {
  hero: {
    low: ['{N}. Come here.', 'Feet first. You always forget.', 'Watch my shoulders, not the stick.', 'You stopped looking at my hands. Took you six years.', 'Still watching the stick.'],
    hip: ['{N}. Here.', 'You flinch on the left. Still.', 'I can see you counting.', "Huh. You didn't flinch.", 'Left side. Every time.'],
    high: ['{N}. Come on.', "Don't look at the fire. Look at me.", 'Your sister hated this one.', "She'd have called that lucky. It wasn't.", 'Nearly. She was slower, if that helps.'],
  },
  mage: {
    low: ['{N}. Come here.', "You've read about this. Now watch it.", 'Eyes off the page.', 'Fine. Write that one down.', 'You read faster than that.'],
    hip: ['{N}. Here.', 'You blink before you cast. I noticed.', "Don't guess. Wait.", 'You waited. That was new.', 'You guessed.'],
    high: ['{N}. Come on.', "It's only fire. You like fire.", 'Stop leaning away from it.', 'Not bad, for someone who reads at dinner.', 'You backed off. Don\'t.'],
  },
  duelist: {
    low: ['{N}. Come here.', 'No spinning. Just block.', 'Feet on the ground.', 'Pretty. And it worked, which is new.', 'Too pretty.'],
    hip: ['{N}. Here.', 'You lean before you move.', "The mask doesn't hide that.", "You didn't lean. Huh.", 'You leaned.'],
    high: ['{N}. Come on.', 'Stay small.', 'Nearly. Smaller.', "I'd pay to watch that one.", 'Show\'s over. You lost the beat.'],
  },
  archer: {
    low: ['{N}. Come here.', "Don't count my cuts. Watch them.", 'Breathe. You hold it.', 'There. You remembered to breathe.', 'You held your breath again.'],
    hip: ['{N}. Here.', "You're good at waiting. Show me.", 'Not yet.', 'Fine. You can wait.', "Early. That's not like you."],
    high: ['{N}. Come on.', 'Hot one coming.', 'Count later.', 'Not one wasted.', 'You wasted that one.'],
  },
  healer: {
    low: ['{N}. Come here.', "Stop humming. I can hear you keeping time.", 'Block first. Hum after.', 'Fine. Hum, then.', 'You lost the tune.'],
    hip: ['{N}. Here.', "You'd tell me to sit down about now.", 'Eyes here. They can wait.', "...Fine. I'll sit after.", 'You were looking at the others.'],
    high: ['{N}. Come on.', 'You keep checking on them.', "They're fine. Watch me.", "They're lucky you came.", 'Eyes on me, not them.'],
  },
};
function m64ChPlan(F, a) {
  const u = a.actor, M = m64M(u), T = a.target, st = a.move.m64St, beat = M64_BEAT[T.kind] || M64_BEAT.hero, cuts = M64_CH_CUTS[st], S = a.move.cutAt;
  const D = a.move.blows[0], list = beat.map((o, i) => {
    const k = cuts[i % cuts.length], def = Object.assign({}, D, { keys: M64K[k], cut: k, sfx: st === 'hip' ? 'm64Draw' : 'm64Wood' });
    if (st === 'hip' && i === beat.length - 1) Object.assign(def, { clash: true, lock: false, sfx: 'm64Clash', keys: [[-0.3, 'm64HdCut', 0.12, 'in'], [-0.16, 'm64Lock', 0.12, 'out'], [0, 'm64LockIn', 0.06]], cut: 'lock', lockAt: -0.2, noAns: true });
    return { def, at: S + o, tgt: T };
  });
  if (st === 'high') { const last = list[list.length - 1]; list.push({ def: Object.assign({}, M64_FIRE, { keys: M64K.flame, cut: 'fallFire' }), at: last.at + 0.55, tgt: T }); }
  m64Lay(F, a, list);
  a.m64ch = []; a.m64Who = T;
  const L = M64_LINES[T.kind] || M64_LINES.hero, lines = L[st].map(s => s.replace('{N}', m64Name(T))), b = a.blows;
  // when each line is said: the call as he lowers the sword; the two through it between blows; the last after it
  a.m64Lines = [[0.75, lines[0]], [b[Math.min(1, b.length - 1)].L - a.t0 + 0.2, lines[1]], [b[Math.min(3, b.length - 1)].L - a.t0 + 0.15, lines[2]]];
  a.m64End = [lines[3], lines[4]];
  M.called[st] = true; M.callSet.push(T.kind);
}
function m64ChAim(F, u) {
  const M = m64M(u), on = F.living('hero');
  let pool = on.filter(h => !M.callSet.includes(h.kind));
  if (!pool.length) { M.callSet = []; pool = on; }
  return pool.length ? pool[Math.floor(F.rng() * pool.length)] : null;
}
for (const [st, St] of [['low', 'Low'], ['hip', 'Hip'], ['high', 'High']]) {
  MOVES['m64Ch' + St] = {
    name: 'Come Here', who: 'master', reach: 39, delay: 1.0, banner: true, m64St: st, m64Call: true, cutAt: 3.3, aimAt: m64ChAim, plan: m64ChPlan, m64Path: 'call',
    lead: [[0, 'm64' + St, 0], [0.3, 'm64Call', 0.4, 'out'], [1.4, 'm64Call', 0.3], ...m64Walk(1.6, 2.56, 0, 1, 4, St), [2.74, 'm64' + St + 'F', 0.18, 'out']],
    blows: [m64B(3.3, M64K.high, { wt: 6, str: 0.7 })],
    tail: [[0.6, 'm64' + St + 'F', 0.3, 'out'], [1.3, 'm64CallF', 0.4, 'out'], [1.9, 'm64CallF', 0.3], ...m64Home(St, 2.0)], end: 3.9,
  };
}
if (typeof MASTER_POSES !== 'undefined') MASTER_POSES.m64CallF = Object.assign({}, MASTER_POSES.m64Call, { adv: 1 });

// ---------------------------------------------------------------- One Lesson (10%: his ultimate)
// Presses first, while the camera closes on him and the flame turns gold: one key for each of the five (the three on the
// stage, then the bench). Then slow motion: he goes through all of them, one cut each, the bench stepping in for theirs. Every
// clean key is that fighter's weapon meeting his. Then the old man lowers the sword. The fight is over whatever the keys did.
// The engine has no blow for the bench, so the bench's two cuts are only seen (master64-fx.js); their keys are still pressed,
// and still count toward all five clean. The cuts on the stage can't fell anyone (leave1).
const M64_LESSON = { keyAt: 2.2, keyGap: 0.62, cutAt: 6.4, cutGap: 0.9 };
MOVES.m64Lesson = {
  name: 'One Lesson', who: 'master', ranged: true, delay: 2, banner: true, signature: true, flash: true, lesson: true, m64Path: 'lesson',
  plan(F, a) {
    const row = m64Mixed(F, a), bench = (F.bench || []).filter(q => !q.down), all = row.concat(bench).slice(0, 5), L = M64_LESSON;
    let ks = 2166136261; for (const c of 'One Lesson+m64') ks = Math.imul(ks ^ c.charCodeAt(0), 16777619) >>> 0;
    const kr = makeRng((ks ^ Math.imul(F.seed, 2654435761)) >>> 0), keys = [];
    for (let i = 0; i < all.length; i++) { const pick = QWER.filter(k => k !== keys[i - 1]); keys.push(pick[Math.floor(kr() * pick.length)]); }
    const K = a.move.blows[0], C = a.move.blows[1], list = [];
    all.forEach((h, i) => list.push({ def: Object.assign({}, K, { m64Key: i, input: keys[i], m64Who: h, keys: [] }), at: L.keyAt + i * L.keyGap, tgt: row.includes(h) ? h : row[0] }));
    // the cuts: the bench first (they step in from the side), then the three on the stage, whose cuts are the engine's blows
    const order = all.filter(h => !row.includes(h)).concat(all.filter(h => row.includes(h)));
    a.m64CutT = all.map(h => a.t0 + L.cutAt + order.indexOf(h) * L.cutGap);
    a.callKeys = [[a.t0 + 5.6, 'm64Kindle', 0.5], [a.t0 + 6.0, 'm64HipF', 0.3, 'out']];          // (the lead's end, here so it stays in time order with the bench's cuts)
    order.forEach((h, j) => {
      const i = all.indexOf(h), T = a.m64CutT[i];
      if (row.includes(h)) list.push({ def: Object.assign({}, C, { m64Cut: i, m64Who: h }), at: T - a.t0, tgt: h });
      else a.callKeys.push(...m64Cut('m64HipF', 'm64HdCut', 'm64HdFol', { g: -0.3, gIn: 0.14 }).map(k => [m64R2(T + k[0]), k[1], k[2], k[3]]));
    });
    m64Lay(F, a, list);
    a.m64Keys = all.map(() => null); a.m64All = all; a.m64Bench = all.filter(h => !row.includes(h)); a.m64Order = order;
  },
  lead: [[0, 'm64High', 0], [0.6, 'm64Kindle', 0.8, 'out']],
  blows: [
    { at: 2.2, input: 'q', wt: 0, str: 0, m64Zero: true, wind: 0, body: true, keys: [[0, 'm64Kindle', 0.1]] },
    { at: 6.4, input: 'auto', wt: 8, str: 1.3, wind: 0, body: true, leave1: true, sfx: 'm64Open', keys: m64Cut('m64HipF', 'm64HdCut', 'm64HdFol', { g: -0.3, gIn: 0.14 }) },
  ],
  tail: [[1.0, 'm64HdFol', 0.5], [1.8, 'm64Lower', 1.0, 'out']], end: 3.4,
};

// His Guard broken in the middle of a move: the move ends there (the engine's a.cut), and this is how: the sword knocked up and
// out, a step back, and the walk home with it still out wide
const M64_BREAK_TAIL = [[0.2, 'm64Thrown', 0.2, 'out'], [0.52, 'm64OpenF', 0.32, 'out'], ...m64Walk(0.86, 2.2, 0.86, 0, 6, 'Open'), [2.4, 'm64Open', 0.2, 'out']];          // (0.2 s to be knocked wide: it was 0.06, and with the catch-up after the hit it showed as one frame)
for (const id in MOVES) if (/^m64/.test(id) && MOVES[id].who === 'master') Object.assign(MOVES[id], { cutTail: M64_BREAK_TAIL, cutEnd: 2.5 });

// ---------------------------------------------------------------- what he does
const M64_ODDS = {
  low: { m64Rise: 1.3, m64Doors: 1.2, m64Row: 1.0 },
  hip: { m64Cross: 1.1, m64Draws: 1.2, m64Lock: 1.1 },
  high: { m64Fall: 1.3, m64Ash: 1.0, m64Kindle: 0.8 },
};
function m64Ai(F, u) {
  const M = m64M(u), f = u.hp / u.hpMax, go = id => { M.last = id; return id; };
  if (M.guard <= 0) { M.guard = M64.GUARD; fightEmit(F, 'm64Set', { unit: u }); }          // back from the break: Guard full again
  if (M.kindle) { if (!M.kindle.out) { M.guard = M64.GUARD; fightEmit(F, 'm64Kindled', { unit: u }); } M.kindle = null; }
  // the moves that end each stance, in order, whatever got him there
  if (M.stance === 'low' && f <= M64.HIP) return go('m64First');
  if (M.stance === 'hip' && f <= M64.HIGH) return go('m64Long');
  if (M.stance === 'high' && (u.hp <= (u.minHp || 0) || f <= M64.END + 1e-6)) { M.formed = true; return go('m64Lesson'); }
  M.inSt++;
  // Come Here, once a stance: on his second or third turn in it
  const St = M.stance === 'low' ? 'Low' : M.stance === 'hip' ? 'Hip' : 'High';
  if (!M.called[M.stance] && M.inSt >= (M.chAt || 2) && F.living('hero').length) return go('m64Ch' + St);
  const O = M64_ODDS[M.stance], L = Object.keys(O).filter(id => id !== M.last && !(id === 'm64Kindle' && (M.inSt < 2 || M.turnN - M.kindleAt < 3)));
  let r = F.rng() * L.reduce((n, id) => n + O[id], 0);
  const id = L.find(k => (r -= O[k]) < 0) || L[0];
  if (id === 'm64Kindle') M.kindleAt = M.turnN || 0;
  return go(id);
}
function m64ActEnd(F, u, a) {
  const M = m64M(u), m = a.move; M.turnN = (M.turnN || 0) + 1;
  if (m === MOVES.m64First) { M.stance = 'hip'; M.inSt = 0; M.chAt = 2 + (F.rng() < 0.5 ? 1 : 0); }
  if (m === MOVES.m64Long) { M.stance = 'high'; M.inSt = 0; M.big = true; M.chAt = 2 + (F.rng() < 0.5 ? 1 : 0); }          // (M.big: his second song, js/music.js)
  if (m.kindle) { M.kindle = { hits: 0, out: false }; m64Wear(F, u, M64.WEAR.kindle, 'kindle', null); }
  // Come Here: every press of it clean, and the one he called is still up: their Focus fills
  if (a.m64ch && a.m64Who) {
    const T = a.m64Who, clean = a.m64ch.length >= a.blows.length && a.m64ch.every(Boolean) && !T.down && F.units.includes(T);
    if (clean) fightGain(T, FOCUS_MAX);
    fightEmit(F, 'm64ChEnd', { unit: u, tgt: T, clean, line: a.m64End ? a.m64End[clean ? 0 : 1] : '' });
  }
  u.stance = M.kindle ? 'm64Kindle' : M.stance === 'low' ? 'm64Low' : M.stance === 'hip' ? 'm64Hip' : 'm64High';
  // One Lesson done: he lowers the sword and the fight is over, however the keys went (he yields; plan 64 section 8)
  if (m.lesson) {
    M.formDone = true; M.formed = true;
    const all = a.m64Keys && a.m64Keys.length && a.m64Keys.every(g => g === 'clean');
    F.m64All = !!all; F.m64Keys = (a.m64Keys || []).slice();
    // (plan 65) it isn't over: the young him steps out of him (master65-moves.js, m65Out, next turn)
    if (KITS.master.m65) { M.formed = false; M.toYoung = true; u.stance = 'm64Lower'; u.next = Math.min(u.next, F.now - 1e-6);          // (before anyone whose turn came round while One Lesson played)
      fightEmit(F, 'm64Done', { unit: u, all: !!all, keys: F.m64Keys, young: true }); return; }
    u.stance = 'm64Lower'; u.down = true; u.yielded = true;
    for (const o of F.units) if (o.side === 'enemy' && !o.down) { o.down = true; o.spent = true; o.hp = 0; }
    fightEmit(F, 'm64Done', { unit: u, all: !!all, keys: F.m64Keys });
    fightEmit(F, 'yield', { unit: u });
  }
}

KITS.master = {
  name: 'The Master', art: 'master', boss: true, bossy: true, m64: true,
  // (balance: plan 64 step 8, node tools/area2bal.js 100 master; 2026-12-18, moved to after area 1: level 8, was 20000 and 58 at level 14)
  hp: 12000, stats: { str: 44, mag: 40, def: 26, res: 26, spd: 34, eva: 0 }, stagger: 0,
  // he never falls: his health stops at 10%, One Lesson comes next, and once it is done the fight is won
  yields: M64.END, holds: true,
  weak: [], resist: [],
  moves: ['m64Rise', 'm64Doors', 'm64Row', 'm64First', 'm64Cross', 'm64Draws', 'm64Lock', 'm64Long', 'm64Fall', 'm64Ash', 'm64Kindle', 'm64ChLow', 'm64ChHip', 'm64ChHigh', 'm64Lesson'],
  ai: m64Ai, actEnd: m64ActEnd, onLand: m64OnLand,
};
FIGHTS.master = { name: 'The Master', field: 'yard', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'master', x: 452, y: FIGHT_Y }] };
FIGHTS.masterAct = withParty(FIGHTS.master, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);

// ---------------------------------------------------------------- the party's auto-battle (js/auto.js) and the test bot
// The auto-battle only picks commands; the player still makes every press (the plan thought auto pressed for them: it
// doesn't, so the Guard rule plays the same with it on). What it learns here:
//  - while his Guard stands, the ultimate and costly skills are worth less (they land for a third): it saves them;
//  - while it is broken, they are worth more: it spends everything;
//  - Kindling: blows that land count, so a move of many blows is worth more until the flame is out.
// Its forecast of every attack already goes through the Guard (fightDamage above).
function m64AutoOn() {          // (tools that load auto.js after this file call it themselves)
  if (typeof autoOptions !== 'function' || autoOptions.m64) return;
  const ao = autoOptions;
  autoOptions = function (F) {
    const out = ao(F), u = m64Of(F); if (!u || !u.mem || !u.mem.m64) return out;
    const M = u.mem;
    for (const o of out) {
      const m = o.move && MOVES[o.move], at = o.target === u.id && m && (m.blows || []).length;
      if (!at && o.cmd !== 'ult') continue;
      const big = o.cmd === 'ult' || (m && m.cost >= 2);
      if (u.broken) o.v *= big ? 1.35 : 1.1;
      else if (big && M.guard > 25) o.v *= 0.6;
      if (M.kindle && !M.kindle.out && m && m.blows.length >= 2) o.v *= 1 + 0.15 * Math.min(4, m.blows.length);
    }
    out.sort((x, y) => y.v - x.v);
    return out;
  };
  autoOptions.m64 = true;
}
m64AutoOn();
// The test bot (js/engine.js botStep) answers too: after a block it means to make clean, it presses again inside the window,
// as often as its skill says.
if (typeof botStep === 'function' && !botStep.m64) {
  const bs0 = botStep;
  botStep = function (B) {
    const F = B.F, r = bs0(B);
    const b = F.act && F.act.blows[F.act.bi];
    if (b && b === B.planned && b !== B.m64Seen && F.act.actor.kind === 'master' && b.input === 'guard') {
      B.m64Seen = b;
      const nb = F.act.blows[b.i + 1], t0 = b.L + M64.ANS.from, t1 = Math.min(b.L + M64.ANS.to, nb ? nb.open - 0.02 : Infinity);
      if (b.want === 'clean' && !b.def.clash && !b.def.noAns && t1 - t0 >= M64.ANS.min) {
        const sk = B.o.skill || 0, rr = B.r2 || (B.r2 = makeRng(((B.o.seed || 1) * 104729 + 17) >>> 0));
        if (rr() < sk * 0.85) F.press('act', t0 + (t1 - t0) * (0.2 + 0.5 * rr()));
      }
    }
    return r;
  };
  botStep.m64 = true;
}
