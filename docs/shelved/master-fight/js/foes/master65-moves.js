'use strict';
// THE MASTER, plan 65 (docs/plan/65-the-young-master.md): the young him. One Lesson no longer ends the fight. Its last cut runs
// into a scene (He Steps Out: the young him steps out of the old man, cuts the picture in two, and the old man goes down on one
// knee at the edge of the yard), and the same fighter is then the young him: black hair, steel, his own health, no Guard.
// His effects, the old man at the edge, the words and the camera: master65-fx.js. The first half: master64-moves.js.
//
// THE CALLS. Before every move the old man says one word: Low, Hip, High. The young him never feints, so the word is always
// true. He stands the same way before all of them (the hand on the hilt), so the word is the only tell. It comes 1.2 s ahead
// at full health and 0.5 s ahead near the end. Then he crosses the stage in one step and cuts: the cut looks small, and lands a
// beat later (M65.LATE) with everything behind it. That later moment is the one to block.
//   Low   one of them: a rising cut.
//   Hip   two of them: a draw, then a back-hand draw, an even beat apart.
//   High  one of them: the steel from overhead, then the gold fire down the same line.
//   Again the last move once more, from a much shorter stillness (never twice running, from 80% of his health down).
// At half his health, "All three.": one stroke through the three on the stage; a gold line on each opens in the order he went.
// At a quarter, one move with no word. At 10%, "Both of us.": the old man stands up beside him and they cut each of the three
// together, the steel and then the wood a beat apart. Then "Enough.", the young him walks back into the old man, and he yields.

const M65 = {
  HP: 7000,          // (balance: node tools/area2bal.js 100 master)
  LATE: 0.32,          // from the cut to the hit
  LEAD: [0.5, 1.2],          // how long before the step the word comes, near the end and at full health
  HALF: 0.5, QUIET: 0.25, END: 0.1,
  AGAIN: 1.4, AGAIN_ODDS: 0.3, AGAIN_FROM: 0.8,          // "Again.": how soon he goes, and how often it follows a move (below 80% of his health)
  WOOD: 0.22,          // Both of Us: the wood behind the steel
  OLD: { dx: 112, dy: -6 },          // the old man, kneeling at the edge of the yard: this far behind the young him's place
  MERGE: 18,          // Both of Us: the old man stands this far behind him, and the young him walks back into him there
};
const m65Is = u => !!(u && u.mem && u.mem.m64 && u.mem.young);

// ---------------------------------------------------------------- his poses: the old man's, young (black hair, steel, no sheath)
const m65Y = k => 'm64Y' + k.slice(3);
if (typeof MASTER_POSES !== 'undefined') {
  const P = MASTER_POSES;
  for (const k of ['m64Low', 'm64LowA', 'm64LowB', 'm64Hip', 'm64HipA', 'm64HipB', 'm64HipF', 'm64High', 'm64RcLoad', 'm64RcHit', 'm64RcCut', 'm64RcHold', 'm64HdCut', 'm64HdFol',
    'm64HbCut', 'm64HbFol', 'm64FaUp', 'm64FaCut', 'm64FaHold', 'm64LdStill', 'm64LdOut', 'm64Lower', 'm64Kindle'])
    if (P[k]) P[m65Y(k)] = m64Lift(Object.assign({}, P[k], { yg: 3, sw: 2, sh: 0 }));
  // the scene: crouched, and the draw that cuts the picture, where he stands (his place comes from the scene's path)
  P.m64YsStill = Object.assign({}, P.m64YLdStill, { adv: 0 }); P.m64YsDraw = Object.assign({}, P.m64YLdOut, { adv: 0 });
  P.m64YsUp = Object.assign({}, P.m64YKindle, { adv: 0 });
  // Both of Us happens on a path of its own: the cuts where he stands
  for (const k of ['m64YHipF', 'm64YHdCut', 'm64YHdFol', 'm64YHbCut', 'm64YHbFol']) P[k + '0'] = Object.assign({}, P[k], { adv: 0 });
}
// a cut that lands late: m64Cut's keys, all of them M65.LATE before the landing (the blow's moment is the hit, not the cut)
const m65Cut = (g, c, s, o) => [...m64Cut(g, c, s, o).map(k => [Math.round((k[0] - M65.LATE) * 1000) / 1000, k[1], k[2], k[3]]), [0, s, 0.02]];          // (and held through the landing)
const M65_STEP = { g: -0.28, gIn: 0.16 };          // the step across the stage: 0.16 s
const m65B = (at, keys, o) => m64B(at, keys, Object.assign({ wt: 8, str: 1.1, noAns: true, sfx: 'm65Hit', m65: true }, o));
const M65_IN = [[0, 'm64YHip', 0], [0.4, 'm64YHip', 0.3]];
const M65_HOME = t => [[t, 'm64YHipF', 0.4, 'out'], ...m64Home('YHip', t + 0.2)];
// when he goes: the same stillness every time, give or take a little, so the word is what to listen for
// "Again.": the same move as the last, from a much shorter stillness (the word is the tell: what you just saw, sooner)
function m65When(F, a) { const M = m64M(a.actor); if (M.againNow) { a.m65Again = true; return M65.AGAIN; } return m64R2(2.5 + F.rng() * 0.6); }
// the word and when it is said (fight time). At a quarter, one move with none.
function m65Call(F, a, word, step) {
  const u = a.actor, M = m64M(u), f = clamp((u.hp / u.hpMax - M65.END) / (1 - M65.END), 0, 1);
  if (M.quietNext) { M.quietNext = false; a.m65Quiet = true; return; }
  if (a.m65Again) { M.againNow = false; word = 'Again.'; }
  a.m65Call = { word, at: Math.max(a.t0 + 0.15, m64R2(step - lerp(M65.LEAD[0], M65.LEAD[1], f))) };
}
const M65_FIRE = Object.assign({}, M64_FIRE, { gold: true, str: 0.5, mag: 0.6, cut: 'yFire', m65: true, keys: [[0, 'm64YFaHold', 0.1]] });

