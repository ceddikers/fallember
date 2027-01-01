'use strict';
// YOUR OWN SHADOWS (area 6 act 3, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). Their rules and moves: data and engine only, this runs in Node. Names of its own start with shw.
//
// One each for whoever's on the stage, flat black with a thin gold edge, longer than they should be, and still joined to your heels. One health bar.
//
// THEIR RULE: THEY DO WHAT YOU DID. The shadow of whoever moved last does that move back at them, with the same gaps and up to 5 hits. Hits very close together become one.
//  - the same move twice running comes back backward;
//  - brace and it braces: half as much from everything till its next turn, and it's lost this one. Heal, and it heals (SHW_MEND);
//  - what's too big to copy (an ultimate, a pair move) isn't: it does that fighter's last ordinary move, or their plain attack.
//
//   shwDid     What You Did    your own last move                                                  as many as it had, 5 at most
//   shwFeet    By the Feet     it's still got hold of your heels. It pulls, and then the arm comes down     2
//   shwEven    Evening         the light goes low and they get long, right across the picture      3, wild
//   shwEach    One Each        all of them at once, each with the end of its own fighter's move    3, wild
//   shwGuard, shwMend          it braces, it heals
//   shwNoon    NOON            (once, under 30%) no shadows at all. Then they stand up             one from each, and 2 on everyone
const SHW_LOW = 0.3, SHW_HALF = 0.5, SHW_MEND = 0.045, SHW_GO = 0.62, SHW_FIRST = 1.15, shwIs = u => !!u && u.kind === 'shades';
const SHW_BASIC = { hero: 'heroChain', mage: 'wispBolts', duelist: 'duelString', archer: 'bowShot', healer: 'lanternToll' }, SHW_HOW = { hero: 'blade', duelist: 'thin', mage: 'bolt', archer: 'arrow', healer: 'ring' };
const SHW_BT = {
  shwFeet: [[0.14, 0.76], [0.44, 1.02], [0, 1.34]], shwEven: [[0, 0.98, 0.76], [0.34, 0.76, 1.12], [0.16, 1.2, 0.66]], shwEach: [[0, 0.74, 0.62], [0.26, 0.58, 0.94], [0.12, 0.98, 0.54]],
  // how much later the first is, what's between the three of them, how long till they lift them all together, and how long till they fall
  shwNoon: [[0, 1.5, 1.24, 1.86, 1.5], [0.34, 1.24, 1.5, 1.66, 1.7], [0.18, 1.38, 1.06, 2.06, 1.36]],
};
const SHW_ROW = { spread: 'row', mix: true, wild: true, carryAll: true }, SHW_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }];
const shwB = (a, T, h, def) => sfkB(a, T, h, Object.assign({ wt: 10, big: true, ranged: true }, def));
// what each of the party did. of[id]: { u, id: the last thing they did, n: how many times running, mv: the last ordinary move of theirs { id, name, T, end, all, skill, act } }. last: whose was the last of all
const shwOf = F => F.shw || (F.shw = { of: {}, last: null, used: null });
// hits too close together to block are one hit. The last one's always there
function shwThin(L, gap = 0.3, most = 5) { const Q = L.slice().sort((a, b) => a - b), R = []; for (const x of Q) if (!R.length || x - R[R.length - 1] >= gap) R.push(x); const z = Q[Q.length - 1]; if (R[R.length - 1] !== z) R[R.length - 1] = z; while (R.length > most) R.splice(R.length - 2, 1); return R; }
function shwNote(F, a) {
  const u = a.actor, m = a.move; if (!u || u.side !== 'hero' || a.comeIn || !m) return; const S = shwOf(F), o = S.of[u.id] || (S.of[u.id] = { u, id: null, n: 0, mv: null }), K = KITS[u.kind] || {};
  o.n = o.id === a.id ? o.n + 1 : 1; o.id = a.id; const T = (a.blows || []).map(b => b.L - a.t0).filter(x => x > 0.1);
  const what = a.id === (K.brace || 'brace') || a.id === 'brace' ? 'brace' : m.ally ? 'mend' : !T.length || m.ult || m.pair || m.scene || a.tagIn || /^(slz|rmLock)/.test(a.id) ? 'big' : 'hit';
  if (what === 'hit') o.mv = { id: a.id, name: m.name, T: shwThin(T), end: Math.max(...T) + (m.end || 0.6), all: !!m.all, skill: a.id !== SHW_BASIC[u.kind], act: a, n: o.n }; S.last = { u, what }; S.used = null;
}
// whose shadow it is this time, and what it's going to do
function shwWho(F) { const S = shwOf(F), L = F.living('hero'); if (S.last && L.includes(S.last.u)) return S.last.u; return L.filter(h => S.of[h.id] && S.of[h.id].mv)[0] || L[0]; }
function shwMove(F, h) { const o = shwOf(F).of[h.id]; if (o && o.mv) return o.mv; const id = SHW_BASIC[h.kind] || 'heroChain', m = MOVES[id] || { name: 'Attack', blows: [{ at: 0.5 }, { at: 0.95 }], end: 0.6 }, T = m.blows.map(b => b.at); return { id, name: m.name, T: shwThin(T), end: Math.max(...T) + (m.end || 0.6), all: false, skill: false, act: null, n: 1 }; }

