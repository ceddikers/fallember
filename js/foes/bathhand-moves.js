'use strict';
// THE BATH ATTENDANT (elite, area 4 act 2, plan 75 section 4): her moves, kit, her rule, her mind and test fights (data and engine only). Drawn in
// js/foes/bathhand.js, effects in bathhand-fx.js. Every name of her own starts with bth. How a move is laid out: js/foes/porter-moves.js (twn).
//
// Huge, calm, and thorough. She has washed ten thousand people and she is going to wash you.
//
// HER RULE: HOT, THEN COLD.
//  - a hot hit of hers that gets past you leaves you steaming (u.bthHot, for three of her turns);
//  - a cold one on somebody steaming does more than twice as much, and pushes their turn back; on anybody else it's only water;
//  - block the hot one CLEAN and you never steam. A cold hit cools you down again, blocked or not.
//
//   bthBucket  Mind the Bucket   hot   the bucket round over her head on its rope and into you, and then what's in it (2)
//   bthScrub   Behind the Ears         the long brush: there, back, there, back (4)
//   bthStones  Hot Stones        hot   three off the coals, off a shovel (3)
//   bthPlunge  Cold Plunge       cold  picks you up, gently, and drops you in (1)
//   bthWhip    Towel Whip              wet towel (2). The loudest thing in the town
//   bthBreath  Breathe In        hot   all the steam there is goes into her, and comes out over all of you
//   bthRinse   Rinse             cold  a bucketful across the whole row
//   bthBig     THE BIG BATH            once, at 30% health: hot, all of it, and then the cold tap (6)

const BTH_LOW = 0.3, BTH_N = 3, BTH_MUL = 2.3, BTH_PUSH = 0.35, BTH_REACH = 46;
const bthIs = u => !!u && u.kind === 'bathhand', bthHotOn = h => (h && h.bthHot) || 0;
const BTH_BT = {
  bthBucket: [[1.7, 2.12], [1.45, 2.05], [1.95, 2.32]], bthScrub: [[1.15, 1.45, 1.75, 2.35], [1.15, 1.62, 1.88, 2.5], [1.3, 1.56, 2.05, 2.62]], bthStones: [[1.25, 1.85, 2.45], [1.25, 1.65, 2.5], [1.5, 2.1, 2.45]],
  bthPlunge: [2.3, 2.55, 2.85], bthWhip: [[1.35, 2.0], [1.35, 1.78], [1.7, 2.5]], bthBreath: [2.1, 2.35, 2.6], bthRinse: [1.4, 1.65, 1.9], bthBig: [[0, 0.78, 1.66], [0, 0.95, 1.7], [0, 0.72, 1.7]],
};
const BTH_LT = { wt: 5, str: 0.5 }, BTH_MD = { wt: 8, str: 0.75 }, BTH_HV = { wt: 12, str: 1.25, big: true }, BTH_HOT = { hot: true, el: 'fire' }, BTH_CLD = { cold: true, el: 'frost' };

function bthBucketPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, B] = jgBeat(F, a, BTH_BT.bthBucket), y = twnGy(a, g), X = g.x + BTH_REACH + 14; a.bthP = { A, B, g, spin: 0.5 };
  twnSet(F, a, { P: [[0.2, u.x, 0], [A - 0.3, X + 14, y, 'walk'], [A - 0.1, X + 16, y], [A, X, y, 'in'], [B + 0.1, X, y]], home: { at: 0.6, dur: 0.95, face: 0 } },
    [[0.24, 'bkLift', 0.24], [0.44, 'bkUp', 0.2], [A - 0.3, 'bkRound', A - 0.74, 'lin'], [A - 0.13, 'bkBack', 0.17], [A - 0.085, 'bkBackB', 0], [A, 'bkOver', 0.085, 'in'], [A + 0.12, 'bkOverF', 0.11, 'out'], [B - 0.12, 'bkTip', 0.16], [B, 'bkPour', 0.09, 'in'], [B + 0.16, 'bkPour', 0]],
    [twnB(a, A, g, Object.assign({ bt: 'bucket' }, BTH_MD, { str: 0.6 })), twnB(a, B, g, Object.assign({ bt: 'water' }, BTH_HV, BTH_HOT, { str: 0.8 }))]);
}
function bthScrubPlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BTH_BT.bthScrub), y = twnGy(a, g), X = g.x + BTH_REACH + 8, K = [[0.26, 'scTake', 0.26], [0.7, 'scDip', 0.3], [T[0] - 0.09, 'scOutA', 0.24]], P = [[0.2, u.x, 0], [T[0] - 0.14, X, y, 'walk']]; a.bthP = { T, g };
  T.forEach((t, i) => { const out = i % 2 === 0, last = i === 3; if (i) K.push([t - 0.09, last ? 'scBigA' : out ? 'scOutA' : 'scInA', Math.min(0.2, t - T[i - 1] - 0.16)]); K.push([t, last ? 'scBig' : out ? 'scOut' : 'scIn', 0.08, 'in'], [t + 0.09, last ? 'scBigF' : out ? 'scOut' : 'scIn', last ? 0.09 : 0]); P.push([t, X - (out || last ? 5 : -5), y, 'in']); });
  twnSet(F, a, { P, home: { at: 0.6, dur: 0.95, face: 0 } }, K, T.map((t, i) => twnB(a, t, g, Object.assign({ bt: i === 3 ? 'scrubB' : 'scrub', way: i % 2 }, i === 3 ? BTH_HV : BTH_LT, { str: i === 3 ? 0.85 : 0.42 }))));
}
function bthStonesPlan(F, a) {
  const T = jgBeat(F, a, BTH_BT.bthStones), W = jgWho(F, a, 3), u = a.actor, K = [[0.24, 'svTake', 0.24], [0.6, 'svDig', 0.28]], P = [[0.1, u.x, 0], [0.5, u.x + 6, 0], [T[0] - 0.36, u.x + 6, 0]]; a.bthP = { T, fly: 0.34 };
  T.forEach((t, i) => { const go = t - 0.34; K.push([go - 0.09, 'svBack', i ? Math.min(0.2, t - T[i - 1] - 0.24) : 0.24], [go, 'svFling', 0.09, 'in'], [go + 0.1, 'svFlingF', 0.1, 'out']); if (i < 2 && T[i + 1] - t > 0.5) K.push([go + 0.26, 'svDig', 0.15]); P.push([go, u.x - 6, 0, 'in'], [go + 0.2, u.x + 5, 0]); });
  twnSet(F, a, { P, home: { at: 0.4, dur: 0.3 } }, K, T.map((t, i) => twnB(a, t, W[i], Object.assign({ bt: 'stone', far: true }, BTH_MD, BTH_HOT, { str: 0.62, big: i === 2 }))));
}
function bthPlungePlan(F, a) {
  const u = a.actor, g = twnOnly(a), T = jgBeat(F, a, BTH_BT.bthPlunge), y = twnGy(a, g, 3), X = g.x + 30, tub = { x: g.x + 34, y: g.y + 7 }, up = 1.12; a.bthP = { T, g, up, hold: T - 0.3, tub, X };
  twnSet(F, a, { P: [[0.14, u.x, 0], [0.86, X + 4, y, 'walk'], [up, X + 4, y], [T - 0.3, X + 34, y, 'walk'], [T - 0.1, X + 34, y], [T, X + 30, y]], home: { at: 0.7, dur: 0.95, face: 0 } },
    [[0.86, 'plWalk', 0.3], [1.0, 'plReach', 0.14], [up, 'plTake', 0.1], [up + 0.26, 'plLift', 0.26], [T - 0.36, 'plLift', 0], [T - 0.14, 'plHold', 0.2], [T - 0.09, 'plHoldB', 0], [T, 'plDrop', 0.09, 'in'], [T + 0.16, 'plDropF', 0.14, 'out'], [T + 0.5, 'plDust', 0.26]],
    [twnB(a, T, g, Object.assign({ bt: 'plunge', far: true }, BTH_HV, BTH_CLD, { str: 0.72 }))]);
}
function bthWhipPlan(F, a) {
  const u = a.actor, g = twnOnly(a), [A, B] = jgBeat(F, a, BTH_BT.bthWhip), y = twnGy(a, g) * 0.7, X = Math.min(u.x, g.x + 118); a.bthP = { A, B, g };
  twnSet(F, a, { P: [[0.2, u.x, 0], [0.9, X + 8, y, 'walk'], [A - 0.1, X + 12, y], [A, X - 4, y, 'in'], [B - 0.12, X + 14, y], [B, X - 10, y, 'in']], home: { at: 0.55, dur: 0.6 } },
    [[0.22, 'twTake', 0.22], [0.5, 'twWind', 0.22], [A - 0.36, 'twWindB', A - 0.88, 'lin'], [A - 0.14, 'twBack', 0.2], [A - 0.09, 'twBackB', 0], [A, 'twSnap', 0.075, 'in'], ...(B - A < 0.56 ? [[A + 0.07, 'twSnapF', 0.06, 'out'], [B - 0.15, 'twSpin', B - A - 0.22], [B - 0.09, 'twSpinB', 0.06]] : [[A + 0.12, 'twSnapF', 0.11, 'out'], [B - 0.2, 'twSpin', B - A - 0.36], [B - 0.09, 'twSpinB', 0.1]]), [B, 'twSnap2', 0.075, 'in'], [B + 0.14, 'twSnap2F', 0.13, 'out']],
    [twnB(a, A, g, Object.assign({ bt: 'whip', far: true }, BTH_MD, { str: 0.7 })), twnB(a, B, g, Object.assign({ bt: 'whip2', far: true }, BTH_HV, { str: 1.05 }))]);
}
function bthBreathPlan(F, a) {
  const T = jgBeat(F, a, BTH_BT.bthBreath), H = twnAll(F, a), u = a.actor, go = T - 0.3, L = H.map((h, i) => twnB(a, T + i * 0.46, h, Object.assign({ bt: 'breath', far: true }, BTH_MD, BTH_HOT, { str: 0.55, big: i === H.length - 1 }))); a.bthP = { T, H, go, end: T + (H.length - 1) * 0.46 };
  twnSet(F, a, { P: [[0.2, u.x, 0], [go - 0.1, u.x + 10, 0], [go, u.x - 6, 0, 'in']], home: { at: 0.5, dur: 0.4 } },
    [[0.3, 'brSet', 0.3], [go - 0.16, 'brIn', go - 0.5, 'lin'], [go - 0.09, 'brInB', 0.07], [go, 'brOut', 0.09, 'in'], [T + (H.length - 1) * 0.46, 'brOutB', 0.5]], L);
}
function bthRinsePlan(F, a) {
  const T = jgBeat(F, a, BTH_BT.bthRinse), H = twnNear(F), u = a.actor, L = H.map((h, i) => twnB(a, T + i * 0.13 + (i ? 0.06 : 0), h, Object.assign({ bt: 'rinse', far: true, sweep: true }, BTH_MD, BTH_CLD, { str: 0.5, big: !i }))); a.bthP = { T, H, go: T - 0.16, end: T + (H.length - 1) * 0.13 + 0.06 };
  twnSet(F, a, { P: [[0.2, u.x, 0], [T - 0.26, u.x + 8, 0], [T - 0.12, u.x - 12, 0, 'in']], home: { at: 0.5, dur: 0.45 } },
    [[0.26, 'rnDip', 0.26], [0.6, 'rnUp', 0.24], [T - 0.36, 'rnBack', 0.3], [T - 0.26, 'rnBackB', 0], [T - 0.12, 'rnFling', 0.1, 'in'], [T + 0.06, 'rnFlingF', 0.16, 'out']], L);
}
// THE BIG BATH: she hangs off a rope and the wall goes up; three heaves at a tub the size of a ship, a wave each; the plug; and then the cold tap
function bthBigPlan(F, a) {
  const u = a.actor, H = twnAll(F, a), m = H.length, n = 6 - m, R = jgBeat(F, a, BTH_BT.bthBig), W = foeWild(H, n, F.rng), r = [], K = [[0.3, 'bgReach', 0.28], [0.5, 'bgGrab', 0.14], [0.74, 'bgPull', 0.14, 'in'], [1.0, 'bgPull', 0], [1.2, 'bgTurn', 0.2]], T0 = 2.35, P = [[0.2, u.x, 0], [1.1, u.x, 0], [1.5, u.x + 2, -12, 'walk']], B = [];
  let t = T0; for (let i = 0; i < n; i++) { if (i) t += i < 3 ? R[i] - R[i - 1] : 0.7; r.push(t); K.push([t - 0.58, 'bgHeaveA', 0.18], [t - 0.44, 'bgHeaveB', 0], [t - 0.34, 'bgHeave', 0.1, 'in'], [t - 0.14, 'bgHeaveF', 0.18, 'out']); P.push([t - 0.44, u.x + 10, -12], [t - 0.34, u.x - 4, -12, 'in']); B.push(twnB(a, t, W[i], Object.assign({ bt: 'wave', far: true }, BTH_MD, BTH_HOT, { str: 0.55, big: i === n - 1 }))); }
  const wl = r[n - 1], plug = wl + 0.55, spin = [plug + 0.2, plug + 2.05], C0 = spin[1] + 0.72, C = H.map((h, i) => C0 + i * 0.56 + (i === m - 1 && m > 1 ? 0.16 : 0)), G = H.slice(1).concat(H[0]);
  K.push([plug - 0.2, 'bgPlugA', 0.2], [plug, 'bgPlug', 0.1, 'in'], [plug + 0.5, 'bgPlug', 0], [plug + 0.8, 'bgWatch', 0.26], [spin[1] - 0.1, 'bgWatch', 0], [C0 - 0.5, 'bgWheelA', 0.24]); C.forEach((c, i) => { K.push([c - 0.3, i % 2 ? 'bgWheelB' : 'bgWheelA', 0.14], [c - 0.18, i % 2 ? 'bgWheelA' : 'bgWheelB', 0.1, 'in']); }); K.push([C[m - 1] + 0.3, 'bgWatch', 0.24]);
  C.forEach((c, i) => B.push(twnB(a, c, G[i], Object.assign({ bt: 'tap', far: true }, BTH_HV, BTH_CLD, { str: i === m - 1 ? 0.8 : 0.5, big: true, wt: i === m - 1 ? 14 : 11 }))));
  a.bthP = { H, G, r, W, n, plug, spin, C, open: 0.74, wl, end: C[m - 1] }; twnSet(F, a, { P, home: { at: 1.2, dur: 0.5 } }, K, B);
}
const BTH_ONE = [Object.assign({ at: 1.5, input: 'guard', keys: [] }, BTH_HV)], bthBare = n => Array.from({ length: n }, (_, i) => Object.assign({ at: 1.5 + i * 0.5, input: 'guard', keys: [] }, i === n - 1 ? BTH_HV : BTH_MD)), bthBack = (n, t = 0.5) => [[t, n, 0], [t + 0.3, 'homeW', 0.24], [t + 1.0, 'homeW', 0], [t + 1.26, 'idle', 0.26]];
Object.assign(MOVES, {
  bthBucket: { name: 'Mind the Bucket', who: 'bathhand', ranged: true, delay: 1.1, prep: bthBucketPlan, lead: [], blows: bthBare(2), tail: bthBack('bkPour'), end: 1.8, camTall: 122 },
  bthScrub: { name: 'Behind the Ears', who: 'bathhand', ranged: true, delay: 1.05, prep: bthScrubPlan, lead: [], blows: bthBare(4), tail: bthBack('scBigF'), end: 1.8, camTall: 92 },
  bthStones: { name: 'Hot Stones', who: 'bathhand', ranged: true, spread: 'row', mix: true, wild: true, delay: 1.1, prep: bthStonesPlan, lead: [], blows: bthBare(3), tail: [[0.3, 'svFlingF', 0], [0.7, 'idle', 0.36]], end: 0.86, camTall: 92 },
  bthPlunge: { name: 'Cold Plunge', who: 'bathhand', ranged: true, delay: 1.2, prep: bthPlungePlan, lead: [], blows: BTH_ONE, tail: bthBack('plDust', 0.6), end: 1.9, camTall: 104 },
  bthWhip: { name: 'Towel Whip', who: 'bathhand', ranged: true, delay: 1.05, prep: bthWhipPlan, lead: [], blows: bthBare(2), tail: [[0.4, 'twSnap2F', 0], [0.75, 'twTake', 0.26], [1.15, 'idle', 0.3]], end: 1.25, camTall: 92 },
  bthBreath: { name: 'Breathe In', who: 'bathhand', ranged: true, spread: 'row', mix: true, delay: 1.2, prep: bthBreathPlan, lead: [], blows: bthBare(3), tail: [[0.3, 'brOutB', 0], [0.6, 'brPant', 0.24], [1.0, 'idle', 0.3]], end: 1.1, camTall: 92 },
  bthRinse: { name: 'Rinse', who: 'bathhand', ranged: true, spread: 'row', delay: 1.1, prep: bthRinsePlan, lead: [], blows: bthBare(3), tail: [[0.4, 'rnFlingF', 0], [0.7, 'rnShake', 0.24], [1.05, 'idle', 0.3]], end: 1.1, camTall: 92 },
  bthBig: { name: 'THE BIG BATH', who: 'bathhand', ranged: true, spread: 'row', banner: true, carryAll: true, delay: 1.6, prep: bthBigPlan, lead: [], blows: bthBare(6), tail: [[0.9, 'bgWatch', 0], [1.3, 'homeW', 0.3], [1.8, 'idle', 0.3]], end: 1.9 },
});
KITS.bathhand = { name: 'The Bath Attendant', art: 'bathhand', elite: true, hp: 2750, stats: { str: 70, mag: 44, def: 24, res: 24, spd: 27 }, stagger: 60, weak: ['storm'], resist: ['fire', 'frost'],
  moves: ['bthBucket', 'bthScrub', 'bthStones', 'bthPlunge', 'bthWhip', 'bthBreath', 'bthRinse', 'bthBig'],
  ai: (F, u) => {
    const H = F.living('hero'), row = H.length > 1, n = H.filter(bthHotOn).length;
    if (!u.bthDone && u.hp <= u.hpMax * BTH_LOW) return twnDid(u, 'bthBig'); if (!u.mem.twLast) return twnDid(u, 'bthBucket');
    if (n && F.rng() < 0.62 && !['bthPlunge', 'bthRinse'].includes(u.mem.twLast)) return twnDid(u, n > 1 ? 'bthRinse' : 'bthPlunge');          // (somebody's steaming: the cold one's coming)
    return twnPick(F, u, [['bthBucket', 1], ['bthScrub', 1], ['bthStones', row ? 1 : 0.8], ['bthWhip', 1], ['bthBreath', row ? 1 : 0.5], ['bthPlunge', n ? 1.5 : 0.35], ['bthRinse', n > 1 ? 1.5 : row ? 0.35 : 0.15]]);
  } };
{
  const H = () => [{ kind: 'hero', x: 232, y: FIGHT_Y }], two = [{ kind: 'mage' }, { kind: 'duelist' }];
  FIGHTS.bathhand = { name: 'The Bath Attendant', field: 'harbourtown', heroes: H(), enemies: [{ kind: 'bathhand', x: 462, y: FIGHT_Y }] };
  if (typeof withParty === 'function') { FIGHTS.bathhandAct = withParty(FIGHTS.bathhand, two, []); FIGHTS.bathhandLow = Object.assign({}, FIGHTS.bathhandAct, { bthLow: true }); FIGHTS.bathhandHot = Object.assign({}, FIGHTS.bathhandAct, { bthGot: [3, 3, 0] }); }          // (Hot: for filming, two of them steaming already)
}
{
  const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments), u = F.units.find(bthIs); for (const q of F.units.concat(F.bench || [])) if (q.bthHot) q.bthHot = 0; if (u) { if (def.bthLow) u.hp = Math.round(u.hpMax * (BTH_LOW + 0.02)); if (def.bthGot) F.living('hero').forEach((h, i) => { h.bthHot = def.bthGot[i] || 0; }); } return F; };
  const fs0 = fightStart; fightStart = function (F, actor, moveId, target) {
    if (bthIs(actor)) {
      if (moveId === 'bthPlunge') { const L = F.living('hero').filter(bthHotOn); if (L.length && !bthHotOn(target)) target = L[Math.floor(F.rng() * L.length)]; } if (moveId === 'bthBig') actor.bthDone = true;
      const r = fs0(F, actor, moveId, target); for (const h of F.units) if (h.bthHot && h.side === 'hero' && !(MOVES[moveId].blows[0].hot)) { h.bthHot--; if (!h.bthHot) fightEmit(F, 'bthCool', { unit: h, why: 'time' }); } return r;
    } return fs0(F, actor, moveId, target);
  };
  const fd0 = fightDamage; fightDamage = function (from, to, d) { const n = fd0.apply(this, arguments); return d && d.cold && bthIs(from) && bthHotOn(to) ? Math.round(n * BTH_MUL) : n; };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const seen = b.bthSeen, h0 = b.struckU || b.tgt || a.target, was = bthHotOn(h0), r = fr0(F, a, b); b.bthSeen = !!b.grade; if (seen || !b.grade || !bthIs(a.actor)) return r; const h = b.struckU || b.tgt || a.target; if (!h || h.side !== 'hero') return r;
    if (h.down) { h.bthHot = 0; return r; } const safe = b.grade === 'clean' || b.grade === 'good';
    if (b.def.hot && !safe && !bthHotOn(h)) { h.bthHot = BTH_N; fightEmit(F, 'bthHeat', { unit: h }); } else if (b.def.hot && !safe) h.bthHot = BTH_N;
    if (b.def.cold && was) { h.bthHot = 0; const q = safe ? null : fightPush(F, h, BTH_PUSH); fightEmit(F, 'bthCool', { unit: h, why: safe ? 'safe' : 'shock', n: q ? q.n : 0 }); } return r;
  };
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'bthHot', name: 'Steaming', icon: 'bthHot', short: 'The Bath Attendant\'s cold water does more than twice the damage and pushes this fighter\'s next turn back.', full: 'The Bath Attendant\'s hot attacks leave a fighter steaming if they are not blocked. Cold water on a steaming fighter does more than twice as much damage, and it pushes their next turn back if it is not blocked. On anyone else it does very little. Blocking her hot attacks prevents steaming. Any cold water, blocked or not, cools a steaming fighter down.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
function bthStatuses(F, u, add) { if (u.side === 'hero' && !u.down && u.bthHot) add('bthHot', u.bthHot); }

// (2026-12-24) THE BIG BATH gathers. She stamps, one foot and then the other, quicker and quicker, and the pipes under the street knock back; and up it comes
const BTH_STAMP = [-1.74, -1.3, -0.92, -0.6, -0.33, -0.1];
GATHER.bthBig = { B: 2.4, tint: '#0a0a18', dark: 0.34, key: 0.8, tremble: 1.2, cam: { z: 1.22, up: 84, in: 1.06, lean: 0 }, K: [].concat(...BTH_STAMP.map((s, i) => { const g = i ? s - BTH_STAMP[i - 1] : 0.56, e = i % 2 ? 'stV' : 'stU'; return [[s - 0.06 - g * 0.1, e, Math.min(0.24, g * 0.5)], [s, 'stD', 0.055, 'in'], [s + Math.min(0.1, g * 0.24), 'stD', 0]]; })) };