Object.assign(MOVES, {
  // the scene (no blows): times are the effects' too (master65-fx.js, M65_OUT)
  m65Out: {
    name: 'He Steps Out', who: 'master', ranged: true, stay: true, delay: 0.3, m65: true, m65Scene: true, m64Path: 'm65out', blows: [],
    lead: [[0, 'm64Lower', 0], [0.9, 'm64YLower', 0.04], ...m64Walk(0.95, 1.7, 0, 0, 2, 'YHip'), [1.9, 'm64YHip', 0.2, 'out'], [4.3, 'm64YHip', 2.4],
      [4.5, 'm64YsStill', 0.2, 'out'], [4.58, 'm64YsStill', 0.08], [4.66, 'm64YsDraw', 0.08, 'in'], [7.6, 'm64YsDraw', 2.94],
      [8.4, 'm64YsUp', 0.6, 'out'], [10.7, 'm64YsUp', 2.3], [10.95, 'm64YHip', 0.25, 'out'], ...m64Walk(11.0, 11.8, 0, 0, 3, 'YHip'), [12.0, 'm64YHip', 0.2, 'out']],
    tail: [], end: 12.3,
  },
  // Low: one of them, a rising cut
  m65Low: {
    name: 'Low', who: 'master', reach: 43, delay: 1.0, m65: true, call: 'Low.',
    plan(F, a) { const at = m65When(F, a); m64Lay(F, a, [{ def: a.move.blows[0], at, tgt: a.target }]); m65Call(F, a, a.move.call, a.t0 + at - M65.LATE - 0.44); },
    lead: M65_IN,
    blows: [m65B(2.8, [...m65Cut('m64YRcLoad', 'm64YRcHit', 'm64YRcHold', Object.assign({ thr: 'm64YRcCut' }, M65_STEP)), [0.45, 'm64YRcHold', 0.3]], { wt: 9, str: 1.15, cut: 'yRise' })],
    tail: M65_HOME(0.8), end: 2.9,
  },
  // Hip: two of them, a draw and a back-hand draw
  m65Hip: {
    name: 'Hip', who: 'master', reach: 39, delay: 1.0, spread: 'row', mix: true, walks: true, m65: true, call: 'Hip.',
    plan(F, a) {
      const row = m64Mixed(F, a), D = a.move.blows, at = m65When(F, a);
      m64Lay(F, a, [{ def: D[0], at, tgt: row[0] }, { def: D[1], at: at + 0.95, tgt: row[1] || row[0] }]);
      m65Call(F, a, a.move.call, a.t0 + at - M65.LATE - 0.44);
    },
    lead: M65_IN,
    blows: [m65B(2.8, m65Cut('m64YHipF', 'm64YHdCut', 'm64YHdFol', Object.assign({ s: 0.2 }, M65_STEP)), { cut: 'yDraw', sfx: 'm65Draw' }),
      m65B(3.75, [...m65Cut('m64YHdFol', 'm64YHbCut', 'm64YHbFol', Object.assign({ s: 0.2 }, M65_STEP)), [0.45, 'm64YHbFol', 0.3]], { cut: 'yBack', sfx: 'm65Draw' })],
    tail: M65_HOME(0.8), end: 2.9,
  },
  // High: one of them, the steel from overhead and then the gold fire down the same line
  m65High: {
    name: 'High', who: 'master', reach: 39, delay: 1.0, m65: true, call: 'High.',
    plan(F, a) { const at = m65When(F, a), [S, G] = a.move.blows; m64Lay(F, a, [{ def: S, at, tgt: a.target }, { def: G, at: at + 0.5, tgt: a.target }]); m65Call(F, a, a.move.call, a.t0 + at - M65.LATE - 0.44); },
    lead: M65_IN,
    blows: [m65B(2.8, m65Cut('m64YFaUp', 'm64YFaCut', 'm64YFaHold', M65_STEP), { wt: 9, str: 1.15, cut: 'yFall' }), m65B(3.3, M65_FIRE.keys, M65_FIRE)],
    tail: [[0.4, 'm64YFaHold', 0.3], ...M65_HOME(0.8)], end: 2.9,
  },
  // All Three (half his health): very still, then one stroke through the three on the stage, the nearest first; he's on the
  // far side with the sword out. A gold line hangs on each and they open in the order he went. (His path: Long Draw's.)
  m65All: {
    name: 'All Three', who: 'master', reach: 39, delay: 1.3, spread: 'row', ranged: true, banner: true, signature: true, m65: true, m64Path: 'long', drawAt: 2.8, call: 'All three.',
    plan(F, a) {
      const row = F.living('hero').slice().sort((p, q) => q.x - p.x || p.id - q.id), D = a.move.blows[0];
      m64Lay(F, a, row.map((h, i) => ({ def: D, at: a.move.drawAt + 0.9 + i * 0.5, tgt: h })));
      m65Call(F, a, a.move.call, a.t0 + a.move.drawAt);
    },
    lead: [[0, 'm64YHip', 0], [0.6, 'm64YLdStill', 0.9, 'out'], [2.7, 'm64YLdStill', 1.2], [2.8, 'm64YLdOut', 0.08, 'in'], [3.2, 'm64YLdOut', 0.3, 'out']],
    blows: [m65B(3.7, [[0, 'm64YLdOut', 0.1]], { wt: 9, str: 1.2, cut: 'yAll', sfx: 'm65Open' })],
    tail: [[0.8, 'm64YLdOut', 0.4], [1.5, 'm64YHip', 0.7, 'out'], ...m64Walk(2.2, 4.0, 0, 0, 8, 'YHip'), [4.2, 'm64YHip', 0.2, 'out']], end: 4.3,
  },
  // Both of Us (10%, the end): the old man gets up and stands beside him. To each of the three in turn: the steel, and the
  // wood the same cut a beat behind it. Block both. "Enough." The young him walks back into him. (Their paths: master65-fx.js.)
  m65Both: {
    name: 'Both of Us', who: 'master', reach: 39, delay: 1.5, spread: 'row', ranged: true, banner: true, signature: true, m65: true, m64Path: 'm65both', call: 'Both of us.', both: true,
    plan(F, a) {
      const row = F.living('hero').slice().sort((p, q) => q.x - p.x || p.id - q.id), [S, W] = a.move.blows, list = [];
      row.forEach((h, i) => {
        const at = 3.4 + i * 1.15, k = i % 2 ? ['m64YHdFol0', 'm64YHbCut0', 'm64YHbFol0'] : ['m64YHipF0', 'm64YHdCut0', 'm64YHdFol0'];
        list.push({ def: Object.assign({}, S, { keys: m65Cut(k[0], k[1], k[2], { g: -0.28, gIn: 0.12, s: 0.2 }) }), at, tgt: h }, { def: Object.assign({}, W, { keys: [[0, k[2], 0.02]] }), at: at + M65.WOOD, tgt: h });
      });
      m64Lay(F, a, list);
      a.m65Call = { word: a.move.call, at: a.t0 + 1.0 };
      a.m65Merge = a.blows[a.blows.length - 1].L + 2.6;          // the young him back in the old man (the tail: 2.6 s after the last blow)
    },
    lead: [[0, 'm64YHip', 0], [0.5, 'm64YHip', 0.3], [2.6, 'm64YHipF0', 0.3, 'out']],
    blows: [m65B(3.4, m65Cut('m64YHipF0', 'm64YHdCut0', 'm64YHdFol0', { g: -0.28, gIn: 0.12, s: 0.2 }), { wt: 8, str: 1.0, cut: 'yBoth', sfx: 'm65Draw' }), m64B(3.62, [[0, 'm64YHdFol0', 0.02]], { wt: 7, str: 0.8, noAns: true, cut: 'yWood', m65: true })],
    tail: [[0.5, 'm64YHdFol0', 0.3], [0.9, 'm64YHip', 0.35, 'out'], ...m64Walk(0.95, 2.0, 0, 0, 4, 'YHip'), [2.12, 'm64YHip', 0.1], ...m64Walk(2.2, 2.55, 0, 0, 2, 'YHip'), [2.6, 'm64Lower', 0.05]], end: 3.4,
  },
});
// his Guard broken can't happen now, but every move of his keeps the break's tail, as the first half's do
for (const id in MOVES) if (/^m65/.test(id)) Object.assign(MOVES[id], { cutTail: M64_BREAK_TAIL, cutEnd: 2.5 });

