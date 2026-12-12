'use strict';
// SIX-SHOT's tricks, Fan the Hammer and High Noon (docs/plan/44-three-road-bosses.md, 3.4; step 11). The user, 2026-12-12:
// "give him some cunning moves and an ultimate as well". Every trick is a lie the player can learn to read.
// Poses, effects and sounds: js/foes/sixshot2-fx.js. His AI picks them in sixAi (js/foes/sixshot-moves.js).
//
//   sxBow     Take a Bow     (a Straight) the hat comes off, he bows, and shoots through it: at the bottom of the bow or on his
//                            way back up (a.late). The feather jerks SX_BOWTELL before the shot
//   sxJam     Misfire        (a Big) it clicks; he shakes it, looks down the barrel, and slaps it: it goes off on the slap
//   sxPinch   Light Fingers  (no round) a run, a bump, and a bottle is gone from the pouch (none there: 2 Focus). u.took holds it
//                            until he drinks it at a reload (sxDrink), is dazed or falls. A bump blocked or dodged takes nothing
//   sxChange  Loose Change   (a Straight or a Bank) u.coins: the coins he has shot lie where they fell, unless that shot was
//                            blocked clean. A stamp, they all jump, and one bullet goes coin, fighter, coin, fighter
//   sxFan     Fan the Hammer (all six, once, at half) six coins over the party, six shots in half a second, six ways down
//   sxNoon    High Noon      (all six, once, at a quarter) his ultimate. a.noon holds its times: on, the coin turns into the sun;
//                            draw, the draw begins; ups, the five he puts into the sun; brk, it breaks
const SX_COINS = 4, SX_BOWTELL = 0.26, SX_SUN = { x: 318, y: 46 };
// where a shot's coin comes to rest: past the one it was for, each of them in a place of its own
const sxRest = (u, n, tgt) => ({ x: tgt.x + 52 + [0, 34, 16, 48, 26][n % 5], y: tgt.y + 3 + [0, 4, -5, 2, 7][n % 5] });
const sxCoinN = u => (u.mem.coinN = (u.mem.coinN || 0) + 1);
// one shot, in the shape sxFirePlan gives its own (aim: a point in the air he shoots at; rest: where its coin ends up)
const sxShot = (round, j, at, fire, b, o) => Object.assign({ round, j, at, fire, hit: b.L, b, get tgt() { return this.b.tgt || b.tgt; } }, o);
function sxCoinDown(F, u, at, rest) { const L = u.coins = u.coins || []; L.push({ x: rest.x, y: rest.y, at: F.t + at }); if (L.length > SX_COINS) L.shift(); }
// the pouch or the Focus he lifted goes back to them
function sxGive(F, u) {
  const T = u.took; if (!T) return; u.took = null;
  if (T.id) { const P = fightPouch(F); if (P) P[T.id] = (P[T.id] || 0) + 1; } else if (T.from && !T.from.down) fightGain(T.from, T.focus);
  fightEmit(F, 'sixGive', { unit: u, id: T.id || null, to: T.from });
}
// what there is to lift from the one he is after
function sxLoot(F, tgt) {
  const P = fightPouch(F), L = P ? ['potion', 'draught', 'honey', 'clear'].filter(id => P[id] > 0) : [];
  return L.length ? { id: L[Math.floor(F.rng() * L.length)] } : tgt && tgt.focus >= 1 ? { focus: Math.min(2, Math.floor(tgt.focus)) } : null;
}

