'use strict';
// THE EIGHT (elite, area 5 act 1, plan 77 item 8): their moves, their rule, their mind (data and engine only). Drawn in theeight.js, effects in theeight-fx.js. Names start with egt.
//
// Eight enormous identical rowers in one long thin boat, and somebody very small at the end with a megaphone. They're out training. They've been out training for nine years. They do everything
// together, sitting in a row, and that includes walking.
//
// THEIR RULE: THE STROKE (u.egtRate, 1 to 6). She calls the rate, and it goes up by one every turn: each one is 12% more damage, and their next turn comes sooner. Land an attack on them with every press
// clean and it was her you hit: she loses count, all eight catch a crab in a heap, and it starts again from nothing (and they're late for their next turn).
// Downhill they like Easy All, and it's quicker. Uphill the boat slides back the way it came, and a clean block on its last hit makes her lose count too.
//
//   egtPull    Pull          eight oars come over like a wing closing: one, enormous
//   egtFeather Feather       the blades go round flat: low, then back again high
//   egtEasy    Easy All      they stop rowing. The boat doesn't: it comes through the row bow first (their one sweep)
//   egtPair    Bow Pair      two of them get up and see to somebody personally
//   egtOver    Shoulders     they pick the boat up, turn it over on top of you, and sit on it
//   egtFin     ONE MORE MILE (once, under 30%) they race your boat, and win
const EGT_LOW = 0.3, EGT_MAX = 6, EGT_UP = 0.12, EGT_SOON = 0.06, EGT_LATE = 0.3, egtIs = u => !!u && u.kind === 'theeight', egtN = u => (u && u.egtRate) || 0;
const EGT_BT = { egtPull: [0.4, 0.85, 1.35], egtFeather: [[0.1, 0.5], [0.42, 0.84], [0.22, 0.66]], egtEasy: [[0.46, 0.6], [0.62, 0.46], [0.52, 0.52]], egtPair: [[0.1, 0.52], [0.46, 0.8], [0.26, 0.64]], egtOver: [0.2, 0.62, 1.1], egtFin: [[1.05, 0.85, 0.68, 0.54], [0.96, 0.9, 0.62, 0.5], [1.12, 0.78, 0.7, 0.52]] };
// where the middle of the boat is when the oars reach somebody: they're off its front end
const EGT_OFF = 146, egtHome = o => Object.assign({ at: 0.6, dur: 0.72, steps: 5, back: true }, o || {});

function egtPullPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, EGT_BT.egtPull), cx = g.x + EGT_OFF, gy = sfkGy(a, g, 3), tb = 0.94, T = tb + 0.16 + w, K = [[0.18, 'call', 0.16, 'out'], [0.4, 'up', 0.18, 'out'], [tb, 'pl0', 0.3]];
  for (let t = tb + 0.2, i = 0; t < T - 0.2; t += 0.21, i++) K.push([t, i % 2 ? 'pl0' : 'pl0b', 0.19]); K.push([T - 0.09, 'pl1', 0.11], [T, 'pl2', 0.08, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.55, big: true, egtP: true })], { P: [[0, u.x, 0], [0.36, u.x, 0], [tb, cx + 4, gy, 'step'], [T - 0.1, cx + 12, gy], [T, cx, gy, 'in']], fl: [[0, 1]], pull: { tb, T }, home: egtHome() });
}
// low at T[0], and back the other way, high, at T[1]
function egtFeatherPlan(F, a) {
  const u = a.actor, g = sfkOne(a), [w, G] = jgBeat(F, a, EGT_BT.egtFeather), cx = g.x + EGT_OFF - 6, gy = sfkGy(a, g, 3), tb = 0.94, T = tb + 0.22 + w, T2 = T + G, K = [[0.18, 'call', 0.16, 'out'], [0.42, 'fe00', 0.2], [tb, 'fe0', 0.3]];
  for (let t = tb + 0.2, i = 0; t < T - 0.22; t += 0.2, i++) K.push([t, i % 2 ? 'fe0' : 'fe0b', 0.18]); K.push([T - 0.13, 'fe0b', 0.1], [T - 0.05, 'feM', 0.07, 'in'], [T, 'feL', 0.05, 'lin'], [T + 0.13, 'feP', 0.12, 'out']); if (G > 0.6) K.push([T2 - 0.3, 'feB', 0.2]); K.push([T2 - 0.09, 'feB2', 0.12], [T2, 'feH', 0.08, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 7, str: 0.62, egtL: 1 }), sfkB(a, T2, g, { wt: 9, str: 0.86, big: true, egtL: 2 })], { P: [[0, u.x, 0], [0.36, u.x, 0], [tb, cx + 6, gy, 'step'], [T - 0.1, cx + 10, gy], [T, cx, gy, 'in'], [T2 - 0.1, cx + 8, gy], [T2, cx - 4, gy, 'in']], fl: [[0, 1]], fea: { tb, T: [T, T2] }, home: egtHome() });
}
// two strokes, and then nobody's rowing. It goes on through all of them in one long bend, whoever it gets to first
function egtEasyPlan(F, a) {
  const u = a.actor, H = sfkRow(F).H, G = jgBeat(F, a, EGT_BT.egtEasy), hill = typeof lnK === 'function' ? Math.sign(lnK(F, u)) : 0, n = Math.max(2, H.length), W = H.slice(), k = hill > 0 ? 0.92 : 1, tg = 1.12, T = [tg + 0.44 * k]; for (let i = 1; i < n; i++) T.push(T[i - 1] + G[(i - 1) % G.length] * k);
  for (let i = W.length - 1; i > 0; i--) { const j = Math.floor(F.rng() * (i + 1)); [W[i], W[j]] = [W[j], W[i]]; } while (W.length < n) W.push(H[0]);
  const P = [[0, u.x, 0], [0.34, u.x, 0], [0.56, u.x + 14, 0], [0.74, u.x + 2, 0, 'in'], [0.92, u.x + 18, 0], [tg, u.x - 16, 0, 'in']]; let c = u.x - 30; T.forEach((t, i) => { const g = W[i]; c = Math.min(c - (i ? 38 : 20), g.x + [128, 66, 8, -30][Math.min(3, i)]); P.push([t, c, g.y - u.y - 3, 'lin']); }); const L = T[n - 1], gl = P[P.length - 1][2];
  if (hill < 0) P.push([L + 0.36, c - 34, gl, 'out'], [L + 1.16, u.x, 0]); else P.push([L + 0.46, -170, gl, 'lin'], [L + 0.47, AW + 180, 4], [L + 1.12, u.x, 0, 'out']);
  sfkSet(F, a, [[0.2, 'call', 0.18, 'out'], [0.4, 'ro0', 0.2], [0.72, 'ro1', 0.16, 'in'], [0.92, 'ro0', 0.17], [tg, 'ro1', 0.14, 'in'], [tg + 0.24, 'ez', 0.2]], T.map((t, i) => sfkB(a, t, W[i], { wt: i === n - 1 ? 10 : 8, str: i === n - 1 ? 0.86 : 0.7, big: i === n - 1, egtE: i })), { P, fl: [[0, 1]], easy: { tg, T, hill }, home: null, past: true }); stvStay(a);
}
// the two at the front get out. T: when each of them does it. ta: when they've got there
function egtPairPlan(F, a) {
  const u = a.actor, [w, G] = jgBeat(F, a, EGT_BT.egtPair), W = foeWild(sfkRow(F).H, 2, F.rng), go = 0.4, ta = 1.18, T = [ta + 0.2 + w, ta + 0.2 + w + G], K = [[0.18, 'call', 0.16, 'out'], [0.38, 'pt', 0.16], [0.7, 'ptB', 0.24]]; T.forEach(t => K.push([t - 0.12, 'ptC', 0.14], [t + 0.02, 'ptD', 0.07, 'in'], [t + 0.22, 'ptB', 0.18]));
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: 9, str: 0.74, big: i > 0, ranged: true, egtM: i })), { P: [[0, u.x, 0]], fl: [[0, 1]], pair: { go, ta, T, W }, home: null }); stvStay(a);
}
// up over their heads, over, down on somebody, and then they all sit on it
function egtOverPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, EGT_BT.egtOver), gy = sfkGy(a, g, 5), tb = 1.36, T = tb + 0.16 + w, K = [[0.16, 'call', 0.14, 'out'], [0.36, 'sh0', 0.18], [0.54, 'sh1', 0.14, 'out'], [0.74, 'sh2', 0.18, 'out'], [1.02, 'sh2b', 0.24]]; for (let t = tb, i = 0; t < T - 0.24; t += 0.22, i++) K.push([t, i % 2 ? 'sh2b' : 'sh2c', 0.2]);
  K.push([T - 0.09, 'sh3', 0.13, 'out'], [T, 'sh4', 0.08, 'in']);
  sfkSet(F, a, K, [sfkB(a, T, g, { wt: 13, str: 1.5, big: true, egtS: true })], { P: [[0, u.x, 0], [0.76, u.x, 0], [tb, g.x + 6, gy - 9, 'step'], [T - 0.1, g.x + 6, gy - 9], [T, g.x + 2, gy, 'in']], fl: [[0, 1]], over: { up: 0.54, tb, T }, home: egtHome({ at: 1.24, dur: 0.76 }) });
}
// ONE MORE MILE. TJ: over the rail and into the water. T: every time they draw level. TL: the line. TC: they come over the side. TF: all of them, on all of you
// the boat off the top of the swell: bow up, over, bow down into the deck; it stands there on its nose with everybody in it, thinking about it; and over it goes. s: seconds in. x; how far down the deck; how high; r: how far it's turned (90 is on its nose)
const EGT_HB = 138; function egtTipAt(S, s) {
  if (s < S.N) { const k = clamp((s - S.TC) / (S.N - S.TC), 0, 1), r = k < 0.28 ? -24 * Math.sin(k / 0.28 * Math.PI / 2) : lerp(-24, 90, Math.pow(clamp((k - 0.28) / 0.64, 0, 1), 1.5)); return { x: lerp(S.xs, S.X0, k), gy: lerp(S.g0, S.gy, smooth(k)), z: lerp(44, EGT_HB - 40, k) + 96 * 4 * k * (1 - k), r }; }
  const e = s - S.N, F0 = S.TF - 0.5, q = clamp((s - F0) / 0.5, 0, 1), w = -6.5 * Math.sin(Math.PI * clamp(e / (F0 - S.N), 0, 1) * 1.55) + 2.4 * Math.sin(e * 15) * Math.exp(-e * 2.6), w1 = -6.5 * Math.sin(Math.PI * 1.55), f = s < F0 ? w : lerp(w1, 90, Math.pow(q, 2.2)), A = f * Math.PI / 180;
  return { x: S.X0 - EGT_HB * Math.sin(A), gy: S.gy, z: EGT_HB * Math.cos(A) + 40 * Math.abs(Math.sin(A)) - 40, r: 90 - f };
}
function egtFinPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, EGT_BT.egtFin), W = foeWild(R.H, 5, F.rng); for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; } const TJ = 1.66, T = [3.02]; for (const g of G) T.push(T[T.length - 1] + g); const TL = T[4] + 1.0, TC = TL + 0.86, N = TC + 0.78, TF = N + 1.36 + 0.3 * F.rng(), yM = Math.max(...R.H.map(h => h.y)), sp = yM - Math.min(...R.H.map(h => h.y)) + 26, gy = yM - u.y + 4;
  const K = [[0.26, 'th0', 0.2], [0.42, 'th0b', 0.12], [0.5, 'th1', 0.07, 'in'], [0.74, 'th1', 0], [0.9, 'sh0', 0.16], [1.06, 'ho', 0.14, 'out'], [TJ - 0.02, 'hoB', 0.2], [TJ, 'gone', 0.01], [TC - 0.01, 'gone', 0], [TC, 'fl0', 0.01], [TC + 0.2, 'ye', 0.16], [TF - 0.3, 'ye', 0], [TF - 0.06, 'fl1', 0.24], [TF, 'flop', 0.12, 'in']];
  const Z = { TC, N, TF, xs: R.cx + 40, X0: R.cx + 26 + EGT_HB, g0: 207 - u.y, gy }, ZP = []; for (let t = TC; t < TF - 0.001; t += 0.03) { const E = egtTipAt(Z, t); ZP.push([t, E.x, E.gy, 'lin', E.z]); }
  sfkSet(F, a, K, T.map((t, i) => sfkB(a, t, W[i], { wt: i > 3 ? 9 : 8, str: i > 3 ? 0.72 : 0.58, big: i > 3, ranged: true, egtO: i })).concat(octAll(F, a, N, { wt: 8, str: 0.36, egtN: true }), octAll(F, a, TF, { wt: 15, str: 1.24, egtF: true })), { P: [[0, u.x, 0], [1.06, u.x, 0], [TJ, u.x - 26, 207 - u.y, null, 0, 92], [TC - 0.02, R.cx + 40, 207 - u.y], ...ZP, [TF, R.cx + 26, gy, 'lin', 0]], fl: [[0, 1], [TC - 0.1, 0]], low: true, sp, TJ, T, TL, TC, N, TF, Z, W, home: { at: 2.06, dur: 0.86, steps: 6, back: true } }); stvStay(a);
}
const EGT_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], egtMv = (name, prep, more) => Object.assign({ name, who: 'theeight', reach: 100, delay: 1, prep, lead: [], blows: EGT_B1, tail: [[0.34, 'idle', 0.2]], end: 1.36, camTall: 118 }, more || {});
Object.assign(MOVES, {
  egtPull: egtMv('Pull', egtPullPlan, { delay: 1.1, tail: [[0.3, 'pl3', 0.12], [0.44, 'pl3', 0], [0.68, 'up', 0.22], [1.3, 'idle', 0.26]] }),
  egtFeather: egtMv('Feather', egtFeatherPlan, { tail: [[0.14, 'feQ', 0.12, 'out'], [0.34, 'feQ', 0], [0.62, 'up', 0.24], [1.3, 'idle', 0.26]] }),
  egtEasy: egtMv('Easy All', egtEasyPlan, { delay: 1.15, spread: 'row', mix: true, wild: true, tail: [[0.3, 'ez', 0.1], [0.94, 'ez', 0], [1.12, 'ro1', 0.12], [1.34, 'idle', 0.2]] }),
  egtPair: egtMv('Bow Pair', egtPairPlan, { ranged: true, spread: 'row', mix: true, wild: true, tail: [[0.4, 'ptB', 0.16], [1.0, 'ptB', 0], [1.12, 'pt', 0.12], [1.36, 'idle', 0.22]], end: 1.42 }),
  egtOver: egtMv('Shoulders', egtOverPlan, { delay: 1.15, tail: [[0.13, 'sh4', 0], [0.26, 'sh4b', 0.1, 'out'], [0.38, 'sh5', 0.09, 'in'], [0.6, 'sh5b', 0.14, 'out'], [0.88, 'sh5b', 0], [1.04, 'sh0b', 0.14], [1.2, 'sh1b', 0.14, 'out'], [1.5, 'sh1', 0.2], [2.04, 'idle', 0.3]], end: 2.06, camTall: 170 }),
  egtFin: Object.assign(egtMv('ONE MORE MILE', egtFinPlan, { delay: 1.5, ranged: true, spread: 'row', mix: true, wild: true, tail: [[0.12, 'flopB', 0.1, 'out'], [0.24, 'flop', 0.08, 'in'], [1.5, 'flop', 0], [1.9, 'getup', 0.28], [2.7, 'getup', 0], [2.94, 'idle', 0.26]], end: 2.98, camTall: 200 })),
});
KITS.theeight = { name: 'The Eight', art: 'theeight', elite: true, hp: 3300, stats: { str: 82, mag: 30, def: 28, res: 22, spd: 25, eva: 0 }, stagger: 70, weak: ['fire'], resist: ['water'], pickY: 52, hvNo: true,
  moves: ['egtPull', 'egtFeather', 'egtEasy', 'egtPair', 'egtOver', 'egtFin'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * EGT_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'egtFin'); } const hill = typeof lnK === 'function' ? Math.sign(lnK(F, u)) : 0; if (!u.mem.n) return sfkSay(u, ['egtFeather', 'egtPair', 'egtPull'][Math.floor(F.rng() * 3)]);
    return sfkPick(F, u, [['egtPull', 1], ['egtFeather', 1], ['egtEasy', hill > 0 ? 2.4 : hill < 0 ? 0.6 : 1], ['egtPair', 1], ['egtOver', hill < 0 ? 1.4 : 0.9]]);
  } };
{
  const lose = (F, u, by) => { u.egtRate = 0; fightEmit(F, 'egtCrab', { unit: u, by: by || null }); if (!u.down) fightPush(F, u, EGT_LATE); };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) { const his = egtIs(actor); if (his) actor.egtRate = Math.min(EGT_MAX, egtN(actor) + 1); const r = fs0.apply(this, arguments); if (his) fightEmit(F, 'egtRate', { unit: actor, n: actor.egtRate }); return r; };
  const fd0 = fightDamage; fightDamage = function (from) { const n = fd0.apply(this, arguments), k = egtIs(from) ? egtN(from) - 1 : 0; return k > 0 ? Math.round(n * (1 + EGT_UP * k)) : n; };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = en0.apply(this, arguments); if (!a) return r; const u = a.actor;
    if (egtIs(u) && !u.down) { const n = egtN(u) - 1, l = a.blows[a.blows.length - 1]; if (a.id === 'egtEasy' && a.sf && a.sf.easy && a.sf.easy.hill < 0 && l && l.def.egtE != null && l.grade === 'clean' && l.key !== 'dodge') lose(F, u, l.tgt); else if (n > 0 && u.next > F.now) u.next = Math.max(F.now + 0.001, u.next - (100 / u.spd) * EGT_SOON * n); }
    else if (u.side === 'hero' && a.blows.length) { const E = F.units.find(q => egtIs(q) && !q.down && a.blows.some(b => (b.tgt || a.target) === q)); if (E && egtN(E) > 0 && octClean(a)) lose(F, E, u); }
    return r;
  };
  sfkFights('theeight', 'The Eight', { low: 0.29, x: 470 }); for (const k of ['theeight', 'theeightAct', 'theeightLow', 'theeightOne']) if (FIGHTS[k]) FIGHTS[k].field = 'opensea';
  SFK_STAT.push((F, u, add) => { if (egtIs(u) && egtN(u) > 0) add('egtRate', egtN(u)); });
  sfkGloss([{ id: 'egtRate', name: 'Stroke', icon: 'egtRate', short: 'How fast they are rowing. Every turn it goes up by one: they hit harder and go sooner. Land an attack with every press clean and it starts again.', full: 'The one with the megaphone calls the stroke, and it goes up by one every turn, up to 6. Each one after the first is 12% more damage, and their next turn comes a little sooner. Land an attack on them with every press clean and she loses count. All eight fall over each other, their next turn is late, and the count starts again from the beginning.' }]);
}

// (2026-12-24) ONE MORE MILE gathers. EGT_UPS: the oars go up one after another, the back one first. EGT_POUND: the boat comes down on the deck, quicker and higher every time, and the last time's the big one
const EGT_UPS = [-2.42, -2.28, -2.15, -2.03, -1.92, -1.82, -1.73, -1.65], EGT_POUND = [-1.34, -0.98, -0.7, -0.46, 0];
GATHER.egtFin = { B: 2.7, tint: '#07101c', dark: 0.42, go: 0, cam: { pad: 60, x1: 640, z: 1.3, in: 1.03, up: 88 }, K: [[-2.5, 'oz', 0.12]].concat(EGT_UPS.map((s, i) => [s + 0.1, 'uz' + i, 0.12, 'lin']), ...EGT_POUND.map((s, i) => { const g = s - (i ? EGT_POUND[i - 1] : -1.6), up = i < 4 ? s - 0.1 : -0.1; return [[up, 'bt' + i, Math.min(0.2, g * 0.55), 'out']].concat(i < 4 ? [] : [[-0.07, 'bt5', 0.05]], [[s, i & 1 ? 'bd2' : 'bd1', 0.07, 'in']]); })) };