// ---------------------------------------------------------------- what he does
const M65_ODDS = { m65Low: 1, m65Hip: 1, m65High: 1 };
function m65Ai(F, u) {
  const M = m64M(u), f = u.hp / u.hpMax, go = id => { M.last = id; return id; };
  if (u.hp <= (u.minHp || 0) || f <= M65.END + 1e-6) { M.formed = true; return go('m65Both'); }
  if (!M.all3 && f <= M65.HALF) { M.all3 = true; return go('m65All'); }
  if (!M.quietSet && f <= M65.QUIET) { M.quietSet = true; M.quietNext = true; }
  if (M65_ODDS[M.last] && !M.wasAgain && !M.quietNext && f <= M65.AGAIN_FROM && F.rng() < M65.AGAIN_ODDS) { M.againNow = true; M.wasAgain = true; return M.last; }
  M.wasAgain = false;
  const L = Object.keys(M65_ODDS).filter(id => id !== M.last);
  let r = F.rng() * L.reduce((n, id) => n + M65_ODDS[id], 0);
  return go(L.find(k => (r -= M65_ODDS[k]) < 0) || L[0]);
}
// the swap, as the scene ends: his own health, his name, no Guard; the fight is not over until Both of Us
function m65Swap(F, u) {
  const M = m64M(u);
  Object.assign(M, { young: true, toYoung: false, stance: 'young', guard: 0, kindle: null, formed: false, formDone: false, last: null });
  u.hpMax = M65.HP; u.hp = M65.HP; u.minHp = Math.ceil(u.hpMax * M65.END); u.broken = false; u.name = 'The Master, young'; u.stance = 'm64YHip';
  fightEmit(F, 'm65Swap', { unit: u });
}
{
  const ai0 = KITS.master.ai, end0 = KITS.master.actEnd, land0 = KITS.master.onLand;
  KITS.master.ai = function (F, u) {
    const M = m64M(u);
    if (M64.startY && !M.y0) { M.y0 = true; if (M64.startY === 'young') m65Swap(F, u); else M.toYoung = true; }          // (tool pages: &m64st=young or scene)
    if (M.toYoung) return 'm65Out'; return M.young ? m65Ai(F, u) : ai0(F, u); };
  KITS.master.actEnd = function (F, u, a) {
    const M = m64M(u);
    if (a.move === MOVES.m65Out) { m65Swap(F, u); return; }
    if (!M.young) return end0(F, u, a);
    M.turnN = (M.turnN || 0) + 1; u.stance = 'm64YHip';
    if (a.move === MOVES.m65Both) {          // back in the old man: he yields, and the fight is won
      M.formDone = true; u.x += M65.MERGE; u.stance = 'm64Lower'; u.down = true; u.yielded = true;
      for (const o of F.units) if (o.side === 'enemy' && !o.down) { o.down = true; o.spent = true; o.hp = 0; }
      fightEmit(F, 'm65Done', { unit: u }); fightEmit(F, 'yield', { unit: u });
    }
  };
  KITS.master.onLand = function (F, a, b, o) { if (!m65Is(a.actor)) return land0(F, a, b, o); };
  KITS.master.m65 = true;
  KITS.master.moves.push('m65Out', 'm65Low', 'm65Hip', 'm65High', 'm65All', 'm65Both');
}
