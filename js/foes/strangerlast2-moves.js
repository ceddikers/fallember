'use strict';
// THE STRANGER, THE LAST TIME, parts two to four: rules and moves. No drawing here (it runs in node too). Part one: strangerlast-moves.js. Drawn: strangerlast2.js, strangerlast2-fx.js.
//
// PART TWO, six people who said yes (F.slzP 2). Six swords come over the sea. Nobody chooses anything and nobody has a health bar: it runs by itself, one act after another (slzStep, called between turns).
//   F.slz6     { i: which sword's next, L: the ones that came, in order, n: how many presses it takes now, st: what comes next, got: [those that have been caught] }
//   slzTwo     two of them, at anybody       slzGet…   one of them comes for the fighter it's been looking for: three presses, their own kind. Miss one and it comes round again for two, then for one
//   slzGot…    they've got it. One swing with it, the way it was meant to be used, and they let it go. Their ultimate's ready
// PART THREE, the lamp (F.slzP 3). F.slzL: 1 it's toward the party, 0 it's behind him. Nobody can hit him on the side it's on. Whoever runs in comes from behind him. When he moves he turns it toward whoever hit him last
// PART FOUR, he goes for the top (F.slzP 4). He runs, and they stand in his way, one after another. It can't be lost
const SLZ_SIX = ['frost', 'pair', 'heavy', 'long', 'hook', 'thin'], SLZ_WHO = { frost: 'mage', long: 'archer', pair: 'duelist', heavy: 'healer', hook: 'hero', thin: 'hero' };
const CSW_NAME = { frost: 'The Frost Sword', pair: 'The Short Pair', heavy: 'The Heavy Sword', long: 'The Long Sword', hook: 'The Hooked Sword', thin: 'The Thin Sword' };
const SLZ_SAY = { frost: ['Cold?', 'No. Not any more.'], long: ['Everyone?', 'Everyone.'], pair: ['Sorry.', null], heavy: ['Heavy?', 'Very.'], hook: ['Boat?', 'Loads.'], thin: ['Again!', null] };
const SLZ_GT = [[1.05, 1.72, 2.5], [1.05, 1.95, 2.5], [1.05, 1.55, 2.4]], SLZ_GOT = 5.2, SLZ_HURT = 0.07, SLZ_WARM = 0.03;
const SLZ_CT = { say: 0.5, ans: 1.35, go: 2.0, hit: 2.35, set: 3.75, lit: 4.1 };          // (one that's been caught: the word, the answer, the swing, it goes into the sand, the light goes)
const slzAll = F => F.units.concat(F.bench || []), slzWho = (F, k) => slzAll(F).find(h => h.side === 'hero' && h.kind === k) || null;
// an act that's nobody's turn
const slzDo = (F, q, id, t) => { const nx = q.next, k = { primed: q.primed, paid: q.paid }; q.primed = 0; q.paid = 0; F.turn = q; fightStart(F, q, id, t); Object.assign(q, k); const a = F.act; a.free = a.hasted = true; a.slzCh = true; a.slzNx = nx; return true; };
const slzUpAll = (F, k) => { for (const h of slzAll(F)) if (h.side === 'hero' && h.down) { h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * k)); h.next = F.now + 100 / h.spd; h.stag = 0; h.haste = h.slow = 0; h.fx = {}; if (F.units.includes(h)) fightEmit(F, 'boonRise', { unit: h, heal: h.hp }); } };
// somebody off the stage comes on, for whoever's needed there least
function slzIn(F, inn, keep) {
  if (F.units.includes(inn)) return true; const i = (F.bench || []).indexOf(inn); if (i < 0) return false; const L = F.units.filter(h => h.side === 'hero' && h.kind !== 'hero' && h !== keep); if (!L.length) return false; const S = F.slz6, done = h => (S && S.got.some(k => SLZ_WHO[k] === h.kind) ? 1 : 0) + (F.slzHeld && F.slzHeld.includes(h.kind) ? 1 : 0), out = L.sort((p, q) => done(q) - done(p))[0], n = F.units.indexOf(out);
  F.bench[i] = out; F.units[n] = inn; inn.id = out.id; inn.x = out.x; inn.y = out.y; out.id = -1; inn.brace = false; inn.next = Math.max(inn.next || 0, F.now + 50 / inn.spd); fightEmit(F, 'swap', { out, inn, acting: false, slot: n }); return true;
}
// ---------------------------------------------------------------- part two
function slzSixOn(F) { const has = k => k === 'hook' || k === 'thin' || !!slzWho(F, SLZ_WHO[k]); const L = SLZ_SIX.filter(has), i = F.slzI0 || 0; F.slz6 = { i, L, n: 3, st: i ? 'two' : 'in', got: L.slice(0, i), at: 0 }; F.slzGap = 1 - i / L.length; }
function slzSix(F, u) {
  const S = F.slz6; if (!S) return false; const k = S.L[S.i];
  if (S.st === 'in') { slzUpAll(F, 0.5); S.st = 'two'; return slzDo(F, u, 'slzCome', u); }
  if (S.st === 'chk') { const a = F.lastAct, miss = a ? a.blows.filter(b => b.def.beat && (!b.grade || b.grade === 'miss')).length : 0; if (miss && !S.easy) { const h = a.actor, d = Math.min(h.hp - 1, Math.round(h.hpMax * SLZ_HURT)); if (d > 0) h.hp -= d; fightEmit(F, 'slzNick', { unit: h, dmg: Math.max(1, d), k }); S.n = Math.max(1, S.n - 1); S.st = 'get'; F.phase = 'gap'; F.gapT = F.t + 0.7; return true; } S.st = 'got'; }
  if (S.st === 'two') { S.st = 'get'; const L = S.L.slice(S.i).filter(q => q !== 'thin'); if (L.length && F.living('hero').length) return slzDo(F, u, 'slzTwo', F.living('hero')[0]); }
  if (S.st === 'get') {
    const h = slzWho(F, SLZ_WHO[k]); if (h && h.down) { h.down = false; h.hp = Math.max(1, Math.round(h.hpMax * 0.3)); h.fx = {}; h.next = F.now + 100 / h.spd; if (F.units.includes(h)) fightEmit(F, 'boonRise', { unit: h, heal: h.hp }); }
    if (!F.units.includes(h)) { slzIn(F, h); F.phase = 'gap'; F.gapT = F.t + 0.9; return true; }
    if (k === 'thin') { S.st = 'got'; return slzSix(F, u); } S.st = 'chk'; S.r = Math.floor(F.rng() * 3); return slzDo(F, h, 'slzGet' + h.kind + S.n + S.r, u);
  }
  if (S.st === 'got') { const h = slzWho(F, SLZ_WHO[k]); S.st = 'lit'; return slzDo(F, h, 'slzGot_' + k, h); }
  if (S.st === 'lit') {
    const h = slzWho(F, SLZ_WHO[k]); S.got.push(k); S.i++; S.n = 3; F.slzGap = Math.max(0.06, 1 - S.got.length / S.L.length); if (k !== 'thin' && h && F.odOn && h.od < OD_MAX) { h.od = OD_MAX; fightEmit(F, 'odFull', { unit: h }); }
    if (S.i >= S.L.length) { S.st = 'end'; return slzDo(F, u, 'slzTip', u); } S.st = S.L[S.i] === 'thin' ? 'get' : 'two'; return slzSix(F, u);
  }
  // that's all of them. He's still got the lamp
  F.slzP = 3; F.slzL = 1; F.slzBy = 1; F.slzN = 0; F.ciEager = true; slzUpAll(F, 0.4); if (F.comeIn) F.ciAt = null; const lo = F.living('hero').reduce((m, h) => Math.min(m, h.next), 1e9); for (const h of F.living('hero')) h.next = F.now + (h.next - lo) + 1; u.next = F.now + 100 / u.spd * 0.9; fightEmit(F, 'slzPart', { unit: u, n: 3 }); return false;
}
const SLZ_2T = [[1.0, 1.42, 2.3, 2.72], [1.0, 1.85, 2.25, 3.05], [0.9, 1.35, 1.8, 2.95], [1.1, 1.9, 2.25, 2.6]];
function slzTwoPlan(F, a) {
  const S = F.slz6 || { L: SLZ_SIX, i: 0 }, L = S.L.slice(S.i).filter(k => k !== 'thin'), i = Math.floor(F.rng() * L.length), A = L[i], B = L.length > 1 ? L[(i + 1 + Math.floor(F.rng() * (L.length - 1))) % L.length] : A, T = SLZ_2T[Math.floor(F.rng() * 4)].slice(0, L.length > 1 ? 4 : 3), W = jgWho(F, a, T.length), u = a.actor, K = [[0.2, 'si', 0.2]]; T.forEach(t => K.push([t - 0.24, 'sg', 0.2], [t + 0.2, 'si', 0.24]));
  const by = T.map((_, n) => (n % 2 ? B : A)); sfkSet(F, a, K, T.map((t, n) => sfkB(a, t, W[n], slzDef({ wt: 6, str: 0.4, slzK: n, slzS: by[n] }))), { P: [[0, u.x, 0]], fl: [[0, 1]], kd: { m: 'two', T, W, by, B: 1 }, home: slzHome({ hop: 0 }), carry: (h, s, z, A2) => slzLate(A2.blows, h, s, A2, b => { const w = ART.strangerlast.hitWay && ART.strangerlast.hitWay(A2, b); return [w && w.x > 0 ? 22 : -22, 6, 0.42]; }) }); stvStay(a);
}
// ---------------------------------------------------------------- part three. Nothing he does here's any longer than it has to be
const SLZ_C = { c1: 96, c2: 92, c3: 94, cb: -92, br: 104 };
const SLZ_3P = { slzCut: [[0.62], [0.92], [1.25]], slzTurn: [[0.78, 1.3], [0.78, 1.7]], slzWalk: [[0.95, 1.65, 2.05], [0.95, 1.35, 2.35], [1.1, 1.5, 2.5]], slzCare: [[1.7], [2.2]], slzBear: [[1.15], [1.75]] };
const slz3T = (F, id) => { const m = F.slzPt || (F.slzPt = {}), P = SLZ_3P[id]; let i = Math.floor(F.rng() * P.length); if (P.length > 1 && i === m[id]) i = (i + 1) % P.length; m[id] = i; return P[i]; };
// a step in, the cut, and it stays where it is. j: which cut
const slzCutK = (t, j, w = 0.24) => [[t - Math.max(0.1, w * 0.7), j + 'A', w], [t - 0.05, j + 'A', 0], [t, j + 'C', 0.05, 'in'], [t + 0.05, j + 'C', 0]].concat(j === 'c2' || j === 'c3' ? [[t + 0.17, j + 'F', 0.12, 'out']] : [[t + 0.16, j + 'C', 0]]);
function slzCutPlan(F, a) {
  const u = a.actor, [T] = slz3T(F, a.id), g = sfkOne(a), X = g.x + SLZ_C.c1, y = sfkGy(a, g, 1); sfkSet(F, a, [[0.06, 'li', 0], ...(T > 0.8 ? [[T - 0.34, 'lw', 0.4]] : [])].concat(slzCutK(T, 'c1', T > 0.8 ? 0.2 : 0.3)), [sfkB(a, T, g, slzDef({ wt: 10, str: 0.92, slzK: 0, slzJ: 'c1' }))],
    { P: [[0.08, u.x, 0], [T - 0.16, X + 22, y, 'walk'], [T - 0.01, X, y, 'in'], [T + 0.3, X - 4, y, 'out']], fl: [[0, 1]], kd: { m: 'cut', T: [T], W: [g], J: ['c1'], g }, home: slzHome({ at: 0.5, dur: 0.5, hop: 0 }), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, () => [-34, 4, 0.5]) }); stvStay(a);
}
function slzTurnPlan(F, a) {
  const u = a.actor, T = slz3T(F, a.id), W = jgWho(F, a, 2), y = h => sfkGy(a, h, 1), X0 = W[0].x + SLZ_C.c2, X1 = Math.max(100, W[1].x + SLZ_C.cb), K = [[0.06, 'li', 0], [T[0] - 0.4, 'lw', 0.3]].concat(slzCutK(T[0], 'c2', 0.22), [[T[1] - 0.28, 'c2F', 0]], slzCutK(T[1], 'cb', 0.18));
  sfkSet(F, a, K, [sfkB(a, T[0], W[0], slzDef({ str: 0.6, slzK: 0, slzJ: 'c2' })), sfkB(a, T[1], W[1], slzDef({ wt: 10, str: 0.7, slzK: 1, slzJ: 'cb', back: true }))], { P: [[0.08, u.x, 0], [T[0] - 0.02, X0, y(W[0]), 'walk'], [T[0] + 0.14, X0 - 8, y(W[0])], [T[1] - 0.12, X1 - 6, y(W[1]), 'walk'], [T[1], X1, y(W[1]), 'in'], [T[1] + 0.3, X1 + 4, y(W[1])]], fl: [[0, 1]], kd: { m: 'turn', T, W, J: ['c2', 'cb'] }, home: slzHome({ at: 0.56, dur: 0.72, hop: 16 }), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, (b, i) => (i ? [40, 6, 0.6] : [-26, 4, 0.4])) }); stvStay(a);
}
// IF I MAY. He goes through them, the way you'd go through a door
function slzWalkPlan(F, a) {
  const u = a.actor, T = slz3T(F, a.id), W = jgWho(F, a, 3), y = h => sfkGy(a, h, 1), J = ['c1', 'c3', 'c2'], K = [[0.06, 'li', 0], [T[0] - 0.4, 'lw', 0.3]], P = [[0.08, u.x, 0]]; T.forEach((t, i) => { const n = T[i + 1], X = W[i].x + SLZ_C[J[i]]; K.push(...slzCutK(t, J[i], i ? Math.min(0.24, (t - T[i - 1]) * 0.4) : 0.22)); if (n && n - t > 0.6) K.push([n - 0.36, 'lw', 0.2]); P.push([t - 0.02, X, y(W[i]), 'walk'], [t + 0.14, X - 10, y(W[i])]); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], slzDef({ wt: 8, str: 0.52, slzK: i, slzJ: J[i] }))), { P, fl: [[0, 1]], kd: { m: 'walk', T, W, J }, home: slzHome({ at: 0.52, dur: 0.8, hop: 0 }), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, () => [-24, 4, 0.44]) }); stvStay(a);
}
// CAREFUL. The ground's bad there. He gets hold of somebody's elbow, and makes sure they've got it, and then he cuts
function slzCarePlan(F, a) {
  const u = a.actor, [T] = slz3T(F, a.id), g = sfkOne(a), X = g.x + 47, y = sfkGy(a, g, 1), c = T - 0.98; sfkSet(F, a, [[0.06, 'li', 0], [c - 0.2, 'lw', 0.24], [c, 'cfA', 0.2], [c + 0.36, 'cfA', 0], [c + 0.52, 'cfB', 0.18]].concat(slzCutK(T, 'c3', 0.26)), [sfkB(a, T, g, slzDef({ wt: 12, str: 1.02, slzK: 0, slzJ: 'c3' }))],
    { P: [[0.08, u.x, 0], [c - 0.04, X, y, 'walk'], [c + 0.44, X, y], [T - 0.2, g.x + SLZ_C.c3 + 14, y, 'walk'], [T, g.x + SLZ_C.c3, y, 'in'], [T + 0.3, g.x + SLZ_C.c3 - 4, y]], fl: [[0, 1]], kd: { m: 'care', T: [T], W: [g], J: ['c3'], g, c }, home: slzHome({ at: 0.5, dur: 0.6, hop: 0 }),
      carry: (h, s, z, A) => { if (h !== g) return null; const r = slzGo(h, A.blows[0], s - T, -38, 6, 0.6); if (r) return r; const k = s < c ? smooth(clamp((s - c + 0.24) / 0.22, 0, 1)) : 1 - smooth(clamp((s - c - 0.1) / 0.3, 0, 1)); return k > 0 ? { dx: -9 * k, up: -2 * k, roll: 0, piv: 20 } : null; } }); stvStay(a);
}
// IT HUMS. Two notes, one down and one up. Everybody waits for the second one, and so does he
const SLZ_HU = { n1: 0.7, n2: 1.45 };
function slzHumPlan(F, a) {
  const u = a.actor, q = SLZ_HU, N2 = q.n2 + [0, 0.3, 0.55][Math.floor(F.rng() * 3)], T = [0.5, 0.8, 1.4, 1.7].map(t => N2 + t), W = jgWho(F, a, 4), y = h => sfkGy(a, h, 1), J = ['c1', 'c2', 'c3', 'c1'], K = [[0.06, 'li', 0], [q.n1, 'hu', 0.36], [T[0] - 0.24, 'hu', 0]], P = [[T[0] - 0.36, u.x, 0]]; T.forEach((t, i) => { const X = W[i].x + SLZ_C[J[i]]; K.push(...slzCutK(t, J[i], i ? 0.13 : 0.2)); P.push([t - 0.02, X, y(W[i]), 'out'], [t + 0.1, X - 6, y(W[i])]); });
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], slzDef({ wt: 6, str: 0.4, slzK: i, slzJ: J[i] }))), { P, fl: [[0, 1]], kd: { m: 'hum', T, W, J, n1: q.n1, n2: N2 }, home: slzHome({ at: 0.5, dur: 0.7, hop: 0 }), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, () => [-20, 3, 0.36]) }); stvStay(a);
}
// THE BEARER'S CUT, one-handed
function slzBearPlan(F, a) {
  const u = a.actor, [T] = slz3T(F, a.id), g = sfkOne(a), X = g.x + SLZ_C.br, y = sfkGy(a, g, 1); sfkSet(F, a, [[0.06, 'li', 0], [0.42, 'brW', 0.34], [T - 0.24, 'brA', T - 0.7], [T - 0.05, 'brA', 0], [T, 'brC', 0.05, 'in'], [T + 0.06, 'brC', 0], [T + 0.22, 'brF', 0.14, 'out'], [T + 0.5, 'brF', 0]], [sfkB(a, T, g, slzDef({ wt: 16, str: 1.34, slzK: 0, slzJ: 'br' }))],
    { P: [[0.12, u.x, 0], [T - 0.2, Math.max(X + 34, lerp(u.x, X, 0.62)), y * 0.7, 'walk'], [T - 0.06, Math.max(X + 40, lerp(u.x, X, 0.58)), y * 0.7], [T, X, y, 'in'], [T + 0.4, X - 8, y, 'out']], fl: [[0, 1]], kd: { m: 'bear', T: [T], W: [g], J: ['br'], g }, home: slzHome({ at: 0.66, dur: 0.7, hop: 0 }), carry: (h, s, z, A) => slzLate(A.blows, h, s, A, () => [-70, 12, 0.8]) }); stvStay(a);
}
// what he does in parts two and three when it's his turn
function slzAi2(F, u) {
  const m = u.mem; if (F.slzP !== 3) return sfkSay(u, 'slzCut'); if (!m.n3) { m.n3 = 1; return sfkSay(u, 'slzCut'); }
  return sfkPick(F, u, [['slzCut', 1], ['slzTurn', 1], ['slzWalk', 1.1], ['slzCare', sfkAgo(u, 'slzCare') > 3 ? 0.8 : 0], ['slzHum', sfkAgo(u, 'slzHum') > 2 ? 1 : 0], ['slzBear', sfkAgo(u, 'slzBear') > 2 ? 0.9 : 0]]);
}
// ---------------------------------------------------------------- part four. F.slz4 { st, i }: Simon, Sophie, Tess, then Celestia, then Ash till he's got it
const SLZ_TOP = { set: 1.2, hum: 2.3, end: 6.4 }, SLZ_X4 = [140, 226, 308, 380, 474, 596], SLZ_IX4 = { duelist: 1, mage: 2, archer: 3, healer: 4, hero: 5 }, SLZ_HP = 1.15;
function slzFour(F, u) {
  const S = F.slz4 || (F.slz4 = { st: 'up', i: 0, n: 0, x: 0 }), go = (q, id) => slzDo(F, q, id, q === u ? u : u);
  if (S.st === 'up') { slzUpAll(F, 0.3); S.L = ['duelist', 'mage', 'archer', 'healer', 'hero'].filter(k => slzWho(F, k)); F.slzHeld = []; S.st = 'run'; return go(u, 'slzTop'); }
  const k = S.L[S.i], h = slzWho(F, k);
  if (S.st === 'run') { if (!F.units.includes(h)) { slzIn(F, h); F.phase = 'gap'; F.gapT = F.t + 0.25; return true; } S.x0 = S.x; S.x = SLZ_IX4[k]; S.st = k === 'hero' ? 'last' : 'by'; return go(h, k === 'healer' ? 'slzSorry' : 'slzHold_' + k); }
  if (S.st === 'by') { F.slzHeld.push(k); S.i++; S.st = 'run'; return slzFour(F, u); }
  if (S.st === 'last') { const a = F.lastAct, hit = a && a.blows.some(b => b.grade && b.grade !== 'miss'); if (!hit) { S.n++; fightEmit(F, 'slzNick', { unit: h, dmg: 0, k: 'top' }); S.st = 'last'; return go(h, 'slzHold_hero' + Math.min(2, S.n)); } S.st = 'over'; return go(u, 'slzOver'); }
  if (S.st === 'over') { S.st = 'done'; fightOdWin(F); u.minHp = 0; F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); return true; }
  return false;
}
// ---------------------------------------------------------------- the moves
{
  const bare = (name, who, end, lead, o) => Object.assign({ name, who, ranged: true, bare: true, noCut: true, noCounter: true, delay: 0, lead, blows: [], tail: [], end, slzQ: true }, o || {}), his = (name, end, K, P, o) => bare(name, 'strangerlast', end, K, Object.assign({ prep: (F, a) => { a.sf = { K: [], P: P(a.actor), fl: [[0, 1]], own: true, kd: Object.assign({ m: o.m, T: [] }, o.kd || {}), home: null }; }, camTall: 170 }, o));
  const stay = u => [[0, u.x, 0]], M = {};
  M.slzCome = his('They Said Yes', 9.8, [[0.2, 'si', 0], [1.0, 'tpB', 0.5], [3.6, 'tpB', 0], [4.2, 'su', 0.5], [6.4, 'su', 0], [7.0, 'tpH', 0.5], [8.2, 'si', 0.4], [9.8, 'si', 0]], stay, { m: 'come' });
  M.slzTwo = slzMr('Two of Them', slzTwoPlan, { slzQ: true, noCounter: true, delay: 0.1, tail: [[0.3, 'si', 0.2], [0.6, 'si', 0]], end: 0.62, camTall: 150 });
  M.slzTip = his('Still Open', 7.6, [[0.2, 'si', 0], [2.2, 'su', 0.5], [4.4, 'tpH', 0.5], [5.0, 'lw', 0], [5.6, 'tpA', 0.34], [6.2, 'tpA', 0], [6.6, 'lw', 0.3], [7.4, 'li', 0.3]], u => [[4.6, u.x, 0], [5.4, 522, 0, 'walk'], [6.3, 522, 0], [7.3, u.x, 0, 'walk']], { m: 'tip' });
  Object.assign(M, {
    slzCut: slzMv('Plain Cut', slzCutPlan, { delay: 0.5, tail: [[0.4, 'c1C', 0], [0.7, 'li', 0.3]], end: 1.02 }), slzTurn: slzMr('Turn Round', slzTurnPlan, { delay: 0.5, tail: [[0.4, 'cbC', 0], [0.8, 'lw', 0.24], [1.26, 'li', 0.3]], end: 1.3 }),
    slzWalk: slzMr('If I May', slzWalkPlan, { delay: 0.55, tail: [[0.4, 'c2F', 0], [0.8, 'lw', 0.3], [1.3, 'li', 0.3]], end: 1.34 }), slzCare: slzMv('Careful', slzCarePlan, { delay: 0.55, tail: [[0.44, 'c3F', 0], [0.76, 'lw', 0.3], [1.08, 'li', 0.3]], end: 1.12 }),
    slzHum: slzMr('It Hums', slzHumPlan, { delay: 0.5, tail: [[0.4, 'c1C', 0], [0.72, 'lw', 0.3], [1.18, 'li', 0.3]], end: 1.22 }), slzBear: slzMv("The Bearer's Cut", slzBearPlan, { delay: 0.6, tail: [[0.6, 'brF', 0], [0.92, 'lw', 0.34], [1.34, 'li', 0.3]], end: 1.38 }),
  });
  // the catch: three, two or one presses of their own kind, in one of three rhythms
  const get = {
    mage: T => ({ kind: 'cast', seq: 'QEW'.slice(0, T.length), qte: { groups: [T.map((_, i) => i)] }, lead: [[0.16, 'ready', 0.14]], blows: T.map((t, i) => ({ at: t, input: 'qew'[i], beat: true, wt: 0, sfx: 'mote', keys: [[-0.16, ['boltA', 'boltB', 'boltC'][i], 0.1], [0, ['boltAh', 'boltBh', 'boltCh'][i], 0.04, 'in'], [0.14, ['boltAh', 'boltBh', 'boltCh'][i], 0.08]] })), tail: [[0.2, 'boltPull', 0.12], [0.5, 'vicCatch', 0.16], [0.9, 'vicCatch', 0]] }),
    archer: T => ({ lead: [[0.12, 'nock', 0.1]], blows: T.map((t, i) => ({ at: t, input: 'hold', beat: true, wt: 0, arrow: 1, wind: -0.44, sfx: 'draw', keys: [[-0.4, 'draw', 0.12], [-0.12, 'full', 0.14], [0, 'loose', 0.04, 'in'], [0.12, 'looseF', 0.08]] })), tail: [[0.24, 'looseF', 0.1], [0.5, 'nbCatch', 0.16], [0.9, 'nbKeep', 0.2]] }),
    duelist: T => ({ prompt: () => 'Press as it reaches him', lead: [[0.12, 'ready', 0.1]], blows: T.map((t, i) => ({ at: t, input: 'q', beat: true, wt: 0, wind: -0.12, keys: [[-0.12, ['riG', 'flG', 'riG'][i], 0.1], [0, ['ri', 'fl', 'ri'][i], 0.03, 'in'], [0.12, ['riF', 'flF', 'riF'][i], 0.08, 'out']] })), tail: [[0.2, 'flF', 0.1], [0.44, 'cfCatchG', 0.12], [0.56, 'cfCatch', 0.06], [0.9, 'cfCatchF', 0.2]] }),
    healer: T => ({ kind: 'song', song: { start: 0.2, rest: 0.2, pats: [T.map(t => t - T[0])], notes: [[74, 78, 81].slice(0, T.length)], callKeys: () => [] }, lead: [[0.12, 'ready', 0.1]], blows: T.map((t, i) => ({ at: t, input: 'press', beat: true, answer: true, wt: 0, wind: -0.04, keys: [[-0.12, ['swA', 'swB', 'swA'][i], 0.1], [0, ['tollL', 'tollRU', 'tollL'][i], 0.05, 'in']] })), tail: [[0.2, 'raiseUp', 0.14], [0.5, 'raise', 0.12], [0.9, 'raise', 0]] }),
    hero: T => ({ prompt: () => 'Press as it reaches you', lead: [[0.12, 'ready', 0.1]], blows: T.map((t, i) => ({ at: t, input: 'press', beat: true, wt: 0, wind: -0.16, keys: [[-0.14, ['gatherA', 'gatherB', 'gatherC'][3 - T.length + i], 0.12], [0, ['cutA', 'cutB', 'cutC'][3 - T.length + i], 0.04, 'in'], [0.12, ['followA', 'followB', 'followC'][3 - T.length + i], 0.08, 'out']] })), tail: [[0.3, 'followC', 0.1], [0.7, 'settle', 0.2], [0.9, 'ready', 0.16]] }),
  };
  for (const k in get) for (let n = 1; n < 4; n++) for (let r = 0; r < 3; r++) { const t = SLZ_GT[r].slice(3 - n), T = t.map(x => x - t[0] + 1.05); M['slzGet' + k + n + r] = Object.assign({ name: 'Catch It', who: k, ranged: true, noCut: true, noCounter: true, delay: 0.1, slzQ: true, slzGet: n, slzT: T, end: 0.95 }, get[k](T)); }
  // and what they do with it. The swing's at SLZ_CT.hit
  const q = SLZ_CT, got = {
    frost: ['mage', [[0.1, 'vicCatch', 0.1], [q.go - 0.1, 'vicCatch', 0], [q.go + 0.16, 'wishPull', 0.2], [q.hit - 0.06, 'wishPull', 0], [q.hit, 'wishDown', 0.05, 'in'], [q.hit + 0.2, 'wishDownF', 0.12, 'out'], [q.set - 0.5, 'wishDownF', 0], [q.set, 'settle', 0.4], [q.lit + 0.3, 'vic', 0.3], [SLZ_GOT - 0.2, 'idle', 0.3]]],
    pair: ['duelist', [[0.1, 'cfCatchF', 0.1], [q.go - 0.2, 'salute', 0.4], [q.go, 'spA', 0.12], [q.go + 0.1, 'spB', 0.06], [q.go + 0.2, 'spTk', 0.06], [q.go + 0.3, 'spTkB', 0.06], [q.hit + 0.1, 'spA', 0.06], [q.hit + 0.2, 'spB', 0.06], [q.hit + 0.3, 'spTk', 0.06], [q.hit + 0.4, 'spTkB', 0.06], [q.hit + 0.5, 'spA', 0.06], [q.hit + 0.6, 'spB', 0.06], [q.hit + 0.74, 'dsStop', 0.1], [q.set - 0.3, 'dsStop', 0], [q.set, 'bow', 0.4], [q.lit + 0.5, 'bow', 0], [SLZ_GOT - 0.2, 'idle', 0.4]]],
    heavy: ['healer', [[0.1, 'raise', 0.1], [0.6, 'dkG', 0.4], [q.go - 0.2, 'dkG', 0], [q.go + 0.14, 'raiseUp', 0.3], [q.hit - 0.05, 'raise', 0.14], [q.hit, 'dkO', 0.05, 'in'], [q.set - 0.3, 'dkO', 0], [q.set, 'settle', 0.3], [q.lit + 0.3, 'vic', 0.3], [SLZ_GOT - 0.2, 'idle', 0.3]]],
    long: ['archer', [[0.1, 'nbKeep', 0.1], [q.go - 0.4, 'nbKeep', 0], [q.go - 0.1, 'ghRaise', 0.26], [q.go + 0.1, 'ghBow', 0.16], [q.hit - 0.04, 'ghFull', 0.18], [q.hit, 'ghLoose', 0.04, 'in'], [q.hit + 0.3, 'ghWide', 0.16], [q.set, 'ghWatch', 0.4], [q.lit + 0.6, 'ghWatch', 0], [SLZ_GOT - 0.2, 'idle', 0.4]]],
    hook: ['hero', [[0.1, 'settle', 0.1], [0.5, 'ready', 0.2], [SLZ_GOT - 0.2, 'idle', 0.4]]], thin: ['hero', [[0.1, 'ready', 0.1], [0.6, 'idle', 0.3], [SLZ_GOT - 0.2, 'idle', 0]]],
  };
  for (const k in got) M['slzGot_' + k] = bare(CSW_NAME[k], got[k][0], SLZ_GOT, got[k][1], { ally: true, slzGot: k, prompt: () => '' });
  // part four
  const hp = SLZ_HP; M.slzTop = his('Nobody Left to Ask', SLZ_TOP.end, [[0.1, 'li', 0], [0.9, 'tpA', 0.5], [SLZ_TOP.hum - 0.4, 'tpA', 0], [SLZ_TOP.hum, 'tpB', 0.36], [SLZ_TOP.end - 0.3, 'tpB', 0], [SLZ_TOP.end, 'tpR', 0.24]], stay, { m: 'top', noName: true });
  M.slzOver = his('Over the Top', 7.8, [[0.02, 'tpU', 0.04], [2.4, 'tpU', 0], [2.9, 'eA', 0.5], [7.8, 'eA', 0]], stay, { m: 'over', noName: true });
  const hold = (k, blows, lead, tail, end, o) => Object.assign({ prompt: k === 'mage' || k === 'archer' ? undefined : () => 'Press as he gets to ' + (k === 'hero' ? 'you' : 'him'), name: '', who: k, ranged: true, noCut: true, noCounter: true, delay: 0, slzQ: true, slzHold: k, lead, blows, tail, end }, o || {});
  M.slzHold_duelist = hold('duelist', [0, 0.3, 0.52].map((d, i) => ({ at: hp + d, input: 'q', beat: true, wt: 0, wind: -0.1, keys: [[-0.1, ['riG', 'flG', 'riG'][i], 0.08], [0, ['ri', 'fl', 'ri'][i], 0.03, 'in']] })), [[0.3, 'ready', 0.2]], [[0.5, 'riF', 0.2], [0.9, 'settle', 0.24]], 1.38);
  M.slzHold_mage = hold('mage', [{ at: hp, input: 'q', beat: true, wt: 0, keys: [[-0.3, 'thPull', 0.2], [0, 'csPush', 0.05, 'in'], [0.4, 'csPushH', 0.2]] }], [[0.3, 'ready', 0.2]], [[1.3, 'csPushH', 0], [1.8, 'settle', 0.4]], 2.2, { kind: 'cast', seq: 'Q', qte: { groups: [[0]] } });
  M.slzHold_archer = hold('archer', [{ at: hp, input: 'hold', beat: true, wt: 0, arrow: 1, wind: -0.5, sfx: 'draw', keys: [[-0.5, 'tsDraw', 0.16], [-0.14, 'tsFull', 0.2], [0, 'tsLoose', 0.04, 'in'], [0.2, 'tsBrace', 0.14], [0.5, 'tsHaul', 0.24]] }], [[0.3, 'ready', 0.2]], [[1.46, 'tsHaul', 0], [1.9, 'settle', 0.3]], 2.05);
  M.slzSorry = bare('Celestia', 'healer', 4, [[0.3, 'ready', 0.2], [0.8, 'idle', 0.3], [4, 'idle', 0]], { slzHold: 'healer', prompt: () => '' });
  for (let n = 0; n < 3; n++) M['slzHold_hero' + (n || '')] = hold('hero', [{ at: hp + 0.9 + 0.35 * n, input: 'press', beat: true, wt: 0, wind: -0.3, keys: [[-0.9, 'brCoil', 0.3], [-0.5, 'fl1', 0.16], [-0.34, 'fl2', 0.12], [-0.2, 'fl3', 0.12], [-0.08, 'fl4', 0.1], [0, 'fl5', 0.05, 'in']] }], [[0.3, 'ready', 0.2]], [[0.3, 'fl5', 0], [0.6, 'settle', 0.24]], 0.62, { slzTry: n });
  Object.assign(MOVES, M); for (const id in M) MOVES[id].id = id; KITS.strangerlast.moves.push('slzCut', 'slzTurn', 'slzWalk', 'slzCare', 'slzHum', 'slzBear');
}
// ---------------------------------------------------------------- the rules
{
  const bench = F => F.comeIn && typeof ciOff === 'function' && ciOff(F).length > 0, him = slzHim; let CUR = null, IN = false;
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = him(F); if (u && F.slzP === 3) { F.slzL = 1; F.slzBy = 1; F.slzN = 0; F.ciEager = true; } return F; };
  const tf0 = fightTurnFx; fightTurnFx = function (F) { CUR = F; const u = him(F); if (u && !F.over && !u.down && !IN) { if (F.slzP === 2 || F.slzP === 4) { IN = true; try { if (F.slzP === 2 ? slzSix(F, u) : slzFour(F, u)) return true; } finally { IN = false; } } } return tf0.apply(this, arguments); };
  const fu0 = fightUpdate; fightUpdate = function (F) { CUR = F; return fu0.apply(this, arguments); };
  // which side it's coming from: 1 the front. Somebody running in comes up behind him
  const side = a => (a && (a.comeIn || a.slzB) ? 0 : 1);
  const fd0 = fightDamage; fightDamage = function (from, to) { const n = fd0.apply(this, arguments); if (!CUR || !slzIs(to) || !from || from.side !== 'hero') return n; const P = CUR.slzP; if (P === 2 || P === 4) return 0; if (P !== 3) return n; const a = CUR.act && CUR.act.actor === from ? CUR.act : null, s = side(a); if (CUR.slzL === s) { if (a) a.slzNo = true; return 0; } return n; };
  // their hands just don't: nothing about it counts
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const u = him(F); if (!u || F.slzP !== 3 || a.actor.side !== 'hero' || a.move.ally || F.slzL !== side(a)) { const hp = u ? u.hp : 0, r = fr0.apply(this, arguments); if (u && F.slzP === 3 && a.actor.side === 'hero' && u.hp < hp) F.slzBy = side(a); return r; } const was = { stag: u.stag, fx: Object.assign({}, u.fx), next: u.next, broken: u.broken }, r = fr0.apply(this, arguments); Object.assign(u, was); if (!b.def.beat && !a.slzSd) { a.slzSd = true; fightEmit(F, 'slzNo', { unit: u, by: a.actor }); } return r; };
  // he turns it toward whoever hit him last, when it's his move
  // (with nobody left to run in, only once he's been open for a turn: one fighter on their own has to get their go too)
  const fs0 = fightStart; fightStart = function (F, q, id) { if (F.slzP === 3 && slzIs(q) && !(MOVES[id] && MOVES[id].slzQ) && (bench(F) || F.slzL || F.slzN > 0)) slzFace(F, F.slzBy == null ? 1 : F.slzBy); return fs0.apply(this, arguments); };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = ea0.apply(this, arguments), u = him(F); if (!u) return r; if (a && a.slzCh) a.actor.next = a.slzNx; if (F.over || u.down) return r;
    if (F.slzP === 3 && a) { if (a.comeIn && F.slzBy === 0) slzFace(F, 0); if (a.actor === u && F.comeIn) F.ciAt = null; if (u.hp <= u.hpMax * 0.1 + 1) { F.slzP = 4; F.ciEager = false; u.minHp = 1; fightEmit(F, 'slzPart', { unit: u, n: 4 }); } } return r; };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const r = nt0.apply(this, arguments), u = him(F), q = F.turn; if (!u || F.slzP !== 3 || F.over || !q || q.side !== 'hero' || F.phase !== 'menu') return r;
    if (F.slzL === 1 && !q.down && q.hp < q.hpMax) { const n = Math.min(q.hpMax - q.hp, Math.max(1, Math.round(q.hpMax * SLZ_WARM))); q.hp += n; fightEmit(F, 'heal', { unit: q, heal: n }); }
    // nobody left to run in: he looks behind him by himself
    F.slzN++; if (!bench(F) && F.slzL === 1 && F.slzN > 1) { slzFace(F, 0); F.slzN = 1; } return r; };
  if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t) { const v = av0.apply(this, arguments); return F && F.slzP === 3 && t && slzIs(t) && v > 0 && F.slzL === 1 && MOVES[id] && !MOVES[id].comeIn ? v * 0.03 : v; }; }
  rfeReady(() => {
    SFK_STAT.push((F, u, add) => { if (slzIs(u) && F.slzP === 3) add(F.slzL ? 'slzLampF' : 'slzLampB'); });
    sfkGloss([{ id: 'slzLampF', name: 'The Lamp, Toward You', icon: 'slzLampF', short: 'Attacks from the front do nothing. A swap puts a fighter behind him.', full: "He is holding the lamp toward the party. Attacks from the front stop by themselves and do nothing. Whoever swaps in comes from behind him and hits. This side is warm: each fighter heals a little at the start of their turn." },
      { id: 'slzLampB', name: 'The Lamp, Behind Him', icon: 'slzLampB', short: "Open from the front.", full: "He is holding the lamp behind him, so attacks from the front hit him. When he next moves he turns it toward whoever hit him last." }]);
  });
}
function slzFace(F, s) { if (F.slzL === s) return; F.slzL = s; F.slzN = 0; F.ciEager = s === 1; F.slzLt = F.t; fightEmit(F, 'slzTurnL', { unit: slzHim(F), s }); }