// WHAT YOU DID. rec: where in the recording it is, at s seconds: rec = rev ? sum - (s - go) : s - go + from
function shwDidPlan(F, a) {
  const u = a.actor, g = sfkOne(a), mv = shwMove(F, g), rev = mv.n > 1 && mv.n % 2 === 0, t0 = mv.T[0], tz = mv.T[mv.T.length - 1], from = Math.max(0, t0 - SHW_FIRST), sum = t0 + tz, R = rev ? mv.T.map(x => sum - x).reverse() : mv.T, T = R.map(x => SHW_GO + x - from), n = T.length, all = mv.all && F.living('hero').length > 1;
  const tot = all ? 1.5 : mv.skill ? 2.1 : 1.76, w = i => (i === n - 1 ? 1.5 : 1), sw = T.reduce((s, x, i) => s + w(i), 0), B = []; T.forEach((t, i) => { const def = { str: tot * w(i) / sw, wt: n > 3 ? 8 : 11, shw: 'did', shwI: i, shwN: n, shwH: SHW_HOW[g.kind] || 'blade' }; if (all) B.push(...rfeAll(F, a, t, def)); else B.push(shwB(a, t, g, def)); });
  sfkSet(F, a, [[0.01, 'idle', 0]], B, { m: 'did', who: g, mv, rev, all, from, sum, go: SHW_GO, T, W: T.map(() => g), P: [[0, u.x, 0]], past: true, fl: [[0, 1]], home: { at: 0.9, dur: 0.02 } }); a.move = Object.assign({}, a.move, { end: Math.max(1, mv.end - tz + 0.55) });
}
// BY THE FEET. It lies down, it's at your heels, a hand comes up out of the grass, and shuts. Then the whole arm
function shwFeetPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [b0, b1] = jgBeat(F, a, SHW_BT.shwFeet), T1 = 1.5 + b0, T2 = T1 + b1;
  sfkSet(F, a, [[0.01, 'idle', 0]], [shwB(a, T1, g, { str: 0.84, wt: 9, shw: 'feet', shwI: 0 }), shwB(a, T2, g, { str: 1.16, wt: 14, shw: 'feet', shwI: 1 })], { m: 'feet', who: g, T: [T1, T2], W: [g, g], P: [[0, u.x, 0]], past: true, fl: [[0, 1]], home: { at: 0.9, dur: 0.02 } });
}
// EVENING. on: the light's low. Each hit is one long shadow, lying right across the grass, and what it's holding goes through you at the feet
function shwEvenPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SHW_BT.shwEven), W = jgWho(F, a, 3), on = 1.2, T = [on + 0.72 + B[0]]; for (let i = 1; i < 3; i++) T.push(T[i - 1] + B[i]);
  sfkSet(F, a, [[0.01, 'idle', 0]], T.map((t, i) => shwB(a, t, W[i], { str: [0.72, 0.72, 0.86][i], wt: 11, shw: 'even', shwI: i })), { m: 'even', on, T, W, off: T[2] + 0.55, P: [[0, u.x, 0]], past: true, fl: [[0, 1]], home: { at: 1.1, dur: 0.02 } });
}
// ONE EACH. They all go at once, and each does the end of what its own fighter did last
function shwEachPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SHW_BT.shwEach), L = F.living('hero').slice(), W = L.length > 2 ? [0, 0, 0].map(() => L.splice(Math.floor(F.rng() * L.length), 1)[0]) : jgWho(F, a, 3), T = [1.42 + B[0]]; for (let i = 1; i < 3; i++) T.push(T[i - 1] + B[i]);
  sfkSet(F, a, [[0.01, 'idle', 0]], T.map((t, i) => shwB(a, t, W[i], { str: [0.7, 0.7, 0.8][i], wt: 11, shw: 'each', shwI: i, shwH: SHW_HOW[W[i].kind] || 'blade' })), { m: 'each', T, W, mvs: W.map(h => shwMove(F, h)), P: [[0, u.x, 0]], past: true, fl: [[0, 1]], home: { at: 1.0, dur: 0.02 } });
}
// NOON.   sun: it starts to climb. in: they start to run in under your feet. wh: it's all white (and where everybody is changes). qt: it's quiet. up: hands. st: they're standing. T: one from each. all: they lift them all together. T4: down. ov: the sun goes over. TF: they fall. bk: everybody's back
function shwNoonPlan(F, a) {
  const u = a.actor, B = jgBeat(F, a, SHW_BT.shwNoon), L = F.living('hero').slice(0, 3), sun = 0.7, wh = 3.0, up = 4.5, st = 5.9, T = [st + 1.0 + B[0]], N = Math.max(1, L.length); let W = L.slice(); if (a.want && W.includes(a.want)) W = [a.want].concat(W.filter(h => h !== a.want)); while (W.length < 3) W.push(W[W.length % N]);
  for (let i = 1; i < 3; i++) T.push(T[i - 1] + B[i]); const T4 = T[2] + B[3], TF = T4 + B[4], bk = TF + 0.16, end = TF + 2.1;
  sfkSet(F, a, [[0.01, 'idle', 0]], T.map((t, i) => shwB(a, t, W[i], { str: 0.82, wt: 13, shw: 'noon', shwI: i, shwH: SHW_HOW[W[i].kind] || 'blade' })).concat(rfeAll(F, a, T4, { str: 0.62, wt: 13, shw: 'noon', shwAll: 1 }), rfeAll(F, a, TF, { str: 1.02, wt: 18, shw: 'noon', shwAll: 2 })), { m: 'noon', fin: true, L, W, T, sun, in: 1.4, wh, qt: 3.5, up, st, all: T[2] + 0.5, T4, ov: T4 + 0.5, TF, bk, end, P: [[0, u.x, 0]], past: true, fl: [[0, 1]], home: { at: 1.9, dur: 0.02 } });
  for (const b of a.blows) if (!b.def.shwAll) b.sfkFor = null; a.move = Object.assign({}, a.move, { end: end - TF });
}
// IT BRACES, IT HEALS. That's its turn
function shwQuiet(F, a, m, at, fn) { const u = a.actor, g = shwWho(F); a.sf = { m, who: g, T: [at], W: [], P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 } }; se5Due(F, a.t0 + at, () => { if (!u.down && !u.broken) fn(u); }); }
const shwMv = (name, prep, o) => Object.assign({ name, who: 'shades', ranged: true, delay: 1, camTall: 172, carryAll: true, prep, lead: [], blows: SHW_B1, tail: [], end: 1.5 }, o), SHW_BARE = { bare: true, noCounter: true, blows: [], delay: 0.8 };
Object.assign(MOVES, {
  shwDid: shwMv('What You Did', shwDidPlan, { aimAt: F => shwWho(F) }), shwFeet: shwMv('By the Feet', shwFeetPlan, { end: 1.7 }), shwEven: shwMv('Evening', shwEvenPlan, Object.assign({}, SHW_ROW, { end: 1.9 })), shwEach: shwMv('One Each', shwEachPlan, Object.assign({}, SHW_ROW, { end: 1.6 })),
  shwGuard: shwMv('It Braces', (F, a) => shwQuiet(F, a, 'guard', 0.7, u => { u.shwBr = true; fightEmit(F, 'shwBr', { unit: u, on: true }); }), Object.assign({}, SHW_BARE, { aimAt: F => shwWho(F), end: 1.5 })),
  shwMend: shwMv('It Heals', (F, a) => shwQuiet(F, a, 'mend', 0.9, u => { const n = Math.max(0, Math.min(u.hpMax - u.hp, Math.ceil(u.hpMax * SHW_MEND))); u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); }), Object.assign({}, SHW_BARE, { aimAt: F => shwWho(F), end: 1.8 })),
  shwNoon: shwMv('NOON', shwNoonPlan, Object.assign({}, SHW_ROW, { delay: 1.2, end: 3 })),
});
KITS.shades = { name: 'Your Own Shadows', plaque: 'Your Shadows', art: 'shades', elite: true, hp: 3300, stats: { str: 80, mag: 34, def: 16, res: 14, spd: 38, eva: 0 }, stagger: 60, weak: ['light'], resist: ['earth'], immune: ['sleep'], pickY: 62, moves: ['shwDid', 'shwFeet', 'shwEven', 'shwEach', 'shwGuard', 'shwMend', 'shwNoon'],
  ai: (F, u) => {
    const m = u.mem, S = shwOf(F), L = S.last && F.living('hero').includes(S.last.u) ? S.last : null; if (u.hp / u.hpMax <= SHW_LOW && !m.shwNoon) { m.shwNoon = true; return sfkSay(u, 'shwNoon'); }
    if (L && !S.used && (L.what === 'brace' ? m.last !== 'shwGuard' : L.what === 'mend' && m.last !== 'shwMend')) { S.used = L.what; return sfkSay(u, L.what === 'brace' ? 'shwGuard' : 'shwMend'); }
    const own = L && S.of[L.u.id] && S.of[L.u.id].mv, r = F.rng(); if (own && r < (m.last === 'shwDid' ? 0.34 : 0.72)) return sfkSay(u, 'shwDid');
    const two = F.living('hero').length > 1, moved = F.living('hero').filter(h => S.of[h.id] && S.of[h.id].mv).length; return sfkPick(F, u, [['shwFeet', 1], ['shwEven', 1.05], ['shwEach', moved > 1 && two ? 1.05 : 0]]);
  } };