function sxBowPlan(F, a) {
  const late = a.late = F.rng() < 0.5, fire = late ? 2.16 : 1.46, K = [[0.28, 'bwTake', 0.26], [0.36, 'bwTake2', 0.05], [0.62, 'bwOff', 0.24, 'out'], [1.0, 'bwDown', 0.34]];
  if (late) K.push([1.44, 'bwDown2', 0.4], [1.84, 'bwRise', 0.34], [fire, 'bwRise2', fire - 1.86]); else K.push([fire, 'bwDown2', fire - 1.02]);
  const f = late ? ['bwKickL', 'bwLook'] : ['bwKick', 'bwLook'];
  K.push([fire + 0.05, f[0], 0.05, 'out'], [fire + 0.4, 'bwUp', 0.3], [fire + 0.62, f[1], 0.2], [fire + 0.98, 'bwLook2', 0.3], [fire + 1.3, 'bwOn', 0.28], [fire + 1.4, 'bwOn2', 0.08, 'out']);
  a.callKeys = K.map(k => [a.t0 + k[0], k[1], k[2], k[3]]);
  a.blows[0].L = a.t0 + fire + 0.07; a.blows[0].tgt = a.target; a.shots = [sxShot('lead', 0, a.t0, a.t0 + fire, a.blows[0])]; sxSpend(a.actor, 1);
}
function sxJamPlan(F, a) {
  const slap = 2.62 + 0.5 * F.rng();
  a.click = a.t0 + 1.02; a.slap = a.t0 + slap; a.blows[0].L = a.t0 + slap + 0.08; a.blows[0].tgt = a.target; a.shots = [sxShot('big', 0, a.t0, a.t0 + slap + 0.01, a.blows[0])]; sxSpend(a.actor, 1);
  a.callKeys = [[0.3, 'bgDraw', 0.3], [0.44, 'bgDraw2', 0.12], [0.72, 'bgLean', 0.24, 'out'], [1.0, 'bgHold', 0.26], [1.06, 'jmDry', 0.05, 'out'], [1.3, 'jmDry2', 0.16], [1.52, 'jmLook', 0.2],
    [1.64, 'jmShake', 0.09], [1.73, 'jmShake2', 0.09], [1.82, 'jmShake', 0.09], [1.91, 'jmShake2', 0.09], [2.16, 'jmPeer', 0.22], [2.36, 'jmPeer2', 0.16], [2.56, 'jmLift', 0.2], [slap - 0.07, 'jmLift2', Math.max(0.02, slap - 2.65)],
    [slap, 'jmSlap', 0.07, 'in'], [slap + 0.05, 'jmBang', 0.05, 'out'], [slap + 0.26, 'bgSkid', 0.19, 'out'], [slap + 0.6, 'jmOops', 0.26], [slap + 0.9, 'jmOops', 0.2]].map(k => [a.t0 + k[0], k[1], k[2], k[3]]);
}
// Loose Change: the coins nearest him first; each goes up so that it is at chest height just when the bullet needs it
const SX_CH = { stamp: 0.66, fire: 1.62, first: 1.86, gap: 0.5 };
function sxChangePlan(F, a) {
  const u = a.actor, C = (u.coins && u.coins.length ? u.coins : [{ x: a.target.x + 58, y: a.target.y + 4 }]).slice().sort((p, q) => q.x - p.x), hs = F.living('hero'), n = C.length;
  u.coins = []; a.coins = C.map((c, i) => ({ x: c.x, y: c.y, up: a.t0 + SX_CH.stamp + 0.02 * i, hit: a.t0 + (i ? SX_CH.first + SX_CH.gap * i - 0.17 : SX_CH.fire + 0.04), h: 40 + 8 * (i % 2) }));
  let last = null; a.blows = C.map((c, i) => { const L = hs.filter(h => h !== last), t = i === 0 ? a.target : (L.length ? L : hs)[Math.floor(F.aimRng() * (L.length || hs.length))]; last = t; return sxBlow(i === n - 1 ? a.move.blows[1] : a.move.blows[0], i, a.t0 + SX_CH.first + SX_CH.gap * i, t); });
  a.target = a.blows[0].tgt; a.shots = [sxShot('lead', 0, a.t0, a.t0 + SX_CH.fire, a.blows[0], { aim: { x: a.coins[0].x, y: a.coins[0].y - a.coins[0].h } })]; a.shots.own = true; sxSpend(u, 1);
  const e = SX_CH.first + SX_CH.gap * (n - 1);
  a.callKeys = [[0.3, 'lcKnee', 0.28], [0.58, 'lcKnee2', 0.24, 'out'], [0.66, 'lcStamp', 0.08, 'in'], [0.86, 'lcStamp2', 0.18, 'out'], [1.2, 'lcSpin', 0.3], [1.48, 'lcAim', 0.24], [1.62, 'lcAim2', 0.14], [1.67, 'lcKick', 0.05, 'out'], [2.0, 'lcSee', 0.3], [Math.max(2.1, e), 'lcSee2', Math.max(0.1, e - 2.0)]].map(k => [a.t0 + k[0], k[1], k[2], k[3]]);
}
// Fan the Hammer: coins in a long arc over the party, left to right or back; two each where he can
const SX_FAN = { toss: 0.86, set: 1.36, fire: 1.98, gap: 0.072, down: 3.3, step: 0.5 };
function sxFanPlan(F, a) {
  const hs = F.living('hero'), xs = hs.map(h => h.x), x0 = Math.min(...xs) - 18, x1 = Math.max(...xs) + 74, dir = F.rng() < 0.5 ? 1 : -1, bag = [];
  while (bag.length < 6) { const s = hs.slice(); for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(F.aimRng() * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } if (bag.length && s.length > 1 && s[0] === bag[bag.length - 1]) s.reverse(); bag.push(...s); }
  a.coins = Array.from({ length: 6 }, (_, i) => { const k = (i + 0.5) / 6, q = dir > 0 ? k : 1 - k; return { x: lerp(x0, x1, q), y: 152 - 26 * Math.sin(Math.PI * q) }; });
  a.blows = a.coins.map((_, i) => sxBlow(a.move.blows[i === 5 ? 1 : 0], i, a.t0 + SX_FAN.down + SX_FAN.step * i, bag[i]));
  a.shots = a.coins.map((c, i) => sxShot('lead', i, i ? a.t0 + SX_FAN.fire + SX_FAN.gap * (i - 0.6) : a.t0, a.t0 + SX_FAN.fire + SX_FAN.gap * i, a.blows[i], { aim: c, rest: { x: c.x + [6, -5, 9, 3, -8, 4][i], y: FIGHT_Y + [6, 12, 3, 9, 14, 5][i] } })); a.shots.own = true;
  a.target = a.blows[0].tgt; sxSpend(a.actor, 6);
}
// High Noon
function sxNoonPlan(F, a) {
  const u = a.actor, hs = F.living('hero'), T = sxBig(F) || a.target, rest = hs.filter(h => h !== T); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(F.aimRng() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  const row = rest.length ? rest.concat([T]) : [T, T], draw = 4.1 + 1.3 * F.rng(), L0 = draw + 0.4, up = L0 + 1.62, brk = up + 4 * 0.12 + 0.42, s0 = brk + 0.95, M = a.move.blows;
  a.target = T; a.noon = { on: a.t0 + 2.0, fake: a.t0 + 3.6, draw: a.t0 + draw, hit: a.t0 + L0, ups: [0, 1, 2, 3, 4].map(i => a.t0 + up + 0.12 * i), brk: a.t0 + brk, T };
  a.blows = [sxBlow(M[0], 0, a.t0 + L0, T)].concat(row.map((h, i) => sxBlow(M[1], i + 1, a.t0 + s0 + 0.56 * i, h)), [sxBlow(M[2], row.length + 1, a.t0 + s0 + 0.56 * row.length + 0.5, T)]);
  a.shots = [sxShot('big', 0, a.t0, a.t0 + L0 - 0.05, a.blows[0])].concat(a.noon.ups.map((k, i) => sxShot('lead', i + 1, k - 0.06, k, a.blows[1], { aim: SX_SUN }))); a.shots.own = true;
  a.callKeys = [[0.3, 'nnTake', 0.3], [0.62, 'nnIn', 0.3], [0.94, 'nnCoin', 0.3], [1.06, 'nnDip', 0.12], [1.15, 'nnFlick', 0.09, 'out'], [1.5, 'nnWatch', 0.3], [2.1, 'nnWatch', 0.3], [2.7, 'nnStand', 0.5], [3.58, 'nnStand2', 0.8], [3.63, 'nnFake', 0.05, 'in'], [3.8, 'nnFake2', 0.12], [4.06, 'nnStand', 0.24],
    [draw, 'nnStand2', draw - 4.08], [draw + 0.24, 'nnTell', 0.24], [draw + 0.34, 'nnDraw', 0.1, 'in'], [draw + 0.4, 'nnKick', 0.05, 'out'], [L0 + 0.5, 'nnAfter', 0.34], [L0 + 0.94, 'nnAfter2', 0.34], [L0 + 1.3, 'nnUp', 0.34], [up - 0.02, 'nnUp2', 0.26],
    ...[0, 1, 2, 3, 4].flatMap(i => [[up + 0.12 * i + 0.04, 'nnUpK', 0.04, 'out'], [up + 0.12 * i + 0.11, 'nnUp2', 0.06]]), [brk + 0.1, 'nnHat', 0.4], [s0 - 0.2, 'nnHat', 0.4], [s0 + 0.2, 'nnDone', 0.3]].map(k => [a.t0 + k[0], k[1], k[2], k[3]]);
  sxSpend(u, 6);
}

const sxRaw = o => Object.assign({ who: 'sixshot', ranged: true, reach: 0, stay: true, lead: [] }, o), sxK0 = n => [[0, n, 0.1]];          // (n: the pose his own keys end on. The blow's key comes after them all, so any other pose would show for a moment as they finish)
Object.assign(MOVES, {
  sxBow: sxRaw({ name: 'Take a Bow', delay: 1.0, plan: sxBowPlan, blows: [{ at: 1.5, input: 'guard', wt: 7, str: 1.1, wind: -0.26, sfx: 'sixRustle', body: true, keys: sxK0('bwOn2') }], tail: [[1.44, 'bwOn2', 0.1], [1.86, 'home', 0.4, 'out']], end: 1.9 }),
  sxJam: sxRaw({ name: 'One Shot', delay: 1.1, aimAt: sxAim, plan: sxJamPlan, blows: [{ at: 2.7, input: 'guard', wt: 13, str: 1.9, wind: -0.26, sfx: 'sixLift', body: true, round: 'big', shock: true, inflict: { id: 'vuln', n: 2 }, keys: sxK0('jmOops') }], tail: [[1.16, 'sxEase2', 0.3], [1.6, 'home', 0.4, 'out']], end: 1.65 }),
  sxPinch: {
    name: 'Light Fingers', who: 'sixshot', reach: 25, delay: 0.95,
    lead: [[0.24, 'blSet', 0.22], [0.36, 'pnRun0', 0.12, 'in'], [0.94, 'pnRun1', 0.58, 'lin']],
    blows: [{ at: 1.2, input: 'guard', wt: 5, str: 0.5, wind: -0.2, sfx: 'sixRush', body: true, pinch: true, keys: [[-0.1, 'pnDip', 0.14], [0, 'pnBump', 0.1, 'in'], [0.14, 'pnBumpF', 0.14, 'out']] }],
    tail: [[0.34, 'pnTurn', 0.16], [0.5, 'pnGath', 0.14], [0.74, 'pnAir', 0.24, 'lin'], [0.96, 'pnLand', 0.22, 'lin'], [1.1, 'pnLand2', 0.14, 'out'], [1.4, 'pnShow', 0.28], [1.5, 'pnToss', 0.1, 'out'], [2.0, 'pnShow2', 0.4], [2.3, 'pnPut', 0.28], [2.42, 'pnPut', 0.1], [2.76, 'home', 0.34, 'out']], end: 2.8,
  },
  sxDrink: {
    name: 'Reload', who: 'sixshot', ranged: true, reach: 0, delay: 1.6, calm: true, bare: true, late: 1.5, stay: true, stance: 'sxLoad', blows: [],
    prep(F, a) { const u = a.actor, n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * 0.04)), id = u.took && u.took.id; u.cyl.loadT = a.t0 + 1.5; u.took = null; u.hp += n; a.drank = id; fightEmit(F, 'sixDrink', { unit: u, id, heal: n }); },
    lead: [[0.34, 'dkTake', 0.32], [0.56, 'dkUp', 0.2], [0.72, 'dkTip', 0.16, 'out'], [1.12, 'dkTip2', 0.36], [1.26, 'dkDone', 0.14], [1.34, 'dkThrow', 0.08, 'out']].concat(MOVES.sxReload.lead.map(k => [k[0] + 1.5, k[1], k[2], k[3]])), tail: [], end: 4.0,
  },
  sxChange: sxRaw({ name: 'Loose Change', delay: 1.15, plan: sxChangePlan, blows: [{ at: 1.9, input: 'guard', wt: 6, str: 0.8, wind: -0.17, sfx: 'sixWhine', body: true, keys: sxK0('lcSee') }, { at: 2.4, input: 'guard', wt: 8, str: 1.05, wind: -0.17, sfx: 'sixWhine', body: true, keys: sxK0('lcSee') }], tail: [[0.4, 'bkNod', 0.3], [0.6, 'sxEase2', 0.2], [1.0, 'home', 0.36, 'out']], end: 1.05 }),
  sxFan: sxRaw({
    name: 'Fan the Hammer', delay: 1.1, big: true, plan: sxFanPlan,
    lead: [[0.3, 'fnBack', 0.28, 'out'], [0.62, 'fnCoins', 0.28], [0.74, 'fnCoins2', 0.12], [0.86, 'fnThrow', 0.1, 'out'], [1.02, 'fnThrow2', 0.16], [1.36, 'fnSet', 0.3], [1.96, 'fnSet2', 0.5], ...[0, 1, 2, 3, 4, 5].flatMap(i => [[1.99 + 0.072 * i, 'fnRake', 0.025, 'in'], [2.034 + 0.072 * i, i % 2 ? 'fnKickB' : 'fnKickA', 0.03, 'out']]), [2.62, 'fnHold', 0.2], [3.0, 'fnHold2', 0.36]],
    blows: [{ at: 3.3, input: 'guard', wt: 6, str: 0.72, wind: -0.34, sfx: 'sixWhine', body: true, keys: sxK0('fnHold2') }, { at: 5.8, input: 'guard', wt: 10, str: 1.1, wind: -0.34, sfx: 'sixWhine', body: true, keys: sxK0('fnHold2') }],
    tail: [[0.34, 'fnPalm', 0.3], [0.72, 'fnPalm', 0.2], [0.8, 'fnCatch', 0.08], [1.1, 'fnPocket', 0.28], [1.5, 'home', 0.38, 'out']], end: 1.55,
  }),
  sxNoon: sxRaw({
    name: 'High Noon', delay: 1.2, big: true, aimAt: sxBig, plan: sxNoonPlan,
    blows: [{ at: 5, input: 'guard', wt: 15, str: 2.1, wind: -0.16, sfx: 'sixLeather', body: true, leave1: true, keys: sxK0('nnDraw') }, { at: 8, input: 'guard', wt: 7, str: 0.95, wind: -0.46, sfx: 'sixGlass', body: true, shard: true, keys: sxK0('nnDone') }, { at: 9.6, input: 'guard', wt: 15, str: 1.6, wind: -0.6, sfx: 'sixSunFall', body: true, sun: true, keys: sxK0('nnDone') }],
    tail: [[0.4, 'nnDone', 0.2], [0.72, 'nnPick', 0.28], [1.1, 'nnPick', 0.2], [1.5, 'home', 0.38, 'out']], end: 1.55,
  }),
});

