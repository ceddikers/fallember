'use strict';
// THE ROCKETEER (elite, area 5 act 1, plan 77 item 7): her moves, her rule, her mind (data and engine only). Drawn in rocketeer.js, effects in rocketeer-fx.js. Names start with rkt.
//
// Her ship went down nine years ago. She has been on a hatch cover with a crate of distress rockets ever since, letting them off. Nobody came, but she got very good at it.
//
// HER RULE: THE SKY'S THE SAME FOR BOTH OF YOU. Every turn she takes starts with a rocket off her back, and what color it is counts for everybody till the next one (F.rktSky):
//  - red: every hit does a third more;
//  - green: every heal is doubled (she has a flask);
//  - gold: every press you land clean is a critical hit, and so is every hit you don't block at all (a third more);
//  - blue: every press you land clean brings your next turn sooner, and every hit you don't block brings hers sooner.
// Downhill her Catherine Wheel gets an extra time round. Uphill, block the last one clean and it rolls back to her.
//
//   rktEyes    Mind Your Eyes    the mortar, aimed at somebody's feet, on a short fuse or a long one
//   rktWheel   Catherine Wheel   kicked down the deck, round and round the lot of you
//   rktJack    Jumping Jack      thrown at your feet. It bangs, and hops, and bangs
//   rktUp      Up She Goes       she sits on one. A while later she comes down, boots first
//   rktDamp    Damp One          nothing happens. She shakes it. She looks down the end. Then it does
//   rktFin     HELP              (once, under 30%) the whole crate, spelled right across the sky, and then her
const RKT_LOW = 0.3, RKT_SIP = 0.036, RKT_BACK = 0.06, rktIs = u => !!u && u.kind === 'rocketeer';
const RKT_SKY = ['Red', 'Green', 'Gold', 'Blue'], rktSky = F => { const S = F && F.rktSky; return S && S.by && !S.by.down ? S.c : -1; };
const RKT_BT = { rktEyes: [0.6, 1.0, 1.45], rktWheel: [[0.52, 0.44, 0.72, 0.46], [0.74, 0.46, 0.46, 0.6], [0.46, 0.7, 0.5, 0.44]], rktJack: [[0.38, 0.8], [0.74, 0.38], [0.5, 0.56]], rktUp: [0.5, 0.95, 1.4], rktDamp: [1, 2, 3], rktFin: [[0.62, 0.5, 0.84], [0.5, 0.8, 0.54], [0.8, 0.52, 0.62]] };
// every plan starts o seconds late when she stops for a drink first
const rktO = a => (a.actor.rktSip ? 0.62 : 0), rktK = (a, K) => { const o = rktO(a), L = K.map(k => [k[0] + o, ...k.slice(1)]); if (o) L.unshift([0.2, 'sip', 0.16, 'out'], [0.5, 'sip', 0]); return L; };
const rktEnd = o => Object.assign({ at: 0.5, dur: 0.5, steps: 2, back: true }, o || {});

function rktEyesPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, RKT_BT.rktEyes), o = rktO(a), th = 0.62 + w, T = th + 0.17, K = [[0.24, 'aimA', 0.2], [0.46, 'light', 0.16, 'out'], [0.6, 'aim', 0.12]]; for (let t = 0.8, i = 0; t < th - 0.2; t += 0.22, i++) K.push([t, i % 2 ? 'aim' : 'aimB', 0.18]);
  K.push([th - 0.1, 'aim2', 0.09], [th, 'boom', 0.05, 'in'], [th + 0.24, 'boom2', 0.18, 'out']);
  sfkSet(F, a, rktK(a, K), [sfkB(a, T + o, g, { wt: 10, str: 1.3, big: true, ranged: true, rktM: true })], { P: [[0, u.x, 0], [th + o, u.x, 0], [th + o + 0.13, u.x + 17, 0, 'out']], fl: [[0, 1]], eyes: [0.46 + o, th + o, T + o], home: rktEnd() });
}
// how the wheel goes: on past each of them, round behind, and back through the next. [seconds, x, y]
function rktRound(F, u, W, Ts, tk) {
  const R = sfkRow(F), y1 = Math.max(...R.H.map(h => h.y)), Q = [[tk, u.x - 62, u.y + 5]]; Ts.forEach((T, i) => {
    const g = W[i], d = i % 2 ? 1 : -1; if (i) { const p = W[i - 1], m = (Ts[i - 1] + T) / 2; Q.push([m, d < 0 ? R.x1 + 58 : R.x0 - 52, clamp(lerp(p.y, g.y, 0.5) + (p === g ? 26 * (i % 4 < 2 ? 1 : -1) : 0), 236, y1 + 22)]); } Q.push([T, g.x - d * 4, g.y + 3, d]);
  }); return Q;
}
function rktWheelPlan(F, a) {
  const u = a.actor, G = jgBeat(F, a, RKT_BT.rktWheel), hill = typeof lnK === 'function' ? Math.sign(lnK(F, u)) : 0, n = hill > 0 ? 5 : 4, W = foeWild(sfkRow(F).H, n, F.rng), o = rktO(a), tk = 1.04, k = hill > 0 ? 0.92 : 1, T = [tk + 0.44 * k]; for (let i = 0; i < n - 1; i++) T.push(T[i] + Math.max(0.42, G[i] * k));
  const Ts = T.map(t => t + o), L = Ts.map((t, i) => sfkB(a, t, W[i], { wt: i === n - 1 ? 8 : 6, str: i === n - 1 ? 0.72 : 0.44, big: i === n - 1, ranged: true, rktW: i })), K = [[0.26, 'set', 0.24], [0.4, 'tap', 0.08, 'in'], [0.54, 'set', 0.1], [0.64, 'tap', 0.08, 'in'], [0.78, 'kick0', 0.14, 'out'], [tk - 0.08, 'kick0b', 0.1], [tk, 'kick', 0.07, 'in'], [tk + 0.22, 'kick', 0], [tk + 0.42, 'idle', 0.2]]; T.forEach((t, i) => { if (i % 2 === 0 && t > tk + 0.6) K.push([t, 'cheer', 0.12, 'out'], [t + 0.26, 'idle', 0.18]); });
  sfkSet(F, a, rktK(a, K), L, { P: [[0, u.x, 0]], fl: [[0, 1]], wheel: { lit: 0.64 + o, tk: tk + o, Q: rktRound(F, u, W, Ts, tk + o), hill }, home: null }); stvStay(a);
}
function rktJackPlan(F, a) {
  const u = a.actor, g = sfkOne(a), G = jgBeat(F, a, RKT_BT.rktJack), o = rktO(a), tt = 0.7, T0 = tt + 0.62, T = [T0, T0 + G[0], T0 + G[0] + G[1]], K = [[0.22, 'jk0', 0.2], [0.4, 'jk1', 0.14], [tt - 0.1, 'jk2', 0.2], [tt, 'jk3', 0.07, 'in'], [tt + 0.2, 'jk3', 0], [T0 - 0.12, 'ears', 0.2]]; T.forEach(t => K.push([t, 'earsB', 0.05, 'in'], [t + 0.2, 'ears', 0.14]));
  sfkSet(F, a, rktK(a, K), T.map((t, i) => sfkB(a, t + o, g, { wt: i > 1 ? 9 : 6, str: [0.44, 0.44, 0.8][i], big: i > 1, ranged: true, rktJ: i })), { P: [[0, u.x, 0]].concat(...T.map(t => [[t + o, u.x, 0], [t + o + 0.22, u.x, 0, null, 0, 7]])), fl: [[0, 1]], jack: { lit: 0.36 + o, tt: tt + o, T: T.map(t => t + o), g }, home: null });
}
// z: how high. She's gone from tl, and there's nobody up there but a shadow
function rktUpPlan(F, a) {
  const u = a.actor, g = sfkOne(a), w = jgBeat(F, a, RKT_BT.rktUp), o = rktO(a), tl = 1.0, T = tl + 0.8 + w, gy = sfkGy(a, g, 1), K = [[0.26, 'plant', 0.24], [0.5, 'sit', 0.2], [0.72, 'sitB', 0.12], [0.86, 'sit', 0.12], [tl - 0.05, 'sitB', 0.1], [tl + 0.08, 'ride', 0.1, 'in'], [T - 0.4, 'ride', 0], [T - 0.36, 'boots', 0.02], [T - 0.02, 'boots', 0], [T + 0.02, 'stamp', 0.04, 'in']];
  sfkSet(F, a, rktK(a, K), [sfkB(a, T + o, g, { wt: 13, str: 1.55, big: true, ranged: true, rktU: true })], { P: [[0, u.x, 0], [tl + o, u.x, 0], [tl + o + 0.5, u.x - 34, 0, 'in', 370], [T + o - 0.4, g.x + 70, gy, null, 370], [T + o, g.x + 4, gy, 'in', 0]], fl: [[0, 1]], up: { tl: tl + o, T: T + o, g }, home: { at: 0.42, dur: 0.62, hop: 84, fly: true } });
}
// how many times she shakes it is how long you have to wait
function rktDampPlan(F, a) {
  const u = a.actor, g = sfkOne(a), n = jgBeat(F, a, RKT_BT.rktDamp), o = rktO(a), K = [[0.24, 'dm0', 0.22], [0.42, 'dmL', 0.14], [0.56, 'dm1', 0.12]]; let t = 0.98; K.push([t - 0.1, 'dm1', 0]); for (let i = 0; i < n; i++) { K.push([t + 0.12, 'dmS1', 0.12, 'in'], [t + 0.24, 'dmS2', 0.1, 'in']); t += 0.27; } K.push([t + 0.2, 'dmK', 0.2, 'out'], [t + 0.42, 'dmK2', 0.2]); const th = t + 0.52; K.push([th, 'dmB', 0.06, 'in'], [th + 0.26, 'dmB2', 0.2, 'out']); const T = th + 0.42;
  sfkSet(F, a, rktK(a, K), [sfkB(a, T + o, g, { wt: 10, str: 1.35, big: true, ranged: true, rktD: true })], { P: [[0, u.x, 0], [th + o, u.x, 0], [th + o + 0.12, u.x + 8, 0, 'out']], fl: [[0, 1]], damp: { lit: 0.42 + o, ph: 0.62 + o, sh: n, th: th + o, T: T + o, g }, home: rktEnd() });
}
// HELP. TL: when each letter goes up, T: when each comes down. TU: she goes up through the P. TG: the gold one opens. TF: she comes down
const RKT_AT = [[84, 108], [178, 108], [272, 108], [364, 108]];          // (clear of the turn order, the line of words and the party's panel)
// how long after she's pulled her goggles down each rocket on her back catches, and when they take her with them
const RKT_LT = [0.2, 0.44, 0.62, 0.75, 0.84, 0.9], RKT_LU = 1.08;
// down off the top of the sky, round the mast, along the deck through one of them, up and over by the wheel, back down through another and away up again. z: seconds from the first of the two. A B: who. n: seconds between them
// (kept as where she is on the stage: x, how far down the deck, how high off it)
function rktRideAt(A, B, n, z) {
  const K = [[-0.98, 500, 236, 380], [-0.74, 476, 236, 214], [-0.52, 424, A.y - 4, 96], [-0.26, 330, A.y, 4], [0, A.x + 6, A.y + 2, -20], [0.2, A.x - 90, A.y + 2, 0], [0.36, 48, A.y - 4, 70], [n * 0.52, 62, 250, 156], [n * 0.68, 124, B.y - 8, 142], [n * 0.85, B.x - 66, B.y, 40], [n, B.x + 2, B.y + 2, -20], [n + 0.16, B.x + 104, B.y + 2, 0], [n + 0.36, 470, B.y - 6, 108], [n + 0.56, 512, 240, 226], [n + 0.78, 470, 236, 400]], m = K.length; if (z <= K[0][0]) return K[0].slice(1); if (z >= K[m - 1][0]) return K[m - 1].slice(1);
  let i = 1; while (i < m - 1 && z > K[i][0]) i++; const p = K[i - 1], q = K[i], o = K[Math.max(0, i - 2)], r = K[Math.min(m - 1, i + 1)], h = q[0] - p[0], u = (z - p[0]) / h, u2 = u * u, u3 = u2 * u; return [1, 2, 3].map(j => { const a = (q[j] - o[j]) / Math.max(0.01, q[0] - o[0]) * h, b = (r[j] - p[j]) / Math.max(0.01, r[0] - p[0]) * h, v = (2 * u3 - 3 * u2 + 1) * p[j] + (u3 - 2 * u2 + u) * a + (3 * u2 - 2 * u3) * q[j] + (u3 - u2) * b; return j === 3 ? Math.max(-22, v) : v; });
}
function rktFinPlan(F, a) {
  const u = a.actor, R = sfkRow(F), G = jgBeat(F, a, RKT_BT.rktFin), W = foeWild(R.H, 4, F.rng), TL = [0.95, 1.25, 1.55, 1.85], T = [3.1]; for (const h of R.H) if (!W.includes(h)) { const i = W.findIndex((q, j) => W.indexOf(q) !== j); if (i >= 0) W[i] = h; } for (const g of G) T.push(T[T.length - 1] + g); const TS = T[3] + 1.2, TU = TS + RKT_LU, TG = TU + 0.86, TB = TG + 0.72, RW = foeWild(R.H, 2, F.rng), T1 = TB + 1.52, n2 = 0.92 + 0.16 * F.rng(), T2 = T1 + n2, TF = T2 + 1.62 + 0.3 * F.rng();
  const K = [[0.2, 'cr0', 0.18], [0.42, 'cr1', 0.12, 'in'], [0.7, 'earsB', 0.18], [0.95, 'ears', 0.1], [1.2, 'earsB', 0.08], [1.5, 'ears', 0.1], [1.8, 'earsB', 0.08], [2.3, 'look', 0.3]]; T.forEach((t, i) => { if (i < 3) K.push([t, 'cheer', 0.1, 'out'], [t + 0.3, 'look', 0.2]); }); K.push([T[3], 'look', 0], [T[3] + 0.4, 'wipe', 0.26], [T[3] + 0.78, 'wipe', 0], [T[3] + 0.94, 'gog', 0.12], [TS, 'gog', 0], ...RKT_LT.flatMap((s, i) => [[TS + s, i < 4 ? 'pkB' : 'pk3', i ? 0.06 : 0.1, 'in']].concat(i < 3 ? [[TS + (s + RKT_LT[i + 1]) / 2 + 0.01, i ? 'pk2' : 'pk', 0.07]] : i === 3 ? [[TS + 0.8, 'pk2', 0.04]] : i === 4 ? [[TS + 0.87, 'pk2', 0.03]] : [])), [TS + 0.94, 'pk2', 0.03], [TS + 0.98, 'pk3', 0.03], [TS + 1.02, 'pk2', 0.03], [TU - 0.01, 'pk3', 0.04], [TU + 0.08, 'fly', 0.1, 'in'], [TG - 0.02, 'fly', 0], [TF - 0.42, 'fly', 0], [TF - 0.4, 'bootsG', 0.02], [TF - 0.02, 'bootsG', 0], [TF + 0.02, 'stamp', 0.04, 'in']);
  const L = T.map((t, i) => sfkB(a, t, W[i], { wt: 8, str: 0.66, big: true, ranged: true, rktH: i })).concat(octAll(F, a, TB, { wt: 7, str: 0.5, rktG: true }), [sfkB(a, T1, RW[0], { wt: 8, str: 0.5, big: true, ranged: true, rktP: 1 }), sfkB(a, T2, RW[1] || RW[0], { wt: 8, str: 0.5, big: true, ranged: true, rktP: 2 })], octAll(F, a, TF, { wt: 15, str: 1.18, rktF: true })), gy = R.cy - u.y + 4, rd = z => rktRideAt(RW[0], RW[1] || RW[0], n2, z), RP = []; for (let z = -0.98; z <= n2 + 0.781; z += 0.03) { const [x, y, h] = rd(z); RP.push([T1 + z, x, y - u.y, 'lin', h]); }
  sfkSet(F, a, K, L, { P: [[0, u.x, 0], [TU, u.x, 0], [TU + 0.5, RKT_AT[3][0] + 8, 0, 'in', 330], [T1 - 1, 500, 236 - u.y, null, 380], ...RP, [TF - 0.42, R.cx + 60, gy, null, 390], [TF, R.cx + 4, gy, 'in', 0]], fl: [[0, 1]], low: true, TL, T, TS, TU, TG, TB, TF, T1, T2, W, ride: rd, home: { at: 2.0, dur: 0.74, hop: 90, fly: true } }); stvStay(a);
}
const RKT_B1 = [{ at: 2, input: 'guard', wt: 9, str: 1.1, big: true, keys: [] }], RKT_ROW = { spread: 'row', mix: true, wild: true }, rktMv = (name, prep, more) => Object.assign({ name, who: 'rocketeer', ranged: true, delay: 1, prep, lead: [], blows: RKT_B1, tail: [[0.3, 'boom2', 0], [0.56, 'idle', 0.24]], end: 1.04, camTall: 118 }, more || {});
Object.assign(MOVES, {
  rktEyes: rktMv('Mind Your Eyes', rktEyesPlan),
  rktWheel: rktMv('Catherine Wheel', rktWheelPlan, Object.assign({ delay: 1.15, tail: [[0.26, 'cheer', 0.12], [0.6, 'idle', 0.24]], end: 0.72 }, RKT_ROW)),
  rktJack: rktMv('Jumping Jack', rktJackPlan, { tail: [[0.24, 'ears', 0], [0.5, 'cheer', 0.2], [0.8, 'idle', 0.22]], end: 0.84 }),
  rktUp: rktMv('Up She Goes', rktUpPlan, { delay: 1.15, tail: [[0.16, 'stamp', 0], [0.36, 'jump', 0.14, 'out'], [0.6, 'tuck', 0.14], [0.84, 'tuck', 0], [1.04, 'land', 0.08, 'in'], [1.3, 'idle', 0.24]], end: 1.32, camTall: 128 }),
  rktDamp: rktMv('Damp One', rktDampPlan, { tail: [[0.4, 'dmB2', 0], [0.7, 'sooty', 0.2], [1.2, 'idle', 0.28]], end: 1.22 }),
  rktFin: Object.assign({ name: 'HELP', who: 'rocketeer', ranged: true, delay: 1.5, prep: rktFinPlan, lead: [], blows: RKT_B1, tail: [[0.36, 'stamp', 0], [0.62, 'cheerG', 0.2, 'out'], [1.7, 'cheerG', 0], [1.9, 'jump', 0.14, 'out'], [2.2, 'tuck', 0.16], [2.52, 'tuck', 0], [2.74, 'land', 0.08, 'in'], [3.02, 'idle', 0.24]], end: 3.06, camTall: 190 }, RKT_ROW),
});
KITS.rocketeer = { name: 'The Rocketeer', art: 'rocketeer', elite: true, hp: 3300, stats: { str: 78, mag: 44, def: 24, res: 26, spd: 27, eva: 0 }, stagger: 64, weak: ['water'], resist: ['fire'], pickY: 56, hvNo: true,
  moves: ['rktEyes', 'rktWheel', 'rktJack', 'rktUp', 'rktDamp', 'rktFin'],
  ai: (F, u) => {
    if (u.hp <= u.hpMax * RKT_LOW && !u.mem.low) { u.mem.low = true; return sfkSay(u, 'rktFin'); } const hill = typeof lnK === 'function' ? Math.sign(lnK(F, u)) : 0; if (!u.mem.n) return sfkSay(u, ['rktEyes', 'rktJack', 'rktWheel'][Math.floor(F.rng() * 3)]);
    return sfkPick(F, u, [['rktEyes', 1], ['rktWheel', hill > 0 ? 2.2 : hill < 0 ? 0.8 : 1], ['rktJack', 1], ['rktUp', 1], ['rktDamp', 1]]);
  } };
{
  // what goes up this time: never what's up there now; the one that helps her more often when it would
  const pick = (F, u, id) => { const now = rktSky(F), W = [id === 'rktUp' ? 1.8 : 1, u.hp < u.hpMax * 0.7 ? 1 : 0.35, 1, 0.9].map((w, i) => (i === now ? 0 : w)); let r = F.rng() * W.reduce((s, w) => s + w, 0); for (let i = 0; i < 4; i++) { r -= W[i]; if (r <= 0 && W[i]) return i; } return W[0] ? 0 : 1; };
  const fs0 = fightStart; fightStart = function (F, actor, id, target) {
    const his = rktIs(actor) && id !== 'rktFin'; let c = -1; if (his) { c = pick(F, actor, id); actor.rktSip = c === 1 && actor.hp < actor.hpMax * 0.92; F.rktSky = { c, by: actor, t: F.t }; } const r = fs0.call(this, F, actor, id, target);
    if (his) { fightEmit(F, 'rktSky', { unit: actor, c }); if (F.act && F.act.actor === actor) F.act.rktHill = typeof lnK === 'function' ? Math.sign(lnK(F, actor)) : 0; if (actor.rktSip) { const n = Math.min(actor.hpMax - actor.hp, Math.round(actor.hpMax * RKT_SIP)); actor.hp += n; fightEmit(F, 'heal', { unit: actor, heal: n }); } } return r;
  };
  // red and gold are counted into the blow itself, whoever's it is
  let mul = 1, gold = false; const fd0 = fightDamage; fightDamage = function (from, to, d, m, k, ...r) { return fd0.call(this, from, to, d, m, k * mul, ...r); };
  const fc0 = fightCrit; fightCrit = function (F, u, clean) { return gold && clean ? true : fc0.apply(this, arguments); };
  const fe0 = fightEmit; fightEmit = function (F, type, data) { if (type === 'heal' && data && data.unit && data.heal > 0 && rktSky(F) === 1) { const u = data.unit, n = Math.min(u.hpMax - u.hp, data.heal); if (n > 0) { u.hp += n; data = Object.assign({}, data, { heal: data.heal + n }); } } return fe0.call(this, F, type, data); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const c = rktSky(F), foe = a.actor.side === 'enemy', g = b.grade, u = a.actor, m0 = mul, g0 = gold, first = !b.rktSeen; let r; if (c >= 0 && g) b.rktSeen = true;
    mul = c === 0 ? 4 / 3 : c === 2 && foe && g === 'miss' ? 4 / 3 : 1; gold = c === 2; try { r = fr0.apply(this, arguments); } finally { mul = m0; gold = g0; }
    if (c >= 0 && g && first) {
      const h = b.tgt || a.target; if (c === 2 && foe && g === 'miss' && b.dmg > 0) fightEmit(F, 'rktCrit', { unit: h });
      if (c === 3 && b.input !== 'auto') { if (g === 'clean') { if (!foe) a.rktSoon = Math.min(0.4, (a.rktSoon || 0) + 0.1); else if (h && !h.down) { h.next = Math.max(F.now + 0.001, h.next - (100 / h.spd) * 0.12); fightEmit(F, 'rktSoon', { unit: h }); } } else if (foe && g === 'miss') a.rktSoon = Math.min(0.3, (a.rktSoon || 0) + 0.12); }
    }
    if (rktIs(u) && g && first) { const at = b.i === a.blows.length - 1; if (a.id === 'rktWheel' && at && b.def.rktW != null && g === 'clean' && b.key !== 'dodge' && (a.rktHill || 0) < 0 && !u.down) { a.rktRoll = b.L; a.endT = Math.max(a.endT || 0, b.L + 1.1); } if (b.def.rktG && rktSky(F) !== 2) { F.rktSky = { c: 2, by: u, t: F.t }; fightEmit(F, 'rktSky', { unit: u, c: 2, fin: true }); } }
    return r;
  };
  const en0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, r = en0.apply(this, arguments); if (!a) return r; const u = a.actor;
    if (a.rktSoon && !u.down && u.next > F.now) { u.next = Math.max(F.now + 0.001, u.next - (100 / u.spd) * a.rktSoon); fightEmit(F, 'rktSoon', { unit: u }); }
    if (a.rktRoll != null && !u.down) { const n = Math.min(u.hp - 1, Math.round(u.hpMax * RKT_BACK)); if (n > 0) { fightHurt(F, u, n); F.stats.dealt += n; } fightEmit(F, 'rktOwn', { unit: u, dmg: Math.max(0, n) }); } return r;
  };
  sfkFights('rocketeer', 'The Rocketeer', { low: 0.29, x: 470 }); for (const k of ['rocketeer', 'rocketeerAct', 'rocketeerLow', 'rocketeerOne']) if (FIGHTS[k]) FIGHTS[k].field = 'opensea';
  SFK_STAT.push((F, u, add) => { if (rktIs(u)) { const c = rktSky(F); if (c >= 0) add('rkt' + RKT_SKY[c]); } });
  sfkGloss([
    { id: 'rktRed', name: 'Red Sky', icon: 'rktRed', short: 'Every hit does a third more damage, yours and hers.', full: 'The Rocketeer starts each of her turns with a rocket. While the sky is red, every hit does a third more damage, whoever lands it.' },
    { id: 'rktGreen', name: 'Green Sky', icon: 'rktGreen', short: 'Every heal is doubled, yours and hers.', full: 'The Rocketeer starts each of her turns with a rocket. While the sky is green, every heal is doubled. If she is hurt she will drink from her flask, and that counts too.' },
    { id: 'rktGold', name: 'Gold Sky', icon: 'rktGold', short: 'Every clean press on an attack is a critical hit. So is every hit you fail to block.', full: 'The Rocketeer starts each of her turns with a rocket. While the sky is gold, every press you land clean on an attack is a critical hit. Every hit you fail to block is one too, and does a third more damage.' },
    { id: 'rktBlue', name: 'Blue Sky', icon: 'rktBlue', short: 'Clean presses and clean blocks bring your next turn sooner. Hits you fail to block bring hers sooner.', full: 'The Rocketeer starts each of her turns with a rocket. While the sky is blue, every clean press and clean block brings that fighter\'s next turn sooner. Every hit you fail to block brings her next turn sooner.' },
  ]);
}