{
  const fe0 = fightEmit; fightEmit = function (F, type, o) {
    const r = fe0.apply(this, arguments); if (!o || (type !== 'actEnd' && type !== 'turn')) return r;
    if (type === 'actEnd' && o.act && o.act.actor && o.act.actor.side === 'hero' && F.units.some(shwIs)) shwNote(F, o.act);
    if (type === 'turn' && shwIs(o.unit) && o.unit.shwBr) { o.unit.shwBr = false; fightEmit(F, 'shwBr', { unit: o.unit, on: false }); }
    return r;
  };
  const fu0 = fightUpdate; fightUpdate = function (F) { const r = fu0.apply(this, arguments); for (const u of F.units) if (shwIs(u) && u.shwBr && (u.broken || u.down)) { u.shwBr = false; fightEmit(F, 'shwBr', { unit: u, on: false }); } return r; };
}
{ const load = () => {
  RFE_KINDS.add('shades'); sfkFights('shades', 'Your Own Shadows', { low: 0.29, x: 492 }); for (const e of ['', 'Act', 'Low', 'One']) if (FIGHTS['shades' + e]) FIGHTS['shades' + e] = Object.assign({}, FIGHTS['shades' + e], { field: 'duneslate' });
  SFK_DMG.push((F, u) => (shwIs(u) && u.shwBr ? SHW_HALF : 1)); SFK_STAT.push((F, u, add) => { if (!shwIs(u)) return; add('shwCopy', 1); if (u.shwBr) add('shwBr', 1); });
  SFK_AUTO.push((F, u, id, m, t) => (shwIs(t) && t.shwBr ? -3 : 0));
  sfkGloss([{ id: 'shwCopy', name: 'Your Own Shadows', icon: 'shwCopy', short: 'They copy the last move back at whoever made it.', full: 'The shadow of whoever moved last does that move back at them, with the same gaps and up to 5 hits. Hits very close together become one. The same move twice in a row comes back backward. If the fighter braces, it braces. If the fighter heals, it heals. It can copy a skill, but not an ultimate.' }, { id: 'shwBr', name: 'Bracing', icon: 'shwBr', short: 'They take half damage until their next turn.', full: 'They copied a Brace. They take half damage until their next turn.' }]);
}; if (typeof sfkFights === 'function' && typeof RFE_KINDS !== 'undefined') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load); }