Object.assign(KITS.sixshot, {
  // what an attack of his leaves behind: a coin on the floor, a bottle in his hand, or nothing
  onLand(F, a, b, o) {
    const u = a.actor, d = b.def, clean = o.g === 'clean' && b.key === 'act';
    if (d.pinch && !o.inTime && !a.took && !u.took) {
      const T = b.tgt || a.target, L = sxLoot(F, T);
      if (L) { if (L.id) fightPouch(F)[L.id]--; else { L.from = T; T.focus = Math.max(0, T.focus - L.focus); } u.took = a.took = L; fightEmit(F, 'sixTook', { unit: u, from: T, id: L.id || null, focus: L.focus || 0 }); }
    }
    if ((d.round === 'bank' || a.id === 'sxCoins' || (a.id === 'sxFan' && b.i < 5)) && !clean) { const s = a.shots.find(q => q.b === b); if (s && s.rest) sxCoinDown(F, u, 0.95, s.rest); else if (d.coin) sxCoinDown(F, u, 0.7, { x: b.struckU.x + 23, y: b.struckU.y + 2 }); }
    if (a.id === 'sxNoon' && b.i === 0 && clean) { a.noon.lost = F.t; for (const q of a.blows) if (q.i) q.def = Object.assign({}, q.def, { str: q.def.str * 0.6 }); }
  },
  onFall: (F, u) => { u.coins = []; sxGive(F, u); },
});
{ const ob = KITS.sixshot.onBroken; KITS.sixshot.onBroken = (F, u) => { ob(F, u); sxGive(F, u); }; }
KITS.sixshot.moves.push('sxBow', 'sxJam', 'sxPinch', 'sxDrink', 'sxChange', 'sxFan', 'sxNoon');