// (2026-12-24) HELP gathers: she kicks a reel of fuse out right round the party, lights the end of it, and beats time while the spark comes round to the crate, quicker and quicker.
// RKT_FUSE: when it's kicked, when it's lit, when it gets to the crate. RKT_TEST: when it passes the three she has stood in the deck to see if they still work
const RKT_FUSE = [-2.46, -1.98, 0.4], RKT_TEST = [-1.42, -0.86, -0.4], RKT_BEAT = [-1.42, -1.12, -0.86, -0.62, -0.4, -0.22];
GATHER.rktFin = { B: 2.8, tint: '#05060f', dark: 0.5, go: 0.35, cam: { x0: 26, pad: 66, z: 1.42, in: 1.05, lean: 0.06, up: 92 }, K: [[-2.6, 'fuK', 0.18, 'out'], [-2.42, 'fuK2', 0.08, 'in'], [-2.2, 'fuL', 0.18], [-1.98, 'fuL2', 0.1, 'in'], [-1.76, 'fuL', 0.14]].concat(...RKT_BEAT.map((s, i) => [[s - (i ? Math.min(0.13, (s - RKT_BEAT[i - 1]) * 0.5) : 0.16), 'cnA', 0.12, 'out'], [s, 'cnB', 0.08, 'in']]), [[-0.04, 'cnC', 0.16, 'out']]) };
